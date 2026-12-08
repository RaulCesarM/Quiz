// GET /api/objetivas?tema=<tema|todos|erros>&seed=<texto>&offset=0&limite=20
// Questões de múltipla escolha de Português. Mesma ordem das outras rodadas:
// nunca respondidas, depois erradas por último, depois o resto, embaralhadas pela seed.
// Também devolve, por tema, o total de questões e as tentativas e acertos.
import { sql, json, semBanco, falha, metodo } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'GET')) return;
  if (!sql) return semBanco(res);
  const tema = String(req.query.tema || 'todos').slice(0, 60);
  const seed = String(req.query.seed || '0').slice(0, 40);
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limite = Math.min(50, Math.max(1, parseInt(req.query.limite, 10) || 20));
  try {
    const [linhas, temas] = await Promise.all([
      sql`
        select o.id, o.tema, o.enunciado, o.alternativas, o.gabarito, o.explicacao,
               u.acertou as ultimo_acerto, count(*) over ()::int as total
        from objetivas o
        left join ultimo_obj u on u.objetiva_id = o.id
        where ${tema}::text = 'todos'
           or (${tema}::text = 'erros' and u.acertou = false)
           or o.tema = ${tema}::text
        order by case when u.objetiva_id is null then 0 when u.acertou = false then 1 else 2 end,
                 md5(o.id || ${seed}::text)
        offset ${offset}::int limit ${limite}::int`,
      sql`
        select o.tema, count(distinct o.id)::int as total,
               count(r.id)::int as tentativas,
               count(r.id) filter (where r.acertou)::int as certas,
               count(distinct o.id) filter (where u.acertou = false)::int as erradas_agora
        from objetivas o
        left join respostas_obj r on r.objetiva_id = o.id
        left join ultimo_obj u on u.objetiva_id = o.id
        group by o.tema order by min(o.id)`
    ]);
    const total = linhas.length ? linhas[0].total : 0;
    json(res, 200, { total, itens: linhas.map(({ total: _t, ...q }) => q), temas });
  } catch (e) {
    falha(res, e);
  }
}
