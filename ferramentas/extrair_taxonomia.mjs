// Extrai, do index.html, a lista de fichas-folha de cada matéria com taxonomia,
// junto das strings de "tema" que apontam para cada uma (id próprio + aliases
// em temas: [...]). Usado por ferramentas/indexar.py para validar que todo
// "tema" usado nas questões resolve para uma ficha real da taxonomia.
//
// Uso: node ferramentas/extrair_taxonomia.mjs   (a partir da pasta do projeto)
// Saída: JSON no stdout, { [slug]: [{id, matchStrings: [...]}, ...] }

import fs from 'fs';

const html = fs.readFileSync('index.html', 'utf8');

function extractConst(name) {
  const re = new RegExp('const\\s+' + name + '\\s*=');
  const m = re.exec(html);
  if (!m) return null;
  let i = m.index + m[0].length;
  while (/\s/.test(html[i])) i++;
  let start = i, depth = 0, started = false;
  for (; i < html.length; i++) {
    const c = html[i];
    if (c === '[' || c === '{') { depth++; started = true; }
    else if (c === ']' || c === '}') { depth--; if (started && depth === 0) { i++; break; } }
  }
  return html.slice(start, i);
}

const mapaConst = {
  portugues: 'TAXONOMIA_PT',
  transito: 'TAXONOMIA_CTB',
  historia: 'TAXONOMIA_HIST',
  ferrovias: 'TAXONOMIA_FERROVIAS',
  hidrovias: 'TAXONOMIA_HIDROVIAS',
  administrativo: 'TAXONOMIA_ADM2',
  constitucional: 'TAXONOMIA_CONST2',
  'direitos-humanos': 'TAXONOMIA_DHI2',
  etica: 'TAXONOMIA_ETC',
  fisica: 'TAXONOMIA_FIS2',
  geopolitica: 'TAXONOMIA_GEO2',
  informatica: 'TAXONOMIA_INF2',
  ingles: 'TAXONOMIA_ING2',
  espanhol: 'TAXONOMIA_ESP',
  'leg-especial': 'TAXONOMIA_LES2',
  penal: 'TAXONOMIA_PEN2',
  'processo-penal': 'TAXONOMIA_PP2',
  raciocinio: 'TAXONOMIA_RLM2',
};

const resultado = {};

for (const [slug, constName] of Object.entries(mapaConst)) {
  const src = extractConst(constName);
  if (!src) { resultado[slug] = { erro: 'constante não encontrada: ' + constName }; continue; }
  let taxo;
  try { taxo = eval('(' + src + ')'); } catch (e) { resultado[slug] = { erro: 'eval falhou: ' + e.message }; continue; }

  const leaves = [];
  function walk(n) {
    const hasFilhos = (n.filhos || []).length > 0;
    if (!hasFilhos) {
      const matchStrings = (n.temas && n.temas.length) ? n.temas : [n.id];
      leaves.push({ id: n.id, matchStrings });
    }
    (n.filhos || []).forEach(walk);
  }
  taxo.forEach(walk);
  resultado[slug] = leaves;
}

process.stdout.write(JSON.stringify(resultado));
