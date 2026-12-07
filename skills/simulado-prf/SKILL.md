---
name: simulado-prf
description: Use ao criar, ampliar ou manter o Simulado PRF (site pessoal de itens Certo/Errado no estilo Cebraspe, em HTML/JS com questões em JSON), inclusive para gerar o próximo lote a partir do desempenho.json.
---

# Simulado PRF

Site pessoal de estudo para o concurso da Polícia Rodoviária Federal, no formato Certo/Errado da Cebraspe. O usuário resolve no celular Android. Quando ele erra, o item fica marcado e a explicação aparece logo abaixo. O banco cresce em lotes: conforme ele resolve, geramos mais, guiados pelo que ele errou e pelo que votou como fácil ou difícil.

Para escrever os itens, siga também a skill **padroes-cebraspe** (mecânicas da banca, regras de redação, causas de anulação).

## Decisões já tomadas

- **Uso pessoal, custo zero.** Hospedagem no plano gratuito (Hobby) da Vercel, com o endereço `.vercel.app`; o plano é só para uso não comercial. Cloudflare Pages é a alternativa. Se um dia virar produto pago, a Vercel exige o plano Pro.
- **Site estático, sem servidor nem login.** As questões ficam em um arquivo JSON por matéria, baixado só quando a aba da matéria é aberta.
- **Histórico no navegador (localStorage).** Fica guardado no próprio celular, por item: acertos, erros, último resultado, voto e marca de gabarito suspeito. São poucos KB. O usuário não usa iPhone, então a limpeza automática do Safari após 7 dias não se aplica.
- **A rodada começa do zero a cada visita.** O histórico de erros e votos é permanente; as respostas da rodada, não.
- **Ordem dos itens na rodada:** primeiro os nunca respondidos, depois os errados por último, depois o resto, cada grupo sorteado. Exibe de 20 em 20.
- **Abas:** Misto (todas as matérias), uma por matéria, Meus erros.
- **Visual:** vermelho e verde só nas bordas laterais do card, nas linhas e na margem do papel pautado e nas bolhas. O texto fica sempre na cor normal, porque texto vermelho cansa a vista (pedido do usuário). A explicação tem quatro partes: por que, fundamento, pegadinha e para memorizar.
- **Voto após responder:** botões “Fácil” e “Difícil”, mais “Gabarito suspeito” para itens que pareçam errados.
- **Desempenho exportável:** botão que baixa (na Vercel) ou copia o `desempenho.json`, com os temas mais errados, os votos e os itens suspeitos.

## Estrutura do projeto

```
Quiz/
  index.html                 app inteiro (HTML + CSS + JS)
  questoes/indice.json       lista de matérias, totais e temas (gerado pelo script)
  questoes/<slug>.json       itens de cada matéria
  desempenho.json            exportado pelo site; o usuário coloca aqui antes de pedir um lote
  ferramentas/indexar.py     valida o banco e reconstrói o indice.json
  skills/                    esta skill e a padroes-cebraspe
```

Aberto direto do disco (`file://`), o navegador bloqueia a leitura dos JSON. Para testar no PC, use a extensão Live Server do VS Code ou publique na Vercel (importar a pasta, sem etapa de build).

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

1. **Leia o desempenho.** O usuário deixa o `desempenho.json` na pasta do projeto ou cola o conteúdo no chat. Campos úteis: `temas` (por matéria e tema: erradas, taxa de erro, votos fácil e difícil, `classe`), `erradas_por_ultimo`, `votos` e `gabarito_suspeito`.
2. **Leia o banco atual** (`questoes/*.json`) para saber os ids, os temas cobertos e os enunciados que já existem.
3. **Resolva primeiro os suspeitos.** Para cada id em `gabarito_suspeito`, confira o item contra a fonte vigente e diga ao usuário o que encontrou. Só altere um item existente com a concordância dele, mantendo o mesmo id.
4. **Calcule a mistura do lote** (regra combinada com o usuário):
   - **40%** para temas de `classe: "dificil"` (com erro ou voto difícil), proporcional a erradas + votos difícil. Os itens devem atacar a mesma pegadinha que o derrubou, com enunciado novo. Abra os itens de `erradas_por_ultimo` para ver o que exatamente ele errou.
   - **10%** para temas de `classe: "facil"`.
   - **50%** pelo padrão da banca: peso das matérias e temas no edital e na incidência das provas (skill padroes-cebraspe), começando pelos temas ainda não cobertos.
   - Sem desempenho ainda, o lote inteiro segue o padrão da banca.
5. **Escreva os itens** com a skill padroes-cebraspe. Mantenha entre 45% e 55% de gabarito Certo por matéria e varie as mecânicas.
6. **Acrescente sem apagar.** Novos itens vão para o fim do arquivo da matéria, com ids seguintes, o próximo número de `lote` e a `origem` certa. Nunca remova, reordene ou reescreva itens existentes.
7. **Valide e indexe:** `python ferramentas/indexar.py`. O script recusa ids repetidos, gabarito fora de C/E e explicação incompleta, e atualiza o `indice.json`.
8. **Entregue na pasta do usuário** e diga quantos itens entraram por matéria e por origem.

## Escala

- **Lote 1 (2026-12-07):** cerca de 50 itens por matéria, incluindo os 12 exemplos originais.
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
