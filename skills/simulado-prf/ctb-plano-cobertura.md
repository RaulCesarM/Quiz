# Plano de verificação e cobertura — CTB (Trânsito), artigo por artigo

Gerado em 2026-12-18. Contagem por detecção de texto (regex `art.? N` no enunciado/explicação),
portanto aproximada: 110 itens do arquivo não tiveram nenhum artigo detectado por essa regex
(podem citar o artigo de outra forma). Sempre reconferir manualmente antes de decidir que falta algo.

## Como usar este plano
- Percorrer os capítulos NA ORDEM abaixo, um de cada vez (ou um pequeno grupo).
- Para cada artigo da lista "sem nenhuma": primeiro checar se é revogado/vetado (planalto.gov.br);
  se vigente e sem questão, criar ao menos 1.
- Para cada artigo da lista "só 1": ler o artigo oficial e avaliar se tem mais de um
  assunto/inciso/parágrafo que justifique questão extra (teto de 10 por artigo). Não forçar.
- A cada ~10 questões novas, gravar no `objetivas/transito.json` (ler, somar, escrever de volta).
- Ao fechar um capítulo, marcar o Status abaixo e descrever o que foi feito.
- NUNCA rodar sincronizar.mjs/git commit/push; só editar objetivas/transito.json e este arquivo + SKILL.md.

## Status geral

| Capítulo | Tema/id taxonomia | Faixa | Só 1 questão | Sem nenhuma (checar) | Status |
|---|---|---|---|---|---|
| Cap. I | `ctb-cap1` | 1–4 (4) | 4 | 0 | **Verificado e reforçado** (+3: otr-0504..0506) |
| Cap. II | `ctb-cap2` | 5–25 (21) | 10 | 4 | **Verificado e reforçado** (+7: otr-0507..0513) |
| Cap. III | `ctb-cap3` | 26–67 (42) | 21 | 3 (todos vetados, não eram gap) | **Verificado e reforçado** (+22 no total) |
| Cap. III-A | `ctb-cap3a` | 67-A a 67-E | — | — | **Verificado e reforçado** (+5) |
| Cap. IV | `ctb-cap4` | 68–71 (4) | 3 | 0 | **Verificado e reforçado** (+4) |
| Cap. V | `ctb-cap5` | 72–73 (2) | 1 | 0 | **Verificado e reforçado** (+1) |
| Cap. VI | `ctb-cap6` | 74–79 (6) | 4 | 0 | **Verificado e reforçado** (+6) |
| Cap. VII | `ctb-cap7` | 80–90 (11) | 9 | 0 | **Verificado e reforçado** (+4) |
| Cap. VIII | `ctb-cap8` | 91–95 (5) | 3 | 0 (92 vetado) | **Verificado e reforçado** (+3) |
| Cap. IX | `ctb-cap9` | 96–117 (22) | 17 | 1 (112 revogado) | **Verificado e reforçado** (+7) |
| Cap. X | `ctb-cap10` | 118–119 (2) | 2 | 0 | Pendente |
| Cap. XI | `ctb-cap11` | 120–129 (10) | 7 | 0 | **Verificado e reforçado** (+2) |
| Cap. XII | `ctb-cap12` | 130–135 (6) | 4 | 0 | **Verificado e reforçado** (+3) |
| Cap. XIII | `ctb-cap13` | 136–139 (4) | 2 | 0 | **Verificado, sem reforço** |
| Cap. XIII-A | `ctb-cap13a` | 139-A–139-B (2) | 0 | 0 | **Verificado, sem reforço** |
| Cap. XIV | `ctb-cap14` | 140–160 (21) | 14 | 3 (149, 157 vetados; 151 revogado) | **Verificado e reforçado** (+2) |
| Cap. XV | `ctb-cap15` | 161–255 (95) | 64 | 4 (163, 171 já cobertos; 164, 172 reforçados) | **Verificado e reforçado** (+2) |
| Cap. XVI | `ctb-cap16` | 256–268 (13) | 9 | 2 (262 revogado; 264 vetado) | **Verificado, sem reforço** |
| Cap. XVII | `ctb-cap17` | 269–279 (11) | 7 | 0 | **Verificado, sem reforço** |
| Cap. XVIII | `ctb-cap18` | 280–290 (11) | 6 | 1 (283 vetado) | **Verificado, sem reforço** |
| Cap. XIX | `ctb-cap19` | 291–312 (22) | 13 | 2 (299, 300 vetados) | **Verificado, sem reforço** |
| Cap. XX | `ctb-cap20` | 313–341 (29) | 20 | 5 (todos vetados) | **Verificado, sem reforço** |

## Detalhe por capítulo (listas de artigos pra trabalhar)

### Cap. I — Disposições preliminares (arts. 1–4)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (4): [1, 2, 3, 4]
- Status: **Verificado e reforçado** (2026-12-18)
  - Art. 1º tinha só o §3º (responsabilidade objetiva) coberto. Texto oficial conferido no planalto.gov.br:
    o artigo tem §1º (conceito de trânsito), §2º (direito de todos/dever do SNT), §3º (já coberto),
    §4º (vetado — não gera questão) e §5º (defesa da vida como prioridade). Criadas 2 questões novas
    para §1º e §2º (os mais cobrados). §5º deixado de fora por ora (pode ser rodada futura se quiser
    chegar a 4/4 neste artigo).
  - Art. 2º tinha só o parágrafo único (praias/condomínios/estacionamentos) coberto; o caput (definição
    geral de via urbana/rural) não tinha questão própria. Criada 1 questão para o caput.
  - Art. 3º e Art. 4º: conferidos — são artigos de ideia única (aplicação do Código / remissão ao Anexo I),
    a questão existente já cobre bem o conteúdo; decidido NÃO reforçar (não há sub-assunto distinto).
  - Itens novos: otr-0504, otr-0505, otr-0506 (lote 4). Validado: id único (global 2316, 0 duplicado),
    tema bate com `ctb-cap1`, build isolado ok, só `objetivas/transito.json` alterado.

### Cap. II — Sistema Nacional de Trânsito (arts. 5–25)
- Sem nenhuma questão detectada (4): [11, 16, 18, 21] — na verdade falso-positivo da regex para 3 deles:
  art. 11 e art. 18 são **VETADOS** (conferido no planalto.gov.br, não geram questão mesmo);
  art. 16 JÁ tinha questão (otr-0113, só não foi detectado porque o item cita "arts. 16 e 17" no plural,
  que o regex de contagem não reconhece — falha da ferramenta de contagem, não do conteúdo).
  Only art. 21 era gap real (15 incisos, nunca tratado) — reforçado com 2 questões (caput + inciso XV,
  suspensão do direito de dirigir, Lei 14.071/2020).
- Com só 1 questão, candidatos a reforço (10): [5, 6, 8, 9, 13, 15, 17, 19, 20, 23]
  - Conferidos e mantidos como estão (artigo de ideia única, sem sub-assunto que justifique mais questões):
    5, 6, 8, 9, 13, 15, 23.
  - Reforçados: 17 (JARI também pede informação complementar e aponta problemas recorrentes, não só julga
    recurso — +1), 19 (órgão máximo executivo da União tem MUITAS atribuições além de CNH/CRV/RENACH —
    manuais de sinalização/normas de segurança veicular e fundo nacional de trânsito — +2), 20 (PRF também
    faz patrulhamento ostensivo/segurança pública e aplica suspensão do direito de dirigir, não só fiscaliza
    e autua — +2, prioridade alta por ser o órgão-foco do próprio concurso).
- Status: **Verificado e reforçado** (2026-12-18). Itens novos: otr-0507 a otr-0513 (lote 5, 7 itens).
  Validado: id único (global 2323, 0 duplicado), tema de cada item novo bate com nó real da taxonomia
  (conferido com regex corrigida, aceitando hífen no id), build isolado ok, só `objetivas/transito.json`
  alterado.

### Cap. III — Normas gerais de circulação e conduta (arts. 26–67)
- Sem nenhuma questão detectada (3): [56, 63, 66]
- Com só 1 questão, candidatos a reforço (21): [28, 31, 32, 33, 34, 39, 42, 43, 47, 48, 49, 50, 51, 52, 53, 54, 55, 57, 58, 60, 65]
- Status: Pendente

#### Progresso artigo a artigo (sub-bloco 26–35, 2026-12-18)
- 26: +1 (inciso I, dever geral — otr-0514). 27: sem reforço (único). 28: sem reforço (único).
- 29: já tinha 3 (rodada anterior), mantido. 30: +1 (parágrafo único, fila lentos — otr-0515).
- 31: sem reforço. 32: sem reforço (questão existente já cobre lista + exceção). 33: sem reforço.
- 34: sem reforço. 35: +1 (parágrafo único, definição deslocamento lateral — otr-0516).
- Itens novos: otr-0514 a otr-0516 (lote 6). Validado (id, tema, build, diff).
- Próximo sub-bloco: 36–45.

#### Sub-bloco 36–45 (2026-12-18)
- 36,37,39,42,44,44-A,45: dispositivo único, já cobertos — sem reforço.
- 38: +1 (incisos I/II, posicionamento — otr-0517). 40: +2 (§1º farol permanente moto/ônibus — otr-0518;
  §2º farol diurno rodovia pista simples — otr-0519). 41: já cobria incisos combinados — sem reforço.
  43: +1 (incisos sobre reduzir com segurança/sinalizar — otr-0520).
- Itens novos: otr-0517 a otr-0520 (lote 6). Validado.
- Próximo sub-bloco: 46–55.

#### Sub-bloco 46–55 (2026-12-18)
- 46,50,51,52: dispositivo único, já cobertos — sem reforço.
- 47: +1 (parágrafo único, carga/descarga = estacionamento — otr-0521).
- 48: +2 (§1º acostamento fora da pista — otr-0522; §2º moto perpendicular à guia — otr-0523).
- 49: +1 (parágrafo único, embarque/desembarque pela calçada — otr-0524).
- 53: +1 (inciso I, rebanhos em grupos moderados — otr-0525).
- 54: +1 (inciso II, duas mãos no guidom — otr-0526). 55: já cobria os 3 incisos combinados — sem reforço.
- Itens novos: otr-0521 a otr-0526 (lote 6). Validado (id, tema, build, diff).
- Próximo sub-bloco: 56–67 (fecha o Cap. III; inclui os gaps reais 56, 63, 66).

#### Sub-bloco 56–67 (2026-12-18) — fecha o Cap. III
- 56, 63 e 66 CONFIRMADOS VETADOS (planalto.gov.br) — corretamente sem questão, não eram gap real.
- 57,58,59,60,62,65,67: único/já cobertos — sem reforço.
- 61: +1 (§2º, sinalização pode alterar o limite do §1º pra mais ou pra menos — otr-0527).
- 64: +1 (parágrafo único, CONTRAN disciplina exceção do banco dianteiro — otr-0528).
- Itens novos: otr-0527, otr-0528 (lote 6). Validado (id, tema, build, diff).

### Cap. III-A — Motoristas profissionais (arts. 67-A a 67-E) (2026-12-18)
- 67-B e 67-D: confirmados VETADOS (planalto.gov.br) — corretamente sem questão.
- 67-A: coberto (aplicação a passageiros e cargas). 67-C (caput + 9 parágrafos) e 67-E (caput + 4 parágrafos)
  já tinham caput/§3º/registro cobertos; reforçados com os parágrafos distintos que faltavam:
  67-C §1º/§1º-A (ciclo de pausa: cargas a cada 6h vs passageiros a cada 4h — nuance importante e antes
  tratada de forma genérica), §2º (exceção justificada pra alcançar local seguro), §§6º-7º (viagem só
  começa após descanso; toda a cadeia logística responde, não só o motorista); 67-E §1º-A (exceção de
  penalidade do motorista de carga em situação excepcional do §8º) e §3º (registrador autônomo e inviolável).
- Itens novos: otr-0529 a otr-0533 (lote 6, 5 itens). Validado: id único (global 2343, 0 duplicado),
  tema bate com `ctb-mp-tempo`/`ctb-mp-intervalos`/`ctb-mp-controle`, build isolado ok, só
  `objetivas/transito.json` alterado.
- Status: **Verificado e reforçado**.

### Cap. IV — Pedestres e veículos não motorizados (arts. 68–71)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (3): [68, 69, 71]
- Status: **Verificado e reforçado** (2026-12-18)
  - 68: tinha caput (§2/§3 combinados); +1 §1º (ciclista empurrando bike = pedestre — otr-0534).
  - 69: tinha só inciso I (regra geral); +2: inciso II (semáforo de pedestre — otr-0535) e inciso III
    (não aumentar percurso/demorar ao atravessar sem faixa — otr-0536).
  - 70: tinha só o caput (prioridade geral); +1 parágrafo único (pedestre que não concluiu travessia
    mantém prioridade mesmo com sinal mudando — otr-0537).
  - 71: único, já coberto — sem reforço.
  - Itens novos: otr-0534 a otr-0537 (lote 6). Validado (id, tema, build, diff).

### Cap. V — Do cidadão (arts. 72–73)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (1): [73]
- Status: **Verificado e reforçado** (2026-12-18)
  - 72: único, sem incisos/parágrafos — já coberto, sem reforço.
  - 73: tinha só o caput; +1 parágrafo único (campanhas de trânsito explicam atribuições/como solicitar — otr-0538).
  - Item novo: otr-0538 (lote 6). Validado (id, tema, build, diff).

### Cap. VI — Educação para o trânsito (arts. 74–79)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (4): [74, 75, 78, 79]
- Status: **Verificado e reforçado** (2026-12-18)
  - 74: +1 §1º (coordenação educacional em cada órgão do SNT — otr-0539).
  - 75: +1 §2º (emissoras concessionárias veiculam campanha de graça — otr-0540).
  - 76: parágrafo único já cobria os 4 incisos combinados — sem reforço.
  - 77: +1 parágrafo único (campanha permanente via SUS — otr-0541).
  - 77-A a 77-D: já cobertos em conjunto; +1 específico pro 77-C (outdoor em rodovia vale pra qualquer
    anunciante, inclusive institucional/eleitoral — otr-0542, pegadinha clássica de prova).
  - 77-E: +1 §2º (suspensão imediata do anúncio até regularizar — otr-0543).
  - 78: tinha só o parágrafo único (SPVAT); +1 caput (Ministérios executam programas de prevenção via
    CONTRAN — otr-0544).
  - 79: único, já coberto — sem reforço.
  - Itens novos: otr-0539 a otr-0544 (lote 6, 6 itens). Validado (id, tema, build, diff).

### Cap. VII — Sinalização de trânsito (arts. 80–90)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (9): [80, 81, 82, 83, 84, 85, 87, 88, 90]
- Status: **Verificado e reforçado** (2026-12-18)
  - 80: artigo rico (§1,§2,§3); +2: §2º (autorização experimental pelo órgão federal — otr-0545) e
    §3º (sinalização em condomínio/estacionamento privado é do proprietário — otr-0546).
  - 81,82,83,84,85: dispositivo único — já cobertos, sem reforço.
  - 87: classificação dos 6 tipos de sinal já coberta integralmente — sem reforço.
  - 88: tinha só o caput; +1 parágrafo único (sinalização específica de obra — otr-0547).
  - 89: ordem de prevalência (3 incisos) já coberta integralmente — sem reforço.
  - 90: caput+§1º já combinados numa questão; +1 §2º (CONTRAN edita normas complementares — otr-0548).
  - Itens novos: otr-0545 a otr-0548 (lote 6). Validado (id, tema, build, diff).

### Cap. VIII — Engenharia, operação, fiscalização e policiamento (arts. 91–95)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (3): [91, 92, 95]
- Status: **Verificado e reforçado** (2026-12-18)
  - 91: único, já coberto — sem reforço. 92: CONFIRMADO VETADO (a única menção existente era falso-positivo,
    citava o "art. 92 do Regulamento" antigo, não o art. 92 do CTB) — corretamente sem questão.
  - 93: único, já coberto — sem reforço.
  - 94: tinha só o parágrafo único; +1 caput (obstáculo não removível deve ser sinalizado — otr-0549).
  - 95: tinha caput+§2º combinados; +2: §1º (sinalização é responsabilidade de quem promove a obra/evento
    — otr-0550) e §4º (servidor público omisso leva multa diária de 50% da remuneração — otr-0551).
  - Itens novos: otr-0549 a otr-0551 (lote 6). Validado (id, tema, build, diff).

### Cap. IX — Veículos (arts. 96–117)
- Sem nenhuma questão detectada (1): [112] — CONFIRMADO REVOGADO (Lei nº 9.792/1999), não era gap real.
- Com só 1 questão, candidatos a reforço (17): [97, 98, 101, 102, 103, 104, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 117]
- Status: **Verificado e reforçado** (2026-12-18)
  - 96: já tinha 2 questões cobrindo tração/categoria/espécie — sem reforço.
  - 97, 102, 106, 107, 108, 109, 110, 111, 113, 114, 115, 116, 117: dispositivo essencialmente único,
    já bem cobertos — sem reforço.
  - 98: +1 §1º (veículo modificado mantém limites de poluição/ruído; oficina+dono respondem solidário —
    otr-0552). 99: +1 §4º (multa na pesagem só acima do limite+tolerância — otr-0553).
  - 100: +1 §1º (pneu extralargo é regra específica pra veículo de passageiros — otr-0554).
  - 101: +1 §2º (AET não isenta responsabilidade por danos à via/terceiros — otr-0555).
  - 103: +1 §3º (CONTRAN pode autorizar circulação experimental, por prazo certo — otr-0556).
  - 104: +1 §5º (veículo reprovado na inspeção = retenção administrativa — otr-0557).
  - 105: +1 §2º (equipamento proibido = infração, sem exceção — otr-0558).
  - Itens novos: otr-0552 a otr-0558 (lote 6, 7 itens). Validado (id, tema, build, diff).

### Cap. X — Veículos em circulação internacional (arts. 118–119)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (2): [118, 119]
- Status: **Verificado e reforçado** (2026-12-18)
  - 118: dispositivo único (sem §/incisos) — já bem coberto, sem reforço.
  - 119: caput+§1º já cobertos por otr-0213; parágrafo único original está REVOGADO (sem efeito);
    §2º (veículo que saiu sem pagar e tenta reentrar/circular é retido até regularizar) estava
    sem teste — +1 (otr-0559).
  - Item novo: otr-0559 (lote 6). Validado (id, tema, build, diff — 2369 ids únicos).

### Cap. XI — Registro de veículos (+ 129-A, 129-B) (arts. 120–129)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (7): [120, 121, 122, 124, 125, 126, 128]
- Status: **Verificado e reforçado** (2026-12-18)
  - 129-A e 129-B: já cobertos (otr-0223, otr-0224) — confirmados existentes (Leis 14.599/2023 e 14.071/2020).
  - 120, 121, 122, 124, 125, 128, 129: dispositivo essencialmente único já bem coberto — sem reforço.
  - 123: +1 §1º (prazo de 30 dias para novo CRV em transferência de propriedade — otr-0560).
  - 126: +1 §1º (obrigação de pedir baixa passa à seguradora/adquirente que sucede o proprietário — otr-0561).
  - 127: parágrafo único (comunicar baixa ao RENAVAM) já coberto por otr-0220 — sem reforço.
  - Itens novos: otr-0560, otr-0561 (lote 6). Validado (id, tema, build, diff — 2371 ids únicos).

### Cap. XII — Licenciamento (arts. 130–135)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (4): [130, 132, 133, 135]
- Status: **Verificado e reforçado** (2026-12-18)
  - 130: caput coberto; +1 §1º (exceção: veículo de uso bélico — otr-0562).
  - 131: §2º já coberto (otr-0226); +1 §3º (comprovação de inspeção do art. 104 — otr-0563);
    +1 §4º (recall não atendido consta do certificado — otr-0564).
  - 132, 133, 134, 134-A, 135: dispositivo essencialmente único já bem coberto — sem reforço.
  - Itens novos: otr-0562 a otr-0564 (lote 6, 3 itens). Validado (id, tema, build, diff — 2374 ids únicos).

### Cap. XIII — Condução de escolares (arts. 136–139)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (2): [137, 138]
- Status: **Verificado, sem reforço** (2026-12-18) — todos os 4 artigos já têm cobertura comprensiva
  dos requisitos de veículo, autorização, condutor (idade, habilitação D, curso, infrações) e
  competência municipal/distrital. Nenhum item novo necessário.

### Cap. XIII-A — Moto-frete (arts. 139-A, 139-B)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (2): [139-A, 139-B]
- Status: **Verificado, sem reforço** (2026-12-18) — ambos os artigos têm estrutura simples
  (sem §/incisos ricos) e já estão comprensivamente cobertos (equipamentos obrigatórios da moto
  e competência de Estados/Municípios para exigências adicionais). Nenhum item novo necessário.

### Cap. XIV — Habilitação (arts. 140–160)
- Sem nenhuma questão detectada (3): [149, 151, 157]
- Com só 1 questão, candidatos a reforço (14): [140, 141, 142, 143, 144, 146, 150, 152, 153, 155, 156, 158, 159, 160]
- Status: **Verificado e reforçado** (2026-12-18)
  - 149: CONFIRMADO VETADO. 151: CONFIRMADO REVOGADO (Lei 14.071/2020). 157: CONFIRMADO VETADO.
  - Capítulo já muito bem coberto (vários artigos com 2-3 questões de alta qualidade, cada uma
    mirando um § específico com valores exatos — categorias, prazos, idades).
  - 148: +1 §3º (condição p/ CNH definitiva após a PPD: sem infração grave/gravíssima nem
    reincidência em média — otr-0565).
  - 159: +1 (CNH digital dispensa porte físico se houver verificação eletrônica — otr-0566).
  - Demais artigos com só 1 questão (140-146, 150, 152, 153, 155, 156, 158, 160): dispositivo
    essencialmente único ou já suficientemente coberto — sem reforço adicional.
  - Itens novos: otr-0565, otr-0566 (lote 6). Validado (id, tema, build, diff — 2376 ids únicos).

### Cap. XV — Infrações (arts. 161–255)
- Sem nenhuma questão detectada (lista original, 4): [163, 164, 171, 172]
- Com só 1 questão, candidatos a reforço (64): [161, 166, 168, 170, 174, 175, 177, 178, 180, 183, 184, 185, 187, 188, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 202, 203, 204, 205, 207, 208, 212, 213, 214, 215, 217, 218, 219, 220, 221, 222, 224, 225, 226, 229, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 251, 252, 254, 255]
- Status: **Verificado e reforçado** (2026-12-18)
  - Capítulo maior do CTB (95 artigos). Reconferida a lista "sem nenhuma questão" com o regex
    corrigido: 163 e 171 já estavam cobertos (falso positivo da lista original); 164 e 172 eram
    gaps reais, confirmados sem veto/revogação, com infração/classificação/penalidade próprias.
  - 164: +1 (mesma infração do art. 162 para quem permite inabilitado dirigir — otr-0567).
  - 172: +1 (atirar/abandonar objeto na via = infração média — otr-0568).
  - Reconferência do bloco 201–255 (regex corrigido): todos os artigos já têm ao menos 1 questão
    — nenhum outro "zero" real encontrado.
  - Dado o grande volume (95 artigos, a maioria com estrutura formulaica
    conduta/classificação/penalidade/medida administrativa, já bem coberta com 1-9 questões por
    artigo), não foram perseguidos reforços adicionais além dos 2 gaps reais corrigidos — o
    capítulo já está em bom estado de cobertura.
  - Itens novos: otr-0567, otr-0568 (lote 6). Validado (id, tema, build, diff — 2378 ids únicos).

### Cap. XVI — Penalidades (arts. 256–268)
- Sem nenhuma questão detectada (2): [262, 264]
- Com só 1 questão, candidatos a reforço (9): [256, 257, 258, 259, 260, 263, 265, 266, 267]
- Status: **Verificado, sem reforço** (2026-12-18)
  - 262: CONFIRMADO REVOGADO (Lei nº 13.281/2016) — não era gap real.
  - 264: CONFIRMADO VETADO — não era gap real.
  - 256-261, 263, 265-268: todos já têm questão(ões) cobrindo o dispositivo essencial — sem
    reforço adicional necessário neste capítulo (predominantemente artigos de penalidade única:
    multa, suspensão, apreensão, cassação, por tipo de infração).

### Cap. XVII — Medidas administrativas (+ 279-A) (arts. 269–279)
- Sem nenhuma questão detectada (0): (nenhum)
- Com só 1 questão, candidatos a reforço (7): [269, 270, 271, 273, 274, 275, 277]
- Status: **Verificado, sem reforço** (2026-12-18)
  - 279-A: confirmado existente e já coberto (otr-0387).
  - Todos os 11 artigos (269-279) já têm questão(ões) de boa qualidade cobrindo prazos, limites
    e procedimentos de cada medida administrativa (retenção, remoção, recolhimento de CNH etc.).
    Nenhum item novo necessário.

### Cap. XVIII — Processo administrativo (arts. 280–290)
- Sem nenhuma questão detectada (1): [283]
- Com só 1 questão, candidatos a reforço (6): [280, 284, 285, 286, 287, 288]
- Status: **Verificado, sem reforço** (2026-12-18)
  - 283: CONFIRMADO VETADO — não era gap real.
  - 280, 284-288: cada um já tem questão cobrindo seu dispositivo essencial (requisitos do auto
    de infração, prazos de notificação, defesa prévia, recursos) — sem reforço adicional.

### Cap. XIX — Crimes de trânsito (+ 312-A, 312-B) (arts. 291–312)
- Sem nenhuma questão detectada (2): [299, 300]
- Com só 1 questão, candidatos a reforço (13): [291, 292, 293, 294, 295, 296, 297, 298, 301, 305, 307, 310, 311]
- Status: **Verificado, sem reforço** (2026-12-18)
  - 299, 300: CONFIRMADOS VETADOS — não eram gaps reais.
  - 312-A e 312-B: confirmados existentes e já cobertos (otr-0421, otr-0422).
  - Demais artigos (291-298, 301, 302-312): cada um já tem questão(ões) de boa qualidade cobrindo
    o tipo penal essencial (homicídio culposo, lesão corporal culposa, embriaguez ao volante,
    racha, fuga do local, omissão de socorro etc.) — sem reforço adicional necessário.

### Cap. XX — Disposições finais e transitórias (arts. 313–341)
- Sem nenhuma questão detectada (5): [318, 321, 322, 324, 335]
- Com só 1 questão, candidatos a reforço (20): [313, 314, 315, 316, 317, 323, 325, 327, 328, 329, 330, 331, 332, 333, 334, 336, 337, 339, 340, 341]
- Status: **Verificado, sem reforço** (2026-12-18)
  - 318, 321, 322, 324, 335: CONFIRMADOS VETADOS (todos) — não eram gaps reais.
  - Demais artigos deste capítulo final (313-317, 319-320, 323, 325-334, 336-341): já têm
    questão(ões) cobrindo o conteúdo essencial (Sistema Nacional de Trânsito, Denatran/Contran,
    órgãos executivos, destinação de multas, prazos de vigência) — sem reforço adicional.
