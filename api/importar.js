// POST /api/importar  { "materia": "transito", "itens": [ ...questões no formato do projeto... ] }
// Cabeçalho obrigatório: x-chave-admin com o valor da variável ADMIN_KEY definida na Vercel.
// Só acrescenta: ids que já existem são ignorados, nada é alterado nem apagado.
import { timingSafeEqual } from 'node:crypto';
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

function chaveOk(recebida) {
  const certa = process.env.ADMIN_KEY;
  if (!certa || typeof recebida !== 'string') return false;
  const a = Buffer.from(recebida), b = Buffer.from(certa);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  if (!process.env.ADMIN_KEY) {
    return json(res, 403, { erro: 'Defina a variável ADMIN_KEY nas configurações do projeto na Vercel para liberar a importação.' });
  }
  if (!chaveOk(req.headers['x-chave-admin'])) return json(res, 401, { erro: 'Chave de importação incorreta.' });

  const { materia, itens } = req.body || {};
  if (typeof materia !== 'string' || !Array.isArray(itens) || !itens.length || itens.length > 2000) {
    return json(res, 400, { erro: 'Envie a matéria e uma lista de itens (até 2.000 por vez).' });
  }
  try {
    const m = await sql`select prefixo from materias where slug = ${materia}`;
    if (!m.length) return json(res, 400, { erro: `Matéria desconhecida: ${materia}` });
    const prefixo = m[0].prefixo + '-';

    const problemas = [];
    itens.forEach((q, i) => {
      const e = q && q.explicacao;
      if (!q || !ID_VALIDO.test(String(q.id)) || !String(q.id).startsWith(prefixo)) problemas.push(`item ${i}: id inválido para ${materia}`);
      else if (!q.tema || !q.enunciado) problemas.push(`${q.id}: falta tema ou enunciado`);
      else if (!['C', 'E'].includes(q.gabarito)) problemas.push(`${q.id}: gabarito deve ser C ou E`);
      else if (!e || !e.porque || !e.fundamento || !e.pegadinha || !e.dica) problemas.push(`${q.id}: explicação incompleta`);
    });
    if (problemas.length) return json(res, 400, { erro: 'Itens com problema; nada foi gravado.', problemas: problemas.slice(0, 30) });

    const gravados = await sql`
      insert into questoes (id, materia, tema, ref, texto, enunciado, gabarito, mecanica, explicacao, lote, origem)
      select x.id, ${materia}, x.tema, nullif(x.ref, ''), nullif(x.texto, ''), x.enunciado, x.gabarito,
             x.mecanica, x.explicacao, coalesce(x.lote, 1), x.origem
      from jsonb_to_recordset(${JSON.stringify(itens)}::jsonb) as x(
        id text, tema text, ref text, texto text, enunciado text, gabarito text,
        mecanica text, explicacao jsonb, lote int, origem text)
      on conflict (id) do nothing
      returning id`;
    json(res, 200, { materia, recebidos: itens.length, gravados: gravados.length, ja_existiam: itens.length - gravados.length });
  } catch (e) {
    falha(res, e);
  }
}
