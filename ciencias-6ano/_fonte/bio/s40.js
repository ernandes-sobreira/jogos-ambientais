const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
fimH=(msg)=>acao(`${msg} ${prevT()}`);
const HQ='Quantos erros você acha que vai cometer neste nível?';
const pilula=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.5);c.fillStyle='#f472b6';c.beginPath();c.roundRect(-22,-9,22,18,[9,0,0,9]);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(0,-9,22,18,[0,9,9,0]);c.fill();c.strokeStyle='#334155';c.lineWidth=2;c.beginPath();c.roundRect(-22,-9,44,18,9);c.stroke();c.restore();};

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Natural ou sintético?',fita:'De onde vem o material?',bg:['#bbf7d0','#bae6fd'],cor:['#16a34a','#2563eb'],lab:['natural','sintético'],cd:['natural','sintético'],bt:['Natural','Sintético'],dica:'veio pronto da natureza ou foi produzido numa indústria?',des:(c,k,x,y,t)=>k==='pilula'?pilula(c,x,y,1.3):ico2(c,k,x,y,t),
 IT:[['Madeira','madeira',0,'A madeira vem das árvores.'],['Garrafa PET','plastico',1,'O plástico é produzido pela indústria.','Garrafa'],['Pedra','pedra',0,'Rochas se formam na natureza.'],['Comprimido','pilula',1,'Medicamentos são produzidos com ciência e tecnologia.'],['Folha','folha',0,'Folhas são partes de plantas.'],['Sacola','plastico',1,'Sacolas plásticas são sintéticas.']],
 P:['Desafio final do 6º ano. Primeira parada: os materiais, das semanas 08 e 09.','Antes de cada nível você vai prever quantos erros vai cometer. No fim, o jogo compara a previsão com o resultado.','São seis materiais. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: veio pronto da natureza ou foi fabricado?',ini:'Primeiro material: madeira.',fim:'Seis materiais classificados.',
 sint:'Madeira, pedra e folha são naturais. Garrafa PET, comprimido e sacola plástica são sintéticos, produzidos com ciência e tecnologia. Materiais sintéticos trazem benefícios, como os remédios, e também impactos, como o lixo plástico nos rios. Essa foi a habilidade EF06CI04, das semanas 08 e 09.','Cite um benefício e um impacto de um material sintético da sua casa.',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 2 ---------- */
function f2(){ordem({tit:'Nível 2 · Do bíceps ao corpo',fita:'Monte a escada do músculo',cor:'#db2777',bg:['#fbcfe8','#fed7aa'],ET:['Célula muscular','Tecido muscular','Bíceps','Sistema muscular','Organismo'],DS:['a unidade que se contrai','células iguais juntas','um órgão do braço','todos os músculos','a pessoa inteira'],cad:['célula','tecido','órgão','sistema','organismo'],
 des:(c,k,x,y,t)=>{c.fillStyle=['#fecdd3','#fda4af','#fb7185','#f43f5e','#be123c'][k];c.beginPath();c.arc(x,y,6+k*3,0,7);c.fill();},
 ER:(j,p)=>j>p?'Esse degrau é grande demais para agora.':'Esse degrau já ficou para trás.',
 P:['Segunda parada: os níveis de organização, das semanas 13 e 14, com os músculos das semanas 21 a 23.','Monte a escada do bíceps, da menor unidade até o organismo inteiro.','São cinco degraus. Escolha nos botões o próximo. Fora de ordem perde pontos.'],
 ini:'Qual é o primeiro degrau, o menor?',fim:'A escada do músculo está completa.',rod:'célula, tecido, órgão, sistema, organismo',
 sint:'A célula muscular forma o tecido muscular, que forma o bíceps, um órgão. Os músculos do corpo formam o sistema muscular, que trabalha com os sistemas ósseo e nervoso no organismo. Foram as habilidades EF06CI05, EF06CI06 e EF06CI09.','Que outro órgão você conseguiria colocar numa escada assim?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Sentidos e escolhas',fita:'Sistema nervoso e visão',cor:'#7c3aed',bg:['#e9d5ff','#fbcfe8'],des:(c,k,x,y,t)=>cerebroL(c,x-12,y-14,.3,t,{}),
 Q:[{d:'cer',q:'Quem enxerga mal de perto, por hipermetropia, usa lente...',ops:['Divergente','Convergente','Escura'],c:1,ok:'A hipermetropia se corrige com lente convergente.',cad:'Hipermetropia',val:'convergente'},
  {d:'cer',q:'Onde a imagem que o olho capta é interpretada?',ops:['No cérebro','Na lente do olho','No nariz'],c:0,ok:'O olho capta e o cérebro interpreta.',cad:'Visão',val:'cérebro'},
  {d:'cer',q:'Os nervos levam mensagens entre...',ops:['O coração e o pulmão','O estômago e o fígado','O cérebro e o corpo'],c:2,ok:'O sistema nervoso liga cérebro, medula e corpo.',cad:'Nervos',val:'cérebro-corpo'},
  {d:'cer',q:'Recusar um energético que oferecem antes de dormir é uma escolha que...',ops:['Protege o sono','Não muda nada','Faz mal à saúde'],c:0,ok:'A cafeína pode atrapalhar o sono.',cad:'Escolha',val:'protege'}],
 P:['Terceira parada: o sistema nervoso, a visão e as escolhas, das semanas 15 a 25.','Lembre: o olho capta a imagem, o cérebro interpreta, e substâncias psicoativas mudam o funcionamento do sistema nervoso.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A hipermetropia se corrige com lente convergente. O cérebro interpreta as imagens captadas pelo olho. Os nervos levam mensagens entre o cérebro e o corpo. E recusar um energético à noite protege o sono. Foram as habilidades EF06CI07, EF06CI08 e EF06CI10.','Que hábito ajuda a cuidar do seu sistema nervoso?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Do centro ao céu',fita:'De que parte da Terra é?',bg:['#fed7aa','#bae6fd'],cor:['#ea580c','#6366f1','#a16207'],lab:['interior','atmosfera','rochas'],cd:['interior','atmosfera','rochas'],bt:['Interior da Terra','Atmosfera','Rochas e fósseis'],dica:'lá dentro, lá em cima ou na superfície?',des:(c,k,x,y,t)=>k==='next'||k==='manto'?(c.save(),c.beginPath(),c.arc(x,y,36,0,7),c.clip(),terraC(c,x,y,36,{hi:k}),c.restore()):k==='ozonio'||k==='aurora'?atmI(c,k,x,y,1.4):k==='concha'?fos(c,k,x,y,1.5):rk(c,k,x,y,1.3),
 IT:[['Metal líquido','next',0,'O núcleo externo é de metal líquido.'],['Ozônio','ozonio',1,'A camada de ozônio fica na estratosfera.'],['Fóssil','concha',2,'Fósseis ficam em rochas sedimentares.'],['Rocha lenta','manto',0,'O manto é de rocha quente que se move devagar.'],['Auroras','aurora',1,'As auroras aparecem na termosfera.'],['Mármore','marmore',2,'O mármore é uma rocha metamórfica.']],
 P:['Quarta parada: as camadas da Terra, as rochas e os fósseis, das semanas 26 a 32.','Lembre: o interior tem crosta, manto e núcleo; a atmosfera tem camadas com fenômenos diferentes; e as rochas guardam fósseis.','São seis cartões. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: isso fica lá dentro, lá em cima ou nas rochas da superfície?',ini:'Primeiro cartão: metal líquido.',fim:'Seis cartões classificados.',
 sint:'Metal líquido e rocha lenta ficam no interior: núcleo externo e manto. Ozônio e auroras ficam na atmosfera. Concha fóssil e mármore são assunto das rochas. Foram as habilidades EF06CI11 e EF06CI12.','Que camada da Terra você gostaria de visitar, se pudesse?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · A Terra se move',fita:'Forma e movimentos',cor:'#ea580c',bg:['#fed7aa','#fde68a'],des:(c,k,x,y,t)=>icoR(c,k,x,y,2),
 Q:[{d:'eclipse',q:'A sombra da Terra na Lua é sempre redonda. Isso é evidência de que a Terra é...',ops:['Plana','Esférica','Quadrada'],c:1,ok:'Só a esfera faz sombra sempre redonda.',cad:'Eclipse',val:'esférica'},
  {d:'sol',q:'Eratóstenes calculou o tamanho da Terra usando...',ops:['Satélites','Um avião','Duas sombras'],c:2,ok:'Ângulo da sombra e distância entre as cidades.',cad:'Eratóstenes',val:'sombras'},
  {d:'volta',q:'A sombra do gnômon muda de manhã à tarde por causa da...',ops:['Rotação','Translação','Chuva'],c:0,ok:'A rotação muda a posição do Sol no céu.',cad:'Sombra do dia',val:'rotação'},
  {d:'foto',q:'As estações do ano existem principalmente por causa...',ops:['Da distância ao Sol','Da inclinação do eixo','Das nuvens no céu de inverno'],c:1,ok:'O eixo inclinado durante a translação.',cad:'Estações',val:'eixo inclinado'}],
 P:['Última parada do ano: a forma e os movimentos da Terra, das semanas 33 a 37.','Lembre do navio, do eclipse, de Eratóstenes, do gnômon e da lanterna.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A sombra sempre redonda no eclipse é evidência da Terra esférica. Eratóstenes calculou o tamanho da Terra com sombras em duas cidades. A rotação muda a sombra ao longo do dia. E as estações vêm da inclinação do eixo durante a translação. Foram as habilidades EF06CI13 e EF06CI14. Com isso termina a trilha de 40 semanas do 6º ano.','Olhando suas previsões de hoje, que semana você vai rever nas férias?',
 hq:HQ,hops:PRV,hc:-1});}
