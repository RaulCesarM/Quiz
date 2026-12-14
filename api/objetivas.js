// GET /api/objetivas?materia=<slug|todas>&tema=<tema|todos|erros|dificeis|chutei>&seed=<texto>&offset=0&limite=500&instante=<da primeira página>
// Perguntas de múltipla escolha da Stamina diária (uma matéria ou todas). Ordem da rodada: nunca respondidas,
// depois as erradas da última vez, depois as votadas Chutei, depois Difícil, depois o resto e, por fim, as
// votadas Fácil; dentro de cada grupo, embaralhadas pela seed. Itens marcados Excluir não entram na rodada
// (ficam só no relatório de GET /api/desempenho, para o Claude apagar do arquivo). O site pede a rodada inteira de uma vez.
// "instante" funciona como em /api/questoes: as páginas seguintes usam só as respostas dadas até ele.
// Também devolve, por matéria e tema (de todas as matérias), o total de perguntas, as tentativas, os acertos,
// os erros para revisar e os votos, e, por dia (fuso de São Paulo), quantas perguntas você respondeu e
// acertou nos últimos 400 dias: meta diária, sequência e progresso semanal e mensal da Stamina.
import { sql, json, semBanco, falha, metodo, instante } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'GET')) return;
  if (!sql) return semBanco(res);
  const materia = String(req.query.materia || 'portugues').slice(0, 40);
  const tema = String(req.query.tema || 'todos').slice(0, 60);
  let temasFiltro = [];
  try {
    const recebidos = JSON.parse(String(req.query.temas || '[]'));
    if (Array.isArray(recebidos)) temasFiltro = [...new Set(recebidos.map(x => String(x).slice(0, 100)).filter(Boolean))].slice(0, 200);
  } catch { /* Tema simples continua funcionando se o filtro de pasta vier inválido. */ }
  const seed = String(req.query.seed || '0').slice(0, 40);
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limite = Math.min(500, Math.max(1, parseInt(req.query.limite, 10) || 500));
  const inst = instante(req.query.instante);
  try {
    const agora = inst || (await sql`select now()::text as agora`)[0].agora;
    const [linhas, temas, dias] = await Promise.all([
      sql`
        with u as (
          select distinct on (objetiva_id) objetiva_id, acertou
          from respostas_obj
          where respondida_em <= ${agora}::timestamptz
          order by objetiva_id, respondida_em desc)
        select o.id, o.materia, o.tema, o.enunciado, o.alternativas, o.gabarito, o.explicacao,
               u.acertou as ultimo_acerto, v.dificuldade, coalesce(v.excluir, false) as excluir,
               count(*) over ()::int as total
        from objetivas o
        left join u on u.objetiva_id = o.id
        left join votos_obj v on v.objetiva_id = o.id
        where coalesce(v.excluir, false) = false
          and (${materia}::text = 'todas' or o.materia = ${materia}::text)
          and (${tema}::text = 'todos'
           or (${tema}::text = 'erros' and u.acertou = false)
           or (${tema}::text = 'dificeis' and v.dificuldade = 'd')
           or (${tema}::text = 'chutei' and v.dificuldade = 'c')
           or o.tema = ${tema}::text
           or (${JSON.stringify(temasFiltro)}::jsonb <> '[]'::jsonb and o.tema in (select jsonb_array_elements_text(${JSON.stringify(temasFiltro)}::jsonb))))
        order by case when u.objetiva_id is null then 0
                      when u.acertou = false then 1
                      when v.dificuldade = 'c' then 2
                      when v.dificuldade = 'd' then 3
                      when v.dificuldade = 'f' then 5
                      else 4 end,
                 md5(o.id || ${seed}::text)
        offset ${offset}::int limit ${limite}::int`,
      sql`
        select o.materia, o.tema, count(distinct o.id)::int as total,
               count(r.id)::int as tentativas,
               count(r.id) filter (where r.acertou)::int as certas,
               count(distinct o.id) filter (where u.acertou = false)::int as erradas_agora,
               count(distinct o.id) filter (where v.dificuldade = 'd')::int as dificeis,
               count(distinct o.id) filter (where v.dificuldade = 'f')::int as faceis,
               count(distinct o.id) filter (where v.dificuldade = 'c')::int as chutei
        from objetivas o
        left join respostas_obj r on r.objetiva_id = o.id
        left join ultimo_obj u on u.objetiva_id = o.id
        left join votos_obj v on v.objetiva_id = o.id
        group by o.materia, o.tema order by o.materia, min(o.id)`,
      sql`
        select to_char(respondida_em at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as dia,
               count(*)::int as n, count(*) filter (where acertou)::int as c
        from respostas_obj
        where respondida_em > now() - interval '400 days'
        group by 1 order by 1`
    ]);
    const total = linhas.length ? linhas[0].total : 0;
    json(res, 200, { total, instante: agora, itens: linhas.map(({ total: _t, ...q }) => q), temas, dias });
  } catch (e) {
    falha(res, e);
  }
}
