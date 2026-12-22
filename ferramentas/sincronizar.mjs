// Sincroniza o banco com os arquivos do repositório. Roda sozinho a cada publicação na Vercel
// (buildCommand do vercel.json), então um git push basta para atualizar as questões.
//
// O que faz, nesta ordem:
//   1. confere todos os arquivos de questoes/ (se algum item estiver com problema, não grava nada e a publicação falha);
//   2. cria as tabelas que faltarem (db/schema.sql, que nunca apaga nada);
//   3. grava as questões novas e atualiza as que foram corrigidas nos arquivos;
//   4. faz o mesmo com as perguntas da Stamina (pasta objetivas/, um arquivo por matéria: objetivas/<matéria>.json)
//      e, só para a Stamina, apaga do banco qualquer pergunta que tenha sumido do arquivo da sua matéria
//      (junto com as respostas e o voto dela) — é assim que o Claude "apaga" um item votado 👎 Não curti no
//      site: remove do json e, no próximo deploy, o banco acompanha.
// Certo/Errado (questoes/) nunca apaga nada; a Stamina (objetivas/) apaga só o que sumiu do arquivo.
//
// Só mexe no banco na publicação de produção (VERCEL_ENV=production) ou com SINCRONIZAR=1.
// O endereço do banco vem das variáveis de ambiente da Vercel e nunca aparece no log.
import { readFile, readdir } from 'node:fs/promises';

const RAIZ = new URL('..', import.meta.url);
const ID_VALIDO = /^[a-z]{3}-\d{4}$/;
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.STORAGE_URL;
const limpa = t => String(t).replace(/postgres(ql)?:\/\/\S+/gi, '<REDACTED>');

async function lerJson(caminho) {
  return JSON.parse(await readFile(new URL(caminho, RAIZ), 'utf8'));
}

async function main() {
  const permitido = process.env.VERCEL_ENV === 'production' || process.env.SINCRONIZAR === '1';
  if (!permitido) { console.log(`[banco] Publicação de ${process.env.VERCEL_ENV || 'fora da Vercel'}: o banco não é alterado.`); return; }
  if (!url) { console.log('[banco] Nenhum banco ligado ao projeto (DATABASE_URL ausente): o site funciona com os arquivos.'); return; }

  // 1. Conferir tudo antes de gravar qualquer coisa.
  const indice = await lerJson('questoes/indice.json');
  const lotes = [], problemas = [], vistos = new Set();
  for (const m of indice.materias) {
    const itens = await lerJson('questoes/' + m.arquivo);
    if (!Array.isArray(itens)) { problemas.push(`${m.arquivo}: não é uma lista`); continue; }
    itens.forEach((q, i) => {
      const e = q && q.explicacao, id = q && String(q.id);
      if (!q || !ID_VALIDO.test(id) || !id.startsWith(m.prefixo + '-')) problemas.push(`${m.arquivo}, item ${i}: id inválido`);
      else if (vistos.has(id)) problemas.push(`${id}: id repetido`);
      else if (!q.tema || !q.enunciado) problemas.push(`${id}: falta tema ou enunciado`);
      else if (!['C', 'E'].includes(q.gabarito)) problemas.push(`${id}: gabarito deve ser C ou E`);
      else if (!e || !e.porque || !e.fundamento || !e.pegadinha || !e.dica) problemas.push(`${id}: explicação incompleta`);
      if (id) vistos.add(id);
    });
    lotes.push({ slug: m.slug, itens });
  }
  // Stamina (objetivas/<matéria>.json): múltipla escolha, gabarito de A a E. A matéria vem do nome do arquivo.
  // Explicação (igual para quem acertou e quem errou): texto (a explicação inteira, com a regra, o caso e por que
  // as alternativas que confundem não servem), exemplos (dois) e dica (o macete).
  // Matérias que existem só na Stamina (objetivas/), sem modo Simulado/Prova — por isso não aparecem
  // em questoes/indice.json. Mantidas aqui à parte para a checagem abaixo não as rejeitar como erro.
  const MATERIAS_SO_STAMINA = new Set(['ferrovias', 'hidrovias']);
  const objetivas = [], slugs = new Set([...indice.materias.map(m => m.slug), ...MATERIAS_SO_STAMINA]);
  let arquivosObj = [];
  try { arquivosObj = (await readdir(new URL('objetivas/', RAIZ))).filter(n => n.endsWith('.json')).sort(); } catch { /* pasta opcional */ }
  for (const arquivo of arquivosObj) {
    const itens = await lerJson('objetivas/' + arquivo), materia = arquivo.replace(/\.json$/, '');
    if (!slugs.has(materia)) { problemas.push(`objetivas/${arquivo}: o nome do arquivo precisa ser o de uma matéria (${[...slugs].join(', ')})`); continue; }
    if (!Array.isArray(itens)) { problemas.push(`objetivas/${arquivo}: não é uma lista`); continue; }
    itens.forEach((q, i) => {
      const id = q && String(q.id), alts = q && q.alternativas, letras = 'ABCDE'.slice(0, Array.isArray(alts) ? alts.length : 0);
      if (!q || !ID_VALIDO.test(id)) problemas.push(`objetivas/${arquivo}, item ${i}: id inválido`);
      else if (vistos.has(id)) problemas.push(`${id}: id repetido`);
      else if (!q.tema || !q.enunciado) problemas.push(`${id}: falta tema ou enunciado`);
      else if (!Array.isArray(alts) || alts.length < 3 || alts.length > 5 || alts.some(a => !String(a || '').trim()) || new Set(alts).size !== alts.length) problemas.push(`${id}: precisa de 3 a 5 alternativas distintas`);
      else if (!letras.includes(q.gabarito)) problemas.push(`${id}: gabarito fora das alternativas`);
      else {
        const e = q.explicacao || {}, ex = e.exemplos;
        if (!String(e.texto || '').trim() || !String(e.dica || '').trim()) problemas.push(`${id}: a explicação precisa de texto e dica`);
        else if (!Array.isArray(ex) || ex.length !== 2 || ex.some(x => !String(x || '').trim())) problemas.push(`${id}: a explicação precisa de dois exemplos`);
      }
      if (id) vistos.add(id);
    });
    objetivas.push(...itens.map(q => ({ ...q, materia })));
  }

  if (problemas.length) {
    console.error('[banco] Questões com problema; nada foi gravado e a publicação foi interrompida:\n  ' + problemas.slice(0, 40).join('\n  '));
    process.exit(1);
  }

  const { neon } = await import('@neondatabase/serverless');
  const sql = neon(url);

  // 2. Estrutura: cada comando do schema.sql, um por vez (todos são "if not exists" / "on conflict do nothing").
  const schema = (await readFile(new URL('db/schema.sql', RAIZ), 'utf8'))
    .split('\n').filter(l => !l.trim().startsWith('--')).join('\n')
    .split(/;\s*(?:\n|$)/).map(s => s.trim()).filter(Boolean);
  for (const comando of schema) await sql.query(comando);
  console.log(`[banco] Estrutura conferida (${schema.length} comandos).`);

  // 3. Questões: insere as novas e atualiza só as que mudaram no arquivo.
  let novas = 0, atualizadas = 0, total = 0;
  for (const { slug, itens } of lotes) {
    const linhas = await sql`
      insert into questoes as q (id, materia, tema, ref, texto, enunciado, gabarito, mecanica, explicacao, lote, origem)
      select x.id, ${slug}, x.tema, nullif(x.ref, ''), nullif(x.texto, ''), x.enunciado, x.gabarito,
             x.mecanica, x.explicacao, coalesce(x.lote, 1), x.origem
      from jsonb_to_recordset(${JSON.stringify(itens)}::jsonb) as x(
        id text, tema text, ref text, texto text, enunciado text, gabarito text,
        mecanica text, explicacao jsonb, lote int, origem text)
      on conflict (id) do update set
        materia = excluded.materia, tema = excluded.tema, ref = excluded.ref, texto = excluded.texto,
        enunciado = excluded.enunciado, gabarito = excluded.gabarito, mecanica = excluded.mecanica,
        explicacao = excluded.explicacao, lote = excluded.lote, origem = excluded.origem
      where (q.materia, q.tema, q.ref, q.texto, q.enunciado, q.gabarito, q.mecanica, q.explicacao, q.lote, q.origem)
            is distinct from
            (excluded.materia, excluded.tema, excluded.ref, excluded.texto, excluded.enunciado, excluded.gabarito,
             excluded.mecanica, excluded.explicacao, excluded.lote, excluded.origem)
      returning (xmax = 0) as nova`;
    const n = linhas.filter(l => l.nova).length, a = linhas.length - n;
    novas += n; atualizadas += a; total += itens.length;
    if (n || a) console.log(`[banco] ${slug}: ${n} novas, ${a} corrigidas.`);
  }
  console.log(`[banco] Pronto: ${total} questões nos arquivos; ${novas} novas, ${atualizadas} corrigidas, ${total - novas - atualizadas} sem mudança.`);

  // 4. Stamina, com a mesma lógica: insere novas e atualiza as corrigidas.
  if (objetivas.length) {
    const linhas = await sql`
      insert into objetivas as o (id, materia, tema, enunciado, alternativas, gabarito, explicacao, lote)
      select x.id, x.materia, x.tema, x.enunciado, x.alternativas, x.gabarito, x.explicacao, coalesce(x.lote, 1)
      from jsonb_to_recordset(${JSON.stringify(objetivas)}::jsonb) as x(
        id text, materia text, tema text, enunciado text, alternativas jsonb, gabarito text, explicacao jsonb, lote int)
      on conflict (id) do update set
        materia = excluded.materia, tema = excluded.tema, enunciado = excluded.enunciado, alternativas = excluded.alternativas,
        gabarito = excluded.gabarito, explicacao = excluded.explicacao, lote = excluded.lote
      where (o.materia, o.tema, o.enunciado, o.alternativas, o.gabarito, o.explicacao, o.lote)
            is distinct from
            (excluded.materia, excluded.tema, excluded.enunciado, excluded.alternativas, excluded.gabarito, excluded.explicacao, excluded.lote)
      returning (xmax = 0) as nova`;
    const n = linhas.filter(l => l.nova).length;
    console.log(`[banco] Stamina: ${objetivas.length} perguntas em ${arquivosObj.length} matérias; ${n} novas, ${linhas.length - n} corrigidas.`);
  }

  // 5. Stamina: apaga do banco o que sumiu dos arquivos (só nas matérias que têm objetivas/<matéria>.json).
  //    É o único lugar do projeto que apaga questão: o item votado "👎 Não curti" no site, depois de
  //    removido do arquivo pelo Claude, desaparece do banco aqui (respostas e voto dele somem junto).
  if (arquivosObj.length) {
    const materiasComArquivo = arquivosObj.map(a => a.replace(/\.json$/, ''));
    const idsNosArquivos = objetivas.map(q => q.id);
    const sumidas = await sql`
      select id from objetivas
      where materia in (select jsonb_array_elements_text(${JSON.stringify(materiasComArquivo)}::jsonb))
        and id not in (select jsonb_array_elements_text(${JSON.stringify(idsNosArquivos)}::jsonb))`;
    if (sumidas.length) {
      const idsSumidas = JSON.stringify(sumidas.map(l => l.id));
      await sql`delete from respostas_obj where objetiva_id in (select jsonb_array_elements_text(${idsSumidas}::jsonb))`;
      await sql`delete from votos_obj where objetiva_id in (select jsonb_array_elements_text(${idsSumidas}::jsonb))`;
      await sql`delete from objetivas where id in (select jsonb_array_elements_text(${idsSumidas}::jsonb))`;
      console.log(`[banco] Stamina: ${sumidas.length} apagada(s) do banco (não estão mais nos arquivos objetivas/).`);
    }
  }
}

main().catch(e => {
  console.error('[banco] Falha ao sincronizar; a publicação foi interrompida e o site continua na versão anterior:', limpa(e && e.message || e));
  process.exit(1);
});
