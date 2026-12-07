# Simulado PRF

Site pessoal de itens Certo/Errado no estilo Cebraspe, separados pelas matérias do edital da PRF. O menu tem **Questões**, **Cartão-resposta** e **Desempenho**. No fim do Desempenho há o botão **Resetar desempenho**, que zera as respostas (e, se você marcar, os votos) depois de uma confirmação. As questões nunca são apagadas.

## Como funciona

- **As questões moram no repositório**, em `questoes/*.json`. A cada `git push`, a Vercel publica o site e, durante a publicação, o script `ferramentas/sincronizar.mjs` atualiza o banco: cria as tabelas que faltarem, grava as questões novas e aplica as correções feitas nos arquivos. Ele nunca apaga questões, respostas nem votos.
- **Suas respostas e votos ficam no banco** (Postgres da Neon, ligado à Vercel). O histórico é o mesmo no celular e no computador.
- **Sem banco, o site continua funcionando:** ele lê os arquivos e guarda o histórico só no navegador. A linha abaixo do título mostra qual modo está ativo.

Não há nada para fazer pelo site: não existe tela de importação nem senha.

## Ligar o banco (uma vez só)

1. Na Vercel, abra o projeto → **Storage** → **Create Database** → **Neon** (plano Free) → conecte ao projeto, com **Custom Prefix** em branco. A Vercel cria a variável `DATABASE_URL` sozinha.
2. Faça `git push`. Na publicação, o script cria as tabelas e grava as questões. Cerca de um minuto depois, a linha abaixo do título diz “Conectado ao banco de dados”.

Rodar o `db/schema.sql` à mão não é mais necessário (o script faz isso), mas também não atrapalha.

O histórico que estiver só no navegador não é copiado para o banco.

## Pedir mais questões

1. Resolva, vote “Fácil” ou “Difícil” e marque “Gabarito suspeito” quando algo não bater.
2. Em **Desempenho**, toque em **Copiar desempenho** e cole no chat do Claude.
3. O Claude acrescenta o lote aos arquivos de `questoes/` (40% para temas que você errou ou votou difícil, 10% para os votados fácil e 50% pelo padrão da banca).
4. Você faz `git add .`, `git commit -m "lote novo"` e `git push`. Pronto: a publicação grava o lote no banco.

## Se a publicação falhar

O site continua na versão anterior. Abra a publicação na Vercel (**Deployments** → a última, com status de erro) e veja as linhas que começam com `[banco]`:

- “Questões com problema; nada foi gravado”: algum item dos arquivos está incompleto. A mensagem diz qual.
- “Falha ao sincronizar”: o banco não respondeu. Tente publicar de novo mais tarde (na Vercel, **Redeploy**).

## Segurança

- O endereço do banco fica só nas variáveis de ambiente da Vercel. Nunca coloque no código, no GitHub nem em prints.
- Responder, votar e resetar não pedem senha, por escolha sua (uso pessoal, sem compartilhar o endereço). Quem tiver o endereço do site pode responder questões em seu nome e até zerar seu histórico.
- A API não tem nenhuma rota que altere ou apague questões: elas só mudam pelos arquivos do repositório.
- Só a publicação de produção mexe no banco; publicações de teste (preview) não.

## Estrutura

- `index.html`: o site inteiro (HTML, CSS e JS).
- `api/`: funções da Vercel (`materias`, `questoes`, `responder`, `votar`, `desempenho`, `resetar`).
- `vercel.json`: a cada publicação, monta a pasta `public/` (só `index.html` e `questoes/`, que é o que fica visível na internet) e roda a sincronização do banco; também faz a API rodar em São Paulo (`gru1`), na mesma região do banco.
- `db/schema.sql`: tabelas `materias`, `questoes`, `respostas` e `votos`.
- `questoes/`: um JSON por matéria e o `indice.json`. É a fonte das questões.
- `ferramentas/`: `montar-site.mjs` (monta a pasta `public/` na publicação; ela não vai para o Git), `sincronizar.mjs` (atualiza o banco na publicação), `indexar.py` (valida os arquivos e refaz o índice) e `acrescentar.py` (junta um lote novo aos arquivos, sem apagar nada) e `repetidos.py` (aponta itens de um lote novo parecidos demais com os que já existem).
- `skills/`: as regras do projeto (`simulado-prf`) e os padrões da banca (`padroes-cebraspe`).

## Testar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos. Use a extensão Live Server do VS Code (modo sem banco) ou o próprio endereço da Vercel.
