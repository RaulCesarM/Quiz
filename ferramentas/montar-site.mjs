// Monta a pasta public/ que a Vercel publica: só o site e as questões (Certo/Errado e objetivas).
// Roda a cada publicação (buildCommand do vercel.json), antes da sincronização do banco.
// Ferramentas, skills, schema e README ficam fora do site publicado.
import { mkdir, cp, readdir } from 'node:fs/promises';

const raiz = new URL('..', import.meta.url), destino = new URL('public/', raiz);
await mkdir(new URL('questoes/', destino), { recursive: true });
await cp(new URL('index.html', raiz), new URL('index.html', destino));
await cp(new URL('css/', raiz), new URL('css/', destino), { recursive: true });
const arquivos = (await readdir(new URL('questoes/', raiz))).filter(n => n.endsWith('.json'));
for (const n of arquivos) await cp(new URL('questoes/' + n, raiz), new URL('questoes/' + n, destino));
let objetivas = [];
try { objetivas = (await readdir(new URL('objetivas/', raiz))).filter(n => n.endsWith('.json')); } catch { /* pasta opcional */ }
if (objetivas.length) await mkdir(new URL('objetivas/', destino), { recursive: true });
for (const n of objetivas) await cp(new URL('objetivas/' + n, raiz), new URL('objetivas/' + n, destino));

// Imagens estáticas das fichas (ex.: imagens/transito/TRA-001.jpg) e textos de apoio (ex.: artigos do CTB)
// também precisam ir pro public/, senão funcionam só no servidor local (que aponta pra raiz do projeto)
// e quebram na Vercel (que só publica o que está dentro de public/).
let imagensOk = false, dadosOk = false;
try { await cp(new URL('imagens/', raiz), new URL('imagens/', destino), { recursive: true }); imagensOk = true; } catch { /* pasta opcional */ }
try { await cp(new URL('dados/', raiz), new URL('dados/', destino), { recursive: true }); dadosOk = true; } catch { /* pasta opcional */ }

console.log(`[site] public/ montada: index.html, ${arquivos.length} arquivos de questões, ${objetivas.length} da Stamina, imagens: ${imagensOk ? 'sim' : 'nao encontradas'}, dados: ${dadosOk ? 'sim' : 'nao encontrados'}.`);
