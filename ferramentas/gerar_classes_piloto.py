import json
from pathlib import Path
sets = [
 ('Substantivo · Comum e próprio','O substantivo “{x}” é:',[('PRF','Próprio'),('motorista','Comum'),('Brasília','Próprio'),('agente','Comum'),('Paraná','Próprio'),('rodovia','Comum'),('Recife','Próprio'),('condutor','Comum'),('Curitiba','Próprio'),('viatura','Comum')],['Comum','Próprio','Coletivo'],'Substantivo comum nomeia seres de uma espécie; próprio individualiza um ser e se escreve com inicial maiúscula.',['“Cidade” é comum; “Brasília” é próprio.','“Agente” é comum; “Raul” é próprio.'],'Nome particular, próprio e maiúscula; nome geral, comum.'),
 ('Substantivo · Concreto e abstrato','O substantivo “{x}” é:',[('viatura','Concreto'),('atenção','Abstrato'),('semáforo','Concreto'),('coragem','Abstrato'),('pneu','Concreto'),('paciência','Abstrato'),('agente','Concreto'),('esperança','Abstrato'),('documento','Concreto'),('fiscalização','Abstrato')],['Concreto','Abstrato','Coletivo'],'Substantivo concreto nomeia seres ou coisas considerados com existência própria. Abstrato nomeia ação, estado, qualidade ou sentimento dependente de um ser.',['“Viatura” nomeia uma coisa; “coragem” nomeia uma qualidade.','“Agente” é concreto; “fiscalização” nomeia uma atividade.'],'Ser ou coisa: concreto. Ação, estado, qualidade ou sentimento: abstrato.'),
 ('Substantivo · Simples e composto','Quanto à estrutura, “{x}” é substantivo:',[('motorista','Simples'),('guarda-chuva','Composto'),('pedestre','Simples'),('para-brisa','Composto'),('semáforo','Simples'),('passatempo','Composto'),('fiscalização','Simples'),('segunda-feira','Composto'),('rodovia','Composto'),('couve-flor','Composto')],['Simples','Composto','Coletivo'],'Substantivo simples tem um radical; composto tem mais de um radical, com ou sem hífen.',['“Chuva” é simples; “guarda-chuva” é composto.','“Rodovia” combina “rodo” e “via”; é composto.'],'Conte os radicais, não as sílabas: um é simples; mais de um, composto.'),
 ('Substantivo · Primitivo e derivado','Na relação “{x}”, o segundo substantivo é:',[('pedra → pedreiro','Derivado'),('flor → florista','Derivado'),('livro → livraria','Derivado'),('mar → marinheiro','Derivado'),('papel → papelaria','Derivado'),('terra → terreno','Derivado'),('máquina → maquinista','Derivado'),('porta → porteiro','Derivado'),('carta → carteiro','Derivado'),('chuva → chuveiro','Derivado')],['Derivado','Primitivo','Composto'],'Substantivo primitivo não se forma de outra palavra da língua; derivado é formado a partir de outra palavra.',['De “pedra” forma-se “pedreiro”.','De “flor” forma-se “florista”.'],'A palavra que dá origem é primitiva; a que se forma dela é derivada.'),
 ('Substantivo · Coletivo','“{x}” é substantivo:',['frota','cardume','alcateia','enxame','arquipélago','elenco','matilha','rebanho','constelação','esquadra'],['Coletivo','Próprio','Abstrato'],'Substantivo coletivo, mesmo no singular, designa um conjunto de seres da mesma espécie ou categoria.',['“Frota” é conjunto de veículos.','“Cardume” é conjunto de peixes.'],'Singular com sentido de conjunto: pense em coletivo.')
];
out=[]
for tema,prompt,cases,choices,text,examples,tip in sets:
 for i,case in enumerate(cases):
  if isinstance(case,tuple): x,correct=case
  else: x,correct=case,choices[0]
  opts=[c for c in choices if c!=correct]; pos=i%3; opts.insert(pos,correct)
  out.append({'id':f'pob-{541+len(out):04d}','tema':tema,'enunciado':prompt.format(x=x),'alternativas':opts,'gabarito':'ABC'[pos],'explicacao':{'texto':text,'exemplos':examples,'dica':tip},'lote':5})
Path('novos/objetivas').mkdir(parents=True,exist_ok=True)
Path('novos/objetivas/portugues.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'{len(out)} novas questões prontas')
