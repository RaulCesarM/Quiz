---
name: padroes-cebraspe
description: Use ao escrever, revisar ou comentar itens Certo/Errado no estilo da banca Cebraspe (antigo Cespe), em especial para concursos policiais como a PRF; traz as mecânicas da banca, os padrões por disciplina e as causas de anulação.
---

# Padrões dos itens Certo/Errado da Cebraspe

A ideia central: a banca parte de uma fonte verificável (lei, resolução, texto-base, conceito técnico) e altera **um único elemento** para tornar o item errado. Esse elemento pode ser uma palavra-chave, um número, o sujeito, uma condição ou uma relação lógica. Para escrever itens inéditos no mesmo padrão, escolha o dispositivo, decida o gabarito antes de redigir e, se for Errado, aplique **uma** mutação inequívoca. A ambiguidade é a principal causa de anulação.

## Formato da prova da PRF

| | PRF 2018/2019 | PRF 2021 |
|---|---|---|
| Itens | 120 C/E | 120 C/E |
| Bloco I | 50 (Português, RLM, Informática, Física, Ética, Geopolítica, legislação da PRF) | 55: Português 18 (13 de texto + 5 de redação oficial), Língua estrangeira 8, Informática 7, RLM 6, Ética 6, Física 5, Geopolítica 5 |
| Bloco II | 40, Legislação de Trânsito | 30, Legislação de Trânsito (25 sobre resoluções do Contran) |
| Bloco III | 30 (Penal, Processo Penal, Legislação Especial, Direitos Humanos, Administrativo, Constitucional) | 35: Administrativo 7, Constitucional 7, Leg. Especial 6, Penal 5, Processo Penal 5, Direitos Humanos 5 |
| Pontuação | +1 acerto, −1 erro, 0 em branco | igual |

A contagem por matéria de 2021 é de cursinhos; o edital não fixa itens por disciplina. Em dezembro de 2026 não havia edital novo nem banca confirmada. Um simulado fiel tem de 25% a 33% de Trânsito, cerca de 15% de Português e as demais matérias em grupos de 5 a 8 itens.

## Anatomia do item

- **Comando + itens.** Os itens vêm agrupados sob um comando que define a fonte da verdade (“Com base no texto…”, “Considerando a legislação de trânsito…”).
- **Tamanho.** Uma frase de 15 a 45 palavras. Situação hipotética: até 3 períodos, fechando com “Nessa situação hipotética, …”. O erro costuma estar na conclusão; o cenário só ativa a regra.
- **Contexto compartilhado.** Em RLM e Física, um cenário sustenta de 2 a 5 itens.
- **Português.** Textos-base de 2 a 4 parágrafos (300 a 500 palavras). As provas recentes citam “primeiro parágrafo” e “terceiro período”, não números de linha.

## Mecânicas que tornam o item ERRADO

Use o código entre parênteses no campo `mecanica` do item.

1. **Palavra modal ou deôntica (`modal`).** Pode ↔ deve, poderá ↔ deverá, vedado ↔ permitido, privativo ↔ exclusivo (privativo admite delegação, exclusivo não), independentemente de ↔ desde que.
2. **Número, prazo, valor ou limite (`numero`).** A banca troca o número âncora por outro plausível e próximo (90 dias por 6 meses, 2,60 m por 2,50 m). Nunca usa valores absurdos.
3. **Conceito vizinho (`conceito`).** Penalidade × medida administrativa, suspensão × cassação, crime × infração administrativa, detenção × reclusão, anulação × revogação, infração concorrente × concomitante, vírus × ransomware, SaaS × PaaS, acidente com vítima × sem vítima.
4. **Competência (`competencia`).** Troca de quem faz o quê: Contran, Senatran, Detran, PRF, município, juiz, delegado, Ministério Público.
5. **Condição inventada ou exceção apagada (`condicao`).** Exige um requisito que a norma não exige ou nega um pressuposto que ela exige (“independe de sinalização”).
6. **Qualificador apagado (`qualificador`).** Tira a palavra que restringe a regra (ausência “injustificada” vira só “ausência”). É a exceção à regra do incompleto: a omissão generaliza e torna o item errado.
7. **Metade certa, metade errada (`conjuncao`).** Duas proposições ligadas por “e”, “sendo que”, “mas”, com a segunda falsa, porque o leitor confirma o começo e relaxa.
8. **Justificativa verdadeira, conclusão falsa (`causa`).** “Como X, Y” com X verdadeiro e Y falso, ou sem nexo entre eles.
9. **Extrapolação ou causa invertida (`extrapolacao`).** Atribui ao texto um nexo, uma intenção ou uma conclusão que ele não traz (“infere-se”, “conclui-se”).
10. **Totalização (`totalizacao`).** Adjetivos absolutos aplicados a uma realidade parcial, ou categoria técnica que não existe.
11. **Comparação falsa (`comparacao`).** Inverte ou nivela uma comparação quantitativa do texto.
12. **Reescrita (`reescrita`).** Troca de conectivo com outro valor, quebra de referência, regência ou concordância em locução, vírgula entre termos essenciais, vírgula retirada de oração adjetiva explicativa.
13. **Norma desatualizada (`desatualizada`).** Reproduz a regra antiga de uma lei já alterada.
14. **Letra da lei × jurisprudência (`jurisprudencia`).** Cobra a literalidade quando a jurisprudência consolidada a relativiza, ou cobra entendimento superado.

## Padrões que deixam o item CERTO

- **Cópia literal, inclusive da exceção (`literal`).** Muita gente erra por “pensar além da lei”.
- **Paráfrase fiel (`parafrase`).**
- **Incompleto não é errado (`incompleto`).** O item só é errado se o que ele afirma contraria a fonte. Omitir parte de um rol não torna o item errado, desde que nada seja dito como exaustivo.
- **Palavra absoluta que está na norma (`absoluto`).** “Sempre”, “somente” e “deverá” não tornam o item errado por si.
- **Limiar numérico (`limiar`).** O resultado fica logo acima ou logo abaixo do valor citado, para obrigar a conta.
- **Situação hipotética com conclusão correta (`hipotetica`).**
- **Correção mantida, sentido alterado.** Em reescrita, o comando separa correção e sentido; o candidato precisa julgar cada critério.

## Por disciplina

- **Legislação de Trânsito.** Temas recorrentes do CTB: normas gerais de circulação (arts. 26 a 67), crimes de trânsito (291 a 312), infrações, penalidades e medidas administrativas (161 a 279), competências do SNT (7º a 25), habilitação (140 a 160), veículos, registro e licenciamento, sinalização (80 a 90) e os conceitos do Anexo I. Mecânicas típicas: gravidade trocada, penalidade confundida com medida administrativa, fator multiplicador da multa, número de resolução e competência. Nunca monte um rol que possa ser lido como subconjunto de outro. As resoluções do Contran pesam muito, mas foram renumeradas na consolidação de 2020 a 2022: pesquise o texto vigente antes de escrever.
- **Língua Portuguesa.** Interpretação (“infere-se”, “segundo o texto”), reescrita (“seriam mantidos a correção e o sentido caso…”), referência pronominal, valor de conectivos, concordância em locução verbal, regência, crase (o facultativo é o que mais cai), pontuação e Redação Oficial (atributos do Manual de Redação da Presidência, vocativo, e-mail com valor documental só com certificação digital). Reescrita é o tema mais frequente.
- **Raciocínio Lógico.** Na PRF 2021 caíram funções, porcentagem e sequências, sem lógica proposicional pura; em outras provas policiais predominam tabela-verdade, negações e equivalências. Pegadinhas: número de linhas da tabela, negação confundida com equivalência, acumulado confundido com valor por período, função não monótona tratada como crescente.
- **Informática.** Navegadores, sistema operacional, busca, nuvem (IaaS, PaaS, SaaS), malwares, IoT e big data. Mecânicas: atribuir característica de um conceito a outro e inventar restrição técnica (“somente se…”).
- **Física.** Cinemática escalar e vetorial, lançamentos, movimento circular, leis de Newton, trabalho, energia, potência, atrito, quantidade de movimento, impulso e colisões. Pegadinhas: grandeza que não se anula no ponto mais alto, conservação aplicada onde não vale (energia cinética em colisão inelástica).
- **Ética e Cidadania.** Decreto 1.171/1994, Decreto 6.029/2007, Decreto 9.203/2017 (governança), Lei de Acesso à Informação e Decreto 7.724/2012, Decreto 7.203/2010 (nepotismo). Mecânicas: poderá × deverá, qualificador apagado, grau de parentesco. Não cobre Lei 8.112 nesse bloco: foi motivo de anulação.
- **Geopolítica.** Rede de transportes (predomínio rodoviário, baixa integração) e rede urbana do REGIC/IBGE. Mecânicas: totalização e categoria inexistente.
- **Língua estrangeira.** Um texto jornalístico com 8 itens: compreensão, comparações, referência pronominal e equivalência de conectivos. Nada que exija conhecimento além do texto.
- **Bloco III (Direito).** Lei seca com nuances de jurisprudência. Mecânicas: detenção × reclusão, ação incondicionada × condicionada, requisitos cumulativos apresentados como alternativos, competência, súmula trocada, tratado de direitos humanos trocado.

## Por que a banca anula itens (evite)

- Redação que permite mais de uma leitura (a causa mais comum).
- Divergência doutrinária ou jurisprudencial.
- Palavra absoluta ou modal mal calibrada (“exclusivamente”, “somente”, “todos”).
- Situação hipotética sem os dados de que a regra precisa.
- Nomenclatura errada (por exemplo, “Plano” no lugar de “Programa”).
- Conteúdo fora do edital ou do bloco.
- Mudança de lei.
- Semelhança com material de cursinho: escreva tudo de forma original.

## Distribuição de gabaritos

Nas bases grandes, os itens da Cebraspe ficam perto de 50% Certo e 50% Errado. Em blocos de legislação cheios de números, pendem um pouco para Errado. Mire entre 45% e 55% de Certo em cada matéria e evite sequências longas da mesma letra.

## Regras para escrever itens inéditos

1. **Uma fonte única e vigente** para cada item, registrada no comentário. Use o texto compilado atual (Planalto, Contran).
2. **Decida o gabarito antes de redigir.** Certo: paráfrase fiel ou cópia literal. Errado: uma mutação da lista acima.
3. **Uma mutação por item.** Dois erros deixam o item fácil e abrem recurso.
4. **Palavras absolutas e modais** só quando a norma as usa ou quando são a própria mutação, com erro incontestável.
5. **Errado por omissão** só apagando um qualificador restritivo, nunca um elemento de lista.
6. **Situação hipotética com todos os dados** que a regra exige (vítima ou não, tipo de via, categoria do veículo, qualidade do agente).
7. **Números plausíveis e limiares próximos** nos cálculos.
8. **Português:** um critério por vez, ou critérios separados explicitamente; cite parágrafos e períodos.
9. **Interpretação verificável só no texto.**
10. **Jurisprudência só pacificada** (súmulas, teses de repercussão geral e repetitivos), indicada no item.
11. **Nomenclatura exata** de institutos, órgãos e programas.
12. **Respeite o edital e o bloco.**
13. **Gabarito comentado obrigatório:** fonte, mecânica e motivo do C/E.
14. **Originalidade:** não copie itens de provas, apostilas ou simulados.

## Mudanças de lei que alimentam a mecânica `desatualizada`

Regras antigas que ainda circulam em material de estudo e rendem itens Errado. Confira sempre o texto compilado antes de usar.

- **Feminicídio:** crime autônomo no art. 121-A do CP, com reclusão de 20 a 40 anos (Lei 14.994/2024); deixou de ser qualificadora do homicídio.
- **Injúria racial:** art. 2º-A da Lei 7.716/1989, ação pública incondicionada (Lei 14.532/2023); saiu do art. 140, § 3º, do CP.
- **Nacionalidade:** a perda do brasileiro nato só ocorre por pedido expresso; a do naturalizado, por cancelamento por fraude ou atentado à ordem constitucional (EC 131/2023).
- **Improbidade:** só dolo, prescrição de oito anos a contar do fato (Lei 14.230/2021); o STF manteve a legitimidade da pessoa jurídica lesada (ADIs 7.042 e 7.043) e afastou a retroatividade sobre a coisa julgada (Tema 1.199).
- **Licitações:** a Lei 14.133/2021 extinguiu tomada de preços e convite e criou o diálogo competitivo; julgamento antes da habilitação.
- **Pacote Anticrime (Lei 13.964/2019):** limite de 40 anos de cumprimento de pena; preventiva nunca de ofício; ANPP; juiz das garantias (competência até o oferecimento da denúncia, segundo o STF).
- **CTB (Lei 14.071/2020):** advertência obrigatória para leve ou média sem infração em 12 meses; exame médico a cada 10, 5 ou 3 anos conforme a idade; crianças menores de 10 anos e com menos de 1,45 m no banco traseiro.
- **Drogas:** porte de maconha para uso pessoal é ilícito administrativo, com presunção relativa de usuário até 40 g ou seis plantas-fêmeas (STF, Tema 506, 2024).

## Fontes da pesquisa (dezembro de 2026)

- Editais PRF 2018 e 2021 (Cebraspe): https://cdn.cebraspe.org.br/concursos/prf_21/arquivos/ED_1_PRF_2021_ABERTURA.PDF
- Prova PRF 2021 comentada (Estratégia): https://mkt.estrategia.com/concursos/wp-content/uploads/sites/2/2024/10/Ebook-PRF-2021-Prova-comentada.pdf
- Correção de Legislação de Trânsito PRF 2021 (Direção Concursos): https://www.direcaoconcursos.com.br/artigos/concurso-prf-correcao-legislacao-de-transito
- Análise da prova PRF 2021 e peso das matérias (Escuta Policial): https://escutapolicial.com.br/dados/prova-prf-2021-analisada/
- Justificativas de anulação (Cebraspe, PF 2018): https://cdn.cebraspe.org.br/concursos/PF_18/arquivos/PF_18_JUSTIFICATIVAS_DE_ALTERAES_DE_GABARITO_FINAL.PDF
- Questões anuladas da PRF 2018/2019 (Estratégia): https://www.estrategiaconcursos.com.br/blog/cespe-divulga-justificativas-de-questoes-anuladas/
