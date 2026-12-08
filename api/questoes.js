// GET /api/questoes?aba=<slug|misto|erros>&seed=<texto>&offset=0&limite=20&instante=<da primeira página>
// Ordem da rodada: nunca respondidas, depois erradas por último, depois o resto;
// dentro de cada grupo, uma ordem embaralhada estável para a mesma seed.
// A primeira página devolve "instante"; as seguintes o reenviam e a ordem passa a considerar só as
// respostas dadas até ele, para a rodada não pular nem repetir questões.
import { sql, json, semBanco, falha, metodo, instante } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'GET')) return;
  if (!sql) return semBanco(res);
  const aba = String(req.query.aba || 'misto').slice(0, 40);
  const seed = String(req.query.seed || '0').slice(0, 40);
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const limite = Math.min(50, Math.max(1, parseInt(req.query.limite, 10) || 20));
  const inst = instante(req.query.instante);
  try {
    const agora = inst || (await sql`select now()::text as agora`)[0].agora;
    const linhas = await sql`
      with u as (
        select distinct on (questao_id) questao_id, acertou
        from respostas
        where respondida_em <= ${agora}::timestamptz
        order by questao_id, respondida_em desc)
      select q.id, q.materia, m.nome as materia_nome, q.tema, q.ref, q.texto, q.enunciado,
             q.gabarito, q.mecanica, q.explicacao,
             u.acertou as ultimo_acerto, v.dificuldade, coalesce(v.suspeito, false) as suspeito,
             count(*) over ()::int as total
      from questoes q
      join materias m on m.slug = q.materia
      left join u on u.questao_id = q.id
      left join votos v on v.questao_id = q.id
      where ${aba}::text = 'misto'
         or (${aba}::text = 'erros' and u.acertou = false)
         or q.materia = ${aba}::text
      order by case when u.questao_id is null then 0 when u.acertou = false then 1 else 2 end,
               md5(q.id || ${seed}::text)
      offset ${offset}::int limit ${limite}::int`;
    const total = linhas.length ? linhas[0].total : 0;
    json(res, 200, { total, instante: agora, itens: linhas.map(({ total: _t, ...q }) => q) });
  } catch (e) {
    falha(res, e);
  }
}
