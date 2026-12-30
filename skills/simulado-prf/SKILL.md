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
- **Segredos:** `DATABASE_URL` só nas variáveis de ambiente da Vercel, nunca no código, no GitHub nem em prints. O script de sincronização nunca escreve o endereço no log. Pela política da empresa do usuário, Claude escreve código e SQL e testa num Postgres descartável local, mas não acessa o banco, a API no ar nem o painel da Vercel/Neon. **Commit (2026-12-29, autorizado pelo usuário):** Claude pode rodar `git add`/`git commit -m "..."` nos arquivos que ele mesmo editou. **`git push` continua fora do alcance de Claude** — não é escolha do projeto, é uma política de segurança da organização (nível de sessão, acima de qualquer autorização do usuário) que proíbe push/merge/force-push/reescrita de histórico; quem publica (`git push`) continua sendo sempre o usuário.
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
  index.html                 app inteiro (HTML + JS; o CSS mora em css/, linkado por <link>), com modo banco e modo navegador
  css/variaveis.css          cores (claro/escuro) e reset — carregar primeiro
  css/componentes.css        o que é reaproveitado entre páginas: botões, cards, caixa de explicação (.exp2/.wiki-*) e a
                              árvore de pastas .st-tree/.st-sidebar/.st-layout usada por Stamina E Wiki — ao mudar algo
                              dessa árvore ou da caixa de explicação, mexe só aqui, nunca copia pra dentro de outro arquivo
  css/nav.css                barra de navegação (menu inferior no mobile, menu superior no desktop)
  css/footer.css             rodapé (só existe na versão desktop)
  css/corpo.css              casco da página: .app/.pag e a moldura .site-shell do desktop
  css/paginas.css            estilos específicos de cada página/view (Início, Simulado, Prova, Resultado, Desempenho, Stamina)
  css/responsivo.css         TODAS as media queries do site, nessa ordem — qualquer ajuste por tamanho de tela entra
                              aqui; nunca duplicar um valor de media query dentro de outro arquivo copiando à mão (foi
                              exatamente isso que causou a Wiki ficar desproporcional da Stamina numa sessão anterior)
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

## Erro recorrente de deploy: "exited with 1" no sincronizar.mjs (2026-12-30)

Esse erro já apareceu várias vezes: `Command "node ferramentas/montar-site.mjs && node ferramentas/sincronizar.mjs" exited with 1`. A causa, toda vez que foi investigada, foi a mesma: algum item de `objetivas/<matéria>.json` com `explicacao.exemplos` fora do formato — string solta em vez de lista, ou lista com 1 ou 3 itens em vez de exatamente 2 (o `sincronizar.mjs` recusa o arquivo inteiro e não grava nada se qualquer item estiver errado; ver a checagem em "1. Conferir tudo antes de gravar qualquer coisa" dentro do script). Isso já afetou tanto lotes escritos por Claude quanto conteúdo mais antigo do próprio usuário.

**Regra obrigatória: rode `node ferramentas/validar.mjs` depois de qualquer edição em `questoes/*.json` ou `objetivas/*.json`, e antes de todo `git commit` que toque nesses arquivos.** Esse script (criado em 2026-12-30) reproduz, 100% localmente e sem precisar de banco, exatamente as mesmas regras que o `sincronizar.mjs` aplica em produção — então, se ele disser "OK", o deploy não vai cair por causa de questão malformada. Se ele apontar problema, corrija todos antes de commitar (nunca commite sabendo que o validador está vermelho). Isso vale tanto para questões que Claude acabou de escrever quanto para arquivos que o usuário editou por fora.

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

**Histórico (2026-12-17): as pastas de verdade (Wiki/Stamina), não só o `.md` da skill.** O `.md` em `skills/hierarquia-pastas/` é só documentação/planejamento; quem desenha a pasta que aparece no site (`.st-tree`, em Wiki e Stamina) é a constante `TAXONOMIA_<SIGLA>` dentro de `index.html`, lida por `taxonomiaMateria(slug)` através do mapa `TAXONOMIAS_POR_MATERIA`. Antes só `portugues`(`TAXONOMIA_PT`) e `transito`(`TAXONOMIA_CTB`) tinham isso — as outras 12 matérias caíam no fallback achatado de `grupoTaxonomia` na Stamina e **nem apareciam na Wiki** (`materiasWiki()` filtra por `taxonomiaMateria(s)` verdadeiro). Foram criadas `TAXONOMIA_ADM/CONST/DH/ETICA/FIS/GEO/INFO/ING/LEGESP/PENAL/PP/RAC`, cada nó folha com `temas: ['<tema exato>']` batendo 1 a 1 com os temas que já existem em `questoes/<slug>.json` (checado com um script Node que compara o conjunto de temas da árvore com o conjunto real do arquivo — **zero perdido, zero sobrando**, senão uma pergunta existente fica sem pasta ou uma pasta fica vazia). Regras para a próxima matéria sem pastas (se aparecer) ou para aprofundar uma dessas 12 (hoje são só 2 níveis: grupo → folha, enquanto Português/Trânsito têm vários níveis):

- Primeiro rode algo como `new Set(questoes.map(q=>q.tema))` pra pegar a lista real de temas da matéria — nunca invente nome de tema, tem que bater exatamente com o que já está no banco (é comparação de string exata em `temasDiretosTaxonomia`).
- Cada folha leva `temas: ['<tema exato>']`; cada galho (grupo) só precisa de `id` e `nome` — não precisa de `temas` se tiver `filhos`.
- Depois de montar, adicionar a nova `const TAXONOMIA_X` e uma linha em `TAXONOMIAS_POR_MATERIA` (o `NOS_POR_MATERIA` é calculado sozinho via `percorrerTaxonomiaPt`, não precisa tocar nele).
- Conferir com o script de comparação (faltando/sobrando) antes de aceitar como pronto.
- **Id de grupo nunca pode repetir o id de uma folha dentro dele.** Bug real (2026-12-17): ao gerar as 12 árvores, o id do grupo foi derivado do nome do grupo e, em várias matérias, o grupo tinha o mesmo nome de uma das suas folhas (ex.: grupo "Lógica proposicional" com uma folha "Lógica proposicional" dentro) — como `noTaxPorId`/`noPtPorId` fazem `.find()`, o primeiro id batido "rouba" o clique do outro. Toda vez que um grupo levar o mesmo nome de uma folha-filha, dê ao grupo o id com sufixo `-grp` (ou qualquer sufixo que não apareça nas folhas). Depois de montar/editar uma árvore, rode sempre este checklist em Node antes de aceitar como pronto: (1) ids duplicados dentro da mesma matéria, (2) faltando/sobrando comparando os `temas` da árvore com os temas reais do arquivo.
- **Granularidade da folha segue o que a banca cobra, não um agrupamento genérico de conveniência.** Bug de design (2026-12-17): a primeira versão de Raciocínio jogou conectivo, tabela-verdade e classificação de proposições tudo dentro de uma única folha "Lógica proposicional" com 16 itens — o usuário pediu, corretamente, uma pasta "Conectivos" com uma folha exclusiva por conectivo (Conjunção, Disjunção, Disjunção exclusiva, Condicional, Bicondicional). Como o `tema` desses itens já existia no banco como um bucket genérico, foi preciso **reclassificar o `tema` de cada item em `questoes/<slug>.json`** lendo o enunciado de cada um pra saber a que conectivo/assunto ele pertence, e só depois criar a folha nova na taxonomia com `temas:['<tema novo exato>']` — criar a folha sem reclassificar os itens deixa a pasta vazia (0 questões). Sempre que uma folha parecer "grande demais" ou genérica demais pro gosto do usuário, considere que o problema pode estar no `tema` salvo nos itens, não só na árvore.

**Histórico (2026-12-17): repetindo o split do Raciocínio em outras 8 matérias (alta granularidade).** Depois do split de "Lógica proposicional" (Raciocínio), o usuário pediu pra aplicar a mesma ideia nos buckets genéricos mais desproporcionais das demais matérias: ler cada item do bucket catch-all, agrupar por subassunto real (seção da lei, tipo de crime, tipo de texto etc.) e só então reclassificar o `tema` no `questoes/<slug>.json` e abrir a folha única em uma pasta com várias folhas específicas na `TAXONOMIA_<SIGLA>`. Resultado por matéria (bucket antigo → folhas novas, contagem de temas da matéria antes → depois):
- **Ética** (`eti`): "Código de Ética (Decreto 1.171/1994)" (44 itens) virou 5 folhas pelas 4 seções do decreto — moralidade/conceito e finalidade (7), conduta ética no exercício da função (10), deveres do servidor (8), vedações ao servidor (14), Comissão de Ética (5). 8 → 12 temas.
- **Inglês** (`ing`): "Compreensão de texto" (55 itens) virou 10 folhas, uma por texto-base realmente usado (radares de velocidade, fiscalização de cargas na fronteira, fadiga em motoristas profissionais, incêndio em baterias de veículos elétricos, mortes no trânsito no mundo, campanhas contra álcool ao volante, carros elétricos e desgaste de pneus, drones na polícia rodoviária, fadiga ao volante e tecnologia, estratégias de contrabando na fronteira — de 4 a 7 itens cada). 6 → 15 temas.
- **Física** (`fis`): "Cinemática escalar" (20 itens) virou 4 folhas — conversão de unidades de velocidade (2), velocidade média (4), equações do MRU e MRUV (6), frenagem e distância de parada (8). 14 → 17 temas.
- **Constitucional** (`con`): "Direitos e garantias fundamentais" (19 itens, todos do art. 5º da CF) virou 5 folhas — liberdades de expressão, associação e reunião (6), sigilo das comunicações (2), prisão e direitos do preso (4), crimes inafiançáveis/imprescritíveis e extradição (5), tratados internacionais e vedações específicas (2). 18 → 22 temas.
- **Processo Penal** (`ppe`): "Provas" (17 itens) virou 4 folhas — valoração da prova e provas ilícitas (4), cadeia de custódia e exame de corpo de delito (5), interrogatório e confissão do acusado (3), prova testemunhal e reconhecimento de pessoas (5). 19 → 22 temas.
- **Penal** (`pen`): "Crimes contra a administração pública" (17 itens) virou 5 folhas — peculato (3), corrupção e concussão (6), prevaricação (2), conceito de funcionário público para fins penais (2), crimes praticados por particular contra a administração (4). 17 → 21 temas.
- **Direitos Humanos** (`dhu`): "Sistema interamericano" (18 itens) virou 6 folhas — prisão civil por dívida (2), acesso à Comissão e à Corte Interamericana (4), direito à vida e pena de morte (3), garantias judiciais e liberdade pessoal (4), jurisprudência da Corte e da Comissão contra o Brasil (3), composição da Corte e da Comissão (2). 17 → 22 temas.
- **Administrativo** (`adm`): "Agentes públicos (Lei 8.112)" (13 itens) virou 5 folhas — provimento e posse (4), reintegração/recondução/readaptação (4), vacância do cargo público (2), férias do servidor (2), proibições do servidor (1). 17 → 21 temas.

Cada divisão seguiu a estrutura real da lei/matéria (seções do decreto, textos-base distintos, tipos de crime do Código Penal, incisos do art. 5º etc.), não um corte arbitrário por tamanho — por isso alguns buckets finais ficaram com só 1 ou 2 itens (ex.: "proibições do servidor" em Administrativo, "sigilo das comunicações" em Constitucional) quando o subassunto é legitimamente pequeno, e outros ficaram com até 14 ("vedações ao servidor" em Ética) quando a seção da lei realmente concentra mais itens. Português, Trânsito, Geopolítica, Informática, Legislação Especial e Raciocínio já tinham o maior bucket em 14 itens ou menos (bem menos desproporcional) e não foram mexidos nessa rodada.


**Histórico (2026-12-17): hierarquia completa.** Só existiam `Codigo-transito-brasileiro.md` e `Portugues.md` em `skills/hierarquia-pastas/`; as outras 12 matérias do edital (Administrativo, Constitucional, Penal, Processo Penal, Direitos Humanos, Ética, Legislação Especial, Geopolítica, Informática, Inglês, Física, Raciocínio) não tinham árvore de folhas. Foram montadas nesse padrão (fonte: edital PRF/Cebraspe 2021 e as leis de cada matéria), uma por arquivo, com nota de peso ao final de cada uma indicando os tópicos de maior incidência histórica. Use-as do mesmo jeito que a de Trânsito/Português: achar folhas sem questão (passo 3 da bateria da Stamina) e cobrir o edital por completo, não só os exemplos que já existem em `objetivas/<slug>.json`.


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

## Mnemônicos: sempre pesquisar e gerar em par (2026-12-30)

Antes de escrever QUALQUER pergunta nova (lote normal da Stamina ou qualquer outro pedido), pesquise na web se existe
um mnemônico real e conhecido entre concurseiros pra aquele assunto específico (os clássicos de Direito Administrativo
e Constitucional — LIMPE, SOCIDIVAPLU etc. — são só a ponta do iceberg; existem mnemônicos documentados pra praticamente
toda matéria do edital, inclusive Trânsito, Penal, Processual Penal, Legislação Especial, Direitos Humanos, Português e
Raciocínio). Só use um mnemônico confirmado em alguma fonte real (Estratégia Concursos, Gran Cursos, Direção Concursos,
QConcursos etc.) — nunca invente um mnemônico que você não confirmou.

- **Se existir mnemônico pro tema:** gere a pergunta **em par** — uma pergunta em cima do mnemônico (formato
  preferencial: "O que significa o mnemônico X?" / "No mnemônico X, o que cada letra representa?", pedindo a expansão
  certa) **e** uma pergunta comum sobre o mesmo conteúdo, sem citar nem depender do mnemônico (testando se o candidato
  sabe o conteúdo de verdade, não só decorou a sigla). As duas entram no mesmo `tema`, com ids e `lote` normais.
- **Se não existir mnemônico confirmado:** gere só a pergunta comum, como sempre — não force um mnemônico fraco ou
  inventado só pra cumprir o par.
- Isso vale daqui pra frente, pra qualquer lote novo, não só pro lote de mnemônicos já gerado em 2026-12-30 (ver
  "Totais após esta sessão" mais abaixo pra números desse lote específico).

## Escala

- **Lote 1 (2026-12-07):** 716 itens: 50 por matéria nas 14 matérias do edital (Trânsito com 66), incluindo os 12 exemplos originais. Trânsito só cobre o CTB; resoluções do Contran ainda não entraram.
- **Português objetivo, lote 1 (2026-12-08):** 100 questões: Verbos 18, Orações subordinadas 14, Termos da oração 10, Figuras de linguagem 10, Orações coordenadas 8, Classes de palavras 8, Concordância 7, Regência e crase 7, Pontuação 5, Semântica 5, Colocação pronominal 4, Acentuação e ortografia 4.
- **Stamina das outras matérias, lote 1 (2026-12-08):** 5 questões em cada uma das 13 matérias além de Português (65 no total), “apenas para ter o menu”, com temas iguais aos do Certo/Errado. Gabaritos A 18, B 18, C 16, D 13.
- **Lote 2 (2026-12-07):** 700 itens, 50 por matéria (ids 0051 a 0100; Trânsito 0067 a 0116), `lote: 2`, `origem: banca`. Sem histórico de respostas, a regra 40/10/50 não se aplicou: 100% padrão da banca, priorizando temas pouco cobertos no lote 1 (por exemplo, SNT, sinalização, registro e processo administrativo no CTB; improbidade, licitações e serviços públicos em Administrativo; Poderes, controle de constitucionalidade e defesa do Estado em Constitucional). Português e Inglês ganharam textos-base novos (três e cinco). Total: 1.416 itens, de 51% a 54% de Certo por matéria.
- **Banco completo estimado:** 14 a 19 mil itens. Trânsito fica com mais da metade (CTB proporcional aos dispositivos, mais as resoluções do Contran); Português com 1.200 a 1.500 (textos com 8 a 12 itens cada, mais treino por tópico).
- **Custo em tokens:** cerca de 500 tokens por item. Gerar em conversa consome bastante do limite do plano; pela API, o Sonnet em lote sai por volta de US$ 50 para 16 mil itens (preços de dezembro de 2026). Antes de escalar, faça um piloto e meça.
- **Revisão humana** é o gargalo real: perto de 1 minuto por item.

## Padrão visual do site (medidas de referência — use a Stamina como padrão)

Antes de criar qualquer componente novo (card, modal, caixa de explicação, etc.), meça o que já existe em vez de chutar um tamanho "bonito". Um erro já cometido: o primeiro card de explicação da Wiki usava padding 20px, título 20px e grid de exemplos largo — ficou gigante e "explodiu na tela" perto da Stamina, que é compacta. A causa real não foi só font-size: foi a falta de um `max-width` de leitura (texto longo esticando por toda a largura de `.st-main`, que pode passar de 1600px numa tela grande) combinada com paddings/gaps generosos demais.

Valores reais já usados no site (não invente novos sem necessidade):
- **Fonte-base do corpo:** `body{font:16px/1.5 'IBM Plex Sans Condensed',...}`. Textos corridos/explicativos usam serifada `'Source Serif 4',Georgia,serif` (ver `.exp2`), em 14–16px, nunca 18px+ para parágrafo.
- **Caixa de explicação (`.exp2`, a referência principal para qualquer card de conteúdo):** `padding:16px`, `gap:10px`, `border-radius:8px`, borda 1.5px colorida a 35% de opacidade. Rótulos (`b`) em 15px/700, o "resultado" (`.res`) em 18px/700 — e só esse é maior.
- **Botões de alternativa (`.alt`):** `min-height:52px`, `padding:8px 14px`, `border-radius:12px`, fonte 16px/500.
- **Cards em geral (`.card`, `.kpi`, etc.):** `border-radius` entre 8 e 12px, nunca acima disso.
- **Títulos de seção dentro da tela de estudo (`.roadmap-head h1`):** 24–25px no desktop, caindo para 18–21px em telas baixas (ver os `@media (max-height:...)`). Não use 28px+ para título de card de conteúdo.
- **Linha de leitura:** textos longos (explicações, parágrafos) devem ter um `max-width` (algo como 640–680px, igual ao `.app{max-width:680px}` da visão mobile) para não esticar a largura toda da tela e parecer "inchado" — isso importa mais que reduzir a fonte.
- **Regra geral:** qualquer componente novo de conteúdo (não pergunta/resposta) deve primeiro copiar as medidas de `.exp2` (padding 16px, gap 10px, radius 8px, fonte 14–16px) e só ajustar cor/ícone, nunca aumentar escala "para destacar". Depois de montar, tire um screenshot lado a lado com uma tela da Stamina (mesma largura de viewport) e compare o tamanho do texto e dos espaçamentos antes de considerar pronto.

## Preferência do usuário: não gosta de scroll (2026-12-30)

O usuário disse explicitamente que não gosta de precisar rolar a tela pra ver o conteúdo de uma página. Ao desenhar ou ajustar qualquer tela (não só Stamina/pergunta-resposta), priorizar caber o conteúdo principal numa altura de tela razoável (~900px de viewport) sem scroll vertical, e evitar cards/listas que empurrem a página pra baixo sem necessidade (paddings/gaps generosos demais, títulos e parágrafos redundantes que só repetem o que já está óbvio na tela, listas em uma coluna só quando caberiam em duas, etc.). Exemplo real: a tela de Rotina tinha um `<h1>` + parágrafo explicativo grandes acima do calendário, e o calendário e o painel do dia ficavam empilhados (um embaixo do outro) em vez de lado a lado — a soma dessas duas coisas empurrava o conteúdo útil (o calendário, o painel com o botão de começar a sessão) pra baixo da dobra, exigindo scroll à toa. Corrigido removendo o texto repetitivo e colocando os dois cards lado a lado (ver `.rot-layout` em `css/paginas.css`).

Ao criar um layout novo, pensar primeiro em largura/altura disponíveis e organizar os elementos lado a lado (grid/flex) sempre que fizer sentido, em vez de só empilhar verticalmente por padrão — isso é o que mais gera scroll desnecessário.

## Lições do split do CSS em arquivos (dezembro/2026)

Ao separar o `<style>` único em `css/*.css`, dois bugs apareceram que vale lembrar:

1. **Corte de linha ao extrair com `sed -n`:** uma faixa `sed -n '413,422p'` ficou 3 linhas curta e cortou fora `.site-header{...}`, `.site-header .nav{position:static...}` e `.site-header .nav-in{...}` — a regra que faz o menu desktop (`.nav`, que por padrão é `position:fixed`) virar `position:static` dentro do cabeçalho. Sem ela, o `.site-header` colapsava para altura 0 (só tem um filho posicionado fora do fluxo) e o menu ficava flutuando por cima do topo do conteúdo, cortando tudo embaixo dele — em toda página, não só na Wiki. **Ao extrair faixas de linha de um CSS grande por `sed`, sempre conferir o fim da regra no arquivo de destino bate com uma chave `}` fechando de verdade, e no fim rodar um diff regra-a-regra contra o arquivo original** (`grep -v` tira comentários/linhas em branco de ambos os lados e compara com `comm`) — é rápido e pega qualquer corte assim.
2. **`.site-shell{flex:1 0 auto}` com `flex-shrink:0` não encolhe.** Nas páginas de altura travada (Stamina e Wiki, `body[data-view=...]{height:100vh;overflow:hidden}`), o `.app` tem `flex:1 1 0%` esperando dividir o espaço sobrando entre cabeçalho/rodapé — mas como `.site-shell` (o pai, com os três: cabeçalho, `.app`, rodapé) tem `flex-shrink:0`, ele nunca encolhe abaixo do tamanho natural do conteúdo. Se o conteúdo de dentro (ex.: um card da Wiki mais alto) for maior que a tela, o `.site-shell` simplesmente estoura por baixo do `overflow:hidden` do `body` e some sem rodapé, sem scrollbar, sem nada — parece que "não tem scroll". Correção: dentro do mesmo media query de altura travada, adicionar `body[data-view=stamina] .site-shell{flex:1 1 auto;min-height:0}` (e o mesmo para `wiki`), permitindo o `.site-shell` encolher até caber, aí sim o `overflow-y:auto` do `.st-main`/`.st-sidebar` entra em ação. **Essa regra deve valer para as duas páginas igual — é a árvore de pastas compartilhada (`.st-sidebar`/`.st-main`) que depende disso, então nunca ajustar só numa das duas.**

3. **Stamina tem um modo "desktop denso" (`.app.web-density`, dentro de `@media(min-width:851px){ body{overflow-y:auto} ... }` em `css/responsivo.css`) que a Wiki nunca ganhou.** Esse bloco é incondicional (não depende de altura da janela) e redefine, só para `body[data-view=stamina]`: o body volta a rolar normal (`overflow-y:auto`, desfazendo o travamento de altura declarado antes no mesmo arquivo — quem vier depois no CSS vence), `.app.web-density` ganha `max-width:1760px` e `padding:10px 28px 14px` (bem diferente do genérico `padding:18px 28px 28px` usado por qualquer outra página), e `.st-sidebar` vira `position:sticky;top:64px;max-height:calc(100vh - 106px);overflow-y:auto` — ou seja, o "scroll só dentro da pasta, com rodapé sempre visível" da Stamina não vem do travamento de altura (`overflow:hidden` no body), vem desse modo denso com sidebar sticky. Como a Wiki ficou de fora desse bloco, ela tinha medidas diferentes (padding-top 18 em vez de 10, sem o `margin-top:-10px` do `.st-layout` que compensa o título da página) e dependia só do travamento de altura — por isso espaçamento e alinhamento com a Stamina ficavam sempre um pouco diferentes. Correção: adicionar, no mesmo bloco incondicional, as mesmas regras para `body[data-view=wiki]` (body, `.app.web-density`, `#v-wiki>.pag`, `.st-layout` com o `margin-top:-10px`, `.st-sidebar`, `.st-main`) — pulando só o que é exclusivo da UI de pergunta/resposta da Stamina (`.st-question`, `.exp2`, `.st-progress`, `.sel2` etc., que a Wiki não tem). **Regra geral: qualquer seletor novo em `body[data-view=stamina] ...` dentro de `css/responsivo.css` que não seja sobre pergunta/resposta precisa do par `body[data-view=wiki] ...` idêntico (trocando só o id do contêiner, `#v-stamina`→`#v-wiki`) — e vice-versa — ou as duas páginas voltam a desalinhar.**

## Imagens coladas nas pastas da Stamina (dezembro/2026) — lições de design iterativo

Recurso: cada pasta-folha da Stamina pode ter imagens coladas pelo usuário (prints, flashcards), guardadas
em `imagens_tema` (`db/schema.sql`) via `api/imagem-tema.js` (GET/POST/PATCH/DELETE). O design passou por
várias voltas até assentar, e cada uma corrigiu uma suposição errada; vale registrar para não repetir:

1. **Existiu uma Wiki antes disso, foi removida por completo.** A primeira tentativa foi um conteúdo
   explicativo estático (`WIKI_CONTEUDO`/`wikiExp()`, uma aba própria `#wiki`) — o usuário achou as
   explicações e os cards ruins e pediu pra trocar tudo por imagem colada pelo usuário, depois pediu pra
   tirar a Wiki inteira (aba, rota, código, CSS `.wiki-*`) e mover a ideia de imagem para dentro da própria
   árvore da Stamina. **Se o pedido for "adicionar imagem/anexo numa pasta existente", considere direto
   fazer isso dentro da estrutura que já existe (Stamina) em vez de criar uma seção paralela nova.**

2. **Arquivo (imagem ou pergunta) só existe na pasta-folha — nunca num nó-grupo.** Uma pasta com
   subpastas (`n.filhos.length > 0`) não tem "a pergunta dela"; só a folha tem uma sequência única de
   perguntas pra uma imagem fazer sentido "no lugar". Por isso `ST_IMGS_POR_NO`/o botão de colar só
   existem quando `ehFolha = !(n.filhos||[]).length`. Um bug real: o código inicial anexava imagem em
   qualquer nó, inclusive grupos como "Crase" (que tem subpastas) — só foi pego porque o usuário apontou
   a imagem aparecendo numa pasta errada no screenshot.

3. **Toda pasta-folha deve ficar sempre "abrível"** (nunca colapsar num botão único de treino direto),
   porque até uma folha com uma única pergunta pode ganhar uma imagem a qualquer momento — e o controle
   de colar/ver imagem precisa estar sempre alcançável. A otimização antiga de "colapsar pasta-folha com
   1 pergunta num botão só" teve que ser removida de vez.

4. **Imagem e pergunta são dois componentes de verdade, nunca um substituindo o outro no mesmo slot.**
   Primeira tentativa: abrir uma imagem trocava o conteúdo de `.st-main` (a pergunta sumia). Pareceu
   razoável mas o usuário rejeitou com força — o motivo real é que, se os dois dividem o mesmo `corpo`,
   qualquer re-render (responder, trocar de pergunta) também precisa lembrar de preservar/revalidar o
   estado da imagem, e qualquer lugar que mexa num mexe sem querer no outro. Projeto final: `corpo`
   **sempre** reflete o treino; a imagem é um componente à parte (`imagemOverlay()`), cujo estado
   (`ST_IMG_PASTA`) e botões (colar/apagar/fechar/renomear) nunca aparecem misturados com a UI de treino.
   **Regra geral ao adicionar um "segundo modo de visualização" a uma tela existente: não torne isso um
   `if/else` dentro do mesmo bloco de render — isole em sua própria função/estado, e remova desse bloco
   qualquer controle exclusivo do outro modo (o bug mais repetido aqui foi deixar um botão da imagem
   dentro do cabeçalho do treino, ou os seletores de matéria/tema visíveis junto da galeria).**

5. **"Página inteira" pode significar `.st-main`, não o viewport.** Pedido "a própria página vira um
   visualizador de imagem" foi implementado primeiro como `position:fixed;inset:0` (cobrindo até a árvore
   de pastas e o topo) — errado; o usuário quis dizer só a área de conteúdo onde as perguntas aparecem.
   **Ao ouvir "tela cheia"/"página inteira" num app com sidebar fixa, perguntar (ou inferir pelo contexto)
   se é o viewport todo ou só a área de conteúdo principal, antes de usar `position:fixed`.**

6. **Qualquer estado de "pasta atual" (treino, imagem, dropdown, árvore) tem que ser uma referência só.**
   Bug real: `ST_IMG_PASTA` era setado sem nunca tocar `ST.materia`/`ST.tema` — dava pra abrir a galeria de
   uma pasta de Português enquanto o dropdown/árvore ainda mostravam Trânsito (resto de uma navegação
   anterior). Corrigido fazendo o clique no ícone de imagem chamar `abrirStamina(materia, tema)` primeiro
   (só se a pasta for diferente da atual, pra não resetar a rodada à toa) e só depois abrir
   `ST_IMG_PASTA`. **Regra geral: quando uma tela tem mais de um controle de navegação apontando pro
   "mesmo lugar" (aqui: árvore, dropdown, estado do componente de imagem), qualquer ação que mude um
   precisa sincronizar todos — nunca ter dois estados "de pasta atual" independentes.**

7. **Minimalismo pedido explicitamente, mais de uma vez.** Depois de pronto, o usuário pediu primeiro pra
   tirar o ícone de imagem (texto "+ colar imagem" e nome do arquivo) e usar só contagem no mesmo padrão
   do contador de perguntas (`.st-file-so-icone`, ícone `❔`) — depois voltou atrás e pediu um ícone
   diferente só pra imagem (ficou `🖼`, mesmo tamanho/estilo do `❔`). E os botões de ação da galeria
   ("Colar imagem"/"Fechar"), inicialmente em laranja/azul cheios com emoji, foram trocados por botões
   discretos (`.st-imagem-acao`: borda fina cinza, fundo transparente, sem emoji) depois de reclamação
   direta ("parece coisa de homem das cavernas"). **Nessa base, prefira sempre o visual mais discreto
   (cores neutras, sem emoji nos botões de ação, ícones pequenos) e só destaque com cor quando pedido.**

8. **Nome de arquivo colado: nunca perguntar com `prompt()` se dá pra usar um padrão razoável.** Primeira
   versão pedia o nome com `prompt()` antes de colar; trocado para usar o nome do próprio arquivo
   (`arquivo.name` sem extensão) automaticamente, com rename inline depois (clicar no nome mostra um
   `<input>` no lugar, salva no blur/Enter, `Escape` cancela — sem modal, sem prompt).

## Pastas da Stamina sem conteúdo ainda (dezembro/2026)

A Stamina lê de `objetivas/<matéria>.json` (Certo/Errado) — um dataset **separado** de
`questoes/<matéria>.json` (usado no Simulado/Prova). Só `portugues.json` e `transito.json` tinham
itens reais; as outras 12 matérias tinham o arquivo vazio (`[]`), e por isso **sumiam inteiras** do
menu da Stamina (nem a árvore de pastas aparecia) — o código só listava/renderizava uma matéria se
`OBJ.temas` (derivado dos itens reais) tivesse pelo menos um tema dela.

O usuário pediu só para "criar as pastas" (a árvore de navegação, pra poder abrir e colar imagem),
**sem gerar perguntas novas** ("NÃO MANDEI CRIAR PERGUNTAS... NUNCA MEXA NO SIMULADO SEM EU PEDIR").
Como a taxonomia (`TAXONOMIAS_POR_MATERIA`) já existe pra todas as 14 matérias — é a mesma usada no
Simulado —, a pasta-árvore pode existir independente de ter pergunta: o fix foi parar de esconder
uma matéria/pasta só porque `OBJ.temas` dela está vazio, e deixar aparecer com "0 questões" (mas com
o slot de imagem funcionando normalmente). Três pontos exatos:

1. `materiasSt()` (lista de matérias no menu) — passou a incluir uma matéria se ela tem taxonomia OU
   tem itens reais, não só itens reais.
2. `renderStTree()` — o `if (!temas.length) return ''` virou `if (!temas.length && !taxonomia) return ''`,
   deixando a árvore (pastas, inclusive as-folha com o slot de imagem) renderizar mesmo com 0 itens.
3. `abrirStamina()` — o redirecionamento automático pra "portugues" quando a matéria não tinha itens
   passou a também checar `taxonomiaMateria(materia)` antes de desistir dela.

**Regra geral: "estrutura de navegação" (pastas/árvore) e "conteúdo" (perguntas) são coisas
independentes — uma tela não deveria esconder a estrutura inteira só porque o conteúdo ainda não
existe, principalmente quando a estrutura serve pra outra coisa também (aqui: colar imagem).**

## Campo `tema` de um item: nem sempre é o `id` do nó (dezembro/2026)

Ao criar 1 pergunta de teste pra cada uma das 12 matérias recém-habilitadas na Stamina, usei o `id`
do nó-folha da taxonomia como valor do campo `"tema"` do item (ex.: `"constitucional-remedios-constitucionais"`).
Resultado: a pergunta não apareceu na pasta certa, caiu toda num balde genérico "Outros assuntos" —
porque `temasDiretosTaxonomia(n)` só usa `n.id` quando o nó **não** tem a propriedade `temas` (array)
definida; quando o nó **tem** `temas: [...]`, é esse(s) texto(s) — não o id — que o item precisa usar no
campo `tema`. Muitos nós-folha das taxonomias (especialmente as mais antigas/`questoes`) têm esse
`temas: ["Nome legível"]` em vez de contar só com o id.

**Regra: antes de escrever o campo `tema` de qualquer item novo (objetivas ou questoes), ler o nó-folha
de destino na `TAXONOMIA_<SIGLA>` e checar se ele tem `temas: [...]` — se tiver, usar exatamente essa
string (não o `id`); só usar o `id` quando o nó não tiver `temas` definido.** Dá pra extrair isso com um
script Node pequeno (ver histórico desta sessão) em vez de supor.

## Uma questão por nó-folha nas 12 matérias novas da Stamina (dezembro/2026)

Completando o trabalho da seção anterior: o usuário pediu "uma questão em cada nó-folha, em cada
matéria" — ou seja, toda pasta-folha da taxonomia das 12 matérias recém-habilitadas (que tinham só 1
questão-semente cada) passou a ter pelo menos 1 item de múltipla escolha. `portugues.json` (180) e
`transito.json` (97) não foram tocados, como pedido.

Contagem de itens por matéria (nós-folha = itens, 1:1), antes → depois:

| Matéria | Antes | Depois |
|---|---|---|
| raciocinio | 1 | 19 |
| informatica | 1 | 15 |
| fisica | 1 | 17 |
| etica | 1 | 12 |
| geopolitica | 1 | 14 |
| ingles | 1 | 15 |
| administrativo | 1 | 21 |
| constitucional | 1 | 22 |
| penal | 1 | 21 |
| processo-penal | 1 | 22 |
| leg-especial | 1 | 14 |
| direitos-humanos | 1 | 22 |

Processo usado:

1. Script Node (o mesmo da sessão anterior, ver seção "Campo `tema` de um item") extraiu, de cada
   `TAXONOMIA_<SIGLA>` em `index.html`, a lista de nós-folha (`id`, `nome`, `temas`, `path`). Nas 12
   matérias, todo nó-folha já tinha `temas: ["..."]` definido — nenhum precisou cair no fallback do
   `id` nesta leva, mas a checagem foi feita nó a nó mesmo assim.
2. Para cada nó-folha sem questão ainda, uma questão nova foi escrita no mesmo formato de
   `portugues.json` (`id`, `tema`, `enunciado`, `alternativas` com 4 strings, `gabarito`,
   `explicacao: {texto, exemplos, dica}`, `lote: 1`), com o campo `tema` igual à string de `temas[0]`
   do nó (nunca o `id`), continuando a numeração de `id` da questão-semente de cada matéria (ex.:
   `con-0002` em diante para `constitucional.json`).
3. Verificação com script Node dedicado: para as 12 matérias, 100% dos itens têm `tema` batendo com
   exatamente um nó-folha da taxonomia (nenhum caiu no balde "Outros assuntos"), e a contagem de itens
   bate exatamente com a contagem de nós-folha (sem id/tema duplicado).
4. Build isolado (`cp -r` para `/tmp`, `node ferramentas/montar-site.mjs`) rodou sem erro, confirmando
   que nada em `public/`, `index.html` ou no site quebrou.

Nenhum arquivo fora de `objetivas/<slug>.json` das 12 matérias foi alterado (nem `questoes/*.json`,
nem `index.html`, nem `css/`, `api/` ou `db/`).

## Uma questão por artigo do CTB em transito.json (dezembro/2026)

O usuário pediu, depois da leva "1 questão por nó-folha" descrita acima: "no CTB deveria ter pelo
menos 1 pergunta para cada artigo" — ou seja, não bastam as 97 pastas-tema com 1 questão cada; cada um
dos ~341 artigos da Lei 9.503/97 (CTB) precisa de pelo menos 1 item dedicado, além de cobertura dos
Anexos I e II. **A estrutura de 97 pastas-tema não mudou** — só cresceu o volume de conteúdo dentro de
cada uma.

`objetivas/transito.json`: **97 → 480 itens** (383 itens novos, `lote: 2`, prefixo `otr-` continuado a
partir de `otr-0098`).

Processo:

1. O texto vigente da Lei 9.503/97 (planalto.gov.br/ccivil_03/leis/l9503.htm) foi pesquisado via
   `WebFetch` em pedaços (por faixa de artigo e offset de caractere), pedindo paráfrase técnica
   detalhada artigo por artigo (a ferramenta recusa reprodução literal longa, mesmo texto de lei sendo
   de domínio público pelo art. 8º, IV, da Lei 9.610/98) — preservando todo número, prazo e percentual.
   `curl` direto para planalto.gov.br é bloqueado pelo agent-proxy da sandbox (host não liberado).
2. A `TAXONOMIA_CTB` foi extraída de `index.html` (script Node que isola o literal `const TAXONOMIA_CTB
   = [...]` balanceando colchetes) — confirmados exatamente 97 nós-folha, 1:1 com os 97 itens
   originais. Cada artigo foi mapeado ao nó-folha certo pelo **assunto** do seu conteúdo (lendo o
   artigo), não pela posição numérica — um nó-ancestral "capítulo" costuma indicar a faixa de artigos
   no próprio nome (ex.: "Cap. III · Normas gerais de circulação e conduta (arts. 26–67)"), mas vários
   artigos de um capítulo foram mapeados para nó-folha de outro capítulo quando o assunto combinava
   melhor (ex.: arts. 57–59, sobre circulação de bicicleta/ciclomotor, foram para `ctb-pedestres-ciclistas`
   em vez de ficarem em um nó de "mudança de direção" do Cap. III).
3. Cada questão nova segue o formato de `objetivas/*.json` (`id`, `tema`, `enunciado` citando o artigo
   mas parafraseado, 4 `alternativas`, `gabarito`, `explicacao: {texto, exemplos, dica}`, `lote: 2`),
   com o campo `tema` resolvido pela mesma regra da seção anterior (`temas[0]` do nó, ou o `id` quando
   o nó não tem `temas`) — checado nó a nó via script, nunca generalizado.
4. Trabalho feito em 27 lotes (lote = 1 capítulo ou bloco de artigos), cada um seguido de
   `python3 -c "import json; json.load(open('objetivas/transito.json', encoding='utf-8'))"` — todas as
   validações passaram sem erro.
5. Ao final, uma varredura por regex nos `enunciado` (`art\.?s?\.?\s*([0-9]+(?:-[A-Z])?)`) comparou o
   conjunto de artigos citados contra o conjunto esperado (1 a 341, mais os artigos com sufixo de letra
   introduzidos por leis posteriores, ex.: 7º-A, 25-A, 67-A a 67-E, 129-A/B, 139-A/B, 282-A, 312-A/B
   etc.) — alguns "faltando" apontados pela regex eram falso-positivo (artigo citado só dentro de uma
   questão combinada, tipo "arts. 171 e 172" ou "arts. 16 e 17", onde a regex só pega o primeiro
   número); todos foram checados manualmente por grep no arquivo antes de escrever qualquer questão
   nova, para não duplicar cobertura.

Cobertura final dos artigos (1–341, numeração simples):

- **321 de 341 artigos cobertos** por pelo menos 1 questão dedicada (direta ou combinada com um artigo
  vizinho de conteúdo quase idêntico).
- **20 artigos revogados/vetados, sem questão** (corretamente ignorados, conforme pedido): arts. 11,
  18, 56, 63, 66, 92, 112, 149, 151, 157, 262, 264, 283, 299, 300, 318, 321, 322, 324 e 335.

Cobertura dos artigos com sufixo de letra (ex.: 67-A, 129-B): todos os identificados na pesquisa como
vigentes foram cobertos; os vetados (67-B, 67-D, 77-F, 233-A, 242-A, 271-A, 310-A) ficaram
corretamente sem questão.

Anexos I (conceitos e definições) e II (sinalização): os 12 nós-folha da taxonomia que cobrem esses
anexos (`ctb-via-*`, `ctb-rodovia-estrada`, `ctb-ciclovia-ciclofaixa`, `ctb-placas-*`,
`ctb-marcas-pavimento`, `ctb-anexo2-*`) tinham 1 questão-semente cada; cada um ganhou mais 1 a 3
questões sobre conceitos/dispositivos distintos citados no próprio nome do nó (ex.: acostamento,
canteiro central, cruzamento, via arterial/coletora, faixa de domínio, ilha, placas R-1/R-6a/A-1a,
marcas transversais/de canalização, semáforo de pedestres/sonoro, gesto de parada, cones/tachas) — uma
escolha deliberada de cobrir os conceitos mais testáveis de cada nó, em vez de criar 1 questão para
cada um dos ~125 termos do Anexo I individualmente (volume que extrapolaria o formato "poucos itens por
pasta" do restante do arquivo).

Verificação final (Passo 4 do pedido):

- JSON válido em todos os 27 lotes e na versão final (480 itens).
- Nenhum `id` duplicado no arquivo.
- Script Node reproduzindo `temasDiretosTaxonomia` confirmou: **480 de 480 itens** com `tema` batendo
  exatamente com um nó-folha real da `TAXONOMIA_CTB` (0 caíram em "Outros assuntos").
- Build isolado (`cp -r` para `/tmp`, `node ferramentas/montar-site.mjs`) rodou sem erro.
- `git diff --stat` confirmou que, dentre os arquivos sob meu controle nesta tarefa, só
  `objetivas/transito.json` foi alterado (outros arquivos apareceram como já modificados antes desta
  tarefa começar, sem relação com este trabalho).

## Ids de `questoes/` e `objetivas/` são UM namespace só (dezembro/2026)

O deploy na Vercel falhou duas vezes seguidas (`node ferramentas/sincronizar.mjs` saindo com código 1).

**Primeira causa:** dois arquivos novos de `objetivas/` usaram prefixo de `id` com só 2 letras —
`dh-0001...` (direitos-humanos) e `pp-0001...` (processo-penal) — e o script exige
`ID_VALIDO = /^[a-z]{3}-\d{4}$/` (exatamente 3 letras minúsculas). Renomeado pra `dih-`/`ppn-`.

**Segunda causa, mais importante e menos óbvia:** o `ferramentas/sincronizar.mjs` valida TODOS os ids —
de `questoes/*.json` e de `objetivas/*.json` — contra o MESMO `Set` (`vistos`), na mesma passada, antes de
gravar qualquer coisa. Ou seja, **o id é um namespace único entre as duas pastas inteiras**, não só dentro
de cada arquivo. 8 matérias novas de `objetivas/` reusaram o mesmo prefixo que `questoes/<mesma-matéria>.json`
já usa (conferido em `questoes/indice.json`, campo `prefixo`): `con`, `adm`, `pen`, `eti`, `inf`, `fis`,
`geo`, `ing` apareciam idênticos nos dois lados (ex.: `con-0001` existia tanto em `questoes/constitucional.json`
quanto em `objetivas/constitucional.json`), e um único id repetido aborta a publicação inteira. Renomeado só
o lado `objetivas/` desses 8 arquivos pra prefixos exclusivos: `ocs`, `oad`, `ope`, `oet`, `oin`, `ofs`,
`oge`, `oig`.

**Regra: antes de escrever ids em massa em `objetivas/*.json`, nunca reusar o `prefixo` que
`questoes/indice.json` já define pra aquela matéria — e, de forma geral, checar a unicidade do id contra
TODOS os arquivos de `questoes/` e `objetivas/` juntos (não só dentro do arquivo que você está editando),
além do formato `^[a-z]{3}-\d{4}$`. Um script que varre as duas pastas numa passada só, comparando contra um
único `set`, é a forma de pegar isso antes do deploy.**

## Mais de 1 questão por artigo do CTB em transito.json (dezembro/2026, continuação)

Depois da leva "1 questão por artigo" (seção acima, 97 → 480 itens), o usuário pediu mais uma rodada:
*"todos os artigos, pois os artigos podem ter mais de um assunto, pode-se elaborar várias questões por
assunto quando possível, se limitando a 10 [por artigo], só que escreva (persista no arquivo) a cada 10
perguntas"*.

**Nesta sessão foram criados 20 itens novos** (`otr-0481` a `otr-0500`, `lote: 3`), gravados em 2 lotes de
10 (persistência real em disco a cada lote, lendo e reescrevendo `objetivas/transito.json` — não ficou
nada só em memória). `480 → 500` itens.

Escopo coberto nesta rodada (não é exaustivo — ver "Limitação" abaixo):

- **Confirmação de que os ~341 artigos continuam 100% cobertos** (nenhum artigo "perdeu" a única questão
  que tinha): rodado o mesmo script de varredura por regex `art(?:igo)?s?\.?\s*(\d{1,3})` da rodada
  anterior sobre `enunciado`/`explicacao.texto`/`explicacao.dica`; os únicos dois "faltando" apontados pela
  regex (arts. 164 e 172) são falso-positivo confirmado por grep manual (citados só dentro de "arts. 163 e
  164" / "arts. 171 e 172", onde a regex global pega o primeiro número da combinação duas vezes, mas o
  segundo número aparece como match isolado também — ambos já têm questão própria).
- **Sub-assuntos adicionais** cobertos, com a lista de incisos/parágrafos já citados no arquivo checada por
  grep antes de escrever cada item novo (pra não duplicar cobertura):
  - **Art. 162** (dirigir sem habilitação adequada): incisos III (categoria errada), VI (sem
    lentes/prótese/aparelho exigido na CNH) e VII (sem curso especializado) — o I (sem CNH/PPD/ACC) e a
    combinação II+V (cassada/suspensa/vencida) já estavam cobertos.
  - **Art. 181** (estacionar): incisos V (pista de rodovia/via de trânsito rápido ou local proibido por
    sinalização) e XIX (vaga de transporte escolar) — I, VIII e XX já cobertos.
  - **Art. 230** (conduzir em desacordo): incisos II (passageiro na carroceria), III (anti-radar), IV
    (sem nenhuma placa), XV (propaganda no para-brisa/vidros), XVI (vidro com película/adesivo que
    prejudica visibilidade) e XXIII (jornada de motorista profissional, art. 67-C) — XIX e XX já cobertos.
  - **Art. 179** (reparo na via): inciso II (demais vias, leve) — o I (rodovia/via rápida, grave) já
    estava coberto.
  - **Arts. 302, 303, 306 e 308** (crimes): causas de aumento de pena do homicídio/lesão culposos
    (art. 302, §1º, II e III; art. 303, §2º), a forma qualificada por álcool/droga (art. 302, §3º; art.
    303, §2º), o modo de constatação da capacidade psicomotora alterada (art. 306, §1º) e o resultado
    morte do racha (art. 308, §2º) — os caputs desses artigos já estavam cobertos.
  - **Art. 309** (dirigir sem habilitação gerando perigo de dano): questão nova diferenciando o crime
    (exige risco concreto) da infração administrativa do art. 162, I (não exige).

Texto de todos os dispositivos novos pesquisado via `WebFetch` em planalto.gov.br/ccivil_03/leis/l9503.htm
(mesma restrição da rodada anterior: a ferramenta recusa reprodução literal longa, só paráfrase técnica
preservando número/prazo/percentual; `curl` direto é bloqueado pelo agent-proxy).

Verificação feita (replicando o método da rodada anterior):

1. **Unicidade de id**: dentro do arquivo (500 itens, 500 ids distintos) e no namespace global de
   `questoes/*.json` + `objetivas/*.json` juntos (2.310 ids no total, 0 duplicados).
2. **Tema**: script Node que extrai `TAXONOMIA_CTB` de `index.html` e confirma, para os 500 itens, que o
   `tema` bate com um nó-folha real (usando `temas[0]` quando o nó tem `temas`, senão o `id` do nó) — 0
   itens fora da árvore.
3. **Build isolado** (`cp -r` para `/tmp`, `node ferramentas/montar-site.mjs`) rodou sem erro.
4. **`git diff --stat`** mostrou só `objetivas/transito.json` alterado (2 inserções/1 remoção — só o
   array sendo reescrito; nenhum outro arquivo do repositório tocado por esta tarefa).
5. **Validação de formato** rodada contra TODOS os 500 itens do arquivo (não só os novos): id no formato
   `^[a-z]{3}-\d{4}$` com prefixo `otr`, 3 a 5 alternativas distintas e não vazias, gabarito dentro do
   intervalo, `explicacao.texto`/`explicacao.dica` não vazios, `explicacao.exemplos` com exatamente 2
   strings não vazias — tudo passou.

**Limitação desta sessão (importante, para quem for continuar):** o pedido original é "todos os artigos,
limite de 10 por artigo" — isto é, em tese cada um dos 321 artigos vigentes poderia ganhar mais perguntas,
até o teto de 10. Nesta sessão só 11 artigos (162, 165→indiretamente via crimes, 179, 181, 230, 302, 303,
306, 308, 309 — e o 165 não recebeu item novo) receberam reforço, escolhidos por serem os que têm mais
sub-assuntos testáveis (listas longas de incisos ou parágrafos com penas diferentes) — não foi uma
varredura exaustiva dos 321 artigos perguntando "este tem mais de um assunto?" um por um. Ou seja, **ainda
há bastante espaço dentro do limite de 10/artigo que não foi usado** — a maioria dos 321 artigos continua
com só 1 questão. Quem continuar deve: (a) rodar de novo o script de cobertura por artigo (regex +
checagem manual) contado por artigo (não só "tem pelo menos 1"), (b) escolher os próximos artigos com mais
incisos/parágrafos ainda não explorados, (c) manter o lote de 10 com persistência a cada lote, como feito
aqui.

## Combinado para depois (ainda não implementado)

- **Olho no CTB:** ícone que abre um modal com o texto do artigo, a explicação e, quando houver, uma imagem. O conteúdo fica salvo uma vez por artigo; as questões apontam para ele pelo campo `ref`. Falta decidir se o modal fica disponível antes de responder (consulta) ou só depois (correção).
- **CTB por artigo e dispositivo:** número de itens proporcional a caput, incisos e parágrafos; navegação por capítulo e busca por número do artigo.
- **Resoluções do Contran:** em 2021 foram 25 dos 30 itens de trânsito, mas a numeração mudou na consolidação de 2020 a 2022. Pesquise o texto vigente antes de escrever qualquer item sobre resolução.
- **Português por texto-base:** textos com 8 a 12 itens, em painel recolhível, com destaque do trecho citado.
- **Raciocínio lógico e Física com números sorteados:** modelos em que o site sorteia os valores e calcula o gabarito.
- **PWA offline:** manifesto e service worker para instalar na tela inicial e estudar sem internet.

## Rodada 3 — continuação da varredura artigo-por-artigo (honesta, PARCIAL)

Pedido do usuário: percorrer **todos os 321 artigos vigentes** (não só os 11 de listas longas de incisos já
tratados na rodada 2: 162, 179, 181, 230, 302, 303, 306, 308, 309), um por um, avaliando se cada um tem mais
de um sub-assunto testável, respeitando teto de 10 questões/artigo, com persistência a cada ~10 itens novos.

**O que foi feito nesta sessão (muito aquém do pedido completo — registrado para não fingir conclusão):**

- Confirmado o estado inicial: `objetivas/transito.json` tinha 500 itens (`otr-0001`..`otr-0500`), cobrindo
  314 números de artigo citados explicitamente no enunciado (os ~7 restantes dos 321 "vigentes" citados no
  pedido são artigos cujo texto é referenciado sem o padrão regex `art\.?\s*\d+`, não uma lacuna real).
- Verificado por busca na web que o **art. 56 do CTB é VETADO** (assim como o 56-A) — não é um artigo
  vigente faltando questão, é um artigo sem texto em vigor, corretamente fora do escopo.
- Revisado em profundidade o **art. 29** (regras gerais de circulação e conduta, caput + 12 incisos + 2
  parágrafos), que tinha só 2 questões (incisos IV e VII) apesar de ser um dos artigos com mais sub-temas
  distintos do capítulo III. Adicionadas 3 questões novas, cada uma sobre um sub-assunto ainda não coberto:
  - `otr-0501` (tema `ctb-preferencia`): inciso III — preferência em cruzamento não sinalizado (rotatória
    vs. regra da direita).
  - `otr-0502` (tema `ctb-seguranca-pedestres`): §2º — hierarquia de responsabilidade pela segurança
    (maior porte protege o menor, motorizado protege o não motorizado, todos protegem o pedestre).
  - `otr-0503` (tema `ctb-via-pista-faixa`): inciso V — uso de acostamento/calçada restrito a emergência
    ou acesso imediato a imóvel/vaga.
  Art. 29 ficou com 5 questões no total — ainda abaixo do teto de 10, mas cobrindo agora os sub-assuntos
  mais citados em prova desse artigo.
- Spot-check (não revisão completa) de mais alguns artigos citados no pedido como exemplo (47, 58, 65, 92,
  136, 148, 169): cada um já tem 1 a 3 questões cobrindo seu(s) assunto(s) principal(is) e, pela leitura do
  texto de cada um, não pareceu haver sub-assunto relevante extra óbvio para adicionar sem forçar
  quantidade — mas isso foi uma checagem pontual, não uma varredura artigo a artigo como o pedido exige.

**O que NÃO foi feito (a esmagadora maioria da tarefa continua em aberto):**

- Dos 321 artigos vigentes, **apenas o art. 29 recebeu revisão de verdade com decisão "precisa reforço,
  aqui estão as questões"**. Os outros ~320 artigos (incluindo os 314 que já apareceram no regex de
  cobertura) **não foram revisados um a um nesta sessão** — nem mesmo os 11 já tratados na rodada 2 foram
  reconferidos quanto ao teto de 10.
- Não foi percorrida nenhuma lista sistemática capítulo a capítulo (ex.: capítulo I a III já citados aqui,
  capítulos de infrações gravíssimas 162-168, 173-175 etc.) decidindo artigo por artigo "precisa de reforço
  ou não".
- **Para a próxima rodada continuar exatamente daqui:** comece pelo capítulo III (normas gerais de
  circulação, arts. 26 a 67), que é rico em sub-assuntos e tem vários artigos ainda só com 1 questão (ex.:
  arts. 47, 58, 61, 65 — conferir cada um com o texto oficial do Planalto antes de decidir se precisa de
  reforço), depois avance capítulo a capítulo até o XX. Mantenha o padrão de persistir a cada ~10 itens
  novos.

## Totais após esta sessão

- Itens novos: **3** (`otr-0501` a `otr-0503`).
- Novo total do arquivo: **503** itens.
- Artigos efetivamente revisados nesta rodada (decisão tomada, com ou sem reforço): **1** (art. 29).
- Artigos que ganharam questão extra: **1** (art. 29, +3 questões).
- Tarefa **NÃO está completa** — muito longe disso. Precisa de várias rodadas futuras para cobrir os 321
  artigos de verdade, artigo por artigo.

Validação rodada nesta sessão (igual à rodada anterior): unicidade de id (arquivo + namespace global
`questoes/`+`objetivas/`), tema batendo com nó real da `TAXONOMIA_CTB`, build isolado
(`node ferramentas/montar-site.mjs` em cópia em `/tmp`) sem erro, `git diff --stat` mostrando só
`objetivas/transito.json` alterado nesta etapa (o SKILL.md também muda, nesta mesma rodada, para
documentar), e as regras de formato (id/alternativas/gabarito/explicação) rodadas contra todos os 503
itens do arquivo — 0 problemas.
