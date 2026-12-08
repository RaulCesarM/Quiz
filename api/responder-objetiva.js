// POST /api/responder-objetiva  { "id": "pob-0001", "resposta": "B" }
// Grava uma tentativa em questão objetiva. O acerto é calculado no banco.
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { id, resposta } = req.body || {};
  if (!ID_VALIDO.test(String(id)) || !['A', 'B', 'C', 'D', 'E'].includes(resposta)) {
    return json(res, 400, { erro: 'Envie id da questão e resposta de A a E.' });
  }
  try {
    const r = await sql`
      insert into respostas_obj (objetiva_id, resposta, acertou)
      select id, ${resposta}, gabarito = ${resposta}
      from objetivas where id = ${id}
      returning acertou`;
    if (!r.length) return json(res, 404, { erro: 'Questão não encontrada.' });
    json(res, 200, { acertou: r[0].acertou });
  } catch (e) {
    falha(res, e);
  }
}
