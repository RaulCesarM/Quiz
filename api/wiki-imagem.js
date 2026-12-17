// GET  /api/wiki-imagem?materia=X&tema=Y        -> lista {id, mime, criada_em}[] (sem os dados, pra ficar leve)
// GET  /api/wiki-imagem?id=123                   -> serve a imagem (bytes), pra usar direto num <img src="...">
// POST /api/wiki-imagem { materia, tema, mime, dados (base64, sem o prefixo "data:...;base64,") } -> cola uma imagem nova
// DELETE /api/wiki-imagem?id=123                 -> apaga uma imagem colada
//
// Imagem colada pelo usuário na Wiki (Ctrl+V de um card/print), por matéria/tema — ver renderWiki() no index.html.
// Limite de tamanho: 4 MB em base64 (~3 MB de imagem), checado tanto aqui quanto no cliente antes de enviar.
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
        const [img] = await sql`select mime, dados from wiki_imagens where id = ${Number(id) || 0}`;
        if (!img) return json(res, 404, { erro: 'Imagem não encontrada.' });
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Content-Type', img.mime);
        return res.status(200).send(Buffer.from(img.dados, 'base64'));
      }
      const m = String(materia || ''), t = String(tema || '').trim();
      if (!MATERIA_VALIDA.test(m) || !t) return json(res, 400, { erro: 'Envie materia e tema, ou id.' });
      const itens = await sql`
        select id, mime, criada_em from wiki_imagens
        where materia = ${m} and tema = ${t}
        order by criada_em`;
      return json(res, 200, { itens });
    }
    if (req.method === 'POST') {
      const { materia, tema, mime, dados } = req.body || {};
      const m = String(materia || ''), t = String(tema || '').trim(), d = String(dados || '');
      if (!MATERIA_VALIDA.test(m) || !t || t.length > 100) return json(res, 400, { erro: 'Envie materia e tema válidos.' });
      if (!MIME_VALIDO.test(String(mime || ''))) return json(res, 400, { erro: 'Formato de imagem não aceito (use PNG, JPEG, WEBP ou GIF).' });
      if (!d || d.length > TAMANHO_MAX_B64) return json(res, 400, { erro: 'Imagem vazia ou grande demais (máximo ~3 MB).' });
      const existeMateria = await sql`select 1 from materias where slug = ${m}`;
      if (!existeMateria.length) return json(res, 400, { erro: 'Matéria não encontrada.' });
      const [item] = await sql`
        insert into wiki_imagens (materia, tema, mime, dados)
        values (${m}, ${t}, ${mime}, ${d})
        returning id, mime, criada_em`;
      return json(res, 200, { item });
    }
    if (req.method === 'DELETE') {
      const { id } = req.query || {};
      if (!id) return json(res, 400, { erro: 'Envie o id da imagem.' });
      await sql`delete from wiki_imagens where id = ${Number(id) || 0}`;
      return json(res, 200, { ok: true });
    }
    res.setHeader('Allow', 'GET, POST, DELETE');
    return json(res, 405, { erro: 'Use GET, POST ou DELETE.' });
  } catch (e) {
    return falha(res, e);
  }
}
