// GET /api/roadmap: domínio e assuntos personalizados.
// POST /api/roadmap { materia, tema, grupo?, dominado?, personalizado? }
import { sql, json, semBanco, falha } from './_db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return json(res, 405, { erro: 'Use GET ou POST.' });
  }
  if (!sql) return semBanco(res);
  try {
    if (req.method === 'GET') {
      const itens = await sql`
        select materia, tema, grupo, dominado, personalizado
        from roadmap_assuntos
        order by materia, grupo, tema`;
      return json(res, 200, { itens });
    }
    const { materia, tema, grupo, dominado, personalizado } = req.body || {};
    const m = String(materia || ''), t = String(tema || '').trim(), g = String(grupo || '').trim();
    if (!/^[a-z-]{2,40}$/.test(m) || !t || t.length > 100 || g.length > 100) {
      return json(res, 400, { erro: 'Envie matéria e assunto válidos.' });
    }
    const existe = await sql`select 1 from materias where slug = ${m}`;
    if (!existe.length) return json(res, 400, { erro: 'Matéria não encontrada.' });
    const [item] = await sql`
      insert into roadmap_assuntos (materia, tema, grupo, dominado, personalizado)
      values (${m}, ${t}, ${g}, ${dominado === true}, ${personalizado === true})
      on conflict (materia, tema) do update set
        grupo = excluded.grupo,
        dominado = excluded.dominado,
        personalizado = excluded.personalizado,
        atualizado_em = now()
      returning materia, tema, grupo, dominado, personalizado`;
    return json(res, 200, { item });
  } catch (e) {
    return falha(res, e);
  }
}
