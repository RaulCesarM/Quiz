---
name: simulado-prf
description: Use ao criar, ampliar ou manter o Simulado PRF (site pessoal de itens Certo/Errado no estilo Cebraspe, em HTML/JS com questões em JSON), inclusive para gerar o próximo lote a partir do desempenho.json.
---

# Simulado PRF

Site pessoal de estudo para o concurso da Polícia Rodoviária Federal. O usuário estuda no celular Android, em dois modos: a **Stamina diária** (múltipla escolha de todas as matérias, rápida, para aprender) e o **Simulado PRF** (Certo/Errado no padrão Cebraspe, modo prova, nota só no fim), de onde sai o **roadmap** até passar com folga nos três blocos. O banco cresce em lotes: conforme ele resolve, geramos mais, guiados pelo que ele errou e pelo que votou como fácil ou difícil.

Para escrever os itens, siga também a skill **padroes-cebraspe** (mecânicas da banca, regras de redação, causas de anulação).

## Decisões já tomadas

- **Uso pessoal, custo zero.** Hospedagem no plano gratuito (Hobby) da Vercel, com o endereço `.vercel.app`; o plano é só para uso não comercial. Cloudflare Pages é a alternativa. Se um dia virar produto pago, a Vercel exige o plano Pro.
- **Banco de dados na Vercel (decidido em 2026-12-07).** Postgres da Neon, conectado pelo Marketplace da Vercel, com funções em `api/` (driver `@neondatabase/serverless`). Tabelas: `materias`, `questoes`, `respostas` (uma linha por tentativa), `votos` (um registro por questão) e a view `ultimo_resultado`. Questões, respostas e votos ficam no banco.
- **O repositório é a fonte das questões (decidido em 2026-12-07):** o usuário não quer fazer nada pelo site. A cada publicação de produção, o `buildCommand` do `vercel.json` roda `ferramentas/sincronizar.mjs`, que confere todos os arquivos (se algum item tiver problema, não grava nada e a publicação falha), cria as tabelas que faltarem a partir do `db/schema.sql` e faz upsert das questões: insere as novas e atualiza só as que mudaram nos arquivos. Nunca apaga questões, respostas nem votos. Publicações de preview não mexem no banco. Não existe tela de importação, senha de importação nem rota da API que altere questões.
- **Sem login, por escolha do usuário:** uso pessoal, endereço não compartilhado. Responder, votar e resetar são abertos; quem tiver o endereço pode até zerar o histórico (risco aceito pelo usuário).
- **Português objetivo (2026-12-08; desde a nova interface, é a Stamina diária):** menu à parte, pedido pelo usuário, que ainda tem dificuldade com verbos e orações. Múltipla escolha (quatro alternativas, A a D), sem compromisso com o estilo Cebraspe, focada em resposta rápida: uma questão por tela, correção imediata, explicação em camadas (veja “Explicação da Stamina”), botão Próxima, placar e sequência da rodada, temas em botões e Meus erros. Teclado: A–D ou 1–4 e Enter. Dados em `objetivas/<slug>.json` (desde 2026-12-08, um arquivo por matéria; a coluna `materia` de `objetivas` vem do nome do arquivo); tabelas `objetivas` e `respostas_obj` e view `ultimo_obj`; rotas `GET /api/objetivas?materia&tema&seed&offset&limite&instante` (`materia=todas` mistura; devolve também a estatística por matéria e tema e a contagem por dia) e `POST /api/responder-objetiva`. `/api/desempenho` traz `stamina_detalhe` (antes `portugues_objetivo`): tentativas, certas e por matéria e tema, com os temas de mais erros primeiro.
- **Votação no Português objetivo (2026-12-08):** o usuário treina por ele antes de ir aos simulados, então as novas baterias seguem os votos. Depois de responder aparecem botões de voto — veja a entrada de 2026-12-14 logo abaixo pelo formato atual (3 botões de qualidade da pergunta). Tabela `votos_obj` (um registro por questão); a rota é a mesma `POST /api/votar`, com `"tipo": "objetiva"` (sem o tipo, o voto vai para `votos`, do Certo/Errado; assim seguem 8 funções, de 12 no Hobby). Ordem da rodada: nunca respondidas, erradas da última vez, votadas 👎 Não curti, o resto, votadas 👍 Curti/❤️ Amei.
- **Botões da Stamina: 👍 Curti / 👎 Não curti / ❤️ Amei (2026-12-14).** O voto não é mais sobre a dificuldade da questão (entendeu/não entendeu) — é sobre a qualidade da pergunta em si, pra guiar o próximo lote. Não existe mais botão "Dominado" na linha de voto (o roadmap de pastas dominadas continua existindo no banco — `roadmap_assuntos`, `stamina_detalhe.temas_dominados`/`por_tema[].dominado` — mas, por enquanto, sem um controle na interface pra marcar isso: se o usuário pedir de volta, precisa de um lugar novo pra esse botão, fora da linha de voto por pergunta). Os três botões:
  - **👍 Curti:** gostei dessa pergunta, quero mais algumas desse estilo/nível (não muitas).
  - **❤️ Amei:** quero bastante desse estilo — sinal mais forte que Curti.
  - **👎 Não curti:** a pergunta não ficou boa (enunciado confuso, gabarito errado, deslocada do assunto) — é o sinal pra apagar: o Claude remove o item de `objetivas/<matéria>.json` e gera outro no lugar ao montar o próximo lote; o banco acompanha sozinho na publicação seguinte (`ferramentas/sincronizar.mjs` apaga do banco qualquer id de Stamina que tenha sumido do arquivo da sua matéria — único lugar do projeto que apaga questão; Certo/Errado nunca apaga). Diferente do antigo "Excluir", não precisa de confirmação na hora nem some da rotação imediatamente — a pergunta continua aparecendo normalmente até ser trocada no próximo lote.
  - Banco: `votos_obj.dificuldade` agora aceita `'g'` (Curti), `'a'` (Amei) ou `'n'` (Não curti) — reaproveita a coluna antiga de Fácil/Difícil do Certo/Errado, sem renomear (nunca apagamos nem renomeamos coluna). Não existe mais coluna de exclusão separada. `POST /api/votar` com `tipo: "objetiva"` recebe `{ dificuldade: "g"|"a"|"n"|null }`.
- **Ordem da rodada congelada (2026-12-08):** a ordem era recalculada a cada página e, como as respostas mudam o grupo de cada questão, a página seguinte pulava e repetia itens (num teste, 100 questões objetivas viraram 60 diferentes e 40 repetidas). Agora `/api/questoes` e `/api/objetivas` devolvem `instante` na primeira página e o site o reenvia nas seguintes; a ordem e o filtro Meus erros consideram só as respostas dadas até esse instante. O Português objetivo pede a rodada inteira de uma vez (`limite` até 500), porque os votos também mudam a ordem. No modo navegador, a ordem é calculada uma vez por rodada e guardada em memória.
- **Resetar desempenho (2026-12-07; separado em 2026-12-08, porque o usuário viu o reset do simulado zerar também a Stamina):** dois botões, cada um com confirmação, e nenhum apaga questões. Simulado › Desempenho › Ver tudo › **Resetar desempenho do simulado** apaga `simulados`, `simulado_itens` e `respostas` (Certo/Errado). Stamina › Desempenho › **Resetar desempenho da Stamina** apaga `respostas_obj` de uma matéria ou de todas. Os votos (`votos` ou `votos_obj`, do mesmo lado) só saem com a caixa marcada. Rota `POST /api/resetar` com `{"confirmar": "APAGAR", "escopo": "simulado"|"stamina", "votos": true|false, "materia": "<slug>"}` (`materia` só na Stamina; sem `escopo` válido, 400); no modo navegador, o mesmo no localStorage.
- **Modo sem banco continua funcionando:** se `/api` não responder, o site lê `questoes/*.json` e guarda o histórico no navegador (localStorage). Serve para o preview e para antes de o banco existir.
- **Segredos:** `DATABASE_URL` só nas variáveis de ambiente da Vercel, nunca no código, no GitHub nem em prints. O script de sincronização nunca escreve o endereço no log. Pela política da empresa do usuário, Claude escreve código e SQL e testa num Postgres descartável local, mas não acessa o banco, a API no ar nem o painel da Vercel/Neon, e não faz commit nem push: quem publica é o usuário (`git push`).
- **Nova interface (aprovada pelo usuário em 2026-12-08, a partir de um esboço em seis telas):** celular primeiro, menu de baixo com Início, Stamina e Simulado. Azul de impressão (#1f3fae) para o Simulado, laranja (#b45309) para a Stamina; IBM Plex Sans Condensed nos rótulos e Source Serif 4 nos enunciados. Escolhas que o usuário deixou para Claude: correção só no fim do simulado, meta de folga 85, base de 300 itens, Stamina de 10 perguntas por dia.
  - **Início:** cartão azul do roadmap (nível, pontos projetados, quanto falta), cartão da Stamina (perguntas de hoje, dias seguidos) e cartão do Simulado (último ou em andamento).
  - **Stamina diária:** a antiga seção Português objetivo, com faixa laranja e abas **Treinar** e **Desempenho**. Sem limite de perguntas (pedido do usuário em 2026-12-08: “tem dias que posso”); a meta de 10 por dia só alimenta a sequência de dias. O treino mostra o menu de baixo (pedido do usuário), a barra da meta de hoje, o placar da sessão e os seletores **Matéria** (as 14 e Todas misturadas; escolha guardada em `simulado-prf-st-materia`) e **Tema** (com Meus erros e Difíceis). A contagem por dia vem de `GET /api/objetivas` (campo `dias` com `n` e `c`, 400 dias, fuso de São Paulo).
  - **10 segundos por pergunta (pedido do usuário em 2026-12-08):** barra verde fina (`.cron`) que enche em 10 s; sem resposta, a pergunta é pulada (conta como pulada, não como erro, e volta numa próxima rodada porque continua sem resposta). Só corre com o app visível e na tela da Stamina. Pode ser desligado (caixa abaixo dos seletores, guardada em `simulado-prf-st-tempo`).
  - **Revisão na hora:** pergunta errada volta 3 perguntas depois (cópia marcada Revisão, só uma vez), para o usuário tentar de novo com a explicação fresca.
  - **Desempenho da Stamina (2026-12-08, botões de voto atualizados em 2026-12-14; para o usuário é “super importante”, porque define as questões do simulado):** semana atual × anterior; hoje, dias seguidos e acerto geral; colunas empilhadas (certas azul, erradas vermelho) por semanas (8, de segunda a domingo), meses (6) ou dias (14), com a contagem em cima e o % de acerto embaixo; kpi com ❤️ Amei × 👎 Não curti; “Acertos e erros por matéria”. Não tem mais os botões "Treinar" e "Resetar desempenho" no topo da página (o usuário não usava); treinar uma pasta/tema continua disponível pela barra lateral da Stamina. As respostas e votos ainda a caminho do banco são esperados antes de recarregar os números.
  - **Simulado › Resolver:** prova completa (120), simulado de um bloco, de uma matéria (20 itens) e Refazer meus erros (até 30). Só um simulado em andamento por vez, guardado no localStorage do aparelho (`simulado-prf-prova-v1`), com cronômetro informativo (2,25 min por item) e cartão-resposta que leva a qualquer item. Certo, Errado ou em branco; sem resposta na entrega vira branco. Teclado: C, E, B e setas.
  - **Resultado:** nota líquida, contas, situação de cada bloco diante do mínimo, nível equivalente (prova completa), correção com erros e brancos primeiro e voto Fácil/Difícil/Gabarito suspeito em cada item. Fica no localStorage (`simulado-prf-resultado-v1`).
  - **Roadmap:** escada de níveis, barra por bloco com mínimo e meta, e cartão de próximo passo com botão que abre o simulado da matéria que mais rende.
  - **Desempenho:** título com a evolução, três números (projetados, % de acerto, % em branco), colunas com a nota de cada simulado convertida para 120 (linhas do mínimo 50 e do corte 73), as três matérias que mais tiram pontos (com Treinar) e a linha da Stamina. Em “Ver tudo”: tabela das matérias na base, tabela por tema do Certo/Errado, painel da Stamina por tema, Copiar desempenho e Resetar desempenho do simulado. Nos gráficos, azul = certas (#3462d8 / escuro #6b8cff) e vermelho = erradas (#c8102e / escuro #f2475a), par validado para daltonismo.
- **Simulados no banco (2026-12-08):** tabelas `simulados` (tipo, alvo, itens, certas, erradas, brancos, duração) e `simulado_itens` (resposta C, E ou B). Uma função, `api/simulados.js` (9 de 12 no Hobby): `GET ?montar=<tipo>&alvo&seed` monta a prova; `POST` entrega e grava tudo num comando só (simulado, itens e respostas C/E em `respostas`); `GET` sem parâmetros devolve os últimos 60 simulados e até 3.000 itens compactos `[simulado, matéria, resposta, acertou]` para o roadmap, que é calculado no navegador. Pesos por matéria (PRF 2021): Português 18, Inglês 8, Informática 7, Raciocínio 6, Ética 6, Física 5, Geopolítica 5; Trânsito 30; Administrativo 7, Constitucional 7, Leg. Especial 6, Penal 5, Processo Penal 5, Direitos Humanos 5. Montagem: dentro da matéria, nunca respondidos, depois errados, depois o resto; itens do mesmo texto juntos; em matéria que mistura itens com e sem texto, 72% com texto (13 de 18 em 2021). `api/questoes.js` e `api/responder.js` ficaram da tela antiga, sem uso.
- **A Stamina guia o simulado (2026-12-08; peso atualizado em 2026-12-14):** tema fraco da Stamina = peso (erros para revisar + votos 👎 Não curti) acima de zero; os três maiores de cada matéria. Cada tema fraco aponta para temas do Certo/Errado da mesma matéria, e esses itens entram primeiro no simulado (depois da prioridade nunca respondido / errado; um texto-base conta se algum item dele está em foco). O site manda pares em `foco` (`GET /api/simulados?montar=…&foco=[["transito","Infrações"],…]`, JSON, até 80 pares). Fora de Português, o tema da Stamina tem o mesmo nome do tema do Certo/Errado (por isso as perguntas novas da Stamina devem usar temas que já existem no Certo/Errado da matéria). Em Português, o mapa é: Verbos → Tempos e modos verbais, Vozes verbais, Concordância verbal; Orações subordinadas → Orações subordinadas, Sintaxe, Coesão e conectivos, Funções do “se”; Orações coordenadas → Coesão e conectivos, Sintaxe, Pontuação; Termos da oração → Sintaxe, Regência, Concordância verbal; Figuras de linguagem → Semântica, Interpretação de texto; Classes de palavras → Referenciação, Funções do “se”, Sintaxe; Concordância → Concordância verbal, Concordância nominal; Regência e crase → Regência, Crase; Pontuação → Pontuação, Reescrita; Semântica → Semântica, Reescrita, Interpretação de texto; Colocação pronominal → Colocação pronominal; Acentuação e ortografia → Acentuação. Tema novo de um lado ou do outro exige atualizar `MAPA_STAMINA` no `index.html`. Hoje o Certo/Errado de Português tem poucos itens desses temas (por exemplo, 2 de Tempos e modos verbais): o próximo lote deve completá-los.
- **Roadmap (2026-12-08):** o nível vem só dos simulados, nunca do tempo de uso. Para cada matéria, os últimos 2,5 × peso itens de simulado (300 no total, brancos contam como zero); aproveitamento líquido = (certas − erradas) / itens, com mínimo de 5 itens; projeção do bloco = soma de aproveitamento × peso (matéria sem dados entra com a média do bloco; bloco sem dados = sem nível). Níveis: 0 Começo; 1 Fora da eliminação (mínimos do edital de 2021: I ≥ 15, II ≥ 10, III ≥ 10 e total ≥ 50); 2 Zona de corte (total ≥ 73, último aprovado da ampla concorrência em 2021); 3 Com folga (I ≥ 39, II ≥ 21, III ≥ 25, total 85); 4 Topo (total ≥ 100; o 1º de 2021 fez 101). O próximo passo foca o bloco abaixo do mínimo (no Nível 0) ou o mais longe da meta do próximo nível, e indica as matérias de maior ganho (peso × diferença de aproveitamento).
- **Visual:** vermelho e verde só nas bordas laterais do card, nas linhas e na margem do papel pautado e nas bolhas. O texto fica sempre na cor normal, porque texto vermelho cansa a vista (pedido do usuário). A explicação do Certo/Errado tem quatro partes: por que, fundamento, pegadinha e para memorizar.
- **Explicação da Stamina (2026-12-08):** o usuário disse que as explicações de uma ou duas frases “não estão surtindo efeito no aprendizado”. Uma versão em camadas (resposta, por que não a sua, regra, macete, exemplo, outras alternativas recolhidas) foi recusada por ser fragmentada e “agressiva” (linhas de caderno vermelhas). O formato aprovado: **uma explicação só, bem explicada, igual para quem acertou e quem errou**. Muda apenas a primeira linha, “Isso! A resposta é D.” (verde) ou “Errou! A resposta é D.” (vermelho), e a borda fraquinha da caixa (verde ou vermelha, 35% de opacidade, sem linhas de caderno nem margem). Seguem **Explicação**, **Exemplo 1**, **Exemplo 2** e **Macete**, com os rótulos em azul e o texto na cor normal. Classe `.exp2` no `index.html`; a correção do simulado (Certo/Errado) continua com o papel pautado `.exp`. As 165 perguntas foram reescritas nesse formato.
- **Voto após responder:** botões “Fácil” e “Difícil”, mais “Gabarito suspeito” para itens que pareçam errados.
- **Desempenho exportável:** o usuário não quer baixar arquivos; em Desempenho › Ver tudo há só o botão “Copiar desempenho”, que copia o `desempenho.json` (de `/api/desempenho`) mais `roadmap` (base, total projetado, nível, blocos e matérias), `simulados_recentes` e `stamina` (hoje, sequência, dias com meta na semana), para colar no chat.

## Estrutura do projeto

```
Quiz/   (GitHub: RaulCesarM/Quiz, publicado na Vercel)
  index.html                 app inteiro (HTML + CSS + JS), com modo banco e modo navegador
  api/                       funções da Vercel: simulados, materias, votar, desempenho, resetar, objetivas, responder-objetiva, questoes e responder (sem uso) (_db.js = conexão)
  objetivas/<slug>.json      questões da Stamina (múltipla escolha), um arquivo por matéria
  vercel.json                buildCommand = montar-site.mjs + sincronizar.mjs; outputDirectory = public; regions = gru1 (São Paulo, junto do banco)
  db/schema.sql              tabelas e view; idempotente (o script de sincronização roda a cada publicação)
  package.json               dependência @neondatabase/serverless
  questoes/indice.json       lista de matérias, totais e temas (gerado pelo script)
  questoes/<slug>.json       itens de cada matéria (fonte da carga inicial e do modo sem banco)
  novos/<slug>.json          lote novo, só na área de trabalho do Claude antes de juntar a questoes/
  desempenho.json            exportado pelo site (ignorado pelo Git)
  ferramentas/indexar.py     valida os arquivos e reconstrói o indice.json
  ferramentas/acrescentar.py junta um lote de novos/ aos arquivos de questoes/, recusando ids repetidos
  ferramentas/montar-site.mjs roda na publicação: copia index.html, questoes/ e objetivas/ para public/ (só isso fica público; public/ está no .gitignore). Com buildCommand, a Vercel exige outputDirectory, senão falha com “No Output Directory named public”
  ferramentas/sincronizar.mjs roda na publicação: confere os arquivos, cria tabelas e grava/atualiza as questões no banco
  skills/                    esta skill e a padroes-cebraspe
```

Aberto direto do disco (`file://`), o navegador bloqueia a leitura dos JSON. Para testar no PC, use a extensão Live Server do VS Code ou o endereço da Vercel. A pasta `.claude` do computador do usuário é protegida contra escrita remota; por isso as skills ficam em `skills/`.

## Formato do item

```json
{
  "id": "tra-0061",
  "tema": "Crimes de trânsito",
  "ref": "CTB, art. 306",
  "texto": "",
  "enunciado": "Item a ser julgado, em uma frase de 15 a 45 palavras.",
  "gabarito": "E",
  "mecanica": "numero",
  "explicacao": {
    "porque": "Por que está certo ou errado, em 2 ou 3 frases.",
    "fundamento": "Dispositivo ou regra que decide o item.",
    "pegadinha": "O que a banca trocou ou onde o candidato cai.",
    "dica": "Frase curta para memorizar."
  },
  "lote": 1,
  "origem": "banca"
}
```

- `id`: prefixo da matéria + número de 4 dígitos, sequencial e nunca reutilizado.
- `texto`: opcional, para Português e Inglês. Parágrafos separados por `\n`; o site numera como §1, §2. Itens devem citar parágrafos e períodos, nunca linhas.
- `mecanica`: código da skill padroes-cebraspe (por exemplo `modal`, `numero`, `conceito`, `literal`).
- `origem`: `banca` (padrão da banca), `reforco` (tema difícil ou errado), `facil` (tema votado fácil) ou `exemplo`.
- Tudo é texto puro: nada de HTML dentro do JSON. Use aspas curvas “ ” dentro dos textos.
- `dica`: mesma regra da Stamina (seção “Formato da questão objetiva”) — havendo macete já consagrado e conhecido (sigla, acrônimo), prefira-o a inventar um novo. Lista em `skills/macetes-consagrados.md`.

| Matéria | slug | prefixo | Bloco |
|---|---|---|---|
| Legislação de Trânsito | transito | tra | II |
| Língua Portuguesa | portugues | por | I |
| Direito Constitucional | constitucional | con | III |
| Direito Administrativo | administrativo | adm | III |
| Direito Penal | penal | pen | III |
| Direito Processual Penal | processo-penal | ppe | III |
| Legislação Especial | leg-especial | lep | III |
| Direitos Humanos | direitos-humanos | dhu | III |
| Ética e Cidadania | etica | eti | I |
| Informática | informatica | inf | I |
| Raciocínio Lógico-Matemático | raciocinio | rlm | I |
| Física | fisica | fis | I |
| Geopolítica | geopolitica | geo | I |
| Língua Inglesa | ingles | ing | I |

## Como gerar o próximo lote

1. **Leia o desempenho.** O usuário toca em “Copiar desempenho” (Desempenho › Ver tudo) e cola o conteúdo no chat. Claude não acessa o banco nem a API no ar (política da empresa do usuário). Campos úteis: `temas` (por matéria e tema: tentativas, certas, erradas, taxa de erro, votos fácil e difícil, `classe`), `por_materia`, `erradas_por_ultimo`, `votos`, `gabarito_suspeito` e `roadmap.materias` (aproveitamento líquido de cada matéria nos simulados). Dentro dos 40% de reforço, dê prioridade às matérias que o roadmap aponta como as que mais tiram pontos: são as que seguram o nível. Em Português, use também `stamina.foco_no_simulado.temas_certo_errado`: escreva itens Certo/Errado desses temas (são o que a Stamina mostrou de fraco), para o simulado ter material para priorizar.
2. **Leia o banco atual** (`questoes/*.json`) para saber os ids, os temas cobertos e os enunciados que já existem. Se a matéria tiver um arquivo em `skills/hierarquia-pastas/<Matéria>.md`, ele é o mapa oficial dos assuntos (árvore de pastas, dos capítulos/áreas até a folha mais específica): use-o para ver o que falta cobrir e para escolher o nome do `tema` de cada item novo, de preferência o nome da folha. Nem toda matéria tem esse arquivo ainda; onde não houver, siga como antes pelos temas já usados em `questoes/<slug>.json`.
3. **Resolva primeiro os suspeitos.** Para cada id em `gabarito_suspeito`, confira o item contra a fonte vigente e diga ao usuário o que encontrou. Só altere um item existente com a concordância dele, mantendo o mesmo id.
4. **Calcule a mistura do lote** (regra combinada com o usuário):
   - **40%** para temas de `classe: "dificil"` (com erro ou voto difícil), proporcional a erradas + votos difícil. Os itens devem atacar a mesma pegadinha que o derrubou, com enunciado novo. Abra os itens de `erradas_por_ultimo` para ver o que exatamente ele errou.
   - **10%** para temas de `classe: "facil"`.
   - **50%** pelo padrão da banca: peso das matérias e temas no edital e na incidência das provas (skill padroes-cebraspe), começando pelos temas ainda não cobertos.
   - Sem desempenho ainda, o lote inteiro segue o padrão da banca.
5. **Escreva os itens** com a skill padroes-cebraspe. Antes, liste os enunciados que já existem na matéria e escolha temas e dispositivos ainda não cobrados; havendo `skills/hierarquia-pastas/<Matéria>.md`, confira contra a árvore e cubra as folhas que faltam. Mantenha entre 45% e 55% de gabarito Certo por matéria e varie as mecânicas. Depois, rode `python ferramentas/repetidos.py novos/<slug>.json` e troque os itens apontados, mantendo o gabarito de cada um (no lote 2, 86 de 700 itens repetiam o lote 1 e foram trocados).
6. **Acrescente sem apagar.** Escreva o lote em `novos/<slug>.json` na sua área de trabalho, com ids seguintes ao maior id existente, o próximo número de `lote` e a `origem` certa. Rode `python ferramentas/acrescentar.py novos/<slug>.json` para juntar aos arquivos de `questoes/` (o script recusa ids repetidos) e `python ferramentas/indexar.py` para validar e atualizar o índice. Nunca remova, reordene nem troque o id de itens existentes. Corrigir o texto ou a explicação de um item é permitido: a publicação atualiza o banco. Trocar o gabarito de um item já respondido não recalcula os acertos antigos; avise o usuário.
7. **Entregue na pasta do usuário** (`questoes/`) e diga quantos itens entraram por matéria e por origem.
8. **O usuário publica:** `git add .`, `git commit -m "..."` (sempre com `-m`, senão o Git abre um editor e o commit é cancelado) e `git push`. A publicação grava o lote no banco; não há passo no site.

## Formato da questão objetiva (Stamina)

```json
{
  "id": "pob-0001",
  "tema": "Verbos",
  "enunciado": "Em “Se eu tivesse estudado, teria passado”, a forma “tivesse estudado” está no:",
  "alternativas": ["…", "…", "…", "…"],
  "gabarito": "C",
  "explicacao": {
    "texto": "a explicação inteira, em um parágrafo de 40 a 90 palavras",
    "exemplos": ["primeira frase em que a mesma regra aparece", "segunda frase, de outro jeito"],
    "dica": "macete curto para lembrar na hora da prova"
  },
  "lote": 1
}
```

- **Arquivo:** `objetivas/<slug>.json`, com o slug de uma matéria do `indice.json`; o sincronizador recusa outro nome e grava a matéria a partir dele.
- **Ids:** prefixo da tabela abaixo + número de 4 dígitos, na ordem em que foram escritas, nunca reutilizado.
- **Explicação:** `texto`, `exemplos` (exatamente dois) e `dica` são obrigatórios; o sincronizador recusa o arquivo se faltar algum. O `texto` é um parágrafo só que ensina: a regra geral, a regra aplicada à frase da pergunta e, em uma ou duas frases, por que as alternativas que mais confundem não servem (sem listar letra por letra). Ele serve para quem acertou e para quem errou, então não comece com “Isso” nem com “Errou”: a tela põe essa linha. Os dois exemplos mostram a mesma regra em frases diferentes, de preferência do mundo da PRF, e podem trazer entre parênteses o teste que confirma a regra (“Isso convém”: subjetiva). A `dica` é o macete de uma linha. Quando existir um macete já consagrado e conhecido para o assunto (sigla, acrônimo, frase de efeito), use esse em vez de inventar um novo — lista em `skills/macetes-consagrados.md` (SOCIDIVAPLU, MANÉ etc.), que cresce conforme novos macetes forem identificados. Não é regra obrigatória em toda questão (a maioria dos assuntos não tem macete famoso, e forçar uma sigla ruim atrapalha mais do que ajuda); é só: havendo um bom e conhecido, prefira-o a criar um por conta própria.
- Quatro alternativas distintas (o sincronizador aceita quatro ou cinco), uma só correta, sem “todas as anteriores” nem alternativas que dependam da posição.
- Distribua o gabarito por igual entre as letras e evite sequências longas da mesma letra.
- **Temas:** em Português, Verbos, Orações coordenadas, Orações subordinadas, Termos da oração, Figuras de linguagem, Classes de palavras, Concordância, Regência e crase, Pontuação, Colocação pronominal, Semântica, Acentuação e ortografia (tema novo exige atualizar `MAPA_STAMINA`). Nas outras matérias, use **exatamente** os nomes de tema do Certo/Errado da matéria (`questoes/<slug>.json`), para o foco do simulado funcionar sem mapa. Os seletores da tela saem dos temas existentes; um tema novo aparece sozinho.
- Exemplos curtos, de preferência do mundo da PRF (trânsito, fiscalização), e conteúdo conferido na lei vigente.
- Nunca reordene nem troque ids existentes. Corrigir enunciado, alternativas ou explicação de uma questão é permitido (o sincronizador atualiza o banco); trocar o gabarito de uma questão já respondida não recalcula os acertos antigos, então avise o usuário.

| Matéria | prefixo na Stamina |
|---|---|
| Português | pob |
| Trânsito | otr |
| Raciocínio | orl |
| Informática | oin |
| Física | ofi |
| Ética | oet |
| Geopolítica | oge |
| Inglês | oig |
| Administrativo | oad |
| Constitucional | oco |
| Penal | ope |
| Processo Penal | opp |
| Leg. Especial | ole |
| Direitos Humanos | odh |

## Gerando itens a partir da hierarquia de pastas

**Histórico (2026-12-14):** usar `skills/hierarquia-pastas/<Matéria>.md` como lista de folhas a cobrir, sem mais cuidado, já produziu 1.520 itens ruins em Português (280 com `tema` igual ao slug da pasta, tipo `pt-morfologia-onomatopeia`, e mais 1.240 com só 3 alternativas e classificação gramatical isolada, nível infantil — ex.: "Qual forma imita um som?" com `cocoricó` × `livraria` × `passatempo`, nenhuma das erradas chegando perto de confundir). Os 1.520 foram apagados de `objetivas/portugues.json` (sobraram 520 válidos). Regras para não repetir:

- **Sempre 4 alternativas (A–D), nunca 3.** É a primeira checagem antes de aceitar qualquer lote: `len(alternativas) == 4`.
- **O enunciado nunca entrega a classificação.** Errado: "...o termo em destaque **é uma onomatopeia** porque...". Certo: "...o termo em destaque classifica-se, quanto ao processo de formação, como:" — quem não sabe o conceito não ganha a resposta de graça no próprio enunciado.
- **Todo distrator é uma armadilha real**, não uma palavra qualquer. As 4 alternativas devem disputar a resposta (ex.: onomatopeia / hibridismo / redução / sigla — todas processos de formação de palavra, plausíveis para quem confunde um com o outro), nunca duas delas óbvias e fora do assunto.
- **Histórico (2026-12-14, 2ª correção):** o lote de 267 itens (um por pasta, PT+Trânsito) que seguiu a regra "enunciado maior com mini-contexto" foi considerado confuso pelo usuário. Ele mandou como referência de questão ideal um modelo **direto**: pergunta curta de classificação, sem frase-contexto nem mini-cenário, indo direto ao conceito — ex.: `"O par 'cavalheiro/dama' é classificado como: a) sobrecomum. b) comum de dois gêneros. c) epiceno. d) heterônimo. e) uniforme."`. Essa é agora a regra que vale, substituindo a de "enunciado maior, alternativas menores" abaixo.
- **Enunciado curto e direto, sem mini-contexto.** Vá direto ao ponto: nomeie o termo/caso/exemplo e pergunte a classificação ou a resposta certa, no estilo "X é classificado como:", "Assinale a alternativa correta sobre X:", "Em qual das opções X ocorre?". Nada de frase-cenário de uma linha (como "ele chegou cedo, ao sair de casa...") nem contextualização alguma: o enunciado é a pergunta, ponto final.
- **4 alternativas (A–D), curtas** — cada uma é só o termo, a categoria ou a resposta (uma palavra, uma expressão, um número), nunca uma frase inteira ou uma explicação. Siga o espírito do exemplo do usuário: lista enxuta de opções que disputam a mesma classificação.
- **Peso pela incidência real da banca, não 10 iguais por folha.** Crase, concordância, regência, reescrita, interpretação de texto e redação oficial concentram a maior parte da prova (13 dos 18 itens de Português na PRF vêm de texto-base — skill padroes-cebraspe); dê mais questões a essas folhas. Morfologia pura (processos de formação, classificação isolada de substantivo/adjetivo/numeral) pode ficar com 3 a 5 por folha, só para não deixar buraco no edital.
- **`tema` continua no padrão da seção acima** (`MAPA_STAMINA` em Português, nome do Certo/Errado nas outras matérias), nunca o slug da pasta da árvore. Para saber se uma folha já foi coberta, confira a lista de enunciados existentes contra a árvore na hora de escrever — não existe (nem precisa existir) um campo novo no banco para isso.
- A explicação (`texto` + 2 `exemplos` + `dica`) segue igual à seção “Formato da questão objetiva” — nenhuma dessas regras dispensa isso.
- **Histórico (2026-12-15): conte de verdade, não escreva de memória.** O usuário achou, numa pergunta já publicada (`pob-0001`, fonemas × letras), a explicação dizendo "'táxi', há 5 letras, mas 6 fonemas (t-á-c-s-i)" — errado nas duas contagens (o certo é **4 letras**, t-á-x-i, e **5 fonemas**, t-á-k-s-i, já que o "x" vale dois sons /ks/; a transcrição citada também só tinha 5 símbolos, não 6). Sempre que a explicação ou o enunciado afirmar uma contagem (letras, fonemas, sílabas, itens de uma lista, datas, prazos, valores) ou uma transcrição (divisão silábica, fonética), **recalcule manualmente, letra por letra**, antes de publicar — não reaproveite um número "de cabeça" nem confie que ele bate só porque soa plausível. Vale também para exemplos citados dentro do `texto` e nos campos `exemplos`, não só para o item principal.

## Como gerar a próxima bateria da Stamina

A Stamina é treino, não simulado: a bateria pesa mais nos pontos fracos do que a regra 40/10/50 do Certo/Errado.

**O relatório (`GET /api/desempenho`) não é chamado pelo Claude.** Pela política de segurança já registrada acima (“Segredos”), o Claude não acessa a API no ar. Na prática, o usuário cola o relatório no chat (botão **Copiar desempenho**, ou **Baixar desempenho** pra anexar o arquivo, em Desempenho › Ver tudo, que gera o `desempenho.json` inteiro, `stamina_detalhe` incluído) sempre que pede um lote novo da Stamina. Trate o JSON colado/anexado como a fonte da verdade sobre votos — não invente contagem de curti/amei/não curti de memória.

1. **Leia `stamina_detalhe`** no relatório colado:
   - `temas_dominados` (lista de `{materia, tema}`) e `por_tema[].dominado`: **pule essas folhas** — não gerar pergunta nova ali, a não ser que o usuário peça explicitamente para revisitar uma folha dominada. (Hoje não existe mais um botão na interface pra marcar uma folha como dominada — essas marcações só existem se já tiverem sido feitas antes de 2026-12-14. Se o usuário pedir pra marcar uma folha de novo, avise que esse controle saiu do site nessa data.)
   - `votos.nao_curti` (lista de ids `pob-…`/`otr-…`): **antes de tudo, abra `objetivas/<matéria>.json` e remova essas entradas** (a pergunta não ficou boa, segundo o usuário). É apagar de verdade, não só corrigir: o id some do arquivo; se a folha ainda precisa de pergunta, conte-a nas que faltam gerar no passo 3, com um id novo e uma pergunta diferente (não repita o mesmo enunciado com o mesmo defeito). Ao publicar, `ferramentas/sincronizar.mjs` apaga o item do banco sozinho (não precisa mexer no banco).
   - `votos.curti` e `votos.amei`: listas de ids — sinal de que o estilo/nível daquela pergunta funcionou; usado no passo 3 pra decidir quanto gerar de parecido.
   - `por_tema[].votos_curti` / `votos_amei` / `votos_nao_curti`: os mesmos votos, já somados por folha.
2. **Abra as questões apontadas** em `objetivas/<slug>.json` (pelos ids) para ver o ponto exato e o estilo da pergunta: o tempo verbal, o tipo de oração, o prazo, o verbo do crime.
3. **Divida a bateria (padrão: 100 questões, ou o que o usuário pedir), dentro de cada matéria pedida, pulando toda folha de `temas_dominados`:**
   - **60%** para as folhas com `votos_nao_curti > 0` ou `classe: "revisar"` (erro ou voto Não curti), proporcional a erradas + votos Não curti. Cada id votado Não curti vira uma pergunta nova e diferente no mesmo ponto (enunciado reescrito, não só o gabarito corrigido) — veja o passo 1.
   - **10%** para as folhas com `votos_curti > 0` ou `votos_amei > 0`: gere mais perguntas no mesmo estilo/nível que funcionou; `votos_amei` pede mais quantidade que `votos_curti` (sinal mais forte de "quero mais disso").
   - **30%** para os outros temas e para assuntos ainda não cobertos do edital. Havendo `skills/hierarquia-pastas/<Matéria>.md`, use a árvore para achar folhas ainda sem questão; o campo `tema` do item segue a regra da seção “Formato da questão objetiva” (nome do Certo/Errado da matéria, ou o mapa de Português, ou o id da folha quando for esse o padrão da matéria — veja o histórico de 2026-12-14 acima), não o nome de exibição da árvore quando forem diferentes.
   - Sem relatório colado, ou com poucas respostas, use mais peso nos temas em que o usuário já disse ter dificuldade e nas matérias de maior peso que o roadmap aponta.
4. **Monte o lote** em `novos/objetivas/<slug>.json`, com ids seguintes ao maior existente e o próximo número de `lote`. Distribua o gabarito por igual entre as letras, sem sequências longas.
5. **Confira repetições:** `python ferramentas/repetidos.py novos/objetivas/<slug>.json` compara com `objetivas/<slug>.json` e mostra a distribuição das letras. Troque o que for apontado.
6. **Junte:** `python ferramentas/acrescentar.py novos/objetivas/<slug>.json` (recusa ids repetidos e mantém o formato do arquivo); isso cobre as perguntas novas. Para as remoções do passo 1 (ids em `votos.nao_curti`), edite `objetivas/<slug>.json` direto, tirando essas entradas da lista. Entregue `objetivas/<slug>.json` na pasta do usuário e diga quantas questões entraram por tema, quantas foram trocadas e por quê.
7. **O usuário publica** com `git add .`, `git commit -m "..."` e `git push`; a publicação grava as questões novas no banco **e apaga do banco as que saíram do arquivo** (passo novo do `sincronizar.mjs`, só para a Stamina).

## Escala

- **Lote 1 (2026-12-07):** 716 itens: 50 por matéria nas 14 matérias do edital (Trânsito com 66), incluindo os 12 exemplos originais. Trânsito só cobre o CTB; resoluções do Contran ainda não entraram.
- **Português objetivo, lote 1 (2026-12-08):** 100 questões: Verbos 18, Orações subordinadas 14, Termos da oração 10, Figuras de linguagem 10, Orações coordenadas 8, Classes de palavras 8, Concordância 7, Regência e crase 7, Pontuação 5, Semântica 5, Colocação pronominal 4, Acentuação e ortografia 4.
- **Stamina das outras matérias, lote 1 (2026-12-08):** 5 questões em cada uma das 13 matérias além de Português (65 no total), “apenas para ter o menu”, com temas iguais aos do Certo/Errado. Gabaritos A 18, B 18, C 16, D 13.
- **Lote 2 (2026-12-07):** 700 itens, 50 por matéria (ids 0051 a 0100; Trânsito 0067 a 0116), `lote: 2`, `origem: banca`. Sem histórico de respostas, a regra 40/10/50 não se aplicou: 100% padrão da banca, priorizando temas pouco cobertos no lote 1 (por exemplo, SNT, sinalização, registro e processo administrativo no CTB; improbidade, licitações e serviços públicos em Administrativo; Poderes, controle de constitucionalidade e defesa do Estado em Constitucional). Português e Inglês ganharam textos-base novos (três e cinco). Total: 1.416 itens, de 51% a 54% de Certo por matéria.
- **Banco completo estimado:** 14 a 19 mil itens. Trânsito fica com mais da metade (CTB proporcional aos dispositivos, mais as resoluções do Contran); Português com 1.200 a 1.500 (textos com 8 a 12 itens cada, mais treino por tópico).
- **Custo em tokens:** cerca de 500 tokens por item. Gerar em conversa consome bastante do limite do plano; pela API, o Sonnet em lote sai por volta de US$ 50 para 16 mil itens (preços de dezembro de 2026). Antes de escalar, faça um piloto e meça.
- **Revisão humana** é o gargalo real: perto de 1 minuto por item.

## Combinado para depois (ainda não implementado)

- **Olho no CTB:** ícone que abre um modal com o texto do artigo, a explicação e, quando houver, uma imagem. O conteúdo fica salvo uma vez por artigo; as questões apontam para ele pelo campo `ref`. Falta decidir se o modal fica disponível antes de responder (consulta) ou só depois (correção).
- **CTB por artigo e dispositivo:** número de itens proporcional a caput, incisos e parágrafos; navegação por capítulo e busca por número do artigo.
- **Resoluções do Contran:** em 2021 foram 25 dos 30 itens de trânsito, mas a numeração mudou na consolidação de 2020 a 2022. Pesquise o texto vigente antes de escrever qualquer item sobre resolução.
- **Português por texto-base:** textos com 8 a 12 itens, em painel recolhível, com destaque do trecho citado.
- **Raciocínio lógico e Física com números sorteados:** modelos em que o site sorteia os valores e calcula o gabarito.
- **PWA offline:** manifesto e service worker para instalar na tela inicial e estudar sem internet.
