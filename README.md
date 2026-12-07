# Simulado PRF

Site pessoal de itens Certo/Errado no estilo Cebraspe, separados pelas matérias do edital da PRF. O menu tem **Questões**, **Cartão-resposta** e **Desempenho**. A tela **Importar** só aparece no menu enquanto o banco está vazio; depois da carga inicial, ela fica no botão **Importar lote novo**, no fim do Desempenho.

O site funciona de dois jeitos e escolhe sozinho:

- **Com banco** (recomendado): questões, respostas e votos ficam num Postgres ligado à Vercel. O histórico é o mesmo no celular e no computador.
- **Sem banco**: lê os arquivos `questoes/*.json` e guarda o histórico só no navegador. É o que acontece antes de você configurar o banco.

A linha abaixo do título mostra qual modo está ativo.

## Ligar o banco (uma vez só)

1. **Suba os arquivos novos** (`api/`, `db/`, `package.json`, `.gitignore`) com `git add .`, `git commit` e `git push`.
2. **Crie o banco pela Vercel:** abra o projeto Quiz → aba **Storage** → **Create Database** → escolha **Neon** (Postgres) no plano gratuito → conecte ao projeto. A Vercel cria sozinha a variável `DATABASE_URL`.
3. **Crie as tabelas:** no banco recém-criado, abra o **SQL Editor** da Neon, cole o conteúdo de `db/schema.sql` e rode. Pode rodar de novo sem problema: o script não apaga nada.
4. **Crie a chave de importação:** no projeto da Vercel → **Settings** → **Environment Variables** → adicione `ADMIN_KEY` com uma senha longa que só você saiba. Depois faça um **Redeploy** para as variáveis valerem.
5. **Carga inicial:** abra o site. Enquanto o banco estiver vazio, a tela de Questões mostra o botão **Fazer a carga inicial**. Toque nele, digite a chave e clique em **Carga inicial**. As 716 questões entram no banco e o Importar sai do menu.

Pronto: a linha abaixo do título passa a dizer “Conectado ao banco de dados”.

O histórico que estiver só no navegador não é copiado para o banco.

## Segurança

- O endereço do banco (`DATABASE_URL`) e a `ADMIN_KEY` ficam só nas variáveis de ambiente da Vercel. Nunca coloque esses valores no código nem no GitHub; o `.gitignore` já bloqueia arquivos `.env`.
- Responder e votar não pedem senha, por escolha sua (uso pessoal, sem compartilhar o endereço). Quem tiver o endereço do site pode responder questões em seu nome.
- Importar exige a `ADMIN_KEY`. A API não tem nenhuma rota para alterar ou apagar questões.

## Pedir mais questões

1. Resolva, vote “Fácil” ou “Difícil” e marque “Gabarito suspeito” quando algo não bater.
2. Em **Desempenho**, toque em **Copiar desempenho** e cole no chat do Claude.
3. Peça ao Claude o próximo lote. A mistura é: 40% para temas que você errou ou votou difícil, 10% para temas votados fácil e 50% pelo padrão da banca.
4. O lote chega em `novos/<matéria>.json`. No fim do **Desempenho**, toque em **Importar lote novo** e escolha esses arquivos. Questões novas nunca apagam as antigas.

## Estrutura

- `index.html`: o site inteiro (HTML, CSS e JS).
- `api/`: funções da Vercel (`materias`, `questoes`, `responder`, `votar`, `desempenho`, `importar`).
- `db/schema.sql`: tabelas `materias`, `questoes`, `respostas` e `votos`.
- `vercel.json`: faz as funções da API rodarem em São Paulo (`gru1`), na mesma região do banco.
- `questoes/`: um JSON por matéria e o `indice.json`, usados na carga inicial e no modo sem banco.
- `ferramentas/`: `indexar.py` (valida o banco de arquivos e refaz o índice) e `acrescentar.py` (junta um lote novo aos arquivos, sem apagar nada).
- `skills/`: as regras do projeto (`simulado-prf`) e os padrões da banca (`padroes-cebraspe`).

## Testar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos. Use a extensão Live Server do VS Code (modo sem banco) ou o próprio endereço da Vercel.
