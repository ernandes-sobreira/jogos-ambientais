
/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Quatro esferas',fita:'Em que esfera está?',bg:['#bae6fd','#bbf7d0'],cor:['#a16207','#2563eb','#0ea5e9','#16a34a'],lab:['litosfera','hidrosfera','atmosfera','biosfera'],cd:['litosfera','hidrosfera','atmosfera','biosfera'],bt:['Litosfera','Hidrosfera','Atmosfera','Biosfera'],dica:'rocha, água, ar ou vida?',des:(c,k,x,y,t)=>esf(c,k,x,y,1.3),
 IT:[['Areia da praia','rocha',0,'Areia é rocha em grãos: faz parte da litosfera.','Areia'],['Rio Paraguai','rio',1,'Rios, lagos, oceanos e geleiras formam a hidrosfera.','Rio'],['Vento','vento',2,'O vento é ar em movimento: atmosfera.'],['Peixe pintado','peixe',3,'Todos os seres vivos formam a biosfera.','Pintado'],['Geleira','gelo',1,'A água congelada também é hidrosfera.'],['Ipê','arvore',3,'Plantas são seres vivos: biosfera.']],
 P:['Por fora, a Terra também se organiza em partes chamadas esferas. Cada uma reúne um tipo de material do planeta.','A litosfera é a parte de rocha e solo. A hidrosfera é toda a água: rios, mares, geleiras e água subterrânea. A atmosfera é a camada de ar. A biosfera reúne todos os seres vivos.','São seis cartões. Classifique cada um nos botões. Resposta errada perde pontos.'],
 erro:'Pergunte: isso é rocha, água, ar ou ser vivo?',ini:'Primeiro cartão: areia da praia.',fim:'Seis cartões classificados.',
 sint:'A superfície da Terra tem quatro esferas. A litosfera é a camada de rocha e solo, que inclui a crosta. A hidrosfera é toda a água do planeta, líquida ou congelada. A atmosfera é a camada de ar que envolve a Terra. A biosfera reúne todos os seres vivos e os lugares onde eles vivem. A semana passada mostrou o interior; esta semana mostra a parte de fora do planeta.','Em qual esfera você vive? Será que dá para viver em uma só?',
 hq:'O ar que respiramos faz parte de qual esfera?',hops:['Da hidrosfera','Da atmosfera','Da litosfera'],hc:1});}

/* ---------- FASE 2: paisagem ---------- */
function f2(){FSC=1.25;const NM={lit:'litosfera',hid:'hidrosfera',atm:'atmosfera',bio:'biosfera'},
 OB=[['nuvem','atm',110,105],['vento','atm',380,175],['passaro','bio',290,110],['neve','hid',105,215],['montanha','lit',110,320],['rocha','lit',230,480],['lago','hid',415,440],['peixe','bio',315,455],['arvore','bio',255,320]],
 PR=['atm','hid','lit','bio','bio','lit','atm','hid','bio'];
 G={t:0,i:0,U:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 2 · As esferas na paisagem','0 de 9');placar();
 const cena=(c,t)=>{fundoC(c,'#bae6fd','#fef9c3');fita(c,'Encontre na paisagem','#0284c7');
  c.fillStyle='#e0f2fe';c.fillRect(20,60,450,220);
  c.fillStyle='#a8a29e';c.beginPath();c.moveTo(20,400);c.lineTo(110,200);c.lineTo(200,400);c.closePath();c.fill();c.fillStyle='#f8fafc';c.beginPath();c.moveTo(85,256);c.lineTo(110,200);c.lineTo(135,256);c.closePath();c.fill();
  c.fillStyle='#bbf7d0';c.fillRect(20,380,450,140);c.fillStyle='#86efac';c.fillRect(20,380,450,10);
  c.fillStyle='#38bdf8';c.beginPath();c.ellipse(360,450,90,40,0,0,7);c.fill();
  esf(c,'nuvem',110+Math.sin(t*.5)*6,105,1.5);esf(c,'vento',380,175,1.2);esf(c,'rocha',230,480,1);esf(c,'arvore',255,330,1.6);c.fillStyle='#92400e';c.fillRect(250,350,10,30);esf(c,'peixe',315,455,.9);
  c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();const py=110+Math.sin(t*2)*4;c.moveTo(270,py);c.quadraticCurveTo(280,py-10,290,py);c.quadraticCurveTo(300,py-10,310,py);c.stroke();
  OB.forEach((o,j)=>{if(G.U[j]){selo(c,o[2],o[3]-30,NM[o[1]],'#16a34a');}});};
 const P=[{t:'Numa só paisagem do Pantanal aparecem as quatro esferas ao mesmo tempo. Olhe com atenção: céu, morro, lago, plantas e bichos.','d':c=>cena(c,0)},
  {t:'A pesquisadora vai pedir um exemplo de cada esfera. Toque em um elemento da paisagem que pertença à esfera pedida. Cada elemento só vale uma vez.','d':c=>cena(c,0)},
  {t:'São nove pedidos. Toque errado perde pontos.','d':c=>cena(c,0)}];
 const pede=()=>acao(`Pedido ${G.i+1} de 9: toque em algo da ${NM[PR[G.i]]}.`);
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim)return;const ex=PR[G.i],near=OB.map((o,j)=>[j,Math.hypot(x-o[2],y-o[3])]).filter(z=>z[1]<38&&!G.U[z[0]]).sort((a,b)=>(OB[a[0]][1]===ex?0:1)-(OB[b[0]][1]===ex?0:1)||a[1]-b[1]);if(!near.length)return;const j=near[0][0];
  if(OB[j][1]!==ex){G.err++;pt(-10,x,y);acao(`Isso é da ${NM[OB[j][1]]}. O pedido é ${NM[ex]}.`);return;}G.U[j]=1;pt(20,x,y);G.i++;$('info').textContent=`${G.i} de 9`;
  if(G.i<9){pede();return;}pt(20,240,200);G.fim=1;fimH('Quatro esferas numa paisagem.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'Na mesma paisagem estavam as quatro esferas. Nuvem e vento são atmosfera. Lago e neve são hidrosfera. Morro e rocha são litosfera. Pássaro, peixe e árvore são biosfera. Repare que a nuvem é feita de gotinhas de água, mas está no ar: as esferas se misturam. O peixe vive dentro da hidrosfera e a árvore tem raízes na litosfera. As esferas não são caixas separadas, e sim partes que se tocam o tempo todo.','A nuvem é atmosfera ou hidrosfera? Defenda sua resposta.'));};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#0284c7');['lit','hid','atm','bio'].forEach((k,j)=>{const n=OB.filter((o,i)=>G.U[i]&&o[1]===k).length;linhaM(c,492,78+j*24,NM[k],`${n}`,n?ACC2:MUT);});linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Uma paisagem comum tem quantas esferas ao mesmo tempo?',['Só uma','Duas','As quatro'],()=>{G.fase='jogo';pede();}));}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Esferas que conversam',fita:'Que esferas interagem?',cor:'#0284c7',bg:['#bae6fd','#bbf7d0'],des:(c,k,x,y,t)=>esf(c,k,x,y,2),
 Q:[{d:'nuvem',q:'Chuva caindo sobre um rio. Que esferas se encontram?',ops:['Atmosfera e hidrosfera','Litosfera e biosfera','Só a biosfera'],c:0,ok:'A água sai do ar e entra no rio.',cad:'Chuva',val:'atm + hid'},
  {d:'arvore',q:'Raízes de árvore rachando uma rocha. Que esferas?',ops:['Atmosfera e hidrosfera','Só a litosfera','Biosfera e litosfera'],c:2,ok:'O ser vivo modifica a rocha.',cad:'Raízes',val:'bio + lit'},
  {d:'peixe',q:'Um peixe respira o oxigênio dissolvido na água. Que esferas?',ops:['Biosfera e hidrosfera','Litosfera e atmosfera','Só a hidrosfera'],c:0,ok:'O ser vivo depende da água.',cad:'Peixe',val:'bio + hid'},
  {d:'vento',q:'O vento leva a areia e desgasta um morro. Que esferas?',ops:['Hidrosfera e biosfera','Atmosfera e litosfera','Só a atmosfera'],c:1,ok:'O ar em movimento modifica a rocha.',cad:'Vento',val:'atm + lit'}],
 P:['As esferas não ficam isoladas. Elas trocam matéria e se modificam o tempo todo.','Quando chove, água passa do ar para o chão. Quando uma planta cresce, ela tira água e sais do solo e gás do ar.','São quatro situações. Toque no par de esferas que interagem. Resposta errada perde pontos.'],
 ini:'Primeira situação. Toque na resposta.',fim:'Quatro situações analisadas.',
 sint:'Na chuva, atmosfera e hidrosfera se encontram. Nas raízes que racham rochas, a biosfera modifica a litosfera. O peixe que respira na água liga biosfera e hidrosfera. O vento que desgasta o morro liga atmosfera e litosfera. Essas trocas acontecem o tempo todo e explicam por que uma mudança numa esfera, como poluir um rio, acaba afetando as outras.','Que esferas são afetadas por uma queimada no Pantanal?',
 hq:'Uma planta crescendo usa materiais de quantas esferas?',hops:['De uma só','De várias','De nenhuma'],hc:1});}

/* ---------- FASE 4 ---------- */
function f4(){ordem({tit:'Nível 4 · A viagem da gota',fita:'Siga a gota de água',cor:'#0284c7',bg:['#bae6fd','#bbf7d0'],ET:['Oceano','Nuvem','Chuva no morro','Raiz do ipê'],DS:['hidrosfera','atmosfera','litosfera','biosfera'],cad:['oceano','nuvem','morro','ipê'],
 des:(c,k,x,y,t)=>esf(c,['rio','nuvem','rocha','arvore'][k],x,y,.9),
 ER:(j,p)=>j>p?'Antes disso a gota precisa passar por outro lugar.':'A gota já passou por aí.',
 P:['Uma gota de água pode passar pelas quatro esferas. Ela não fica presa em uma só.','Esta gota começa no oceano. O sol aquece a água, ela evapora e sobe para o ar. Depois cai como chuva sobre um morro, entra no solo e é absorvida pela raiz de uma planta.','Escolha nos botões a próxima parada da gota. Fora de ordem perde pontos.'],
 ini:'A gota começa no oceano. Qual é a primeira parada?',fim:'A gota passou pelas quatro esferas.',rod:'a água circula entre as esferas',
 sint:'A gota saiu da hidrosfera, no oceano, subiu como vapor para a atmosfera, caiu como chuva na litosfera e foi absorvida pela biosfera, na raiz do ipê. Depois, a planta pode devolver essa água ao ar pela transpiração, e o ciclo continua. O ciclo da água é um dos melhores exemplos de como as esferas estão ligadas.','Como essa gota pode voltar ao oceano?',
 hq:'Uma gota de água pode passar por mais de uma esfera?',hops:['Não, fica sempre no oceano','Só pela hidrosfera','Sim, por todas'],hc:2});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · O planeta por fora',fita:'Explique as esferas',cor:'#0284c7',bg:['#bbf7d0','#bae6fd'],des:(c,k,x,y,t)=>esf(c,k,x,y,2),
 Q:[{d:'terra',q:'Onde fica a biosfera?',ops:['Só no fundo do mar','Onde há vida, nas outras esferas','Acima das nuvens'],c:1,ok:'A vida ocupa partes das outras três esferas.',cad:'Biosfera',val:'onde há vida'},
  {d:'gelo',q:'A água subterrânea, embaixo da terra, é de qual esfera?',ops:['Hidrosfera','Litosfera','Atmosfera'],c:0,ok:'Toda água do planeta é hidrosfera.',cad:'Água no solo',val:'hidrosfera'},
  {d:'rocha',q:'A crosta da semana passada faz parte de qual esfera?',ops:['Da atmosfera','Da hidrosfera','Da litosfera'],c:2,ok:'A litosfera inclui a crosta.',cad:'Crosta',val:'litosfera'},
  {d:'rio',q:'Esgoto jogado no rio afeta só a hidrosfera?',ops:['Sim, só a água','Não, afeta a vida também','Só afeta o ar'],c:1,ok:'Peixes e pessoas dependem do rio.',cad:'Esgoto',val:'várias esferas'}],
 P:['Agora junte tudo: as quatro esferas e as trocas entre elas.','Lembre que a vida ocupa as outras esferas e que um problema numa esfera chega às outras.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A biosfera fica onde há vida, dentro das outras esferas. Toda água é hidrosfera, até a que fica embaixo da terra. A crosta faz parte da litosfera. E o esgoto no rio não fica só na água: afeta peixes, plantas e pessoas. Na próxima semana a trilha sobe pela atmosfera para conhecer suas camadas.','Qual esfera você mais usa no seu dia? Dá para escolher só uma?',
 hq:'A água embaixo da terra pertence a qual esfera?',hops:['À litosfera','À hidrosfera','À biosfera'],hc:1});}
