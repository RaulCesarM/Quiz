// POST /api/votar  { "id": "tra-0001", "dificuldade": "d" | "f" | null, "suspeito": true | false }
// POST /api/votar  { "id": "pob-0001", "tipo": "objetiva", "dificuldade": ..., "suspeito": ... }
// Guarda o voto de dificuldade e a marca de gabarito suspeito (um registro por questão).
// Sem "tipo", o voto é de uma questão Certo/Errado; com tipo "objetiva", do Português objetivo.
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { id, tipo, dificuldade, suspeito } = req.body || {};
  if (!ID_VALIDO.test(String(id))) return json(res, 400, { erro: 'Envie o id da questão.' });
  const d = dificuldade === 'f' || dificuldade === 'd' ? dificuldade : null;
  const s = suspeito === true;
  try {
    if (tipo === 'objetiva') {
      const existe = await sql`select 1 from objetivas where id = ${id}`;
      if (!existe.length) return json(res, 404, { erro: 'Questão não encontrada.' });
      await sql`
        insert into votos_obj (objetiva_id, dificuldade, suspeito)
        values (${id}, ${d}, ${s})
        on conflict (objetiva_id) do update
          set dificuldade = excluded.dificuldade, suspeito = excluded.suspeito, atualizado_em = now()`;
    } else {
      const existe = await sql`select 1 from questoes where id = ${id}`;
      if (!existe.length) return json(res, 404, { erro: 'Questão não encontrada.' });
      await sql`
        insert into votos (questao_id, dificuldade, suspeito)
        values (${id}, ${d}, ${s})
        on conflict (questao_id) do update
          set dificuldade = excluded.dificuldade, suspeito = excluded.suspeito, atualizado_em = now()`;
    }
    json(res, 200, { ok: true });
  } catch (e) {
    falha(res, e);
  }
}
