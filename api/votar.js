// POST /api/votar  { "id": "tra-0001", "dificuldade": "d" | "f" | null, "suspeito": true | false }
// Guarda o voto de dificuldade e a marca de gabarito suspeito (um registro por questão).
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { id, dificuldade, suspeito } = req.body || {};
  if (!ID_VALIDO.test(String(id))) return json(res, 400, { erro: 'Envie o id da questão.' });
  const d = dificuldade === 'f' || dificuldade === 'd' ? dificuldade : null;
  const s = suspeito === true;
  try {
    const existe = await sql`select 1 from questoes where id = ${id}`;
    if (!existe.length) return json(res, 404, { erro: 'Questão não encontrada.' });
    await sql`
      insert into votos (questao_id, dificuldade, suspeito)
      values (${id}, ${d}, ${s})
      on conflict (questao_id) do update
        set dificuldade = excluded.dificuldade, suspeito = excluded.suspeito, atualizado_em = now()`;
    json(res, 200, { ok: true });
  } catch (e) {
    falha(res, e);
  }
}
