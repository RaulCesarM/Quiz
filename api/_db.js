// Conexão com o Postgres (Neon) e respostas padronizadas da API.
// Arquivos que começam com _ não viram rota na Vercel.
import { neon } from '@neondatabase/serverless';

// A integração da Neon pela Vercel cria DATABASE_URL nas variáveis de ambiente.
// O endereço do banco nunca vai no código nem no GitHub.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.STORAGE_URL;
export const sql = url ? neon(url) : null;

export function json(res, status, corpo) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(corpo);
}

export function semBanco(res) {
  return json(res, 503, { erro: 'Banco não configurado: crie o banco pela Vercel (Storage) e rode db/schema.sql.' });
}

export function falha(res, e) {
  console.error(e);
  return json(res, 500, { erro: 'Falha ao consultar o banco.' });
}

export function metodo(req, res, permitido) {
  if (req.method === permitido) return true;
  res.setHeader('Allow', permitido);
  json(res, 405, { erro: `Use ${permitido}.` });
  return false;
}

export const ID_VALIDO = /^[a-z]{3}-\d{4}$/;

// Instante em que a rodada começou. As páginas seguintes ordenam usando só as respostas dadas até ele;
// assim, responder no meio da rodada não faz a próxima página pular nem repetir questões.
const INSTANTE = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d{1,6})?([+-]\d{2}(:?\d{2})?|Z)?$/;
export function instante(v) {
  const s = String(v || '');
  return INSTANTE.test(s) ? s : null;
}
