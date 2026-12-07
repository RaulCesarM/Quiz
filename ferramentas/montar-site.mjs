// Monta a pasta public/ que a Vercel publica: só o site e as questões.
// Roda a cada publicação (buildCommand do vercel.json), antes da sincronização do banco.
// Ferramentas, skills, schema e README ficam fora do site publicado.
import { mkdir, cp, readdir } from 'node:fs/promises';

const raiz = new URL('..', import.meta.url), destino = new URL('public/', raiz);
await mkdir(new URL('questoes/', destino), { recursive: true });
await cp(new URL('index.html', raiz), new URL('index.html', destino));
const arquivos = (await readdir(new URL('questoes/', raiz))).filter(n => n.endsWith('.json'));
for (const n of arquivos) await cp(new URL('questoes/' + n, raiz), new URL('questoes/' + n, destino));
console.log(`[site] public/ montada: index.html e ${arquivos.length} arquivos de questões.`);
