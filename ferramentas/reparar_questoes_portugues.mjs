import fs from 'node:fs/promises';

const file=new URL('../objetivas/portugues.json',import.meta.url);
const bank=JSON.parse(await fs.readFile(file,'utf8'));
const descriptions={
  'pt-morfologia-deriv-impropria':'Derivação imprópria muda a classe gramatical pelo contexto, sem alterar a forma da palavra.',
  'pt-morfologia-reducao':'Redução encurta uma palavra e conserva seu referente; a forma reduzida passa a ser usada no lugar da original.',
  'Verbo · Classificação':'Verbos podem ser nocionais, de ligação, auxiliares ou impessoais; a classificação depende do sentido e da função no contexto.',
  'Verbo · Flexões':'A forma verbal varia em pessoa, número, tempo, modo e voz, conforme o sujeito e a situação expressa.',
  'Verbo · Modos':'Indicativo apresenta fato; subjuntivo expressa hipótese, desejo ou dúvida; imperativo dá ordem, pedido ou conselho.',
  'Verbo · Tempos':'Os tempos verbais situam o processo no presente, no passado ou no futuro e podem indicar duração ou conclusão.',
  'Verbo · Formas nominais':'Infinitivo, gerúndio e particípio são formas nominais do verbo e podem integrar locuções verbais.',
  'Verbo · Vozes':'As vozes verbais mostram se o sujeito pratica, recebe ou participa da ação; a passiva analítica usa ser e particípio.',
  'Verbo · Locuções verbais':'Locução verbal combina um verbo auxiliar com uma forma nominal que carrega o sentido principal.',
  'Verbo · Transitividade':'A transitividade descreve se o verbo exige complemento direto, indireto ou ambos para completar seu sentido.',
  'Verbo · Verbos especiais':'Verbos impessoais não apresentam sujeito e ficam na terceira pessoa do singular; haver com sentido de existir é um caso comum.',
  'Verbo · Sintaxe e concordância':'A concordância verbal ajusta pessoa e número ao núcleo do sujeito, respeitando também as construções impessoais.',
  'Advérbio · Tipos':'Advérbios modificam verbos, adjetivos, outros advérbios ou a oração e indicam circunstâncias como tempo, lugar, modo e intensidade.',
  'Advérbio · Interrogativos':'Advérbios interrogativos introduzem perguntas sobre circunstâncias de lugar, tempo, modo, causa ou quantidade.',
  'Advérbio · Locução adverbial':'Locução adverbial é um grupo de palavras que exerce função de advérbio e indica uma circunstância.',
  'Advérbio · Formação em -mente':'Muitos advérbios de modo são formados com -mente, geralmente acrescido à forma feminina do adjetivo.',
  'Advérbio · Grau':'Advérbios podem receber intensidade ou comparação, frequentemente com mais, menos, tão e muito.',
  'Advérbio · Distinções':'Algumas palavras mudam de classe conforme o contexto; meio é advérbio invariável quando significa um pouco e numeral quando significa metade.',
  'Preposição · Tipos':'Preposições essenciais sempre exercem essa função; acidentais são palavras de outras classes usadas para ligar termos.',
  'Preposição · Locuções':'Locução prepositiva é um conjunto de palavras que funciona como preposição e relaciona termos da oração.',
  'Preposição · Combinação e contração':'Combinação reúne preposição e palavra seguinte sem alteração relevante; contração funde ou altera os elementos.',
  'Preposição · Relações de sentido':'Preposições estabelecem relações de sentido como origem, destino, lugar, meio, causa, assunto e companhia.',
  'Preposição · Expressões':'Expressões prepositivas têm grafia e sentido próprios; acerca de significa sobre, a cerca de indica distância e há cerca de indica tempo passado.',
  'Conjunção · Integrante':'Conjunção integrante introduz oração subordinada substantiva e não expressa circunstância; a oração pode muitas vezes ser substituída por isso.',
  'Conjunção · Causal':'Conjunção causal apresenta o motivo ou a causa do fato declarado na oração principal.',
  'Conjunção · Comparativa':'Conjunção comparativa relaciona elementos por semelhança ou diferença de grau.',
  'Conjunção · Concessiva':'Conjunção concessiva introduz um obstáculo ou ressalva que não impede a realização do fato principal.',
  'Conjunção · Condicional':'Conjunção condicional apresenta uma hipótese ou requisito para que o fato principal ocorra.',
  'Conjunção · Conformativa':'Conjunção conformativa indica que algo ocorre de acordo com uma regra, orientação ou referência.',
  'Conjunção · Consecutiva':'Conjunção consecutiva apresenta o resultado produzido por uma intensidade ou circunstância anterior.',
  'Conjunção · Final':'Conjunção final introduz o objetivo ou propósito de uma ação.',
  'Conjunção · Proporcional':'Conjunção proporcional relaciona fatos que se alteram de maneira correspondente.',
  'Conjunção · Temporal':'Conjunção temporal situa uma ação em relação ao momento de outra.',
  'Interjeição · Outras classes':'Interjeição funciona como reação ou enunciado exclamativo; uma mesma forma pode pertencer a outra classe em outro contexto.',
  'pt-sintaxe-essenciais':'Sujeito é o termo sobre o qual se declara algo; predicado é a declaração feita a respeito do sujeito.',
  'Funções do “se”':'O pronome ou partícula se pode indicar reflexividade, reciprocidade, voz passiva, indeterminação do sujeito ou introduzir oração.',
  'pt-sintaxe-acessorios':'Termos acessórios acrescentam circunstâncias, características ou explicações; adjunto adverbial indica circunstância.',
  'pt-semantica-denotacao':'Denotação é o sentido literal; conotação é o sentido figurado ou associado que depende do contexto.',
  'pt-semantica-polissemia':'Polissemia ocorre quando uma palavra apresenta sentidos relacionados que são definidos pelo contexto.',
  'Redação oficial':'Redação oficial prioriza clareza, impessoalidade, formalidade, concisão, coesão e informação precisa.',
  'pt-estilistica-vicios':'Pleonasmo vicioso repete uma ideia já expressa sem criar efeito intencional; outros vícios prejudicam clareza ou correção.',
};
const tips={
  'pt-morfologia-deriv-impropria':'A forma permanece igual; verifique se mudou a classe na frase.',
  'pt-morfologia-reducao':'Compare a forma abreviada com a palavra de origem e confirme que se referem à mesma coisa.',
  'Verbo · Classificação':'Observe o sentido do verbo e a função que ele exerce na oração.',
  'Verbo · Flexões':'Localize sujeito, tempo e modo antes de avaliar a terminação.',
  'Verbo · Modos':'Talvez e expressões de hipótese ou desejo costumam pedir subjuntivo.',
  'Verbo · Tempos':'Use os marcadores temporais e o aspecto da ação para localizar o tempo.',
  'Verbo · Formas nominais':'Infinitivo termina em -ar, -er ou -ir; gerúndio em -ndo; particípio costuma terminar em -ado ou -ido.',
  'Verbo · Vozes':'Na passiva, o sujeito recebe a ação; procure ser seguido de particípio.',
  'Verbo · Locuções verbais':'Procure auxiliar mais infinitivo, gerúndio ou particípio.',
  'Verbo · Transitividade':'Complete o sentido do verbo e identifique se o complemento exige preposição.',
  'Verbo · Verbos especiais':'Haver = existir e fazer indicando tempo decorrido ficam no singular.',
  'Verbo · Sintaxe e concordância':'Ache o núcleo do sujeito; depois verifique se há regra especial de concordância.',
  'Advérbio · Tipos':'Pergunte quando, onde, como, por quê ou quanto.',
  'Advérbio · Interrogativos':'Veja qual circunstância a pergunta solicita.',
  'Advérbio · Locução adverbial':'Um grupo de palavras pode funcionar como uma única circunstância.',
  'Advérbio · Formação em -mente':'Retire -mente e procure o adjetivo que deu origem à forma.',
  'Advérbio · Grau':'Mais, menos, tão e muito frequentemente marcam grau.',
  'Advérbio · Distinções':'Se meio equivale a um pouco, não varia; se equivale a metade, concorda.',
  'Preposição · Tipos':'Confira se a palavra sempre é preposição ou se assumiu essa função no contexto.',
  'Preposição · Locuções':'Procure um grupo fixo que liga um termo a outro.',
  'Preposição · Combinação e contração':'Na contração há fusão ou alteração dos elementos.',
  'Preposição · Relações de sentido':'De costuma marcar origem; para costuma marcar destino.',
  'Preposição · Expressões':'Sobre = acerca de; distância = a cerca de; tempo passado = há cerca de.',
  'Conjunção · Integrante':'Experimente substituir a oração introduzida por isso.',
  'Conjunção · Causal':'Pergunte por qual motivo o fato aconteceu.',
  'Conjunção · Comparativa':'Compare as características ou ações relacionadas.',
  'Conjunção · Concessiva':'Há uma ressalva, mas o fato principal continua ocorrendo.',
  'Conjunção · Condicional':'Pergunte em que hipótese o fato principal ocorre.',
  'Conjunção · Conformativa':'Pode ser substituída por segundo ou de acordo com.',
  'Conjunção · Consecutiva':'Observe se a segunda oração apresenta o resultado da primeira.',
  'Conjunção · Final':'Pergunte para quê a ação foi realizada.',
  'Conjunção · Proporcional':'Observe se os dois fatos variam juntos.',
  'Conjunção · Temporal':'Pergunte em que momento ocorre a ação.',
  'Interjeição · Outras classes':'Use o contexto: reação autônoma pode ser interjeição.',
  'pt-sintaxe-essenciais':'Pergunte ao verbo quem pratica ou sofre o fato.',
  'Funções do “se”':'Teste a transformação para voz passiva ou identifique o papel do sujeito.',
  'pt-sintaxe-acessorios':'Pergunte quando, onde, como, por quê ou para quê.',
  'pt-semantica-denotacao':'Verifique se o sentido é literal ou figurado.',
  'pt-semantica-polissemia':'Leia as palavras ao redor para determinar qual sentido está ativo.',
  'Redação oficial':'Declare o objetivo cedo e elimine palavras que não acrescentam informação.',
  'pt-estilistica-vicios':'Retire o termo suspeito e veja se a ideia continua completa.',
};
const wrongOverrides={
  'Preposição · Tipos':['O veículo passou sob a ponte.','A equipe seguiu para a base.','O motorista saiu de casa.','A carga ficou entre os cones.','O agente falou com a testemunha.'],
};
const correctOverrides={
  'Preposição · Tipos':['Durante a vistoria, a via ficou fechada.','Conforme o edital, a prova começa às oito.','O agente compareceu segundo a escala.','A equipe agiu mediante autorização.','O recurso foi aceito salvo erro material.','Exceto os veículos de emergência, os demais aguardaram.','Consoante a norma, o equipamento é obrigatório.','Tirante a falha inicial, a operação ocorreu sem incidentes.','Afora o primeiro trecho, toda a rodovia está liberada.','Fora os atrasos, a equipe cumpriu o cronograma.'],
};

const generated=bank.filter(q=>/^pob-\d+$/.test(q.id)&&Number(q.id.slice(4))>=1031);
const byTheme=new Map();
for(const q of generated){if(!byTheme.has(q.tema))byTheme.set(q.tema,[]);byTheme.get(q.tema).push(q);}
for(const [tema,items] of byTheme){
  const known=correctOverrides[tema]||items.map(q=>q.alternativas[q.gabarito.charCodeAt(0)-65]);
  for(let i=0;i<items.length;i++){
    const q=items[i],answer=correctOverrides[tema]?known[i]:q.alternativas[q.gabarito.charCodeAt(0)-65];
    const priorWrong=q.alternativas.filter((_,ix)=>ix!==(q.gabarito.charCodeAt(0)-65)&&typeof q.alternativas[ix]==='string'&&q.alternativas[ix].trim().length>1);
    const wrongPool=wrongOverrides[tema]||items.flatMap(item=>item.alternativas.filter((_,ix)=>ix!==(item.gabarito.charCodeAt(0)-65))).filter(x=>typeof x==='string'&&x.trim().length>1);
    const wrongA=wrongOverrides[tema]?wrongPool[i%wrongPool.length]:priorWrong[0];
    if(!wrongA)throw new Error(`Distrator ausente em ${q.id}`);
    const wrongCandidates=wrongPool.filter(x=>x!==answer&&x!==wrongA&&x.trim().length>1);
    const wrongB=wrongCandidates[(i*3)%wrongCandidates.length];
    if(!wrongB)throw new Error(`Segundo distrator ausente em ${q.id}`);
    const pos=q.gabarito.charCodeAt(0)-65,options=[wrongA,wrongB];options.splice(pos,0,answer);
    const otherExample=known.find((x,j)=>j!==i&&x!==answer);
    if(!otherExample)throw new Error(`Segundo exemplo ausente em ${q.id}`);
    q.alternativas=options;
    const oldExplanation=q.explicacao||{},broken=typeof oldExplanation.texto!=='string'||typeof oldExplanation.dica!=='string'||!Array.isArray(oldExplanation.exemplos);
    q.explicacao={texto:broken?(descriptions[tema]||`O tópico ${tema} trata de uma regra gramatical definida pelo contexto e pela função dos termos.`):oldExplanation.texto,exemplos:[answer,otherExample],dica:broken?(tips[tema]||'Observe o contexto e identifique a regra gramatical cobrada.'):oldExplanation.dica};
  }
}
let raw=await fs.readFile(file,'utf8');
const replacements=[];
for(const q of generated){
  const marker=`"id": "${q.id}"`,at=raw.indexOf(marker),start=raw.lastIndexOf('{',at);let depth=0,inString=false,escape=false,end=-1;
  for(let i=start;i<raw.length;i++){const c=raw[i];if(inString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')inString=false;}else if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){end=i+1;break;}}
  if(at<0||start<0||end<0)throw new Error(`Registro não localizado: ${q.id}`);
  replacements.push([start,end,'  '+JSON.stringify(q,null,2).split('\n').join('\n  ')]);
}
for(const [start,end,text] of replacements.sort((a,b)=>b[0]-a[0]))raw=raw.slice(0,start)+text+raw.slice(end);
JSON.parse(raw);await fs.writeFile(file,raw,'utf8');
console.log(`Revisadas ${generated.length} questões: alternativas plausíveis, explicação, dois exemplos e macete.`);
