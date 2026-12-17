// GET  /api/imagem-tema?materia=X               -> lista {id, tema, nome, mime, criada_em}[] de TODAS as pastas da matéria
//                                                    (o cliente agrupa por "tema", que é o id do nó da taxonomia)
// GET  /api/imagem-tema?materia=X&tema=Y         -> lista só dessa pasta
// GET  /api/imagem-tema?id=123                   -> serve a imagem (bytes), pra usar direto num <img src="...">
// POST /api/imagem-tema { materia, tema, nome, mime, dados (base64, sem o prefixo "data:...;base64,") } -> cola uma imagem nova
// PATCH /api/imagem-tema?id=123 { nome }          -> renomeia uma imagem já colada
// DELETE /api/imagem-tema?id=123                 -> apaga uma imagem colada
//
// Imagem colada pelo usuário numa pasta da Stamina (Ctrl+V/arquivo de um card ou print), com nome próprio —
// ver ST_IMG/renderStTree() no index.html. Limite de tamanho: 4 MB em base64 (~3 MB de imagem).
import { sql, json, semBanco, falha } from './_db.js';

const MATERIA_VALIDA = /^[a-z-]{2,40}$/;
const MIME_VALIDO = /^image\/(png|jpeg|jpg|webp|gif)$/;
const TAMANHO_MAX_B64 = 4 * 1024 * 1024;

export default async function handler(req, res) {
  if (!sql) return semBanco(res);
  try {
    if (req.method === 'GET') {
      const { id, materia, tema } = req.query || {};
      if (id) {
        const [img] = await sql`select mime, dados from imagens_tema where id = ${Number(id) || 0}`;
        if (!img) return json(res, 404, { erro: 'Imagem não encontrada.' });
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Content-Type', img.mime);
        return res.status(200).send(Buffer.from(img.dados, 'base64'));
      }
      const m = String(materia || '');
      if (!MATERIA_VALIDA.test(m)) return json(res, 400, { erro: 'Envie materia (e tema, opcional), ou id.' });
      const t = String(tema || '').trim();
      const itens = t
        ? await sql`select id, tema, nome, mime, criada_em from imagens_tema where materia = ${m} and tema = ${t} order by criada_em`
        : await sql`select id, tema, nome, mime, criada_em from imagens_tema where materia = ${m} order by criada_em`;
      return json(res, 200, { itens });
    }
    if (req.method === 'POST') {
      const { materia, tema, nome, mime, dados } = req.body || {};
      const m = String(materia || ''), t = String(tema || '').trim(), n = String(nome || '').trim(), d = String(dados || '');
      if (!MATERIA_VALIDA.test(m) || !t || t.length > 100) return json(res, 400, { erro: 'Envie materia e tema válidos.' });
      if (!n || n.length > 120) return json(res, 400, { erro: 'Envie um nome para a imagem (até 120 caracteres).' });
      if (!MIME_VALIDO.test(String(mime || ''))) return json(res, 400, { erro: 'Formato de imagem não aceito (use PNG, JPEG, WEBP ou GIF).' });
      if (!d || d.length > TAMANHO_MAX_B64) return json(res, 400, { erro: 'Imagem vazia ou grande demais (máximo ~3 MB).' });
      const existeMateria = await sql`select 1 from materias where slug = ${m}`;
      if (!existeMateria.length) return json(res, 400, { erro: 'Matéria não encontrada.' });
      const [item] = await sql`
        insert into imagens_tema (materia, tema, nome, mime, dados)
        values (${m}, ${t}, ${n}, ${mime}, ${d})
        returning id, tema, nome, mime, criada_em`;
      return json(res, 200, { item });
    }
    if (req.method === 'PATCH') {
      const { id } = req.query || {};
      const { nome } = req.body || {};
      const n = String(nome || '').trim();
      if (!id) return json(res, 400, { erro: 'Envie o id da imagem.' });
      if (!n || n.length > 120) return json(res, 400, { erro: 'Envie um nome válido (até 120 caracteres).' });
      const [item] = await sql`update imagens_tema set nome = ${n} where id = ${Number(id) || 0} returning id, tema, nome, mime, criada_em`;
      if (!item) return json(res, 404, { erro: 'Imagem não encontrada.' });
      return json(res, 200, { item });
    }
    if (req.method === 'DELETE') {
      const { id } = req.query || {};
      if (!id) return json(res, 400, { erro: 'Envie o id da imagem.' });
      await sql`delete from imagens_tema where id = ${Number(id) || 0}`;
      return json(res, 200, { ok: true });
    }
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return json(res, 405, { erro: 'Use GET, POST, PATCH ou DELETE.' });
  } catch (e) {
    return falha(res, e);
  }
}
