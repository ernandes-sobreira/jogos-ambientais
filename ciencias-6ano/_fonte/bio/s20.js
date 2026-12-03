
const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
fimH=(msg)=>acao(`${msg} ${prevT()}`);
const HQ='Quantos erros você acha que vai cometer neste nível?';

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Células',fita:'Animal, vegetal ou bactéria?',bg:['#f9a8d4','#86efac'],cor:['#be185d','#16a34a','#0284c7'],lab:['animal','vegetal','bactéria'],cd:['animal','vegetal','bactéria'],bt:['Animal','Vegetal','Bactéria'],dica:'procure núcleo, parede celular e cloroplastos',des:(c,k,x,y,t)=>cel(c,k,x,y,k==='bacteria'?.58:k==='muscular'?.62:.85,t),
 IT:[['Folha de elódea','elodea',1,'Parede e cloroplastos: vegetal.'],['Hemácia','hemacia',0,'Célula do sangue humano: animal. Perde o núcleo ao amadurecer.'],['Bactéria','bacteria',2,'Sem núcleo: bactéria.'],['Fibra muscular','muscular',0,'Célula muscular: animal.'],['Cebola','cebola',1,'Parede celular, mesmo sem cloroplastos: vegetal.'],['Bochecha','boca',0,'Núcleo e sem parede: animal.']],
 P:['Desafio do 2º bimestre. Primeira parada: as células, das semanas 11 e 12.','Antes de cada nível você vai prever quantos erros vai cometer. No fim do nível, o jogo compara a previsão com o resultado.','São seis células. Classifique cada uma nos botões. Resposta errada perde pontos.'],
 erro:'Procure as pistas: núcleo, parede celular, cloroplastos.',ini:'Primeira célula: folha de elódea. Animal, vegetal ou bactéria?',fim:'Seis células classificadas.',
 sint:'Elódea e cebola são células vegetais: têm parede celular. Hemácia, fibra muscular e bochecha são animais. A bactéria não tem núcleo. A hemácia é a pegadinha: é animal, mas perde o núcleo ao amadurecer. Essa foi a habilidade EF06CI05, das semanas 11 e 12. Se você errou aqui, vale rejogar a semana 12.','Que estrutura você procurou primeiro para decidir?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 2 ---------- */
function f2(){ordem({tit:'Nível 2 · Do coração ao corpo',fita:'Monte a escada do coração',cor:'#dc2626',bg:['#fca5a5','#c4b5fd'],ET:['Célula muscular do coração','Tecido muscular','Coração','Sistema cardiovascular','Organismo'],DS:['a unidade que se contrai','células parecidas juntas','órgão formado por tecidos','coração, artérias e veias','a pessoa inteira'],cad:['célula','tecido','órgão','sistema','organismo'],
 ER:(j,p)=>j>p?'Esse degrau é grande demais para agora. O que se forma a partir do degrau anterior?':'Esse degrau já ficou para trás.',
 P:['Segunda parada: os níveis de organização, das semanas 13 e 14.','Você vai montar a escada do coração, da menor unidade até o organismo inteiro.','São cinco degraus. Escolha nos botões o próximo degrau. Fora de ordem perde pontos.'],
 ini:'Qual é o primeiro degrau, o menor?',fim:'A escada do coração está completa.',rod:'célula, tecido, órgão, sistema, organismo',
 sint:'A célula muscular do coração forma o tecido muscular, que, com outros tecidos, forma o coração. O coração, com artérias e veias, forma o sistema cardiovascular, que trabalha junto com os outros sistemas no organismo. Essa foi a habilidade EF06CI06, das semanas 13 e 14. Se você errou aqui, vale rejogar a semana 13.','Que outro sistema depende do sistema cardiovascular?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Sistema nervoso',fita:'Estruturas e funções',cor:'#ca8a04',bg:['#fde68a','#f9a8d4'],des:(c,k,x,y,t)=>k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):k==='neu'?cel(c,'neuronio',x-6,y,.62,t):ico6(c,k,x,y,t),
 Q:[{d:'cer',q:'Qual parte do encéfalo cuida do equilíbrio?',ops:['O cérebro','O tronco encefálico','O cerebelo'],c:2,ok:'O cerebelo cuida do equilíbrio e da coordenação.',cad:'Equilíbrio',val:'cerebelo'},
  {d:'neu',q:'Em que ordem o impulso percorre o neurônio?',ops:['Dendritos, corpo, axônio','Axônio, corpo, dendritos','Corpo, dendritos, axônio'],c:0,ok:'Entra pelos dendritos e sai pelas terminações do axônio.',cad:'Neurônio',val:'dendrito ao axônio'},
  {d:'panela',q:'Na panela quente, quem manda a ordem de tirar a mão?',ops:['O cérebro, depois de pensar','A medula espinal','O próprio músculo'],c:1,ok:'É um reflexo: a medula responde.',cad:'Reflexo',val:'medula'},
  {d:'olho',q:'Um nervo leva a mensagem dos sentidos. Quem cria a sensação?',ops:['O cérebro','O órgão dos sentidos','O nervo'],c:0,ok:'Quem sente é o cérebro.',cad:'Sensação',val:'cérebro'}],
 P:['Terceira parada: o sistema nervoso, das semanas 15, 16 e 17.','Lembre: encéfalo e medula formam a central; os nervos levam as mensagens; reflexos passam pela medula; quem interpreta é o cérebro.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na melhor resposta.',fim:'Quatro questões respondidas.',
 sint:'O cerebelo cuida do equilíbrio. O impulso entra pelos dendritos, passa pelo corpo celular e sai pelo axônio. Na panela quente, a medula responde num reflexo. E quem cria as sensações é o cérebro. Essa foi a habilidade EF06CI07, das semanas 15 a 17. Se você errou aqui, vale rejogar a semana 16.','Que questão deste nível foi a mais difícil para você?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · A lente certa',fita:'Que lente corrige?',bg:['#93c5fd','#c4b5fd'],cor:['#0284c7','#ea580c','#7c3aed'],lab:['divergente','convergente','cilíndrica'],cd:['divergente','convergente','cilíndrica'],bt:['Divergente','Convergente','Cilíndrica'],dica:'primeiro descubra o defeito, depois a lente',des:(c,k,x,y,t)=>ico8(c,k,x,y,t),
 IT:[['Foco antes da retina',-60,0,'Miopia: lente divergente.','Foco antes'],['Avó não lê a bula','bula',1,'Vista cansada: lente convergente.'],['Córnea irregular','cornea',2,'Astigmatismo: lente cilíndrica.'],['Não vê a lousa','lousa',0,'Vê mal de longe: miopia, lente divergente.'],['Foco atrás da retina',55,1,'Hipermetropia: lente convergente.','Foco atrás'],['Foco bem antes',-80,0,'Miopia forte: divergente mais forte.','Foco bem antes']],
 P:['Quarta parada: a visão e as lentes, das semanas 18 e 19.','Miopia pede lente divergente. Hipermetropia e vista cansada pedem convergente. Astigmatismo pede cilíndrica.','São seis casos. Escolha a lente nos botões. Resposta errada perde pontos.'],
 erro:'Descubra o defeito primeiro: foco antes, foco depois ou córnea irregular?',ini:'Primeiro caso: o foco cai antes da retina. Que lente?',fim:'Seis lentes escolhidas.',
 sint:'Os focos antes da retina e quem não vê a lousa têm miopia: lente divergente. A avó que não lê a bula e o foco atrás da retina pedem lente convergente. A córnea irregular pede lente cilíndrica. Essa foi a habilidade EF06CI08, das semanas 18 e 19. Se você errou aqui, vale rejogar a semana 19.','Explique para um colega a diferença entre miopia e vista cansada.',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · Tudo junto',fita:'Ligue os assuntos do bimestre',cor:'#7c3aed',bg:['#c4b5fd','#86efac'],des:(c,k,x,y,t)=>k==='corpo'?corpo(c,x,y+14,.32,{cor:1,pul:1,est:1,int:1,art:1,vei:1},t):k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):k==='olho'?ico6(c,'olho',x,y,t):cel(c,k,x,y,.8,t),
 Q:[{d:'neuronio',q:'O neurônio e a hemácia são células muito diferentes. O que explica a diferença?',ops:['A forma combina com a função','Um é vivo e o outro não','Um tem membrana e o outro não'],c:0,ok:'Cada célula tem a forma do trabalho que faz.',cad:'Células',val:'forma e função'},
  {d:'corpo',q:'Na corrida, quem avisa o coração e os pulmões para acelerarem?',ops:['O estômago','O sistema nervoso','Os ossos'],c:1,ok:'O sistema nervoso coordena os outros sistemas.',cad:'Coordenação',val:'nervoso'},
  {d:'olho',q:'Ler a lousa envolve que níveis de organização?',ops:['Só a célula da retina, sozinha','Só o olho, sem ajuda do cérebro','Células, órgãos e sistemas'],c:2,ok:'Células da retina, o olho e o sistema nervoso trabalham juntos.',cad:'Ler a lousa',val:'tudo junto'},
  {d:'cer',q:'Por que o encéfalo precisa de sangue o tempo todo?',ops:['Precisa de oxigênio e nutrientes','Para ficar mais vermelho e quente','Para pensar mais alto que os outros'],c:0,ok:'Os neurônios são células e dependem do sangue.',cad:'Encéfalo',val:'oxigênio'}],
 P:['Última parada: juntar os assuntos. Célula, níveis de organização, sistema nervoso e visão são partes de uma mesma história.','Em cada questão, pense em mais de um assunto ao mesmo tempo.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na melhor resposta.',fim:'Quatro ligações feitas.',
 sint:'A forma de cada célula combina com sua função. O sistema nervoso coordena o coração e a respiração. Ler a lousa junta células da retina, o olho e o sistema nervoso. E o encéfalo depende do sangue porque é feito de células que precisam de oxigênio e nutrientes. Você terminou o 2º bimestre: da célula até a visão. Compare suas cinco previsões com os erros: é o melhor guia para saber o que rever. No próximo bimestre, a trilha segue com o corpo em movimento: ossos, músculos e articulações.','Em qual dos cinco níveis sua previsão ficou mais longe do resultado? O que isso diz sobre o que rever?',
 hq:HQ,hops:PRV,hc:-1});}
