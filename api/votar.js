// POST /api/votar  { "id": "tra-0001", "dificuldade": "d" | "f" | null, "suspeito": true | false }
// POST /api/votar  { "id": "pob-0001", "tipo": "objetiva", "dificuldade": "g"|"a"|"n"|null }
// Guarda o voto de dificuldade (um registro por questão).
// Sem "tipo", é uma questão Certo/Errado: "f" Fácil, "d" Difícil, "suspeito" marca o gabarito como suspeito.
// Com tipo "objetiva" (Stamina, Português/Trânsito objetivo), voto de qualidade da pergunta:
// "g" 👍 Curti (gostei, quero mais algumas desse tipo), "a" ❤️ Amei (quero bastante desse tipo),
// "n" 👎 Não curti (a pergunta não ficou boa — o Claude apaga do arquivo e do banco e substitui por
// uma nova no próximo lote; veja GET /api/desempenho e ferramentas/sincronizar.mjs).
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { id, tipo, dificuldade, suspeito } = req.body || {};
  if (!ID_VALIDO.test(String(id))) return json(res, 400, { erro: 'Envie o id da questão.' });
  try {
    if (tipo === 'objetiva') {
      const d = dificuldade === 'g' || dificuldade === 'a' || dificuldade === 'n' ? dificuldade : null;
      const existe = await sql`select 1 from objetivas where id = ${id}`;
      if (!existe.length) return json(res, 404, { erro: 'Questão não encontrada.' });
      await sql`
        insert into votos_obj (objetiva_id, dificuldade)
        values (${id}, ${d})
        on conflict (objetiva_id) do update
          set dificuldade = excluded.dificuldade, atualizado_em = now()`;
    } else {
      const d = dificuldade === 'f' || dificuldade === 'd' ? dificuldade : null;
      const s = suspeito === true;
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
