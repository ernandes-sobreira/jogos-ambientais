const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
fimH=(msg)=>acao(`${msg} ${prevT()}`);
const HQ='Quantos erros você acha que vai cometer neste nível?';
const icoS=(c,k,x,y,t)=>{if(k==='osso')fos(c,'osso',x,y,1.5);else if(k==='musc'){c.fillStyle='#f43f5e';c.strokeStyle='#9f1239';c.lineWidth=2;c.beginPath();c.ellipse(x,y,28,13,0,0,7);c.fill();c.stroke();c.strokeStyle='rgba(255,255,255,.6)';for(let i=-16;i<=16;i+=8){c.beginPath();c.moveTo(x-22,y+i/3);c.lineTo(x+22,y+i/3);c.stroke();}c.fillStyle='#f5f5f4';c.fillRect(x-36,y-4,10,8);c.fillRect(x+26,y-4,10,8);}else if(k==='cer')cerebroL(c,x-10,y-12,.25,t,{});else if(k==='nervo'){c.strokeStyle='#eab308';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x-28,y-14);c.quadraticCurveTo(x,y+18,x+28,y-6);c.stroke();c.lineWidth=2;[[-10,4],[8,6]].forEach(v=>{c.beginPath();c.moveTo(x+v[0],y+v[1]);c.lineTo(x+v[0]+6,y+v[1]+14);c.stroke();});}};

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Ossos, músculos e nervos',fita:'Que sistema é este?',bg:['#fbcfe8','#fde68a'],cor:['#a16207','#e11d48','#ca8a04'],lab:['ósseo','muscular','nervoso'],cd:['ósseo','muscular','nervoso'],bt:['Ósseo','Muscular','Nervoso'],dica:'sustenta, puxa ou comanda?',des:(c,k,x,y,t)=>icoS(c,k,x,y,t),
 IT:[['Fêmur','osso',0,'O fêmur, osso da coxa, sustenta o corpo.'],['Bíceps','musc',1,'O bíceps contrai e puxa o osso do antebraço.'],['Medula','nervo',2,'A medula espinal leva mensagens entre o cérebro e o corpo.'],['Crânio','osso',0,'O crânio é um osso que protege o encéfalo.'],['Cérebro','cer',2,'O cérebro comanda os movimentos voluntários.'],['Quadríceps','musc',1,'O quadríceps estende a perna.']],
 P:['Desafio do 3º bimestre. Primeira parada: os três sistemas do movimento, das semanas 21 a 23.','Antes de cada nível você vai prever quantos erros vai cometer. No fim do nível, o jogo compara a previsão com o resultado.','São seis partes do corpo. Classifique cada uma pelo sistema. Resposta errada perde pontos.'],
 erro:'Pergunte: essa parte sustenta, puxa ou comanda?',ini:'Primeira parte: fêmur.',fim:'Seis partes classificadas.',
 sint:'Fêmur e crânio são do sistema ósseo, que sustenta e protege. Bíceps e quadríceps são do sistema muscular, que puxa os ossos. Medula espinal e cérebro são do sistema nervoso, que comanda. O movimento só acontece com os três juntos. Essa foi a habilidade EF06CI09, das semanas 21 a 23. Se você errou aqui, vale rejogar a semana 23.','Que sistema você mais confundiu e por quê?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 2 ---------- */
function f2(){multi({tit:'Nível 2 · Cérebro e escolhas',fita:'Cérebro e substâncias',cor:'#7c3aed',bg:['#e9d5ff','#fbcfe8'],des:(c,k,x,y,t)=>cerebroL(c,x-12,y-14,.3,t,{}),
 Q:[{d:'cer',q:'O que as substâncias psicoativas alteram?',ops:['O sistema nervoso','Só a cor da pele','O tamanho dos ossos'],c:0,ok:'Elas agem no sistema nervoso.',cad:'Psicoativas',val:'sist. nervoso'},
  {d:'cer',q:'O álcool deixa os reflexos...',ops:['Mais rápidos','Mais lentos','Iguais'],c:1,ok:'O álcool deixa o sistema nervoso mais lento.',cad:'Álcool',val:'mais lento'},
  {d:'cer',q:'Por que o risco é maior na adolescência?',ops:['O cérebro já parou de mudar','Os músculos são mais fracos','O cérebro está em formação'],c:2,ok:'O sistema nervoso ainda amadurece.',cad:'Adolescência',val:'em formação'},
  {d:'cer',q:'Um amigo está com problema com uma substância. O melhor a fazer é...',ops:['Contar a um adulto','Guardar segredo para sempre','Se afastar sem dizer nada'],c:0,ok:'Buscar ajuda é cuidar do amigo.',cad:'Ajuda',val:'adulto'}],
 P:['Segunda parada: o sistema nervoso e as substâncias psicoativas, das semanas 24 e 25.','Lembre que essas substâncias mudam a comunicação entre os neurônios e que pedir ajuda é sempre um bom caminho.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'As substâncias psicoativas alteram o funcionamento do sistema nervoso. O álcool deixa os reflexos mais lentos. Na adolescência o risco é maior porque o cérebro ainda está em formação. E quando alguém tem problema com uma substância, o melhor é procurar um adulto de confiança. Essa foi a habilidade EF06CI10, das semanas 24 e 25.','Que adulto de confiança você procuraria para conversar?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 3 ---------- */
function f3(){const CL=['#fef3c7','#facc15','#ea580c','#65a30d','#bae6fd','#93c5fd'];ordem({tit:'Nível 3 · Do centro ao céu',fita:'Do centro da Terra para cima',cor:'#ea580c',bg:['#fde68a','#bae6fd'],ET:['Núcleo interno','Núcleo externo','Manto','Crosta','Troposfera','Estratosfera'],DS:['metal sólido','metal líquido','rocha muito quente','onde vivemos','nuvens e chuva','camada de ozônio'],cad:['núcleo int.','núcleo ext.','manto','crosta','troposfera','estratosfera'],
 des:(c,k,x,y,t)=>{c.fillStyle=CL[k];c.strokeStyle='#334155';c.lineWidth=1.5;c.beginPath();c.roundRect(x-18,y-14,36,28,6);c.fill();c.stroke();},
 ER:(j,p)=>j>p?'Ainda não. Existe outra camada antes dessa.':'Essa camada já ficou para baixo.',
 P:['Terceira parada: as camadas da Terra, das semanas 26 a 28.','Agora a viagem é ao contrário: comece no centro do planeta e suba até a estratosfera, passando pela superfície.','São seis camadas. Escolha nos botões a próxima, de dentro para fora. Fora de ordem perde pontos.'],
 ini:'A viagem começa no centro. Qual é a primeira camada?',fim:'Do centro da Terra até a estratosfera.',rod:'do metal sólido ao ozônio',
 sint:'De dentro para fora: núcleo interno sólido, núcleo externo líquido, manto, crosta, troposfera e estratosfera. As quatro primeiras são a estrutura interna; as duas últimas são as primeiras camadas da atmosfera. A EF06CI11 pede exatamente isso: identificar as camadas da Terra, da estrutura interna à atmosfera. Se você errou aqui, vale rejogar a semana 26 ou a 28.','Em qual camada você mais hesitou?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Esferas e camadas',fita:'Em que esfera está?',bg:['#bae6fd','#bbf7d0'],cor:['#a16207','#2563eb','#0ea5e9','#16a34a'],lab:['litosfera','hidrosfera','atmosfera','biosfera'],cd:['litosfera','hidrosfera','atmosfera','biosfera'],bt:['Litosfera','Hidrosfera','Atmosfera','Biosfera'],dica:'rocha, água, ar ou vida?',des:(c,k,x,y,t)=>['ozonio','aurora'].includes(k)?atmI(c,k,x,y,1.4):['granito','calcario'].includes(k)?rk(c,k,x,y,1.3):esf(c,k,x,y,1.3),
 IT:[['Ozônio','ozonio',2,'O ozônio fica na estratosfera, parte da atmosfera.'],['Granito','granito',0,'Rochas formam a litosfera.'],['Água no solo','rio',1,'Toda água é hidrosfera, até a do subsolo.'],['Pintado','peixe',3,'Seres vivos formam a biosfera.'],['Auroras','aurora',2,'As auroras aparecem na termosfera, na atmosfera.'],['Calcário','calcario',0,'O calcário é rocha: litosfera.']],
 P:['Quarta parada: as esferas da Terra, com elementos das semanas 27 a 29.','Alguns cartões trazem coisas que você viu em outras semanas, como a camada de ozônio e as rochas.','São seis cartões. Classifique cada um pela esfera. Resposta errada perde pontos.'],
 erro:'Pergunte: isso é rocha, água, ar ou ser vivo?',ini:'Primeiro cartão: ozônio.',fim:'Seis cartões classificados.',
 sint:'A camada de ozônio e as auroras ficam na atmosfera. Granito e calcário são rochas, da litosfera. A água subterrânea é hidrosfera. O peixe pintado é biosfera. Essa parada juntou as semanas 27, 28 e 29. Se você errou aqui, vale rejogar a semana 27.','Que cartão foi mais difícil de classificar?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · Tudo junto',fita:'Ligue os assuntos',cor:'#db2777',bg:['#fbcfe8','#e7e5e4'],des:(c,k,x,y,t)=>k==='osso'?fos(c,'osso',x,y,2.4):k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):['concha','peixe'].includes(k)?fos(c,k,x,y,2):rk(c,k,x,y,2),
 Q:[{d:'osso',q:'De um animal antigo, que parte vira fóssil com mais facilidade?',ops:['Os músculos','Os ossos','O cérebro'],c:1,ok:'Partes duras resistem mais tempo.',cad:'Fóssil de animal',val:'ossos'},
  {d:'concha',q:'Os fósseis aparecem principalmente em rochas...',ops:['Sedimentares','Magmáticas','De qualquer tipo'],c:0,ok:'Os restos precisam ser cobertos por sedimentos.',cad:'Fósseis',val:'sedimentares'},
  {d:'calcario',q:'O calcário faz bolhas no vinagre porque tem...',ops:['Muito ferro','Carbonato de cálcio','Água dentro'],c:1,ok:'O carbonato reage com o ácido.',cad:'Vinagre',val:'carbonato'},
  {d:'peixe',q:'Fóssil de peixe numa camada funda e de folha numa camada de cima. O mais antigo é...',ops:['A folha','Os dois têm a mesma idade','O peixe'],c:2,ok:'Camada mais funda, mais antiga.',cad:'Superposição',val:'peixe'}],
 P:['Última parada: rochas e fósseis, da semana 29, ligados ao corpo humano das semanas 21 a 23.','Cada questão pede que você junte mais de um assunto.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'Ossos viram fóssil com mais facilidade que músculos ou cérebro, porque são partes duras: o sistema ósseo das semanas 21 a 23 é o que mais aparece nas rochas. Os fósseis estão principalmente em rochas sedimentares. O calcário reage com o vinagre porque tem carbonato de cálcio. E a camada mais funda guarda o fóssil mais antigo. Com isso fecha o 3º bimestre, que cobriu as habilidades EF06CI09 a EF06CI12.','Que semana do bimestre você vai rever, olhando para as suas previsões?',
 hq:HQ,hops:PRV,hc:-1});}
