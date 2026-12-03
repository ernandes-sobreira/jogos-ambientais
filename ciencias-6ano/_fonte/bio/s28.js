
/* ---------- FASE 1 ---------- */
function f1(){ordem({tit:'Nível 1 · Subindo pelo ar',fita:'Do chão ao espaço',cor:'#6366f1',bg:['#bae6fd','#e9d5ff'],ET:['Troposfera','Estratosfera','Mesosfera','Termosfera','Exosfera'],DS:['nuvens e chuva','camada de ozônio','a mais fria','auroras','limite com o espaço'],cad:['troposfera','estratosfera','mesosfera','termosfera','exosfera'],
 des:(c,k,x,y,t)=>{c.fillStyle=CAM[k][1];c.beginPath();c.roundRect(x-18,y-14,36,28,6);c.fill();},
 ER:(j,p)=>j>p?'Ainda não. Há outra camada antes dessa.':'Essa camada já ficou para baixo.',
 P:['A atmosfera, a camada de ar da Terra, também tem camadas. Elas se diferenciam principalmente pela temperatura e pelo que acontece em cada uma.','Começando do chão: troposfera, estratosfera, mesosfera, termosfera e exosfera, que vai se misturando com o espaço.','São cinco camadas. Escolha nos botões a próxima, do chão para cima. Fora de ordem perde pontos.'],
 ini:'Você está no chão. Qual é a primeira camada?',fim:'Você chegou ao limite com o espaço.',rod:'o ar fica cada vez mais rarefeito',
 sint:'Do chão para cima, a atmosfera tem troposfera, estratosfera, mesosfera, termosfera e exosfera. A troposfera é onde vivemos e onde se formam as nuvens e a chuva. Na estratosfera fica a camada de ozônio. A mesosfera é a camada mais fria. Na termosfera aparecem as auroras. A exosfera vai se misturando com o espaço. Quanto mais alto, mais rarefeito é o ar. O desenho não respeita as espessuras reais das camadas.','Por que os alpinistas levam oxigênio para o topo das montanhas mais altas?',
 hq:'Em que camada da atmosfera nós vivemos?',hops:['Na troposfera','Na mesosfera','Na exosfera'],hc:0});}

/* ---------- FASE 2: balão meteorológico ---------- */
function f2(){FSC=1.25;const T0=30,TX=6.5,ST=[[2,['17 °C','30 °C','43 °C'],0],[4,['30 °C','4 °C','-4 °C'],1],[6,['9 °C','69 °C','-9 °C'],2],[8,['-22 °C','22 °C','0 °C'],0]];
 G={t:0,k:0,alt:0,alvo:0,M:[[0,T0]],err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 2 · O balão meteorológico','altitude 0 km');placar();
 const yA=a=>500-a*44;
 const cena=(c,t)=>{fundoC(c,'#bae6fd','#e0e7ff');fita(c,'Lance o balão','#6366f1');const g=c.createLinearGradient(0,yA(10),0,500);g.addColorStop(0,'#c7d2fe');g.addColorStop(1,'#e0f2fe');c.fillStyle=g;c.fillRect(70,yA(10),230,500-yA(10));c.fillStyle='#65a30d';c.fillRect(70,500,230,14);
  c.fillStyle=MUT;c.font='700 10.5px system-ui';c.textAlign='right';for(let a=0;a<=10;a+=2){c.fillText(`${a} km`,64,yA(a)+4);c.strokeStyle='rgba(51,65,85,.15)';c.beginPath();c.moveTo(70,yA(a));c.lineTo(300,yA(a));c.stroke();}
  c.fillStyle='#a8a29e';c.beginPath();c.moveTo(220,500);c.lineTo(270,yA(2.5));c.lineTo(300,500);c.fill();
  atmI(c,'balao',150,yA(G.alt)-14,1.4);c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='left';if(G.alt>0||G.M.length>1){const tt=T0-TX*G.alt;c.fillText(`${tt.toFixed(0).replace('-0','0')} °C`,172,yA(G.alt)-10);}
  cartao(c,320,90,150,230,'#6366f1');c.fillStyle=MUT;c.font='800 10.5px system-ui';c.fillText('TEMP. x ALTURA',330,110);const gx=x=>340+(x+30)*1.8,gy=a=>300-a*22;c.strokeStyle=MUT;c.lineWidth=1;c.beginPath();c.moveTo(gx(-30),gy(0));c.lineTo(gx(35),gy(0));c.moveTo(gx(-30),gy(0));c.lineTo(gx(-30),gy(8.5));c.stroke();c.font='700 9.5px system-ui';c.textAlign='center';c.fillText('-30',gx(-30),gy(0)+12);c.fillText('0',gx(0),gy(0)+12);c.fillText('30 °C',gx(28),gy(0)+12);
  c.strokeStyle='#6366f1';c.lineWidth=2.5;c.beginPath();G.M.forEach((m,j)=>{const px=gx(m[1]),py=gy(m[0]);j?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();G.M.forEach(m=>{c.fillStyle='#6366f1';c.beginPath();c.arc(gx(m[1]),gy(m[0]),4,0,7);c.fill();});};
 const P=[{t:'Meteorologistas soltam balões com sensores para medir o ar em diferentes alturas. Vamos fazer o mesmo na troposfera.','d':c=>cena(c,0)},
  {t:'No chão, o termômetro marca 30 °C, um valor escolhido como modelo do jogo. Na troposfera, a temperatura cai em média cerca de 6,5 °C a cada quilômetro de subida.','d':c=>cena(c,0)},
  {t:'Antes de cada subida de 2 km, preveja a temperatura que o balão vai medir. Previsão errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim||G.alvo>G.alt){$('ctrl').innerHTML='';return;}const s=ST[G.k];$('ctrl').innerHTML=s[1].map((o,j)=>`<button class="btn ghost" data-o="${j}">${o}</button>`).join('');acao(`Previsão: o balão vai subir até ${s[0]} km. Que temperatura ele vai medir?`);
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const j=+b.dataset.o;if(j!==s[2]){G.err++;pt(-10,150,yA(G.alt));acao('Conta: cada quilômetro esfria cerca de 6,5 °C. Quantos graus em 2 km a mais?');return;}pt(25,150,yA(G.alt));G.alvo=s[0];$('ctrl').innerHTML='';acao('Previsão registrada. O balão está subindo...');});};
 G.upd=dt=>{G.t+=dt;if(G.alvo>G.alt){G.alt=Math.min(G.alvo,G.alt+dt*1.6);$('info').textContent=`altitude ${G.alt.toFixed(1)} km`;if(G.alt>=G.alvo){G.M.push([G.alvo,T0-TX*G.alvo]);pt(20,150,yA(G.alt));G.k++;if(G.k<4){ctrl();}else{pt(10,240,200);G.fim=1;fimH('Perfil da troposfera medido.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'O balão confirmou a previsão: a cada 2 km a temperatura caiu 13 °C. De 30 °C no chão chegou a -22 °C a 8 km de altura. Por isso o topo das montanhas altas tem neve mesmo perto do equador. A queda de cerca de 6,5 °C por quilômetro é uma média: no ar real, ela varia com a umidade, o lugar e o dia. Os 30 °C no chão foram escolhidos para o jogo.','Por que Cáceres é mais quente que uma cidade no alto de uma serra, na mesma época do ano?'));}}}};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#6366f1');ST.forEach((s,j)=>linhaM(c,492,78+j*24,`${s[0]} km`,G.M[j+1]?`${G.M[j+1][1]} °C`:'...',G.M[j+1]?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Subindo na troposfera, a temperatura...',['Aumenta','Diminui','Não muda'],()=>{G.fase='jogo';ctrl();}));}

/* ---------- FASE 3 ---------- */
function f3(){classif({tit:'Nível 3 · O que acontece em cada camada',fita:'Em que camada acontece?',bg:['#bae6fd','#e9d5ff'],cor:['#0284c7','#2563eb','#4f46e5','#7c3aed'],lab:['troposfera','estratosfera','mesosfera','termosfera'],cd:['troposfera','estratosfera','mesosfera','termosfera'],bt:['Troposfera','Estratosfera','Mesosfera','Termosfera'],dica:'lembre a ordem das camadas',des:(c,k,x,y,t)=>atmI(c,k,x,y,1.4),
 IT:[['Nuvens','nuvem',0,'O tempo meteorológico acontece na troposfera.'],['Ozônio','ozonio',1,'A camada de ozônio fica na estratosfera.'],['Meteoro','meteoro',2,'Os meteoros queimam na mesosfera.'],['Auroras','aurora',3,'As auroras aparecem na termosfera.'],['Nosso ar','ar',0,'Respiramos o ar da troposfera.'],['A mais fria','frio',2,'A mesosfera é a camada mais fria.']],
 P:['Cada camada da atmosfera tem seus fenômenos característicos.','Lembre: nuvens na troposfera, ozônio na estratosfera, meteoros queimando na mesosfera e auroras na termosfera.','São seis cartões. Classifique cada um nos botões. Resposta errada perde pontos.'],
 erro:'Pense na altura em que isso acontece e lembre a ordem das camadas.',ini:'Primeiro cartão: nuvens.',fim:'Seis cartões classificados.',
 sint:'Nuvens, chuva e o ar que respiramos estão na troposfera. A camada de ozônio fica na estratosfera. As estrelas cadentes são meteoros queimando na mesosfera, que é a camada mais fria. As auroras, luzes coloridas vistas perto dos polos, aparecem na termosfera. Conhecer onde cada fenômeno acontece é identificar as características de cada camada, como pede a EF06CI11.','Por que as estrelas cadentes não são estrelas de verdade?',
 hq:'Onde fica a camada de ozônio?',hops:['Na troposfera','Na estratosfera','Na exosfera'],hc:1});}

/* ---------- FASE 4: perfil de temperatura ---------- */
function f4(){FSC=1.25;const R=[[0,'Diminui','Esfria com a altura, como o balão mostrou.'],[1,'Aumenta','O ozônio absorve energia do Sol e aquece esta camada.'],[0,'Diminui','A mesosfera termina no ponto mais frio da atmosfera.'],[1,'Aumenta','Acima da mesosfera a temperatura volta a subir.']],TP=[[0,0],[1,-1],[2,0],[3,-1.6],[4,.4]];
 G={t:0,k:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 4 · Esquenta ou esfria?','camada 1 de 4');placar();
 const cena=(c,t)=>{fundoC(c,'#e9d5ff','#bae6fd');fita(c,'Desenhe a temperatura','#7c3aed');atmC(c,40,70,200,420,{hi:G.fim?-1:G.k,lab:1});
  cartao(c,260,70,210,420,'#7c3aed');c.fillStyle=MUT;c.font='800 10.5px system-ui';c.textAlign='left';c.fillText('TEMPERATURA',272,92);c.fillText('mais frio',272,110);c.textAlign='right';c.fillText('mais quente',462,110);
  const gx=v=>365+v*55,gy=j=>490-j*84;c.strokeStyle='#7c3aed';c.lineWidth=3;c.beginPath();for(let j=0;j<=G.k;j++){const p=TP[j];j?c.lineTo(gx(p[1]),gy(p[0])):c.moveTo(gx(p[1]),gy(p[0]));}c.stroke();
  for(let j=0;j<=G.k;j++){c.fillStyle='#7c3aed';c.beginPath();c.arc(gx(TP[j][1]),gy(TP[j][0]),4,0,7);c.fill();}
  c.strokeStyle='rgba(51,65,85,.15)';c.lineWidth=1;for(let j=1;j<5;j++){c.beginPath();c.moveTo(262,gy(j));c.lineTo(468,gy(j));c.stroke();}};
 const P=[{t:'O balão mostrou que a troposfera esfria quando subimos. Mas isso não vale para a atmosfera inteira.','d':c=>cena(c,0)},
  {t:'Na estratosfera, o ozônio absorve parte da energia do Sol e a camada aquece com a altura. A mesosfera volta a esfriar e termina no ponto mais frio. Na termosfera a temperatura sobe de novo.','d':c=>cena(c,0)},
  {t:'Para cada camada em destaque, diga se a temperatura aumenta ou diminui com a altura. O gráfico vai se desenhando. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':'<button class="btn" data-t="1">Aumenta</button><button class="btn" data-t="0">Diminui</button>';document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const v=+b.dataset.t,r=R[G.k];if(v!==r[0]){G.err++;pt(-10,140,280);acao(`Não. Lembre do que acontece na ${CAM[G.k][0]}.`);return;}pt(45,140,280);acao(`${CAM[G.k][0]}: ${r[1].toLowerCase()}. ${r[2]}`);G.k++;if(G.k<4){$('info').textContent=`camada ${G.k+1} de 4`;return;}pt(20,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Perfil da atmosfera desenhado.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'A temperatura da atmosfera vai e volta: diminui na troposfera, aumenta na estratosfera por causa do ozônio, diminui na mesosfera, a camada mais fria, e aumenta de novo na termosfera. É justamente essa mudança de comportamento da temperatura que os cientistas usam para marcar onde termina uma camada e começa outra. O gráfico do jogo mostra só a forma da curva, sem valores.','Se a atmosfera esfriasse sempre com a altura, ainda faria sentido dividi-la em camadas?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#7c3aed');CAM.slice(0,4).forEach((l,j)=>linhaM(c,492,78+j*24,l[0],j<G.k?R[j][1].toLowerCase():'...',j<G.k?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Subindo pela atmosfera inteira, a temperatura...',['Sempre diminui','Diminui e aumenta','Sempre aumenta'],()=>{G.fase='jogo';ctrl();acao('Troposfera: a temperatura aumenta ou diminui com a altura?');}));}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · O ar que nos protege',fita:'Explique a atmosfera',cor:'#6366f1',bg:['#e9d5ff','#bae6fd'],des:(c,k,x,y,t)=>atmI(c,k,x,y,2),
 Q:[{d:'ozonio',q:'Por que a camada de ozônio é importante para a vida?',ops:['Produz a chuva','Filtra parte dos raios ultravioleta','Segura as nuvens'],c:1,ok:'Ela absorve parte da radiação ultravioleta do Sol.',cad:'Ozônio',val:'filtra UV'},
  {d:'frio',q:'Por que faz mais frio no alto de uma montanha?',ops:['A troposfera esfria com a altura','O Sol fica mais longe','Ali não há ar nenhum'],c:0,ok:'Na troposfera, subir significa esfriar.',cad:'Montanha',val:'esfria'},
  {d:'ar',q:'O que acontece com o ar quanto mais alto subimos?',ops:['Fica mais denso','Vira água','Fica mais rarefeito'],c:2,ok:'Há cada vez menos ar a cada quilômetro.',cad:'Ar no alto',val:'rarefeito'},
  {d:'meteoro',q:'Como a atmosfera nos protege de pequenos meteoros?',ops:['Eles queimam no ar','Eles batem nas nuvens','Eles são devolvidos ao espaço'],c:0,ok:'A maioria queima na mesosfera.',cad:'Meteoros',val:'queimam'}],
 P:['Agora use tudo o que viu sobre as camadas da atmosfera.','Pense em como cada camada protege a vida aqui embaixo.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A camada de ozônio filtra parte dos raios ultravioleta do Sol. O alto das montanhas é mais frio porque a troposfera esfria com a altura. Quanto mais alto, mais rarefeito é o ar. E a maioria dos pequenos meteoros queima na mesosfera antes de chegar ao chão. Com esta semana se completa a habilidade EF06CI11, do centro da Terra até o limite com o espaço.','Que atitudes humanas já prejudicaram a camada de ozônio?',
 hq:'Qual camada filtra parte dos raios ultravioleta?',hops:['A troposfera','A camada de ozônio','A exosfera'],hc:1});}
