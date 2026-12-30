// Valida localmente os arquivos de questões (questoes/ e objetivas/) com EXATAMENTE as mesmas regras
// que ferramentas/sincronizar.mjs aplica antes de gravar no banco em produção. Não toca no banco,
// não precisa de DATABASE_URL, não grava nada — só lê os arquivos e aponta problemas.
//
// Rode isto (node ferramentas/validar.mjs) ANTES de todo `git commit` que mexer em questoes/ ou
// objetivas/. Se ele apontar problema, o deploy na Vercel vai falhar do mesmo jeito (o
// sincronizar.mjs roda a mesma checagem lá, e se achar problema não grava nada e derruba o build:
// "Command node ferramentas/montar-site.mjs && node ferramentas/sincronizar.mjs exited with 1").
//
// Ver skills/simulado-prf/SKILL.md: "explicacao.exemplos tem que ser uma lista de exatamente 2
// strings" é a causa mais comum de erro aqui — um erro recorrente, já visto várias vezes.
import { readFile, readdir } from 'node:fs/promises';

const RAIZ = new URL('..', import.meta.url);
const ID_VALIDO = /^[a-z]{3}-\d{4}$/;

async function lerJson(caminho) {
  return JSON.parse(await readFile(new URL(caminho, RAIZ), 'utf8'));
}

async function main() {
  const problemas = [], vistos = new Set();

  // Certo/Errado (questoes/), conforme indice.json
  let indice;
  try { indice = await lerJson('questoes/indice.json'); } catch { indice = null; }
  if (indice) {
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
    }
  }

  // Stamina (objetivas/<materia>.json)
  const MATERIAS_SO_STAMINA = new Set(['ferrovias', 'hidrovias']);
  const slugs = new Set([...(indice ? indice.materias.map(m => m.slug) : []), ...MATERIAS_SO_STAMINA]);
  let arquivosObj = [];
  try { arquivosObj = (await readdir(new URL('objetivas/', RAIZ))).filter(n => n.endsWith('.json')).sort(); } catch { /* pasta opcional */ }
  for (const arquivo of arquivosObj) {
    const itens = await lerJson('objetivas/' + arquivo), materia = arquivo.replace(/\.json$/, '');
    if (slugs.size && !slugs.has(materia)) { problemas.push(`objetivas/${arquivo}: o nome do arquivo precisa ser o de uma matéria (${[...slugs].join(', ')})`); continue; }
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
        else if (!Array.isArray(ex) || ex.length !== 2 || ex.some(x => !String(x || '').trim())) problemas.push(`${id}: a explicação precisa de dois exemplos (lista de exatamente 2 strings)`);
      }
      if (id) vistos.add(id);
    });
  }

  if (problemas.length) {
    console.error(`[validar] ${problemas.length} problema(s) — o deploy vai falhar se isso for commitado:\n  ` + problemas.join('\n  '));
    process.exit(1);
  }
  console.log(`[validar] OK — ${vistos.size} questões conferidas, nenhum problema encontrado.`);
}

main().catch(e => {
  console.error('[validar] Falha ao validar:', e && e.message || e);
  process.exit(1);
});
