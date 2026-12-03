
/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Prova ou não prova?',fita:'Isso é evidência?',bg:['#bae6fd','#fed7aa'],cor:['#16a34a','#dc2626'],lab:['é evidência','não é evidência'],cd:['evidência','não é'],bt:['É evidência','Não é evidência'],dica:'é uma observação que alguém pode repetir e conferir?',des:(c,k,x,y,t)=>icoR(c,k,x,y,1.3),
 IT:[['Navio','navio',0,'O casco some antes do mastro: a superfície é curva.'],['Chão plano','plano',1,'A Terra é tão grande que a curva não aparece de perto.'],['Eclipse','eclipse',0,'A sombra da Terra na Lua é sempre redonda.'],['Famoso disse','fala',1,'Fama não é evidência: o que conta é a observação.'],['Estrelas','estrela',0,'Viajando para o norte ou para o sul, aparecem estrelas diferentes.'],['Mapa plano','mapa',1,'O mapa é uma representação achatada, não uma observação da forma.']],
 P:['Há mais de dois mil anos, pensadores gregos já tinham argumentos de que a Terra é redonda. Hoje temos ainda mais evidências.','Uma evidência é uma observação que qualquer pessoa pode repetir e conferir. Opinião, fama ou aparência de perto não são evidências.','São seis cartões. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: é uma observação que dá para repetir e conferir?',ini:'Primeiro cartão: um navio sumindo no horizonte.',fim:'Seis cartões avaliados.',
 sint:'Navio sumindo pelo casco, sombra redonda da Terra na Lua durante o eclipse e estrelas diferentes conforme a viagem para o norte ou o sul são evidências: observações que qualquer pessoa pode repetir. O chão parecer plano não prova nada, porque a Terra é enorme e a curva não aparece de perto. Fama não é evidência. E o mapa é plano porque é um desenho achatado, não uma observação.','Que evidência você conseguiria observar sozinho, sem equipamento?',
 hq:'Se o chão parece plano daqui, a Terra é plana?',hops:['Sim, é plana','Não necessariamente','Só no Pantanal'],hc:1});}

/* ---------- FASE 2: o navio ---------- */
function f2(){FSC=1.25;const Q=['O que você viu sumir primeiro?',['O mastro','O casco','Tudo junto'],1];
 G={t:0,d:0,alvo:0,mod:0,q:0,err:0,fim:0,obs:[],aD:null,fase:'aula'};telaJogo('Nível 2 · O navio no horizonte','distância 0 de 4');placar();
 const cena=(c,t)=>{fundoC(c,'#bae6fd','#e0f2fe');fita(c,G.mod?'Modelo: Terra plana':'Modelo: Terra redonda','#0284c7');
  c.fillStyle='#38bdf8';if(G.mod){c.fillRect(30,250,440,30);}else{c.beginPath();c.moveTo(30,280);c.quadraticCurveTo(250,180,470,280);c.lineTo(470,300);c.lineTo(30,300);c.closePath();c.fill();}
  ict(c,'humano',50,G.mod?232:262,.8);
  const px=80+G.d*90,py=G.mod?250:280-((px-30)*(470-px))/440*(100/110)*.91,ang=G.mod?0:Math.atan2(-(470-2*px+30)*.0021*100/1,1)*0;navio(c,px,py,.7);
  cartao(c,30,330,440,170,'#0284c7');c.fillStyle=MUT;c.font='800 10.5px system-ui';c.textAlign='left';c.fillText('O QUE O OBSERVADOR VÊ NA LUNETA',44,352);
  c.save();c.beginPath();c.roundRect(44,362,412,126,10);c.clip();c.fillStyle='#e0f2fe';c.fillRect(44,362,412,126);c.fillStyle='#38bdf8';c.fillRect(44,450,412,38);
  const sc=G.mod?1.6/(1+G.d*.9):1.3,hid=G.mod?0:Math.max(0,(G.d-.6)*22);c.save();c.beginPath();c.rect(44,362,412,88);c.clip();navio(c,250,450-12*sc+hid,sc);c.restore();c.restore();
  if(!G.mod&&G.d>=4){c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText('só a ponta do mastro aparece',250,476);}};
 const P=[{t:'Uma das evidências mais antigas: em alto mar, quando um navio se afasta, ele não fica só menor. Ele vai sumindo de baixo para cima.','d':c=>cena(c,0)},
  {t:'O desenho de cima exagera muito a curva do mar para dar para ver. Embaixo está o que o observador vê na luneta.','d':c=>cena(c,0)},
  {t:'Afaste o navio quatro vezes e observe. Depois compare com o modelo de Terra plana e responda. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}if(G.q){$('ctrl').innerHTML=Q[1].map((o,j)=>`<button class="btn ghost" data-q="${j}">${o}</button>`).join('');document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(+b.dataset.q!==Q[2]){G.err++;pt(-10,240,300);acao('Olhe de novo a luneta no modelo redondo: o que ficou escondido atrás do mar?');return;}pt(40,240,300);pt(20,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Evidência do navio confirmada.',1);
   botao('Ver a explicação',()=>fimFase(S.fp,true,'No modelo redondo, o casco sumiu primeiro e o mastro por último, porque a curva do mar fica entre o observador e o navio. No modelo plano, o navio só ficaria menor até virar um ponto, sem esconder o casco. Marinheiros observam isso há séculos, e quem vive perto de um lago grande ou do mar pode ver o mesmo com barcos ou prédios do outro lado. O desenho exagera a curvatura, que na realidade é muito suave.','Por que é melhor fazer essa observação com uma luneta ou binóculo?'));});return;}
  if(G.d<4)$('ctrl').innerHTML='<button class="btn" id="bAf">Afastar o navio</button>';else if(!G.mod)$('ctrl').innerHTML='<button class="btn" id="bPl">Comparar com Terra plana</button>';else $('ctrl').innerHTML='<button class="btn" id="bQ">Responder</button>';
  if($('bAf'))$('bAf').onclick=()=>{G.d++;pt(G.mod?10:25,240,250);$('info').textContent=`distância ${G.d} de 4`;acao(G.mod?`Distância ${G.d}: o navio só fica menor.`:`Distância ${G.d}: ${['','o navio está inteiro','o casco começa a sumir','o casco sumiu, a vela ainda aparece','só a ponta do mastro aparece'][G.d]}.`);ctrl();};
  if($('bPl'))$('bPl').onclick=()=>{G.mod=1;G.d=0;$('info').textContent='distância 0 de 4';acao('Agora o mesmo teste num mar plano.');ctrl();};
  if($('bQ'))$('bQ').onclick=()=>{G.q=1;acao(Q[0]+' (no modelo redondo)');ctrl();};};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#0284c7');linhaM(c,492,78,'Redondo',G.mod||G.d>=4?'casco some':'...',G.mod||G.d>=4?ACC2:MUT);linhaM(c,492,102,'Plano',G.mod&&G.d>=4?'só diminui':'...',G.mod&&G.d>=4?ACC2:MUT);linhaM(c,492,136,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quando um navio se afasta no mar, que parte some primeiro?',['O mastro','O casco','Tudo ao mesmo tempo'],()=>{G.fase='jogo';ctrl();acao('Afaste o navio.');}));}

/* ---------- FASE 3: a sombra no eclipse ---------- */
function f3(){FSC=1.25;const FM=['Disco','Bola'],AN=[0,50,85];
 G={t:0,f:0,a:0,V:{},q:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 3 · A sombra na Lua','0 de 6 testes');placar();
 const cena=(c,t)=>{fundoC(c,'#e0e7ff','#fef9c3');fita(c,'Que sombra a Terra faz?','#7c3aed');
  icoR(c,'sol',60,200,1.4);c.fillStyle='rgba(250,204,21,.12)';c.beginPath();c.moveTo(80,170);c.lineTo(400,120);c.lineTo(400,280);c.lineTo(80,230);c.fill();
  const r=40,x=210,y=200,ang=AN[G.a]*Math.PI/180;if(G.f===0){c.fillStyle='#38bdf8';c.strokeStyle='#0369a1';c.lineWidth=2;c.beginPath();c.ellipse(x,y,Math.max(3,r*Math.cos(ang)),r,0,0,7);c.fill();c.stroke();}else globo(c,x,y,r,{});
  c.fillStyle='#e5e7eb';c.beginPath();c.arc(380,200,52,0,7);c.fill();c.fillStyle='rgba(71,85,105,.85)';c.beginPath();if(G.f===0)c.ellipse(380,200,Math.max(4,46*Math.cos(ang)),46,0,0,7);else c.arc(380,200,46,0,7);c.fill();
  c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText(`Terra em forma de ${FM[G.f].toLowerCase()}`,210,265);c.fillText(`virada ${AN[G.a]}°`,210,283);c.fillText('Lua',380,272);
  cartao(c,30,320,440,180,'#7c3aed');c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='left';c.fillText('SOMBRA OBSERVADA',44,344);['0°','50°','85°'].forEach((a,j)=>{c.fillText(a,170+j*95,368);});FM.forEach((f,i)=>{c.fillText(f,44,402+i*46);AN.forEach((a,j)=>{const v=G.V[i+','+j];c.fillStyle=v?INK:MUT;c.font='700 11px system-ui';c.fillText(v||'...',160+j*95,402+i*46);c.font='800 12px system-ui';c.fillStyle=INK;});});};
 const P=[{t:'Num eclipse lunar, a Terra fica entre o Sol e a Lua, e a sombra da Terra aparece na Lua. Há mais de dois mil anos, Aristóteles notou que essa sombra é sempre curva.','d':c=>cena(c,0)},
  {t:'Mas uma moeda também faz sombra redonda. Como saber se a Terra é um disco ou uma bola? A Terra gira, e os eclipses acontecem com ela em posições diferentes.','d':c=>cena(c,0)},
  {t:'Teste as duas formas em três posições cada e observe a sombra na Lua. Depois responda. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const reg=()=>{const k=G.f+','+G.a;if(G.V[k])return;const circ=G.f===1||G.a===0;G.V[k]=circ?'redonda':G.a===1?'oval':'quase reta';pt(20,380,200);const n=Object.keys(G.V).length;$('info').textContent=`${n} de 6 testes`;acao(`${FM[G.f]} virado ${AN[G.a]}°: sombra ${G.V[k]}.`);if(n===6){G.q=1;acao('Seis testes feitos. Qual forma faz sombra redonda em todas as posições?');}ctrl();};
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}if(G.q){$('ctrl').innerHTML=['Disco','Bola','As duas'].map((o,j)=>`<button class="btn ghost" data-q="${j}">${o}</button>`).join('');document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(+b.dataset.q!==1){G.err++;pt(-10,240,300);acao('Olhe a tabela: qual forma deu sombra redonda nas três posições?');return;}pt(40,240,300);pt(40,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('A sombra só é sempre redonda com uma bola.',1);
   botao('Ver a explicação',()=>fimFase(S.fp,true,'O disco faz sombra redonda só quando está de frente para o Sol; virado, a sombra fica oval ou quase uma linha. A bola faz sombra redonda em qualquer posição. Como a sombra da Terra na Lua é sempre curva, em todos os eclipses, a forma que explica todas as observações é a esfera. É assim que a ciência trabalha: um modelo precisa explicar todas as observações, e não só uma.','Por que uma única observação de eclipse não basta como prova?'));});return;}
  $('ctrl').innerHTML=FM.map((f,i)=>`<button class="tool${G.f===i?' on':''}" data-f="${i}">${f}</button>`).join('')+AN.map((a,j)=>`<button class="tool${G.a===j?' on':''}" data-a="${j}">${a}°</button>`).join('')+'<button class="btn" id="bOb">Observar</button>';
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{G.f=+b.dataset.f;ctrl();});document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{G.a=+b.dataset.a;ctrl();});$('bOb').onclick=reg;};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#7c3aed');linhaM(c,492,78,'Testes',`${Object.keys(G.V).length} de 6`,MUT);linhaM(c,492,102,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Um disco também poderia fazer sombra sempre redonda na Lua?',['Sim, sempre','Não, depende da posição','Nunca faz sombra redonda'],()=>{G.fase='jogo';ctrl();acao('Escolha a forma e a posição e toque em Observar.');}));}

/* ---------- FASE 4: dia e noite ---------- */
function f4(){FSC=1.25;const PT=[['A',30],['B',90],['C',150],['D',210],['E',270],['F',330]],PR=[1,0,1,0,1,0],X=230,Y=270,R=130;
 const pos=a=>{const r=a*Math.PI/180;return [X+Math.cos(r)*R,Y+Math.sin(r)*R];},dia=a=>{const r=a*Math.PI/180;return Math.cos(r)<0;};
 G={t:0,k:0,U:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 4 · Dia e noite ao mesmo tempo','0 de 6');placar();
 const cena=(c,t)=>{fundoC(c,'#fde68a','#bae6fd');fita(c,'Vista de cima do polo','#ea580c');icoR(c,'sol',40,270,1.2);for(let i=0;i<5;i++){c.strokeStyle='rgba(245,158,11,.5)';c.lineWidth=2;c.beginPath();c.moveTo(66,190+i*40);c.lineTo(100,190+i*40);c.stroke();}
  globo(c,X,Y,R-14,{noite:1});c.strokeStyle='#334155';c.setLineDash([5,4]);c.beginPath();c.moveTo(X,Y-R);c.lineTo(X,Y+R);c.stroke();c.setLineDash([]);
  PT.forEach((p,j)=>{const q=pos(p[1]+90);c.fillStyle=G.U[j]?(dia(p[1]+90)?'#facc15':'#1e293b'):'#fff';c.strokeStyle='#334155';c.lineWidth=2;c.beginPath();c.arc(q[0],q[1],15,0,7);c.fill();c.stroke();c.fillStyle=G.U[j]&&!dia(p[1]+90)?'#fff':INK;c.font='800 13px system-ui';c.textAlign='center';c.fillText(p[0],q[0],q[1]+5);});
  c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='left';c.fillText('lado iluminado',80,470);c.textAlign='right';c.fillText('lado escuro',460,470);};
 const P=[{t:'Mais uma evidência: quando é meio-dia no Brasil, é madrugada no Japão. Num mesmo instante, há lugares de dia e lugares de noite.','d':c=>cena(c,0)},
  {t:'Uma bola iluminada por um Sol distante tem sempre uma metade clara e outra escura. Num disco plano virado para o Sol, todos os lugares teriam dia ao mesmo tempo.','d':c=>cena(c,0)},
  {t:'Os pontos de A a F são lugares na Terra, vista de cima do polo. Toque no lugar pedido. Toque errado perde pontos.','d':c=>cena(c,0)}];
 const pede=()=>acao(`Pedido ${G.k+1} de 6: toque num lugar onde agora é ${PR[G.k]?'dia':'noite'}.`);
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim)return;const j=PT.findIndex((p,i)=>!G.U[i]&&Math.hypot(x-pos(p[1]+90)[0],y-pos(p[1]+90)[1])<24);if(j<0)return;const d=dia(PT[j][1]+90);if(d!==!!PR[G.k]){G.err++;pt(-10,x,y);acao(`Em ${PT[j][0]} é ${d?'dia':'noite'}. Olhe de que lado está o Sol.`);return;}G.U[j]=1;pt(25,x,y);G.k++;$('info').textContent=`${G.k} de 6`;if(G.k<6){pede();return;}pt(50,240,200);G.fim=1;fimH('Metade dia, metade noite.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'Os lugares do lado virado para o Sol estão de dia; os do outro lado, de noite. Isso só acontece com um corpo redondo iluminado de um lado. Por isso existem fusos horários: o horário muda conforme a posição no globo. Quando a Terra gira, cada lugar passa do lado claro para o escuro, o que você vai estudar na semana 35. A posição dos pontos no desenho foi escolhida para o jogo.','Por que um telefonema para o Japão ao meio-dia pode acordar alguém?'));};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');linhaM(c,492,78,'Dia',`${PT.filter((p,i)=>G.U[i]&&dia(p[1]+90)).length}`,ACC2);linhaM(c,492,102,'Noite',`${PT.filter((p,i)=>G.U[i]&&!dia(p[1]+90)).length}`,ACC2);linhaM(c,492,136,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Num mesmo instante, pode ser dia num lugar e noite em outro?',['Não, é dia em todo lugar','Sim, pela forma da Terra','Só durante eclipses'],()=>{G.fase='jogo';pede();}));}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · Argumente como cientista',fita:'Selecione as evidências',cor:'#0284c7',bg:['#bae6fd','#fed7aa'],des:(c,k,x,y,t)=>icoR(c,k,x,y,2),
 Q:[{d:'volta',q:'Navegadores saíram para o oeste e voltaram pelo leste. Isso indica...',ops:['Que a Terra é fechada','Que o mar acaba numa borda','Que erraram todo o caminho'],c:0,ok:'Dar a volta só é possível num corpo fechado.',cad:'Volta ao mundo',val:'Terra fechada'},
  {d:'estrela',q:'Viajando muito para o norte, algumas estrelas do sul somem no horizonte. Por quê?',ops:['As estrelas se apagam','A curva da Terra','O céu muda de cor'],c:1,ok:'A curvatura muda o que vemos do céu.',cad:'Estrelas',val:'curvatura'},
  {d:'foto',q:'Qual é a evidência mais direta da forma da Terra hoje?',ops:['Opiniões na internet','A forma dos mapas','Fotos do espaço'],c:2,ok:'Fotos de satélites e astronautas mostram a esfera.',cad:'Fotos',val:'do espaço'},
  {d:'eclipse',q:'Por que a sombra no eclipse convence mais que a de uma moeda?',ops:['É redonda em toda posição','É maior que a sombra da moeda','É mais escura e mais nítida'],c:0,ok:'Só a esfera dá sombra redonda sempre.',cad:'Eclipse',val:'sempre redonda'}],
 P:['Agora selecione argumentos, como pede a BNCC: quais observações sustentam que a Terra é redonda?','Lembre do navio, do eclipse, do dia e da noite e das estrelas.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'Dar a volta ao mundo navegando sempre na mesma direção só é possível numa Terra fechada. As estrelas mudam porque a curva da Terra esconde parte do céu. Fotos do espaço são a evidência mais direta hoje. E a sombra no eclipse convence porque é sempre redonda, em qualquer posição. Na próxima semana você vai além de provar que a Terra é redonda: vai medir o tamanho dela com uma sombra.','Se alguém disser que a Terra é plana, que evidência você apresentaria primeiro?',
 hq:'Precisamos de foto do espaço para saber que a Terra é redonda?',hops:['Sim, só a foto prova','Não, há outras evidências','Nenhuma prova existe'],hc:1});}
