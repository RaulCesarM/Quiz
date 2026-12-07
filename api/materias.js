// GET /api/materias: matérias com total de questões, quantas você já respondeu e quantas errou por último.
import { sql, json, semBanco, falha, metodo } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'GET')) return;
  if (!sql) return semBanco(res);
  try {
    const materias = await sql`
      select m.slug, m.nome, m.curto, m.bloco, m.ordem,
             count(q.id)::int                                   as total,
             count(u.questao_id)::int                           as respondidas,
             count(u.questao_id) filter (where not u.acertou)::int as erradas_agora
      from materias m
      left join questoes q on q.materia = m.slug
      left join ultimo_resultado u on u.questao_id = q.id
      group by m.slug
      order by m.ordem`;
    json(res, 200, { materias });
  } catch (e) {
    falha(res, e);
  }
}
