// POST /api/votar  { "id": "tra-0001", "dificuldade": "d" | "f" | null, "suspeito": true | false }
// POST /api/votar  { "id": "pob-0001", "tipo": "objetiva", "dificuldade": "f"|"d"|"c"|null, "excluir": true|false }
// Guarda o voto de dificuldade (um registro por questão).
// Sem "tipo", é uma questão Certo/Errado: "f" Fácil, "d" Difícil, "suspeito" marca o gabarito como suspeito.
// Com tipo "objetiva" (Stamina, Português/Trânsito objetivo): "f" Fácil (aumentar a dificuldade e conferir
// se a folha cobre tudo do assunto), "d" Difícil (entendeu, mas esquece), "c" Chutei (não entendeu, não
// aprendeu ainda), "excluir" (gabarito errado ou pergunta sem sentido — some do arquivo e do banco quando
// o Claude gera o próximo lote; veja GET /api/desempenho e ferramentas/sincronizar.mjs).
import { sql, json, semBanco, falha, metodo, ID_VALIDO } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { id, tipo, dificuldade, suspeito, excluir } = req.body || {};
  if (!ID_VALIDO.test(String(id))) return json(res, 400, { erro: 'Envie o id da questão.' });
  try {
    if (tipo === 'objetiva') {
      const d = dificuldade === 'f' || dificuldade === 'd' || dificuldade === 'c' ? dificuldade : null;
      const x = excluir === true;
      const existe = await sql`select 1 from objetivas where id = ${id}`;
      if (!existe.length) return json(res, 404, { erro: 'Questão não encontrada.' });
      await sql`
        insert into votos_obj (objetiva_id, dificuldade, excluir)
        values (${id}, ${d}, ${x})
        on conflict (objetiva_id) do update
          set dificuldade = excluded.dificuldade, excluir = excluded.excluir, atualizado_em = now()`;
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
