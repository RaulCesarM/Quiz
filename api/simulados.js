// Simulados no modo prova (Certo, Errado ou em branco; nota só no fim).
// GET  /api/simulados                                  histórico: simulados recentes e itens para o roadmap
// GET  /api/simulados?montar=<tipo>&alvo=<...>&seed=<texto>&foco=<JSON> monta uma prova nova
//      tipo: completa (120 itens) | bloco (alvo I, II ou III) | materia (alvo = slug, 20 itens) | erros (até 30)
//      foco: lista JSON de pares [matéria, tema] do Certo/Errado ligados aos temas fracos da Stamina; entram primeiro.
// POST /api/simulados  { tipo, alvo, duracao_s, respostas: [{ id, r: "C" | "E" | "B" }] }  entrega a prova
import { sql, json, semBanco, falha, ID_VALIDO } from './_db.js';

// Prioridade dentro do grupo (nunca/errado/certo): lote >= 900 (questões recém-importadas) furam a fila.
// Itens por matéria numa prova completa, como na PRF 2021 (a contagem por matéria é de cursinhos).
export const PESOS = {
  portugues: 18, raciocinio: 6, informatica: 7, fisica: 5, etica: 6, geopolitica: 5, ingles: 8,
  transito: 30,
  administrativo: 7, constitucional: 7, penal: 5, 'processo-penal': 5, 'leg-especial': 6, 'direitos-humanos': 5
};
const BLOCO = {
  portugues: 'I', raciocinio: 'I', informatica: 'I', fisica: 'I', etica: 'I', geopolitica: 'I', ingles: 'I',
  transito: 'II',
  administrativo: 'III', constitucional: 'III', penal: 'III', 'processo-penal': 'III', 'leg-especial': 'III', 'direitos-humanos': 'III'
};
const TIPOS = ['completa', 'bloco', 'materia', 'erros'];
const POR_MATERIA = 20, MAX_ERROS = 30;
// Nas matérias com texto-base (Português), cerca de 72% dos itens vêm de textos, como em 2021 (13 de 18).
const FRACAO_TEXTO = 0.72;

function plano(tipo, alvo) {
  const todas = Object.entries(PESOS).map(([materia, n]) => ({ materia, n }));
  if (tipo === 'completa') return todas;
  if (tipo === 'bloco') return ['I', 'II', 'III'].includes(alvo) ? todas.filter(p => BLOCO[p.materia] === alvo) : null;
  if (tipo === 'materia') return PESOS[alvo] ? [{ materia: alvo, n: POR_MATERIA }] : null;
  if (tipo === 'erros') return todas;
  return null;
}

async function montar(req, res) {
  const tipo = String(req.query.montar || '');
  const alvo = String(req.query.alvo || '').slice(0, 40);
  const seed = String(req.query.seed || '0').slice(0, 40);
  let foco = [];
  try {
    const f = JSON.parse(String(req.query.foco || '[]'));
    if (Array.isArray(f)) foco = f.filter(x => Array.isArray(x) && x.length === 2).slice(0, 80).map(([m, t]) => [String(m).slice(0, 40), String(t).slice(0, 60)]);
  } catch { /* foco inválido: monta sem foco */ }
  const p = plano(tipo, alvo);
  if (!p) return json(res, 400, { erro: 'Tipo de simulado inválido.' });
  const erros = tipo === 'erros';
  // Prioridade dentro de cada matéria: nunca respondidos, depois errados da última vez, depois o resto;
  // em cada grupo, os itens dos temas em foco (um texto conta se algum item dele está em foco).
  // Itens do mesmo texto ficam juntos na ordem, para a prova não pular de texto em texto. Numa matéria que
  // mistura itens com e sem texto, a cota de itens com texto é FRACAO_TEXTO; se só tem itens com texto, todos são.
  const itens = await sql`
    with p as (select * from json_to_recordset(${JSON.stringify(p)}::json) as x(materia text, n int)),
    u as (select distinct on (questao_id) questao_id, acertou from respostas order by questao_id, respondida_em desc),
    f as (select distinct x->>0 as materia, x->>1 as tema from json_array_elements(${JSON.stringify(foco)}::json) as x),
    b as (
      select q.id, q.materia, m.nome as materia_nome, m.bloco, q.tema, q.ref, q.texto, q.enunciado, q.gabarito,
             q.mecanica, q.explicacao, v.dificuldade, coalesce(v.suspeito, false) as suspeito, p.n,
             nullif(q.texto, '') is not null as tem_texto,
             case when u.questao_id is null then 0 when u.acertou = false then 1 else 2 end as grupo,
             bool_or(f.tema is not null)
               over (partition by q.materia, coalesce(nullif(q.texto, ''), q.id)) as em_foco
      from questoes q
      join p on p.materia = q.materia
      join materias m on m.slug = q.materia
      left join u on u.questao_id = q.id
      left join votos v on v.questao_id = q.id
      left join f on f.materia = q.materia and f.tema = q.tema
      where not ${erros}::boolean or u.acertou = false),
    c as (
      select b.*,
             count(*) filter (where tem_texto) over (partition by materia) as tot_texto,
             count(*) filter (where not tem_texto) over (partition by materia) as tot_sem,
             row_number() over (
               partition by case when ${erros}::boolean then 'todas' else materia end,
                            case when ${erros}::boolean then false else tem_texto end
               order by grupo, case when novo then 0 else 1 end, case when em_foco then 0 else 1 end,
                        md5(coalesce(md5(nullif(texto, '')), id) || ${seed}::text), id) as rn
      from b)
    select id, materia, materia_nome, bloco, tema, ref, texto, enunciado, gabarito, mecanica, explicacao, dificuldade, suspeito
    from c, lateral (select case when tot_texto = 0 then 0 when tot_sem = 0 then n
                                 else least(round(n * ${FRACAO_TEXTO}::numeric)::int, tot_texto::int) end as cota) k
    where case when ${erros}::boolean then rn <= ${MAX_ERROS}::int
               when tem_texto then rn <= k.cota
               else rn <= n - k.cota end`;
  json(res, 200, { tipo, alvo, seed, itens });
}

async function historico(res) {
  const [simulados, itens] = await Promise.all([
    sql`select id::text as id, tipo, alvo, itens, certas, erradas, brancos, duracao_s, criado_em
        from simulados order by criado_em desc limit 60`,
    sql`select si.simulado_id::text as s, q.materia as m, si.resposta as r, si.acertou as ok
        from simulado_itens si
        join simulados s on s.id = si.simulado_id
        join questoes q on q.id = si.questao_id
        order by s.criado_em desc, si.ordem
        limit 3000`
  ]);
  // Itens compactos: [simulado, matéria, resposta, acertou], do simulado mais recente para o mais antigo.
  json(res, 200, { simulados, itens: itens.map(i => [i.s, i.m, i.r, i.ok]) });
}

async function entregar(req, res) {
  const { tipo, alvo, duracao_s, respostas } = req.body || {};
  if (!TIPOS.includes(tipo)) return json(res, 400, { erro: 'Tipo de simulado inválido.' });
  if (!Array.isArray(respostas) || !respostas.length || respostas.length > 150) return json(res, 400, { erro: 'Envie de 1 a 150 respostas.' });
  const vistos = new Set(), linhas = [];
  for (const [i, x] of respostas.entries()) {
    const id = String(x && x.id), r = x && x.r;
    if (!ID_VALIDO.test(id) || vistos.has(id) || !['C', 'E', 'B'].includes(r)) return json(res, 400, { erro: `Resposta inválida no item ${i + 1}.` });
    vistos.add(id); linhas.push({ ordem: i + 1, id, r });
  }
  const dur = Number.isInteger(duracao_s) && duracao_s >= 0 && duracao_s <= 86400 ? duracao_s : null;
  const al = typeof alvo === 'string' && alvo ? alvo.slice(0, 40) : null;
  // Um comando só: grava o simulado, os itens e as respostas C/E juntos (ou nada, se algo falhar).
  const [linha] = await sql`
    with d as (select * from json_to_recordset(${JSON.stringify(linhas)}::json) as x(ordem int, id text, r text)),
    c as (select d.ordem, d.id, d.r, case when d.r = 'B' then null else d.r = q.gabarito end as acertou
          from d join questoes q on q.id = d.id),
    s as (insert into simulados (tipo, alvo, itens, certas, erradas, brancos, duracao_s)
          select ${tipo}, ${al}, count(*), count(*) filter (where acertou), count(*) filter (where not acertou),
                 count(*) filter (where r = 'B'), ${dur}::int
          from c
          returning id, tipo, alvo, itens, certas, erradas, brancos, duracao_s, criado_em),
    i as (insert into simulado_itens (simulado_id, ordem, questao_id, resposta, acertou)
          select s.id, c.ordem, c.id, c.r, c.acertou from s cross join c),
    r as (insert into respostas (questao_id, resposta, acertou)
          select c.id, c.r, c.acertou from c where c.r <> 'B')
    select json_build_object('id', s.id::text, 'tipo', s.tipo, 'alvo', s.alvo, 'itens', s.itens, 'certas', s.certas,
                             'erradas', s.erradas, 'brancos', s.brancos, 'duracao_s', s.duracao_s, 'criado_em', s.criado_em) as simulado
    from s`;
  json(res, 200, { simulado: linha.simulado });
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { erro: 'Use GET ou POST.' });
  }
  if (!sql) return semBanco(res);
  try {
    if (req.method === 'POST') return await entregar(req, res);
    if (req.query.montar) return await montar(req, res);
    return await historico(res);
  } catch (e) {
    falha(res, e);
  }
}
