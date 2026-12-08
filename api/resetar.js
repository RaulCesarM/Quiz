// POST /api/resetar  { "confirmar": "APAGAR", "votos": true|false }
// Zera o desempenho: apaga todas as respostas (Certo/Errado e objetivas) e os simulados e, se "votos" for true, também os votos
// Fácil/Difícil e as marcas de gabarito suspeito das duas seções. Nunca apaga questões.
// Sem login, por escolha do usuário: quem tiver o endereço do site também consegue chamar esta rota.
import { sql, json, semBanco, falha, metodo } from './_db.js';

export default async function handler(req, res) {
  if (!metodo(req, res, 'POST')) return;
  if (!sql) return semBanco(res);
  const { confirmar, votos } = req.body || {};
  if (confirmar !== 'APAGAR') return json(res, 400, { erro: 'Para resetar, envie confirmar: "APAGAR".' });
  try {
    const [r] = await sql`select (select count(*) from respostas)::int + (select count(*) from respostas_obj)::int as n`;
    await sql`delete from respostas`;
    await sql`delete from respostas_obj`;
    const [s] = await sql`select count(*)::int as n from simulados`;
    await sql`delete from simulado_itens`;
    await sql`delete from simulados`;
    let v = 0;
    if (votos === true) {
      const [x] = await sql`select (select count(*) from votos)::int + (select count(*) from votos_obj)::int as n`;
      await sql`delete from votos`;
      await sql`delete from votos_obj`;
      v = x.n;
    }
    json(res, 200, { respostas_apagadas: r.n, simulados_apagados: s.n, votos_apagados: v });
  } catch (e) {
    falha(res, e);
  }
}
