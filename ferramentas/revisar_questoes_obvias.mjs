import fs from 'node:fs/promises';

const file = new URL('../objetivas/portugues.json', import.meta.url);
let raw = await fs.readFile(file, 'utf8');
const bank = JSON.parse(raw);
const originals = new Map(bank.map(q => [q.id, JSON.stringify(q)]));
const sets = {
  'Substantivo · Coletivo': {
    prompt: 'Qual alternativa associa corretamente o substantivo ao conjunto que ele nomeia?',
    rows: [
      ['cardume de peixes', 'alcateia de peixes', 'enxame de peixes'],
      ['alcateia de lobos', 'matilha de lobos', 'rebanho de lobos'],
      ['enxame de abelhas', 'cardume de abelhas', 'frota de abelhas'],
      ['frota de veículos', 'arquipélago de veículos', 'elenco de veículos'],
      ['arquipélago de ilhas', 'constelação de ilhas', 'cardume de ilhas'],
      ['constelação de estrelas', 'ramalhete de estrelas', 'rebanho de estrelas'],
      ['elenco de atores', 'enxame de atores', 'alcateia de atores'],
      ['rebanho de ovelhas', 'frota de ovelhas', 'arquipélago de ovelhas'],
      ['matilha de cães', 'cardume de cães', 'constelação de cães'],
      ['ramalhete de flores', 'elenco de flores', 'rebanho de flores']
    ]
  },
  'Substantivo · Biforme regular': {
    prompt: 'Qual par forma o feminino pela flexão regular do próprio substantivo?',
    rows: [
      ['gato/gata', 'o/a estudante', 'a vítima'], ['professor/professora', 'o/a gerente', 'a criança'],
      ['condutor/condutora', 'o/a artista', 'a testemunha'], ['diretor/diretora', 'o/a cliente', 'a pessoa'],
      ['menino/menina', 'o/a intérprete', 'a criatura'], ['motorista/motorista', 'o/a colega', 'a vítima'],
      ['cozinheiro/cozinheira', 'o/a agente', 'a pessoa'], ['aluno/aluna', 'o/a dentista', 'a criança'],
      ['leitor/leitora', 'o/a jornalista', 'a testemunha'], ['advogado/advogada', 'o/a jovem', 'a criatura']
    ]
  },
  'Substantivo · Heterônimos': {
    prompt: 'Em qual alternativa o feminino é formado por uma palavra diferente, e não por flexão?',
    rows: [
      ['cavalo/égua', 'gato/gata', 'o/a estudante'], ['boi/vaca', 'professor/professora', 'o/a artista'],
      ['homem/mulher', 'condutor/condutora', 'o/a cliente'], ['carneiro/ovelha', 'aluno/aluna', 'o/a gerente'],
      ['genro/nora', 'diretor/diretora', 'o/a colega'], ['pai/mãe', 'leitor/leitora', 'o/a dentista'],
      ['bode/cabra', 'advogado/advogada', 'o/a agente'], ['zangão/abelha', 'cozinheiro/cozinheira', 'o/a jovem'],
      ['cavaleiro/amazona', 'menino/menina', 'o/a jornalista'], ['frei/sóror', 'galo/galinha', 'o/a intérprete']
    ]
  },
  'Substantivo · Comum de dois gêneros': {
    prompt: 'Qual alternativa mantém o substantivo e marca o gênero apenas pelo artigo?',
    rows: [
      ['o/a estudante', 'a vítima', 'a cobra macho/fêmea'], ['o/a dentista', 'a pessoa', 'o jacaré macho/fêmea'],
      ['o/a jornalista', 'a criança', 'a onça macho/fêmea'], ['o/a gerente', 'a testemunha', 'o tatu macho/fêmea'],
      ['o/a artista', 'a criatura', 'a tartaruga macho/fêmea'], ['o/a cliente', 'a vítima', 'a águia macho/fêmea'],
      ['o/a colega', 'a pessoa', 'o crocodilo macho/fêmea'], ['o/a intérprete', 'a criança', 'a baleia macho/fêmea'],
      ['o/a jovem', 'a testemunha', 'o tubarão macho/fêmea'], ['o/a agente', 'a criatura', 'a borboleta macho/fêmea']
    ]
  },
  'Substantivo · Sobrecomum': {
    prompt: 'Qual alternativa usa um substantivo de gênero gramatical fixo para se referir a uma pessoa?',
    rows: [
      ['a vítima', 'o/a estudante', 'a cobra macho/fêmea'], ['a testemunha', 'o/a dentista', 'o jacaré macho/fêmea'],
      ['a criança', 'o/a jornalista', 'a onça macho/fêmea'], ['a pessoa', 'o/a gerente', 'o tatu macho/fêmea'],
      ['a criatura', 'o/a artista', 'a tartaruga macho/fêmea'], ['o indivíduo', 'o/a cliente', 'a águia macho/fêmea'],
      ['a vítima do acidente', 'o/a colega', 'o crocodilo macho/fêmea'], ['a testemunha do fato', 'o/a intérprete', 'a baleia macho/fêmea'],
      ['a criança socorrida', 'o/a jovem', 'o tubarão macho/fêmea'], ['a pessoa responsável', 'o/a agente', 'a borboleta macho/fêmea']
    ]
  },
  'Substantivo · Epiceno': {
    prompt: 'Qual alternativa apresenta um substantivo usado para macho e fêmea sem mudar o gênero gramatical?',
    rows: [
      ['a cobra macho/fêmea', 'o/a estudante', 'a vítima'], ['o jacaré macho/fêmea', 'o/a dentista', 'a pessoa'],
      ['a onça macho/fêmea', 'o/a jornalista', 'a testemunha'], ['o tatu macho/fêmea', 'o/a gerente', 'a criança'],
      ['a tartaruga macho/fêmea', 'o/a artista', 'a criatura'], ['a águia macho/fêmea', 'o/a cliente', 'a vítima'],
      ['o crocodilo macho/fêmea', 'o/a colega', 'a pessoa'], ['a baleia macho/fêmea', 'o/a intérprete', 'a testemunha'],
      ['o tubarão macho/fêmea', 'o/a jovem', 'a criança'], ['a borboleta macho/fêmea', 'o/a agente', 'a criatura']
    ]
  },
  'Substantivo · Aumentativo': {
    prompt: 'Qual forma nominal está no aumentativo?',
    rows: [
      ['carrão', 'carrinho', 'carro'], ['livrão', 'livrinho', 'livro'],
      ['homenzarrão', 'homenzinho', 'homem'], ['vozeirão', 'vozinha', 'voz'],
      ['casarão', 'casinha', 'casa'], ['narigão', 'narizinho', 'nariz'],
      ['panelão', 'panelinha', 'panela'], ['cãozarrão', 'cãozinho', 'cão'],
      ['bocarra', 'boquinha', 'boca'], ['festão', 'festinha', 'festa']
    ]
  },
  'Substantivo · Diminutivo': {
    prompt: 'Qual forma nominal está no diminutivo?',
    rows: [
      ['cãozinho', 'cãozarrão', 'cão'], ['livrinho', 'livrão', 'livro'],
      ['cafezinho', 'cafezão', 'café'], ['casinha', 'casarão', 'casa'],
      ['bilhetinho', 'bilhetão', 'bilhete'], ['luzinha', 'luzona', 'luz'],
      ['riozinho', 'rião', 'rio'], ['vestidinho', 'vestidão', 'vestido'],
      ['passarinho', 'passarão', 'pássaro'], ['caderninho', 'cadernão', 'caderno']
    ]
  },
  'Adjetivo · Pátrio': {
    prompt: 'Qual alternativa associa corretamente o lugar ao adjetivo que indica procedência?',
    rows: [
      ['Brasil — brasileiro', 'Brasil — brasiliense', 'Brasil — portenho'], ['Portugal — português', 'Portugal — portuense', 'Portugal — lusitano brasileiro'],
      ['Japão — japonês', 'Japão — chinês', 'Japão — coreano'], ['França — francês', 'França — franciano', 'França — italiano'],
      ['Bahia — baiano', 'Bahia — goiano', 'Bahia — mineiro'], ['Curitiba — curitibano', 'Curitiba — carioca', 'Curitiba — capixaba'],
      ['Argentina — argentino', 'Argentina — uruguaio', 'Argentina — chileno'], ['Itália — italiano', 'Itália — espanhol', 'Itália — suíço'],
      ['Canadá — canadense', 'Canadá — mexicano', 'Canadá — peruano'], ['Rio de Janeiro — fluminense', 'Rio de Janeiro — paulista', 'Rio de Janeiro — potiguar']
    ]
  },
  'Artigo · Substantivação': {
    prompt: 'Em qual alternativa o artigo faz uma palavra de outra classe funcionar como substantivo?',
    rows: [
      ['O não dele encerrou a conversa.', 'O motorista encerrou a conversa.', 'Ele não encerrou a conversa.'], ['O talvez deixou a equipe insegura.', 'O agente deixou a equipe insegura.', 'Talvez a equipe fique insegura.'],
      ['O belo da paisagem surpreendeu a todos.', 'O parque da cidade surpreendeu a todos.', 'A paisagem era bela.'], ['O longe parecia inacessível.', 'A distância parecia grande.', 'Ele caminhou para longe.'],
      ['Recebemos um sim como resposta.', 'Recebemos um documento como resposta.', 'Sim, recebemos a resposta.'], ['O impossível foi considerado.', 'O obstáculo foi considerado.', 'Era impossível considerar.'],
      ['O essencial foi registrado.', 'O relatório essencial foi registrado.', 'Era essencial registrar.'], ['Um porém mudou a decisão.', 'Um detalhe mudou a decisão.', 'Porém, mudou a decisão.'],
      ['O andar do veículo chamou atenção.', 'O movimento do veículo chamou atenção.', 'O veículo andava depressa.'], ['O antes e o depois foram comparados.', 'Os momentos anteriores e posteriores foram comparados.', 'Comparamos antes e depois.']
    ]
  },
  'Pronome · Oblíquo átono': {
    prompt: 'Em qual frase aparece um pronome oblíquo átono ligado ao verbo, sem preposição?',
    rows: [
      ['O agente me chamou.', 'O agente falou comigo.', 'Eu chamei o agente.'], ['A equipe te avisou.', 'A equipe contou a ti.', 'Tu avisaste a equipe.'],
      ['O fiscal o viu.', 'O fiscal olhou para ele.', 'Ele viu o fiscal.'], ['A condutora a encontrou.', 'A condutora foi até ela.', 'Ela encontrou a condutora.'],
      ['O diretor lhe respondeu.', 'O diretor falou com ela.', 'Ela respondeu ao diretor.'], ['Nós nos afastamos.', 'Eles ficaram perto de nós.', 'Nós afastamos os cones.'],
      ['A placa os orientou.', 'A placa estava diante deles.', 'Eles orientaram a equipe.'], ['O agente as identificou.', 'O agente falou sobre elas.', 'Elas identificaram o agente.'],
      ['Vós vos preparastes.', 'O aviso foi dirigido a vós.', 'Vós preparastes o veículo.'], ['O motorista se feriu.', 'O socorro chegou para ele.', 'Ele feriu o motorista.']
    ]
  },
  'Pronome · Oblíquo tônico': {
    prompt: 'Qual frase contém pronome oblíquo tônico regido por preposição?',
    rows: [
      ['O agente falou comigo.', 'O agente me chamou.', 'Eu falei com o agente.'], ['A equipe veio conosco.', 'A equipe nos chamou.', 'Nós viemos com a equipe.'],
      ['O relatório é para mim.', 'O relatório me pertence.', 'Eu recebi o relatório.'], ['O aviso foi entregue a ti.', 'O aviso te alcançou.', 'Tu recebeste o aviso.'],
      ['A decisão depende de nós.', 'A decisão nos afeta.', 'Nós decidimos.'], ['A diretora saiu com ela.', 'A diretora a acompanhou.', 'Ela saiu.'],
      ['O fiscal conversou contigo.', 'O fiscal te chamou.', 'Tu conversaste com o fiscal.'], ['O agente pensou em si.', 'O agente se lembrou.', 'Ele pensou.'],
      ['O documento ficou entre mim e ti.', 'O documento nos pertence.', 'Nós guardamos o documento.'], ['O condutor foi sem ele.', 'O condutor o chamou.', 'Ele foi embora.']
    ]
  },
  'Pronome · Reflexivo': {
    prompt: 'Em qual frase o pronome indica que o sujeito pratica e recebe a ação?',
    rows: [
      ['O motorista se feriu.', 'Os motoristas se cumprimentaram.', 'Vendem-se carros.'], ['A agente se identificou no posto.', 'As agentes se abraçaram.', 'Alugam-se veículos.'],
      ['Ela se penteou antes da reunião.', 'Elas se cumprimentaram na chegada.', 'Consertam-se bicicletas.'], ['O candidato se avaliou com rigor.', 'Os candidatos se entrevistaram.', 'Publicam-se resultados.'],
      ['O condutor se cortou ao ajustar a peça.', 'Os colegas se encontraram no pátio.', 'Procuram-se testemunhas.'], ['A criança se vestiu sozinha.', 'As crianças se ajudaram.', 'Vendem-se ingressos.'],
      ['O fiscal se observou no espelho.', 'Os fiscais se reuniram.', 'Aceitam-se recursos.'], ['Ela se culpou pelo erro.', 'Elas se telefonaram.', 'Distribuem-se formulários.'],
      ['O passageiro se protegeu com o braço.', 'Os passageiros se reconheceram.', 'Solicitam-se documentos.'], ['O atleta se machucou durante a prova.', 'Os atletas se cumprimentaram.', 'Anunciam-se mudanças.']
    ]
  }
};

const criarLinhas = (corretas, distratores1, distratores2) => corretas.map((x, i) => [x, distratores1[i % distratores1.length], distratores2[i % distratores2.length]]);
Object.assign(sets, {
  'Substantivo · Comum e próprio': {
    prompt: 'Qual alternativa contém um nome individualizado de pessoa, lugar ou instituição?',
    rows: criarLinhas(['Brasília', 'PRF', 'Raul', 'Amazonas', 'Curitiba', 'Atlântico', 'Brasil', 'Mercosul', 'Mônica', 'Paraná'],
      ['capital', 'polícia', 'agente', 'estado', 'cidade'], ['avenida', 'rodovia', 'motorista', 'rio', 'bairro'])
  },
  'Substantivo · Concreto e abstrato': {
    prompt: 'Qual substantivo nomeia uma ideia, sentimento ou qualidade?',
    rows: criarLinhas(['coragem', 'medo', 'paciência', 'justiça', 'beleza', 'tristeza', 'liberdade', 'prudência', 'honestidade', 'saudade'],
      ['viatura', 'placa', 'motorista', 'semáforo', 'ponte'], ['agente', 'rodovia', 'documento', 'ônibus', 'caderno'])
  },
  'Substantivo · Simples e composto': {
    prompt: 'Qual substantivo é formado por mais de um radical?',
    rows: criarLinhas(['guarda-chuva', 'passatempo', 'beija-flor', 'planalto', 'couve-flor', 'segunda-feira', 'porta-malas', 'girassol', 'para-brisa', 'bem-te-vi'],
      ['motorista', 'rodovia', 'semáforo', 'documento', 'caderno'], ['viatura', 'agente', 'bicicleta', 'fiscal', 'passageiro'])
  },
  'Substantivo · Primitivo e derivado': {
    prompt: 'Qual par mostra uma palavra formada a partir da primeira?',
    rows: criarLinhas(['pedra → pedreiro', 'livro → livraria', 'flor → florista', 'papel → papelaria', 'sapato → sapataria', 'terra → terreno', 'café → cafezal', 'motor → motorista', 'chuva → chuveiro', 'ferro → ferragem'],
      ['pedra → rocha', 'livro → caderno', 'flor → jardim', 'papel → tinta', 'sapato → meia'], ['pedra → areia', 'livro → leitura', 'flor → pétala', 'papel → folha', 'sapato → couro'])
  },
  'Substantivo · Invariáveis e plural obrigatório': {
    prompt: 'Qual alternativa apresenta substantivo invariável ou empregado somente no plural?',
    rows: criarLinhas(['dois lápis', 'dois ônibus', 'dois pires', 'dois tênis', 'dois vírus', 'as núpcias', 'os pêsames', 'os arredores', 'as férias', 'os parabéns'],
      ['duas placas', 'dois condutores', 'duas viaturas', 'dois agentes', 'duas pistas'],
      ['duas ruas', 'dois documentos', 'duas bicicletas', 'dois passageiros', 'duas multas'])
  },
  'Adjetivo · Simples e composto': {
    prompt: 'Qual alternativa contém um adjetivo formado por mais de um radical?',
    rows: criarLinhas(['luso-brasileiro', 'verde-amarela', 'surda-muda', 'socioeconômico', 'recém-nascido', 'bem-humorado', 'azul-marinho', 'afro-brasileiro', 'castanho-claro', 'médico-cirúrgico'],
      ['justo', 'nova', 'curiosa', 'eficiente', 'frágil'], ['recente', 'limpa', 'tranquila', 'moderno', 'atento'])
  },
  'Adjetivo · Primitivo e derivado': {
    prompt: 'Qual adjetivo foi formado a partir de outra palavra?',
    rows: criarLinhas(['infeliz', 'honrado', 'chuvoso', 'corajoso', 'carinhoso', 'perigoso', 'saudável', 'saboroso', 'pedregoso', 'belíssimo'],
      ['justo', 'feliz', 'seco', 'valente', 'afetuoso'], ['contente', 'íntegro', 'úmido', 'bravo', 'gentil'])
  },
  'Adjetivo · Explicativo e restritivo': {
    prompt: 'Em qual frase o adjetivo seleciona apenas parte do conjunto mencionado?',
    rows: criarLinhas(['Os veículos vermelhos foram vistoriados.', 'Os candidatos experientes avançaram.', 'As ruas estreitas foram interditadas.', 'Os relatórios incompletos voltaram à equipe.', 'Os agentes recém-chegados receberam instruções.', 'As placas refletivas foram substituídas.', 'Os motoristas habilitados seguiram viagem.', 'As vias congestionadas receberam reforço.', 'Os documentos assinados foram arquivados.', 'Os passageiros idosos embarcaram primeiro.'],
      ['A neve branca cobriu a pista.', 'O fogo quente se alastrou.', 'O gelo frio derreteu.', 'O sol luminoso surgiu.', 'A chama ardente se apagou.'],
      ['A água líquida escorreu.', 'A noite escura chegou.', 'A pedra sólida rolou.', 'O céu azul clareou.', 'A fumaça cinzenta subiu.'])
  },
  'Adjetivo · Locução adjetiva': {
    prompt: 'Qual expressão preposicionada caracteriza um substantivo?',
    rows: criarLinhas(['amor de mãe', 'luz do sol', 'problema do coração', 'reunião da tarde', 'hábito de cão', 'festa de junho', 'trabalho do campo', 'amor de irmão', 'energia do sol', 'carne de boi'],
      ['saiu de repente', 'falou com calma', 'chegou sem atraso', 'agiu com cuidado', 'viajou em silêncio'],
      ['caminhou para casa', 'voltou à noite', 'foi até o posto', 'saiu depois do almoço', 'passou por aqui'])
  },
  'Artigo · Definido e indefinido': {
    prompt: 'Qual trecho introduz um ser ainda não identificado no contexto?',
    rows: criarLinhas(['um veículo parou', 'uma agente chegou', 'uns documentos chegaram', 'uma placa caiu', 'um edital foi publicado', 'umas viaturas partiram', 'um candidato recorreu', 'uma testemunha telefonou', 'uns passageiros aguardavam', 'uma ocorrência foi registrada'],
      ['o veículo parou', 'a agente chegou', 'os documentos chegaram', 'a placa caiu', 'o edital foi publicado'],
      ['aquele veículo parou', 'essa agente chegou', 'aqueles documentos chegaram', 'esta placa caiu', 'esse edital foi publicado'])
  },
  'Artigo · Combinação e contração': {
    prompt: 'Qual forma resulta da fusão da preposição com o artigo, com alteração ou perda de som?',
    rows: criarLinhas(['de + o = do', 'em + a = na', 'por + o = pelo', 'de + as = das', 'em + os = nos', 'de + um = dum', 'em + uma = numa', 'por + a = pela', 'de + aquele = daquele', 'em + aquele = naquele'],
      ['a + o = ao'], ['a + os = aos'])
  },
  'Numeral · Flexão e leitura': {
    prompt: 'Qual alternativa completa a expressão de acordo com a norma-padrão?',
    rows: criarLinhas(['duas ambulâncias', 'meia hora', 'dois milhões de pessoas', 'primeira etapa', 'ambas as vias', 'um quarto da distância', 'três duplas de agentes', 'duas mil pessoas', 'vigésima primeira página', 'um terço da pista'],
      ['dois ambulâncias', 'meio hora', 'duas milhões de pessoas', 'primeiro etapa', 'ambos as vias'],
      ['duas ambulância', 'meias hora', 'dois milhão de pessoas', 'primeiras etapa', 'ambas os vias'])
  },
  'Pronome · Pessoal reto': {
    prompt: 'Em qual frase o pronome pessoal exerce a função de sujeito?',
    rows: criarLinhas(['Eu assinei o auto.', 'Nós vimos a placa.', 'Ela conduzia a viatura.', 'Eles chegaram cedo.', 'Tu conheces a regra.', 'Vós assinastes o formulário.', 'Ele leu o edital.', 'Nós decidimos o trajeto.', 'Eu conheço a condutora.', 'Elas aguardaram a equipe.'],
      ['O agente me chamou.', 'A equipe nos orientou.', 'O agente a acompanhou.', 'O diretor os recebeu.', 'O agente te avisou.'],
      ['O aviso foi entregue a mim.', 'O fiscal falou conosco.', 'A decisão cabe a ela.', 'O relatório foi feito por eles.', 'Trouxeram o documento para ti.'])
  },
  'Pronome · Tratamento': {
    prompt: 'Qual frase apresenta concordância verbal adequada com o pronome de tratamento?',
    rows: criarLinhas(['Vossa Excelência decidiu o recurso.', 'Vossa Senhoria recebeu o ofício.', 'Vossa Magnificência fará a abertura.', 'Vossa Reverendíssima está presente.', 'Vossa Eminência assinou o documento.', 'Vossa Majestade chegou ao palácio.', 'Vossa Alteza poderá falar.', 'Vossa Santidade recebeu a comitiva.', 'Vossa Excelência e sua equipe foram recebidas.', 'Vossas Senhorias decidiram a questão.'],
      ['Vossa Excelência decidistes o recurso.', 'Vossa Senhoria recebestes o ofício.', 'Vossa Magnificência fareis a abertura.', 'Vossa Reverendíssima estais presente.', 'Vossa Eminência assinastes o documento.'],
      ['Vossa Excelência decidiste o recurso.', 'Vossa Senhoria recebeste o ofício.', 'Vossa Magnificência farás a abertura.', 'Vossa Reverendíssima estás presente.', 'Vossa Eminência assinaste o documento.'])
  }
});

Object.assign(sets, {
  'Substantivo · Plural dos compostos': {
    prompt: 'Qual alternativa apresenta o plural correto do substantivo composto?',
    rows: [
      ['guarda-chuvas', 'guardas-chuvas', 'guarda-chuva'], ['segundas-feiras', 'segunda-feiras', 'segundas-feira'],
      ['couve-flores', 'couves-flores', 'couve-flor'], ['amores-perfeitos', 'amor-perfeitos', 'amores-perfeito'],
      ['abaixo-assinados', 'abaixos-assinados', 'abaixo-assinado'], ['salários-família', 'salário-famílias', 'salário-família'],
      ['cartas-bilhetes', 'carta-bilhetes', 'cartas-bilhete'], ['pombos-correio', 'pombo-correios', 'pombo-correio'],
      ['beija-flores', 'beijas-flores', 'beija-flor'], ['decretos-leis', 'decreto-leis', 'decretos-lei']
    ]
  },
  'Substantivo · Substantivação': {
    prompt: 'Em qual alternativa uma palavra de outra classe está funcionando como substantivo?',
    rows: [
      ['O não dele encerrou a discussão.', 'Ele não encerrou a discussão.', 'A resposta negativa encerrou a discussão.'],
      ['O talvez deixou a equipe insegura.', 'Talvez a equipe fique insegura.', 'A dúvida deixou a equipe insegura.'],
      ['O belo da paisagem surpreendeu.', 'A paisagem era bela.', 'A beleza da paisagem surpreendeu.'],
      ['O impossível foi considerado.', 'Era impossível considerar.', 'O obstáculo foi considerado.'],
      ['Um sim mudou o resultado.', 'Ela respondeu que sim.', 'Uma resposta afirmativa mudou o resultado.'],
      ['O antes e o depois foram comparados.', 'Comparamos os momentos anteriores e posteriores.', 'Antes e depois, ele conferiu o relógio.'],
      ['O essencial foi registrado.', 'Era essencial registrar tudo.', 'O dado essencial foi registrado.'],
      ['Um porém alterou a proposta.', 'Porém, a proposta foi alterada.', 'Uma ressalva alterou a proposta.'],
      ['O andar do veículo chamou atenção.', 'O veículo andou devagar.', 'O movimento do veículo chamou atenção.'],
      ['O verde da placa ficou apagado.', 'A placa verde ficou apagada.', 'A cor verde da placa ficou apagada.']
    ]
  },
  'Adjetivo · Biformes e uniformes': {
    prompt: 'Qual par mantém a mesma forma do adjetivo para os dois gêneros?',
    rows: [
      ['condutor prudente / condutora prudente', 'condutor atento / condutora atenta', 'aluno aplicado / aluna aplicada'],
      ['agente feliz / agente feliz', 'servidor dedicado / servidora dedicada', 'motorista cuidadoso / motorista cuidadosa'],
      ['jovem inteligente / jovem inteligente', 'amigo simpático / amiga simpática', 'cidadão honesto / cidadã honesta'],
      ['fiscal capaz / fiscal capaz', 'candidato experiente / candidata experiente', 'vizinho calmo / vizinha calma'],
      ['condutor triste / condutora triste', 'aluno estudioso / aluna estudiosa', 'servidor atencioso / servidora atenciosa'],
      ['agente simples / agente simples', 'amigo leal / amiga leal', 'cidadão brasileiro / cidadã brasileira'],
      ['motorista veloz / motorista veloz', 'condutor seguro / condutora segura', 'diretor atento / diretora atenta'],
      ['fiscal útil / fiscal útil', 'aluno preparado / aluna preparada', 'vizinho trabalhador / vizinha trabalhadora'],
      ['jovem forte / jovem forte', 'candidato apto / candidata apta', 'servidor novo / servidora nova'],
      ['agente gentil / agente gentil', 'motorista cuidadoso / motorista cuidadosa', 'colega disposto / colega disposta']
    ]
  },
  'Adjetivo · Plural': {
    prompt: 'Qual alternativa apresenta a concordância nominal correta?',
    rows: [
      ['veículos seguros', 'veículos seguro', 'veículo seguros'], ['condutoras prudentes', 'condutoras prudente', 'condutora prudentes'],
      ['vias rápidas', 'vias rápido', 'via rápidas'], ['cidadãos atentos', 'cidadãos atento', 'cidadão atentos'],
      ['pistas azuis', 'pistas azul', 'pista azuis'], ['agentes jovens', 'agentes jovem', 'agente jovens'],
      ['relatórios fáceis', 'relatórios fácil', 'relatório fáceis'], ['camisas verdes', 'camisas verde', 'camisa verdes'],
      ['carros amarelos', 'carros amarelo', 'carro amarelos'], ['situações difíceis', 'situações difícil', 'situação difíceis']
    ]
  },
  'Adjetivo · Plural composto': {
    prompt: 'Qual alternativa traz a flexão correta do adjetivo composto?',
    rows: [
      ['uniformes azul-marinho', 'uniformes azuis-marinhos', 'uniforme azul-marinhos'],
      ['acordos luso-brasileiros', 'acordos lusos-brasileiro', 'acordo luso-brasileiros'],
      ['crianças surdas-mudas', 'crianças surda-mudas', 'crianças surdas-muda'],
      ['camisas amarelo-ouro', 'camisas amarelas-ouros', 'camisas amarelo-ouros'],
      ['bebês recém-nascidos', 'bebês recém-nascido', 'bebês recéns-nascidos'],
      ['servidores bem-humorados', 'servidores bens-humorados', 'servidores bem-humorado'],
      ['uniformes verde-claros', 'uniformes verdes-claro', 'uniformes verde-claro'],
      ['produtos médico-cirúrgicos', 'produtos médicos-cirúrgico', 'produtos médico-cirúrgico'],
      ['camisas azul-celeste', 'camisas azuis-celestes', 'camisa azul-celestes'],
      ['relatórios técnico-científicos', 'relatórios técnicos-científico', 'relatório técnico-científicos']
    ]
  },
  'Numeral · Cardinal': {
    prompt: 'Qual trecho expressa uma quantidade exata de elementos?',
    rows: criarLinhas(['dois agentes chegaram','cinco viaturas partiram','dez multas foram pagas','vinte veículos passaram','três documentos faltaram','cem candidatos chegaram','mil pessoas participaram','quatro pistas foram fechadas','onze agentes atenderam','setenta autos foram lavrados'],
      ['terceiro agente chegou','quinta viatura partiu','décima multa foi paga','vigésimo veículo passou','meio documento faltou'],
      ['metade dos agentes chegou','um quinto das viaturas partiu','o dobro das multas foi pago','um terço dos veículos passou','um quarto dos documentos faltou'])
  },
  'Numeral · Ordinal': {
    prompt: 'Qual trecho situa um elemento em uma sequência?',
    rows: criarLinhas(['primeiro lugar','segunda etapa','terceiro veículo','décima página','vigésimo candidato','centésima questão','quarto portão','décimo colocado','quinta posição','décimo segundo artigo'],
      ['um lugar','duas etapas','três veículos','dez páginas','vinte candidatos'],
      ['metade do lugar','o dobro da etapa','um terço dos veículos','meia página','duas dezenas de candidatos'])
  },
  'Numeral · Multiplicativo': {
    prompt: 'Qual trecho indica uma quantidade multiplicada?',
    rows: criarLinhas(['o dobro da distância','o triplo do valor','a quádrupla quantidade','pagou o décuplo da taxa','recebeu o cêntuplo da multa','o dobro do percurso','o triplo da capacidade','o quíntuplo da carga','a quantidade duplicada','o valor multiplicado por quatro'],
      ['metade da distância','um terço do valor','um quarto da quantidade','décima parte da taxa','centésima parte da multa'],
      ['segunda distância','terceiro valor','quarta quantidade','décima taxa','centésima multa'])
  },
  'Numeral · Fracionário': {
    prompt: 'Qual trecho indica uma parte de um todo?',
    rows: criarLinhas(['metade da pista','um terço do percurso','um quarto do valor','dois quintos da carga','três décimos da distância','um sexto do trajeto','dois terços da área','um oitavo da quantia','três quartos do tanque','um centésimo do total'],
      ['duas pistas','terceiro percurso','quatro valores','quinto veículo','décima distância'],
      ['dobro da pista','triplo do percurso','quádruplo do valor','quíntupla carga','décuplo da distância'])
  },
  'Numeral · Coletivo': {
    prompt: 'Qual alternativa associa corretamente o numeral coletivo à quantidade ou ao conjunto?',
    rows: [
      ['dúzia — doze unidades','dúzia — dez unidades','dúzia — primeira posição'], ['trio — três pessoas ou coisas','trio — quatro pessoas ou coisas','trio — terça parte'],
      ['dezena — dez unidades','dezena — doze unidades','dezena — décima posição'], ['centena — cem unidades','centena — mil unidades','centena — centésima parte'],
      ['milhar — mil unidades','milhar — cem unidades','milhar — milésima parte'], ['bimestre — dois meses','bimestre — três meses','bimestre — duas partes'],
      ['trimestre — três meses','trimestre — dois meses','trimestre — quarta parte'], ['quinzena — quinze dias','quinzena — dez dias','quinzena — décima quinta posição'],
      ['biênio — dois anos','biênio — três anos','biênio — duas partes'], ['quarteto — quatro integrantes','quarteto — três integrantes','quarteto — quarta parte']
    ]
  },
  'Pronome · Possessivo': {
    prompt: 'Qual trecho indica vínculo ou posse em relação a uma das pessoas do discurso?',
    rows: criarLinhas(['minha CNH','teu veículo','seus documentos','nossa equipe','vosso relatório','minhas anotações','seu depoimento','nossos autos','tua carteira','suas chaves'],
      ['esta CNH','esse veículo','aqueles documentos','aquela equipe','este relatório'],
      ['alguma CNH','qualquer veículo','muitos documentos','nenhuma equipe','cada relatório'])
  },
  'Pronome · Demonstrativo': {
    prompt: 'Qual trecho aponta ou retoma um referente no espaço ou no texto?',
    rows: criarLinhas(['este documento','essa placa','aquele veículo','isto foi registrado','isso não procede','aquilo ocorreu ontem','esta ocorrência','esse relatório','aquele trecho','tal medida'],
      ['meu documento','nossa placa','teu veículo','algum registro','muitos relatórios'],
      ['o documento que foi lido','a placa de que falei','um veículo chegou','ninguém registrou','vários trechos'])
  },
  'Pronome · Indefinido': {
    prompt: 'Qual frase se refere a uma pessoa ou quantidade sem especificá-la?',
    rows: criarLinhas(['alguém chamou a equipe','ninguém respondeu','vários veículos passaram','cada condutor recebeu aviso','qualquer pessoa pode recorrer','poucos candidatos faltaram','muitos documentos sumiram','algum agente chegou','tudo foi vistoriado','nenhuma pista foi fechada'],
      ['este agente chamou a equipe','o condutor respondeu','três veículos passaram','meu condutor recebeu aviso','aquela pessoa recorreu'],
      ['o agente que chamou a equipe','o condutor do posto respondeu','o veículo azul passou','nosso candidato faltou','a pista que foi fechada'])
  },
  'Pronome · Interrogativo': {
    prompt: 'Qual frase usa pronome para formular uma pergunta?',
    rows: criarLinhas(['Quem assinou o auto?','Qual via foi fechada?','Que documento falta?','Quantos agentes chegaram?','Quem conduzia o veículo?','Qual candidato recorreu?','Que sinal foi desrespeitado?','Quantas viaturas chegaram?','Quem viu a ocorrência?','Qual trecho foi interditado?'],
      ['O agente que assinou saiu.','A via que foi fechada reabriu.','O documento que falta sumiu.','Os agentes que chegaram aguardam.','O condutor que dirigia foi ouvido.'],
      ['Perguntei se a via fechou.','Sabemos que falta documento.','Espero que os agentes cheguem.','Disseram que a viatura chegou.','Afirmaram que o trecho fechou.'])
  },
  'Pronome · Relativo': {
    prompt: 'Em qual trecho o pronome retoma um termo anterior e inicia uma oração que o caracteriza?',
    rows: criarLinhas(['o veículo que foi removido','a agente que chegou','a via onde ocorreu o acidente','o condutor cujo carro foi apreendido','a pessoa de quem falei','o relatório o qual foi enviado','tudo quanto foi registrado','a rua que foi interditada','o agente a quem pedi ajuda','o local onde houve a colisão'],
      ['Que veículo foi removido?','Quem chegou ao posto?','Onde ocorreu o acidente?','Qual carro foi apreendido?','De quem você falou?'],
      ['A equipe disse que o veículo foi removido.','Perguntei quem chegou.','Não sabemos onde ocorreu.','Afirmou que o carro foi apreendido.','Perguntaram de quem você falou.'])
  }
});

Object.assign(sets, {
  'Substantivo · Plural regular': {
    prompt: 'Qual forma plural está grafada corretamente?',
    rows: [
      ['placas','placaes','placass'], ['condutores','condutors','conduteres'], ['agentes','agentis','agenteses'],
      ['faróis','farols','faroles'], ['papéis','papels','papelis'], ['animais','animals','animalis'],
      ['flores','floris','floreses'], ['exames','examis','exameses'], ['veículos','veiculos','veículoes'], ['juízes','juizes','juizs']
    ]
  },
  'Substantivo · Plural em -ão': {
    prompt: 'Qual é a forma plural consagrada para o substantivo apresentado?',
    rows: [
      ['mãos','mões','mães'], ['aviões','aviãos','aviães'], ['leões','leãos','leães'], ['limões','limãos','limães'],
      ['botões','botãos','botães'], ['balões','balãos','balães'], ['portões','portãos','portães'], ['corações','coraçãos','coraçães'],
      ['opiniões','opiniãos','opiniães'], ['nações','naçãos','naçães']
    ]
  },
  'Adjetivo · Comparativo': {
    prompt: 'Qual frase compara duas características em grau de igualdade?',
    rows: criarLinhas(['A via está tão segura quanto a anterior.','O trecho é tão longo quanto o desvio.','A pista ficou tão escorregadia quanto a outra.','O veículo é tão econômico quanto o modelo anterior.','A equipe está tão preparada quanto a concorrente.','O trajeto é tão curto quanto o alternativo.','A sinalização ficou tão visível quanto a nova.','O candidato foi tão cuidadoso quanto o colega.','A estrada é tão larga quanto a rodovia vizinha.','O relatório ficou tão claro quanto o primeiro.'],
      ['A via está mais segura que a anterior.','O trecho é mais longo que o desvio.','A pista ficou mais escorregadia que a outra.','O veículo é mais econômico que o modelo anterior.','A equipe está mais preparada que a concorrente.'],
      ['A via está menos segura que a anterior.','O trecho é menos longo que o desvio.','A pista ficou menos escorregadia que a outra.','O veículo é menos econômico que o modelo anterior.','A equipe está menos preparada que a concorrente.'])
  },
  'Adjetivo · Superlativo': {
    prompt: 'Qual frase intensifica uma característica sem compará-la com outro ser ou grupo?',
    rows: criarLinhas(['A pista está muito escorregadia.','O relatório ficou claríssimo.','A via está extremamente congestionada.','O veículo é rapidíssimo.','O agente ficou muito atento.','A sinalização está claríssima.','O trecho é perigosíssimo.','A equipe está bastante preparada.','A estrada é larguíssima.','O documento está muito completo.'],
      ['A pista é a mais escorregadia da região.','O relatório é o mais claro do setor.','A via é a mais congestionada da cidade.','O veículo é o mais rápido da frota.','O agente é o mais atento da equipe.'],
      ['A pista ficou mais escorregadia que a anterior.','O relatório é menos claro que o primeiro.','A via está mais congestionada que ontem.','O veículo é tão rápido quanto o outro.','O agente é menos atento que o colega.'])
  },
  'Adjetivo · Posição e sentido': {
    prompt: 'Qual par mostra mudança de sentido causada pela posição do adjetivo?',
    rows: [
      ['grande homem / homem grande','homem atento / atento homem','veículo novo / novo veículo'],
      ['pobre homem / homem pobre','via larga / larga via','documento oficial / oficial documento'],
      ['velho amigo / amigo velho','condutor prudente / prudente condutor','placa azul / azul placa'],
      ['certo homem / homem certo','agente novo / novo agente','pista molhada / molhada pista'],
      ['simples questão / questão simples','veículo seguro / seguro veículo','relatório completo / completo relatório'],
      ['alto funcionário / funcionário alto','motorista atento / atento motorista','estrada longa / longa estrada'],
      ['grande mulher / mulher grande','servidor dedicado / dedicado servidor','caminho curto / curto caminho'],
      ['simples funcionário / funcionário simples','candidato apto / apto candidato','viatura branca / branca viatura'],
      ['novo diretor / diretor novo','agente gentil / gentil agente','sinal vermelho / vermelho sinal'],
      ['único amigo / amigo único','condutor cauteloso / cauteloso condutor','documento válido / válido documento']
    ]
  },
  'Artigo · Emprego e omissão': {
    prompt: 'Qual alternativa interpreta corretamente o emprego ou a ausência do artigo?',
    rows: [
      ['“Todo o trecho” significa o trecho inteiro.','“Todo o trecho” significa qualquer trecho.','“Todo o trecho” indica apenas uma parte.'],
      ['“Todo motorista” equivale a qualquer motorista.','“Todo motorista” significa o motorista inteiro.','“Todo motorista” indica um motorista específico.'],
      ['Após “cujo”, não se emprega artigo antes do substantivo.','Após “cujo”, o artigo é sempre obrigatório.','Após “cujo”, só cabe artigo indefinido.'],
      ['Em regra, não se antepõe artigo a “Vossa Excelência”.','O artigo definido é obrigatório antes de “Vossa Excelência”.','Só se usa artigo indefinido antes de “Vossa Excelência”.'],
      ['O artigo antes de nome próprio pode variar conforme o uso regional.','O artigo antes de nome próprio é sempre obrigatório.','O artigo antes de nome próprio é sempre proibido.'],
      ['O artigo antes de possessivo pode ser omitido ou empregado.','O artigo antes de possessivo é sempre obrigatório.','O artigo antes de possessivo é sempre proibido.'],
      ['“A pé” é uma locução fixa sem artigo antes de “pé”.','“A pé” exige artigo definido antes do substantivo.','“A pé” exige artigo indefinido antes do substantivo.'],
      ['“De repente” forma uma expressão sem artigo antes de “repente”.','“De repente” exige artigo definido antes de “repente”.','“De repente” exige artigo indefinido antes de “repente”.'],
      ['“Uns vinte” pode indicar quantidade aproximada.','“Uns vinte” indica exatamente vinte.','“Uns vinte” indica a vigésima posição.'],
      ['Em “li o que escreveu”, “o” retoma algo e equivale a “aquilo”.','Em “li o que escreveu”, “o” indica posse.','Em “li o que escreveu”, “o” é numeral cardinal.']
    ]
  }
});

sets['Substantivo · Plural regular'].prompts = ['Qual é o plural de “placa”?','Qual é o plural de “condutor”?','Qual é o plural de “agente”?','Qual é o plural de “farol”?','Qual é o plural de “papel”?','Qual é o plural de “animal”?','Qual é o plural de “flor”?','Qual é o plural de “exame”?','Qual é o plural de “veículo”?','Qual é o plural de “juiz”?'];
sets['Substantivo · Plural em -ão'].prompts = ['Qual é o plural de “mão”?','Qual é o plural de “avião”?','Qual é o plural de “leão”?','Qual é o plural de “limão”?','Qual é o plural de “botão”?','Qual é o plural de “balão”?','Qual é o plural de “portão”?','Qual é o plural de “coração”?','Qual é o plural de “opinião”?','Qual é o plural de “nação”?'];
sets['Substantivo · Plural dos compostos'].prompts = ['Qual é o plural de “guarda-chuva”?','Qual é o plural de “segunda-feira”?','Qual é o plural de “couve-flor”?','Qual é o plural de “amor-perfeito”?','Qual é o plural de “abaixo-assinado”?','Qual é o plural de “salário-família”?','Qual é o plural de “carta-bilhete”?','Qual é o plural de “pombo-correio”?','Qual é o plural de “beija-flor”?','Qual é o plural de “decreto-lei”?'];
sets['Adjetivo · Plural'].prompts = ['Qual é o plural de “veículo seguro”?','Qual é o plural de “condutora prudente”?','Qual é o plural de “via rápida”?','Qual é o plural de “cidadão atento”?','Qual é o plural de “pista azul”?','Qual é o plural de “agente jovem”?','Qual é o plural de “relatório fácil”?','Qual é o plural de “camisa verde”?','Qual é o plural de “carro amarelo”?','Qual é o plural de “situação difícil”?'];
sets['Adjetivo · Plural composto'].prompts = ['Como fica “uniforme azul-marinho” no plural?','Como fica “acordo luso-brasileiro” no plural?','Como fica “criança surda-muda” no plural?','Como fica “camisa amarelo-ouro” no plural?','Como fica “bebê recém-nascido” no plural?','Como fica “servidor bem-humorado” no plural?','Como fica “uniforme verde-claro” no plural?','Como fica “produto médico-cirúrgico” no plural?','Como fica “camisa azul-celeste” no plural?','Como fica “relatório técnico-científico” no plural?'];

const posicoes = [1, 2, 0, 1, 2, 0, 2, 1, 0, 2];
let totalRevisadas = 0;
for (const [tema, set] of Object.entries(sets)) {
  const itens = bank.filter(q => q.tema === tema && Number(q.id.slice(4)) >= 541);
  if (itens.length < 10 || set.rows.length !== 10) throw new Error(`${tema}: esperava ao menos 10 questões`);
  totalRevisadas += itens.length;
  itens.forEach((q, i) => {
    const correta = set.rows[i % set.rows.length][0], erradas = set.rows[i % set.rows.length].slice(1), pos = posicoes[i % posicoes.length];
    const alternativas = [...erradas]; alternativas.splice(pos, 0, correta);
    q.enunciado = set.prompts ? set.prompts[i % set.prompts.length] : set.prompt;
    q.alternativas = alternativas;
    q.gabarito = 'ABC'[pos];
  });
}
for (const q of bank) {
  if (originals.get(q.id) === JSON.stringify(q)) continue;
  let start = raw.lastIndexOf('\n  {', raw.indexOf(`"id": "${q.id}"`));
  if (start < 0) throw new Error(`Não encontrei início do objeto ${q.id}`);
  start++;
  const idPos = raw.indexOf(`"id": "${q.id}"`, start);
  const endMark = raw.indexOf('\n  }', idPos);
  if (idPos < 0 || endMark < 0) throw new Error(`Não encontrei fim do objeto ${q.id}`);
  const end = endMark + 4;
  const replacement = JSON.stringify(q, null, 2).split('\n').map(line => '  ' + line).join('\n');
  raw = raw.slice(0, start) + replacement + raw.slice(end);
}
JSON.parse(raw);
await fs.writeFile(file, raw, 'utf8');
console.log(`Revisadas ${Object.keys(sets).length} pastas: ${totalRevisadas} questões.`);
