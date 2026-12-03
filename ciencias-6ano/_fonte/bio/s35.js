
/* ---------- FASE 1: o gnômon no pátio ---------- */
function f1(){FSC=1.25;const HS=[[7,0],[10,0],[12,2],[14,1],[17,1]],OP=['Para o oeste','Para o leste','Bem curta'],X=230,Y=290,A=48;
 G={t:0,k:0,M:[],err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 1 · O gnômon no pátio','hora 1 de 5');placar();
 const cena=(c,t)=>{fundoC(c,'#fde68a','#bbf7d0');fita(c,'Vista de cima do pátio','#ea580c');chao(c,X,Y,200);G.M.forEach((h,i)=>{const s=sombra(h,A);c.fillStyle='#ea580c';c.beginPath();c.arc(X+s.x,Y+s.y,5,0,7);c.fill();c.fillStyle=INK;c.font='800 10.5px system-ui';c.textAlign='center';c.fillText(`${h}h`,X+s.x,Y+s.y+22);});
  if(G.M.length)gno(c,X,Y,G.M[G.M.length-1],A);else{c.fillStyle='#7c2d12';c.beginPath();c.arc(X,Y,6,0,7);c.fill();}
  const h=G.k<5?HS[G.k][0]:17,sv=solV(h);c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='left';c.fillText(`Agora: ${h}h`,40,90);};
 const P=[{t:'Um gnômon é uma vara fincada em pé no chão. Os povos antigos usavam a sombra dele para marcar o tempo.','d':c=>cena(c,0)},
  {t:'Você está vendo o pátio de cima, com os pontos cardeais. O Sol nasce para o lado leste e se põe para o lado oeste. A sombra sempre aponta para o lado oposto ao Sol.','d':c=>cena(c,0)},
  {t:'Em cada horário, preveja para onde vai a sombra. O jogo marca a ponta da sombra no chão. Previsão errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}$('ctrl').innerHTML=OP.map((o,j)=>`<button class="btn ghost" data-o="${j}">${o}</button>`).join('');acao(`São ${HS[G.k][0]}h. Como estará a sombra?`);document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const hs=HS[G.k];if(+b.dataset.o!==hs[1]){G.err++;pt(-10,X,Y);acao(hs[0]<12?'De manhã o Sol está do lado leste. Para onde vai a sombra?':hs[0]>12?'À tarde o Sol está do lado oeste. Para onde vai a sombra?':'Ao meio-dia o Sol está mais alto no céu.');return;}pt(30,X,Y);G.M.push(hs[0]);G.k++;$('info').textContent=`hora ${Math.min(5,G.k+1)} de 5`;if(G.k<5){ctrl();return;}pt(50,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Um dia inteiro de sombras.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'De manhã, com o Sol do lado leste e baixo, a sombra é longa e aponta para o oeste. Perto do meio-dia, com o Sol mais alto, a sombra fica a mais curta do dia. À tarde ela cresce de novo, agora para o leste. As pontas marcadas formam uma linha no chão. O jogo calculou as sombras para um dia de equinócio numa cidade a 16 graus sul, latitude próxima à de Cáceres; em outras datas e lugares o desenho muda.','Por que, então, a sombra serve para marcar as horas?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');HS.forEach((h,i)=>linhaM(c,492,78+i*22,`${h[0]}h`,i<G.k?OP[h[1]].toLowerCase():'...',i<G.k?ACC2:MUT));linhaM(c,492,196,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('De manhã, para que lado aponta a sombra de uma vara?',['Para o leste','Para o oeste','Para cima'],()=>{G.fase='jogo';ctrl();}));}

/* ---------- FASE 2 ---------- */
function f2(){const des=(c,k,x,y,t)=>{c.save();c.translate(x,y);c.fillStyle='#bbf7d0';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.fillStyle=INK;c.font='800 9px system-ui';c.textAlign='center';c.fillText('N',0,-21);c.fillText('L',23,3);c.fillText('O',-23,3);const h={m1:7.5,m2:9,d1:12,d2:11.8,t1:15,t2:16.5}[k];gno(c,0,0,h,9);c.restore();};
 classif({tit:'Nível 2 · Que horas são?',fita:'Manhã, meio-dia ou tarde?',bg:['#fde68a','#bbf7d0'],cor:['#f59e0b','#dc2626','#7c3aed'],lab:['manhã','meio-dia','tarde'],cd:['manhã','meio-dia','tarde'],bt:['Manhã','Meio-dia','Tarde'],dica:'para onde aponta e quanto mede a sombra?',des:des,
 IT:[['Sombra 1','m1',0,'Longa e para o oeste: manhã cedo.'],['Sombra 2','t1',2,'Para o leste: tarde.'],['Sombra 3','d1',1,'Bem curta: meio-dia.'],['Sombra 4','m2',0,'Para o oeste, mais curta: meio da manhã.'],['Sombra 5','t2',2,'Longa e para o leste: fim da tarde.'],['Sombra 6','d2',1,'Bem curta: perto do meio-dia.']],
 P:['Agora o contrário: olhando a sombra, descubra a hora do dia.','Lembre: sombra para o oeste é de manhã, sombra para o leste é de tarde, e a mais curta é perto do meio-dia. Quanto mais longa, mais perto do nascer ou do pôr do sol.','São seis sombras vistas de cima. Classifique cada uma. Resposta errada perde pontos.'],
 erro:'Olhe a direção da sombra: oeste, leste ou quase nenhuma?',ini:'Primeira sombra. Manhã, meio-dia ou tarde?',fim:'Seis sombras lidas.',
 sint:'As sombras para o oeste eram de manhã, e a mais longa era a mais cedo. As sombras para o leste eram de tarde, e a mais longa era a do fim da tarde. As bem curtas eram perto do meio-dia. Direção e comprimento juntos dizem a hora: é assim que funciona um relógio de sol.','Uma sombra comprida para o leste: é cedo ou tarde?',
 hq:'Uma sombra bem curta indica que horário?',hops:['Perto do meio-dia','Nascer do sol','Pôr do sol'],hc:0});}

/* ---------- FASE 3: relógio de sol ---------- */
function f3(){FSC=1.25;const X=240,Y=270,A=60,RD=[[8,['8h','14h','11h'],0],[16,['10h','16h','12h'],1],[10,['15h','7h','10h'],2],[14,['14h','9h','17h'],0]];
 G={t:0,k:0,R:[],err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 3 · O relógio de sol','leitura 1 de 4');placar();
 const cena=(c,t)=>{fundoC(c,'#fde68a','#fff7ed');fita(c,'Leia o relógio de sol','#ea580c');c.fillStyle='#fef3c7';c.strokeStyle='#a16207';c.lineWidth=3;c.beginPath();c.arc(X,Y,190,0,7);c.fill();c.stroke();
  for(let h=7;h<=17;h++){const s=sombra(h,A);const d=Math.hypot(s.x,s.y),ux=s.x/d,uy=s.y/d;c.strokeStyle='rgba(161,98,7,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(X+ux*40,Y+uy*40);c.lineTo(X+ux*170,Y+uy*170);c.stroke();}
  if(G.k<4)gno(c,X,Y,RD[G.k][0],A*Math.min(1,150/Math.hypot(sombra(RD[G.k][0],A).x,sombra(RD[G.k][0],A).y)),'rgba(30,41,59,.8)');
  c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText('N',X,Y-170+14);c.fillText('L',X+176,Y+4);c.fillText('O',X-176,Y+4);c.fillStyle=MUT;c.font='700 10.5px system-ui';c.fillText('linhas das horas sem número',X,Y+212);};
 const P=[{t:'Um relógio de sol é um gnômon com linhas marcadas no chão, uma para cada hora. Neste, os números foram apagados.','d':c=>cena(c,0)},
  {t:'As linhas vão das 7h, do lado oeste, até as 17h, do lado leste, uma a cada hora. A linha mais curta, para o sul, é a do meio-dia.','d':c=>cena(c,0)},
  {t:'Leia a hora em cada sombra. Leitura errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}const r=RD[G.k];$('ctrl').innerHTML=r[1].map((o,j)=>`<button class="btn ghost" data-q="${j}">${o}</button>`).join('');acao(`Leitura ${G.k+1}: que horas o relógio marca?`);document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(+b.dataset.q!==r[2]){G.err++;pt(-10,X,Y);acao('Conte as linhas a partir do lado oeste, começando nas 7h.');return;}pt(40,X,Y);G.R.push(r[0]);G.k++;$('info').textContent=`leitura ${Math.min(4,G.k+1)} de 4`;if(G.k<4){ctrl();return;}pt(40,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Quatro horas lidas no relógio de sol.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'O relógio marcava 8h, 16h, 10h e 14h. Repare que as linhas não ficam igualmente espaçadas: perto do meio-dia elas se juntam e, de manhã cedo e no fim da tarde, se afastam. Um relógio de sol mostra a hora solar do lugar, que pode diferir alguns minutos ou mais da hora do celular, por causa dos fusos horários. As linhas deste relógio foram calculadas pelo jogo para um dia de equinócio a 16 graus sul.','Um relógio de sol funciona à noite? E num dia nublado?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');RD.forEach((r,i)=>linhaM(c,492,78+i*24,`Leitura ${i+1}`,G.R[i]?`${r[0]}h`:'...',G.R[i]?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('As linhas de um relógio de sol ficam todas igualmente espaçadas?',['Sim, todas iguais','Não, mudam de espaço','Não existem linhas'],()=>{G.fase='jogo';ctrl();}));}

/* ---------- FASE 4: a Terra gira ---------- */
function f4(){FSC=1.25;const X=270,Y=290,R=120,LB=['Nascer do sol','Meio-dia','Pôr do sol','Meia-noite'],SQ=[0,1,2,3];
 G={t:0,k:0,ang:90,alvo:90,R:[],err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 4 · Quem se move?','posição 1 de 4');placar();
 const cena=(c,t)=>{fundoC(c,'#fde68a','#bae6fd');fita(c,'A Terra vista de cima do polo norte','#ea580c');icoR(c,'sol',40,290,1.3);for(let i=0;i<5;i++){c.strokeStyle='rgba(245,158,11,.5)';c.lineWidth=2;c.beginPath();c.moveTo(70,210+i*40);c.lineTo(130,210+i*40);c.stroke();}
  c.save();c.translate(X,Y);c.rotate(-(G.ang-90)*Math.PI/180);globo(c,0,0,R,{});c.restore();c.fillStyle='rgba(15,23,42,.45)';c.beginPath();c.arc(X,Y,R,-Math.PI/2,Math.PI/2);c.fill();
  const r=G.ang*Math.PI/180,px=X+Math.cos(r)*(R+14),py=Y-Math.sin(r)*(R+14);ict(c,'humano',px,py,.9);
  c.strokeStyle='#dc2626';c.lineWidth=3;c.beginPath();c.arc(X,Y,R+36,-.4,-1.2,true);c.stroke();c.fillStyle='#dc2626';const ax=X+Math.cos(-1.2)*(R+36),ay=Y+Math.sin(-1.2)*(R+36);c.beginPath();c.moveTo(ax-8,ay+2);c.lineTo(ax+6,ay-6);c.lineTo(ax+4,ay+8);c.fill();c.fillStyle=MUT;c.font='700 10.5px system-ui';c.textAlign='left';c.fillText('sentido da rotação',X+40,Y-R-46);};
 const P=[{t:'O Sol parece atravessar o céu, mas quem se move é a Terra: ela gira em torno do próprio eixo, de oeste para leste, uma volta por dia. Esse é o movimento de rotação.','d':c=>cena(c,0)},
  {t:'Aqui a Terra está vista de cima do polo norte, com o Sol à esquerda. O lado direito está de noite. Acompanhe a pessoa enquanto a Terra gira.','d':c=>cena(c,0)},
  {t:'Em cada posição, diga que momento do dia a pessoa está vivendo. Depois gire a Terra. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}if(G.ang<G.alvo){$('ctrl').innerHTML='';return;}if(G.R.length>G.k-0&&G.R.length===G.k+1){}
  if(G.R.length===G.k){$('ctrl').innerHTML=LB.map((o,j)=>`<button class="btn ghost" data-l="${j}">${o}</button>`).join('');acao(`Posição ${G.k+1}: que momento do dia é para a pessoa?`);document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(+b.dataset.l!==SQ[G.k]){G.err++;pt(-10,X,Y);acao('Veja: a pessoa está entrando no lado claro, de frente para o Sol, saindo do claro ou no meio do escuro?');return;}pt(35,X,Y);G.R.push(1);if(G.k===3){pt(60,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Um dia inteiro numa volta da Terra.',1);
   botao('Ver a explicação',()=>fimFase(S.fp,true,'Ao entrar no lado iluminado, a pessoa vê o Sol nascer. De frente para o Sol, é meio-dia. Ao sair do lado iluminado, o Sol se põe. No meio do lado escuro, é meia-noite. A pessoa não sentiu a Terra girar, mas viu o Sol subir e descer no céu. É por isso que a sombra do gnômon muda ao longo do dia: a rotação da Terra muda a posição do Sol no céu de cada lugar.','Se a Terra girasse no sentido contrário, de que lado o Sol nasceria?'));return;}
   $('ctrl').innerHTML='<button class="btn" id="bGi">Girar a Terra 6 horas</button>';$('bGi').onclick=()=>{G.k++;G.alvo=90+G.k*90;$('info').textContent=`posição ${G.k+1} de 4`;$('ctrl').innerHTML='';};});}};
 G.upd=dt=>{G.t+=dt;if(G.ang<G.alvo){G.ang=Math.min(G.alvo,G.ang+dt*90);if(G.ang>=G.alvo)ctrl();}};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');LB.forEach((l,i)=>linhaM(c,492,78+i*24,`Posição ${i+1}`,G.R[i]?l.toLowerCase():'...',G.R[i]?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('O que faz o Sol parecer atravessar o céu?',['O Sol gira em volta da Terra','A Terra gira em torno de si','As nuvens empurram o Sol'],()=>{G.fase='jogo';ctrl();}));}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · A sombra e a rotação',fita:'Explique a sombra do dia',cor:'#ea580c',bg:['#fde68a','#bae6fd'],des:(c,k,x,y,t)=>icoR(c,k,x,y,2),
 Q:[{d:'sol',q:'Por que a sombra do gnômon muda de direção durante o dia?',ops:['A vara entorta com o calor','A Terra gira','O vento empurra a sombra'],c:1,ok:'A rotação muda a posição aparente do Sol.',cad:'Direção',val:'rotação'},
  {d:'sol',q:'Quando a sombra do dia é mais curta?',ops:['Perto do meio-dia','No nascer do sol','No pôr do sol'],c:0,ok:'O Sol está mais alto no céu.',cad:'Mais curta',val:'meio-dia'},
  {d:'volta',q:'Quanto tempo a Terra leva para dar uma volta em torno de si?',ops:['Um ano','Uma semana','Cerca de um dia'],c:2,ok:'Uma rotação dura cerca de 24 horas.',cad:'Rotação',val:'um dia'},
  {d:'estrela',q:'À noite, as estrelas também parecem se mover. Por quê?',ops:['Pela rotação da Terra','Elas caem bem devagar no céu','O vento do espaço as leva'],c:0,ok:'A rotação faz todo o céu parecer girar.',cad:'Estrelas',val:'rotação'}],
 P:['Agora junte as sombras e a rotação.','Lembre: a Terra gira de oeste para leste e, por isso, o Sol parece ir de leste para oeste.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A sombra muda de direção porque a Terra gira e o Sol muda de posição no céu. Ela é mais curta perto do meio-dia, quando o Sol está mais alto. A Terra leva cerca de um dia para dar uma volta em torno de si. E as estrelas parecem girar à noite pelo mesmo motivo. Esta semana mostrou a primeira parte da EF06CI14, a sombra ao longo do dia. Na próxima, a sombra ao longo do ano.','Se você medisse a sombra do meio-dia todo mês, ela seria sempre igual?',
 hq:'O Sol realmente gira em volta da Terra a cada dia?',hops:['Sim, todo dia','Não, a Terra é que gira','Só no verão'],hc:1});}
