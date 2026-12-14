// POST /api/resetar  { "confirmar": "APAGAR", "escopo": "simulado" | "stamina", "votos": true|false, "materia": "<slug>" }
// Zera um modo de cada vez; o outro fica intacto. Nunca apaga questões.
//   simulado: apaga os simulados entregues e as respostas Certo/Errado (o roadmap recomeça); com "votos",
//             também os votos Fácil/Difícil e as marcas de gabarito suspeito do Certo/Errado.
//   stamina:  apaga as respostas da Stamina (de uma matéria, se vier "materia", ou de todas); com "votos",
//             também os votos (Fácil/Difícil/Chutei) e as marcas de Excluir dessas perguntas.
// Sem login, por escolha do usuário: quem tiver o endereço do site também consegue chamar esta rota.
import { sql, json, semBanco, falha, metodo } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { confirmar, escopo, votos, materia } = req.body || {};
  if (confirmar !== 'APAGAR') return json(res, 400, { erro: 'Para resetar, envie confirmar: "APAGAR".' });
  if (escopo !== 'simulado' && escopo !== 'stamina') return json(res, 400, { erro: 'Diga o que resetar: escopo "simulado" ou "stamina".' });
  try {
    if (escopo === 'simulado') {
      const [r] = await sql`select (select count(*) from respostas)::int as respostas, (select count(*) from simulados)::int as simulados,
                                   (select count(*) from votos)::int as votos`;
      await sql`delete from simulado_itens`;
      await sql`delete from simulados`;
      await sql`delete from respostas`;
      if (votos === true) await sql`delete from votos`;
      return json(res, 200, { escopo, respostas_apagadas: r.respostas, simulados_apagados: r.simulados, votos_apagados: votos === true ? r.votos : 0 });
    }
    const m = typeof materia === 'string' && /^[a-z-]{2,40}$/.test(materia) ? materia : null;
    const [r] = await sql`
      select (select count(*) from respostas_obj x join objetivas o on o.id = x.objetiva_id where ${m}::text is null or o.materia = ${m}::text)::int as respostas,
             (select count(*) from votos_obj x join objetivas o on o.id = x.objetiva_id where ${m}::text is null or o.materia = ${m}::text)::int as votos`;
    await sql`delete from respostas_obj where objetiva_id in (select id from objetivas where ${m}::text is null or materia = ${m}::text)`;
    if (votos === true) await sql`delete from votos_obj where objetiva_id in (select id from objetivas where ${m}::text is null or materia = ${m}::text)`;
    json(res, 200, { escopo, materia: m, respostas_apagadas: r.respostas, simulados_apagados: 0, votos_apagados: votos === true ? r.votos : 0 });
  } catch (e) {
    falha(res, e);
  }
}
