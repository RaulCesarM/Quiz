# Simulado PRF

Site pessoal de estudo para a PRF, feito para celular e computador. O menu superior tem quatro áreas:

- **Stamina:** questões rápidas de múltipla escolha com uma árvore de matérias e assuntos. Depois de responder, você pode marcar **Fácil**, **Difícil** ou **Dominado**. Os temas dominados ficam verdes na pasta e no Roadmap.
- **Desempenho:** acompanhamento separado da Stamina e dos simulados.
- **Simulado:** prova completa (120 itens), por bloco, matéria (20 itens) ou **Refazer meus erros**. O modo prova oferece Certo, Errado ou em branco, cronômetro e cartão-resposta; a correção aparece só no fim.
- **Roadmap:** trilha por matéria, com opção de acrescentar assuntos e grupos. Os assuntos dominados ficam verdes. A projeção da nota de prova continua disponível nesta tela.

As questões nunca são apagadas.

## Roadmap

O Roadmap principal acompanha cada matéria com os temas existentes nos arquivos de questões e da Stamina. Você pode acrescentar assuntos e agrupá-los. Marcar **Dominado** na Stamina ou no Roadmap colore o assunto de verde nos dois lugares. A lista inicial é editável e pode ser complementada conforme seu plano de estudos.

A tela também mantém a projeção da nota na prova (120 itens, pontos líquidos: certas menos erradas), calculada a partir dos últimos itens de simulado de cada matéria, 2,5 vezes o peso dela na prova, até 300 no total. Cada matéria pesa como na PRF 2021: Português 18, Inglês 8, Informática 7, Raciocínio 6, Ética 6, Física 5 e Geopolítica 5 no Bloco I (55); Trânsito 30 no Bloco II; Administrativo 7, Constitucional 7, Leg. Especial 6, Penal 5, Processo Penal 5 e Direitos Humanos 5 no Bloco III (35). Uma matéria sem dados entra com a média das outras do mesmo bloco; um bloco sem nenhum simulado deixa você sem nível.

| Nível | Regra |
|---|---|
| 0 · Começo | abaixo de algum mínimo |
| 1 · Fora da eliminação | pelo menos 15 no Bloco I, 10 no II, 10 no III e 50 no total (mínimos do edital de 2021) |
| 2 · Zona de corte | 73 ou mais (nota do último aprovado da ampla concorrência em 2021) |
| 3 · Com folga | cada bloco na meta: 39 no I, 21 no II e 25 no III (85 no total) |
| 4 · Topo | 100 ou mais (o primeiro colocado de 2021 fez 101) |

O cartão “próximo passo” diz quantos pontos faltam, qual bloco está mais longe e quais matérias rendem mais; o botão abre um simulado dessa matéria.

## Como funciona

- **As questões moram no repositório**, em `questoes/*.json`. A cada `git push`, a Vercel publica o site e, durante a publicação, o script `ferramentas/sincronizar.mjs` atualiza o banco: cria as tabelas que faltarem, grava as questões novas e aplica as correções feitas nos arquivos. Ele nunca apaga questões, respostas nem votos.
- **Suas respostas e votos ficam no banco** (Postgres da Neon, ligado à Vercel). O histórico é o mesmo no celular e no computador.
- **Sem banco, o site continua funcionando:** ele lê os arquivos e guarda o histórico só no navegador. O rodapé do Início mostra qual modo está ativo.
- **Um simulado em andamento fica guardado no aparelho** onde você começou: dá para fechar e continuar depois. Depois de entregue, ele vai para o banco.

Não há nada para fazer pelo site: não existe tela de importação nem senha.

## Ligar o banco (uma vez só)

1. Na Vercel, abra o projeto → **Storage** → **Create Database** → **Neon** (plano Free) → conecte ao projeto, com **Custom Prefix** em branco. A Vercel cria a variável `DATABASE_URL` sozinha.
2. Faça `git push`. Na publicação, o script cria as tabelas e grava as questões. Cerca de um minuto depois, o rodapé do Início diz “Conectado ao banco”.

Rodar o `db/schema.sql` à mão não é mais necessário (o script faz isso), mas também não atrapalha.

O histórico que estiver só no navegador não é copiado para o banco.

## Stamina diária

Treino rápido em múltipla escolha, fora do padrão Cebraspe: uma questão por tela e correção na hora. Português tem 200 questões, incluindo 50 novas sobre classes de palavras e 50 sobre outros tópicos, com mais peso em verbos e orações, e também figuras de linguagem, termos da oração, classes de palavras, concordância, regência e crase, pontuação, colocação pronominal, semântica e ortografia. As outras 13 matérias começam com 5 questões cada, com os mesmos temas do Certo/Errado delas; os próximos lotes crescem conforme o seu desempenho.

- Escolha a **Matéria** (ou **Todas misturadas**) e o **Tema**.
- **10 segundos por pergunta:** uma barra verde fina enche em 10 segundos; sem resposta, a pergunta é pulada e volta numa próxima rodada (pulada não conta como erro). O tempo só corre com o app aberto na tela da Stamina e pode ser desligado na caixa logo abaixo dos seletores.
- **Uma explicação só, bem explicada:** a mesma para quem acertou e quem errou. Muda só a primeira linha, “Isso! A resposta é D.” em verde ou “Errou! A resposta é D.” em vermelho, e a borda fraquinha da caixa, verde ou vermelha. Depois vêm a **Explicação** (a regra, o caso da pergunta e por que as alternativas que confundem não servem), o **Exemplo 1**, o **Exemplo 2** e o **Macete**, com esses nomes em azul.
- **Errou? A pergunta volta** três perguntas depois, marcada como Revisão, para você tentar de novo com a explicação fresca.

- Não há limite: responda quantas quiser. A meta de 10 por dia só conta para a sequência de dias; o Início mostra quantas você fez hoje e há quantos dias seguidos bate a meta.
- **Desempenho da Stamina:**
  - semana atual comparada com a anterior e três números: hoje, dias seguidos e acerto geral;
  - gráfico do progresso por semana (8), mês (6) ou dia (14), com certas e erradas e o % de acerto de cada período;
  - **Fácil × Difícil**, com os temas mais difíceis;
  - **O que vai para o simulado**;
  - **Por matéria**, com acerto, votos e o botão **Treinar**;
  - a lista de **Temas** de cada matéria, com acerto, votos, erros para revisar e o botão **Treinar**;
  - **Resetar desempenho da Stamina**, de uma matéria ou de todas.
- O seletor **Tema** escolhe um tema só, **Meus erros** (as que você errou da última vez) ou **Difíceis** (as que você votou como difíceis).
- Depois de responder, vote **Fácil** ou **Difícil** (e marque **Gabarito suspeito** se a resposta parecer errada). Os votos ficam no banco, como os do Certo/Errado.
- Ordem de cada rodada: as que você nunca respondeu, depois as que errou da última vez, depois as votadas Difícil, depois o resto e, por último, as votadas Fácil.
- No computador: teclas A a D (ou 1 a 4) respondem e Enter passa para a próxima.
- Respostas e votos entram no painel de Desempenho e no **Copiar desempenho**.
- **A Stamina guia o simulado.** Em cada matéria, os três temas mais fracos da Stamina (erros para revisar e votos Difícil contam a favor, votos Fácil contra) fazem os itens Certo/Errado da mesma matéria e do mesmo tema entrarem primeiro nos simulados. Em Português os nomes mudam: Verbos puxa Tempos e modos verbais, Vozes verbais e Concordância verbal; Regência e crase puxa Regência e Crase (a tabela completa está na skill do projeto). A aba Resolver avisa, em cada bloco, quais temas estão em foco.
- Para ganhar mais questões, cole o **Copiar desempenho** (Simulado › Desempenho › Ver tudo) no chat do Claude. Ele leva a semana, o mês, os temas e o foco da Stamina; o próximo lote de Certo/Errado reforça esses temas. A próxima bateria da Stamina é montada assim: 60% para os temas com mais erros e votos Difícil (retomando o ponto exato das questões que você marcou), 10% para os temas votados Fácil e 30% para os outros temas. As questões entram em `objetivas/<matéria>.json` e no banco no próximo `git push`.

## Pedir mais questões

1. Resolva, vote “Fácil” ou “Difícil” e marque “Gabarito suspeito” quando algo não bater.
2. Em **Desempenho**, toque em **Copiar desempenho** e cole no chat do Claude.
3. O Claude acrescenta o lote aos arquivos de `questoes/` (40% para temas que você errou ou votou difícil, 10% para os votados fácil e 50% pelo padrão da banca). Na Stamina, que é treino, a conta é 60/10/30 (veja acima).
4. Você faz `git add .`, `git commit -m "lote novo"` e `git push`. Pronto: a publicação grava o lote no banco.

## Se a publicação falhar

O site continua na versão anterior. Abra a publicação na Vercel (**Deployments** → a última, com status de erro) e veja as linhas que começam com `[banco]`:

- “Questões com problema; nada foi gravado”: algum item dos arquivos está incompleto (na Stamina, por exemplo, falta a explicação, um dos dois exemplos ou o macete, ou o arquivo não tem o nome de uma matéria). A mensagem diz qual.
- “Falha ao sincronizar”: o banco não respondeu. Tente publicar de novo mais tarde (na Vercel, **Redeploy**).

## Resetar

São dois resets separados, cada um com confirmação. Nenhum apaga questões.

- **Resetar desempenho do simulado** (Simulado › Desempenho › Ver tudo): apaga os simulados entregues e as respostas Certo/Errado. Não mexe na Stamina.
- **Resetar desempenho da Stamina** (Stamina › Desempenho): apaga as respostas da Stamina de uma matéria ou de todas. Não mexe nos simulados.
- Nos dois, os votos Fácil/Difícil e as marcas de gabarito suspeito só são apagados se você marcar a caixa.

## Segurança

- O endereço do banco fica só nas variáveis de ambiente da Vercel. Nunca coloque no código, no GitHub nem em prints.
- Responder, votar e resetar não pedem senha, por escolha sua (uso pessoal, sem compartilhar o endereço). Quem tiver o endereço do site pode responder questões em seu nome e até zerar seu histórico.
- A API não tem nenhuma rota que altere ou apague questões: elas só mudam pelos arquivos do repositório.
- Só a publicação de produção mexe no banco; publicações de teste (preview) não.

## Simulado (modo prova)

- **Montagem:** a prova completa tem 120 itens, com cada matéria no seu peso. O simulado de um bloco usa os mesmos pesos, e o de uma matéria tem 20 itens.
- **Quais itens entram:** primeiro os que você nunca respondeu, depois os que errou, depois o resto. Em Português, cerca de 72% dos itens vêm de textos-base, como na prova (13 de 18 em 2021), e os itens do mesmo texto ficam juntos.
- **Tempo:** 2 minutos e 15 segundos por item (4h30 para 120). O cronômetro só informa: nada é entregue sozinho.
- **Resultado:** nota líquida, certas, erradas e brancos e a situação de cada bloco diante do mínimo. Na prova completa, também diz em que nível você ficaria.
- **Correção:** primeiro os erros e brancos, com a explicação completa. Ali mesmo você vota Fácil, Difícil ou Gabarito suspeito, como antes.
- **O que fica gravado:** cada entrega vira um registro em `simulados` e `simulado_itens`. As respostas Certo/Errado também entram em `respostas`, para Meus erros e para os temas do desempenho.

## Estrutura

- `index.html`: o site inteiro (HTML, CSS e JS).
  - `api/`: funções da Vercel (10 de 12 no plano Hobby): `simulados` (monta, entrega e lista os simulados), `materias`, `votar`, `desempenho`, `resetar`, `objetivas`, `responder-objetiva`, `roadmap` (domínio e assuntos pessoais), e `questoes` e `responder` (da tela antiga de questões, sem uso na tela nova).
- `objetivas/`: as questões da Stamina, um JSON por matéria, com o mesmo nome do arquivo da matéria em `questoes/` (`portugues.json`, `transito.json`…).
- `vercel.json`: a cada publicação, monta a pasta `public/` (só `index.html`, `questoes/` e `objetivas/`, que é o que fica visível na internet) e roda a sincronização do banco; também faz a API rodar em São Paulo (`gru1`), na mesma região do banco.
  - `db/schema.sql`: tabelas `materias`, `questoes`, `respostas` e `votos` (Certo/Errado), `simulados` e `simulado_itens` (provas entregues), `objetivas`, `respostas_obj` e `votos_obj` (Stamina), e `roadmap_assuntos` (domínio e assuntos personalizados).
- `questoes/`: um JSON por matéria e o `indice.json`. É a fonte das questões.
- `ferramentas/`: `montar-site.mjs` (monta a pasta `public/` na publicação; ela não vai para o Git), `sincronizar.mjs` (atualiza o banco na publicação), `indexar.py` (valida os arquivos e refaz o índice) e `acrescentar.py` (junta um lote novo aos arquivos, sem apagar nada) e `repetidos.py` (aponta itens de um lote novo parecidos demais com os que já existem).
- `skills/`: as regras do projeto (`simulado-prf`) e os padrões da banca (`padroes-cebraspe`).

## Testar no computador

Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos. Use a extensão Live Server do VS Code (modo sem banco) ou o próprio endereço da Vercel.
