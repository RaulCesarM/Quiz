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
console.log(`[site] public/ montada: index.html, ${arquivos.length} arquivos de questões e ${objetivas.length} da Stamina.`);
