function botao(txt,fn,extra){$('ctrl').innerHTML=(extra||'')+`<span class="small" style="color:var(--mut)">Analise o resultado com calma.</span><button class="btn" id="bCont">${txt}</button>`;$('bCont').onclick=()=>{$('ctrl').innerHTML='';fn();};}
const RNG=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const MOB=()=>window.innerWidth<600;
const TE='#92400e',TE2='#b45309',VM='#dc2626',OK='#15803d',AGUA='#bae6fd';
function selo(c,x,y,ok,t){c.fillStyle=ok?'#dcfce7':'#fee2e2';c.beginPath();c.roundRect(x,y,240,30,6);c.fill();c.fillStyle=ok?OK:'#b91c1c';c.font='800 13px system-ui';c.textAlign='center';c.fillText(t,x+120,y+20);}
/* ---------- professora e hipótese ---------- */
function prof(c){const x=704,y=262;c.fillStyle='#78350f';c.beginPath();c.arc(x,y-56,17,Math.PI,0);c.fill();c.fillRect(x-17,y-56,6,16);c.fillRect(x+11,y-56,6,16);
 c.fillStyle='#e0ac69';c.beginPath();c.arc(x,y-52,14,0,7);c.fill();c.fillStyle='#1f2937';c.beginPath();c.arc(x-5,y-54,1.8,0,7);c.arc(x+5,y-54,1.8,0,7);c.fill();
 c.strokeStyle='#1f2937';c.lineWidth=1.5;c.beginPath();c.arc(x,y-49,5,.3,Math.PI-.3);c.stroke();c.fillStyle=ACC;c.beginPath();c.roundRect(x-20,y-36,40,62,10);c.fill();
 c.strokeStyle='#78350f';c.lineWidth=3;c.beginPath();c.moveTo(x-18,y-18);c.lineTo(x-58,y-52);c.stroke();c.fillStyle='#e0ac69';c.beginPath();c.arc(x-18,y-18,5,0,7);c.fill();
 c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText('Professora',x,y+44);}
function quadro(c){c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);c.strokeStyle='#e7e5e4';c.lineWidth=2;c.strokeRect(8,8,640,H-16);}
function aula(P,depois){let i=0;const vai=()=>{G.aD=P[i].d;acao(`<b style="color:var(--main)">Professora:</b> ${P[i].t}`);
  $('ctrl').innerHTML=(i?'<button class="btn ghost" id="bAv">Voltar</button>':'')+`<button class="btn" id="bAp">${i<P.length-1?'Continuar':'Começar'}</button><span class="small" style="color:var(--mut);margin-left:6px">explicação ${i+1} de ${P.length}</span>`;
  if(i)$('bAv').onclick=()=>{i--;vai();};$('bAp').onclick=()=>{if(i<P.length-1){i++;vai();}else{G.aD=null;$('ctrl').innerHTML='';depois();}};};vai();}
function hipotese(perg,ops,depois){acao(`<b style="color:var(--main)">Sua hipótese:</b> ${perg} Escolha antes de fazer o experimento.`);$('ctrl').innerHTML=ops.map((o,k)=>`<button class="tool" data-h="${k}">${o}</button>`).join('');
 document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{G.hip=+b.dataset.h;G.hipT=ops[G.hip];$('ctrl').innerHTML='';depois();});}
const AU=c=>{if(!G.aD)return false;quadro(c);G.aD(c);prof(c);return true;};
function txtQ(c,lin,x,y,tam){c.textAlign='left';lin.forEach((l,i)=>{c.fillStyle=l[0]==='*'?ACC2:INK;c.font=`${l[0]==='*'?800:500} ${tam||13}px system-ui`;c.fillText(l.replace(/^\*/,''),x,y+i*(tam||13)*1.9);});}
function seta(c,x1,y1,x2,y2,cor){c.strokeStyle=cor||ACC2;c.fillStyle=cor||ACC2;c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1);c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-9*Math.cos(a-.4),y2-9*Math.sin(a-.4));c.lineTo(x2-9*Math.cos(a+.4),y2-9*Math.sin(a+.4));c.fill();}
/* ---------- desenhos ---------- */
function cobertura(c,tipo,x0,x1,y,ys){const r=RNG(Math.round(x0*7+y));for(let x=x0+4;x<x1-2;x+=tipo==='grama'?5:9){const yy=ys?ys(x):y;
 if(tipo==='grama'){c.strokeStyle=r()<.5?'#16a34a':'#22c55e';c.lineWidth=1.6;c.beginPath();c.moveTo(x,yy);c.lineTo(x+(r()-.5)*4,yy-8-r()*6);c.stroke();}
 else if(tipo==='palhada'){c.strokeStyle=r()<.5?'#ca8a04':'#a16207';c.lineWidth=2;c.beginPath();const a=(r()-.5)*.6;c.moveTo(x-5,yy-1-r()*2);c.lineTo(x+5*Math.cos(a)+3,yy-1-r()*3+5*Math.sin(a));c.stroke();}}}
function garrafa(c,x,y,w,h,tipo){c.fillStyle='rgba(224,242,254,.5)';c.strokeStyle='#94a3b8';c.lineWidth=1.5;c.beginPath();c.roundRect(x,y,w,h,8);c.fill();c.stroke();
 c.beginPath();c.moveTo(x+w,y+6);c.lineTo(x+w+22,y+h*.45);c.lineTo(x+w+22,y+h*.75);c.lineTo(x+w,y+h-4);c.stroke();
 c.fillStyle='#a16207';c.fillRect(x+2,y+h*.38,w-4,h*.6);c.fillStyle='#854d0e';for(let k=0;k<12;k++)c.fillRect(x+8+k*(w-16)/12,y+h*.6+(k%3)*4,3,3);
 if(tipo!=='nu')cobertura(c,tipo,x+2,x+w-2,y+h*.38);}
function copo(c,x,y,vol,tur){c.fillStyle=mix('#bae6fd','#92400e',tur/5);const hh=56*Math.min(1,vol/400);c.fillRect(x+3,y+59-hh,38,hh);c.strokeStyle='#64748b';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y+60);c.lineTo(x+41,y+60);c.lineTo(x+44,y);c.stroke();
 c.fillStyle=MUT;c.font='600 8px system-ui';c.textAlign='left';[100,200,300,400].forEach(v=>{c.fillRect(x+40,y+59-56*v/400,4,1);});}
function gotas(c,x0,x1,y0,y1,t){c.fillStyle='#38bdf8';for(let k=0;k<14;k++){const x=x0+((k*37)%(x1-x0)),yy=y0+((t*160+k*23)%(y1-y0));c.beginPath();c.ellipse(x,yy,1.6,4,0,0,7);c.fill();}}

const VD='#4d7c0f',MR='#92400e';
/* ---------- desenhos ---------- */
function pote(c,x,y,ab){c.fillStyle='#e7e5e4';c.beginPath();c.moveTo(x-34,y);c.lineTo(x+34,y);c.lineTo(x+28,y+130);c.lineTo(x-28,y+130);c.closePath();c.fill();
 c.fillStyle='#78350f';c.beginPath();c.moveTo(x-32,y+18);c.lineTo(x+32,y+18);c.lineTo(x+28,y+126);c.lineTo(x-28,y+126);c.closePath();c.fill();
 const r=RNG(Math.round(x));for(let i=0;i<14;i++){c.fillStyle='rgba(254,243,199,.35)';c.beginPath();c.arc(x-24+r()*48,y+26+r()*96,1.5,0,7);c.fill();}
 if(ab){c.fillStyle='#57270b';c.beginPath();c.ellipse(x,y+70,24,30,0,0,7);c.fill();}
 c.strokeStyle='#a8a29e';c.lineWidth=2;c.beginPath();c.moveTo(x-34,y);c.lineTo(x-28,y+130);c.lineTo(x+28,y+130);c.lineTo(x+34,y);c.stroke();}
function item(c,k,x,y,p){if(p<=0.02)return;const s=.35+.65*p,esc=1-p;c.save();c.translate(x,y);c.scale(s,s);
 if(k==='banana'){c.strokeStyle=mix('#eab308','#3f2a14',Math.min(1,esc*1.4));c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(0,-14,22,.4,2.7);c.stroke();c.lineCap='butt';}
 else if(k==='pao'){c.fillStyle=mix('#d6a35c','#a3a3a3',esc*.6);c.beginPath();c.roundRect(-18,-16,36,30,8);c.fill();const r=RNG(9);for(let i=0;i<Math.round(esc*24);i++){c.fillStyle=i%3?'#4ade80':'#f8fafc';c.beginPath();c.arc(-15+r()*30,-13+r()*24,2+r()*2,0,7);c.fill();}}
 else if(k==='folha'){c.fillStyle=mix('#a16207','#57270b',esc);c.beginPath();c.ellipse(0,0,22,11,-.3,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1;c.beginPath();c.moveTo(-20,6);c.lineTo(20,-6);c.stroke();}
 else if(k==='papel'){c.fillStyle=mix('#f8fafc','#a8a29e',esc);c.fillRect(-18,-14,36,28);c.strokeStyle='#94a3b8';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-14,-8+i*6);c.lineTo(14,-8+i*6);c.stroke();}}
 else if(k==='sacola'){c.fillStyle='rgba(255,255,255,.85)';c.strokeStyle='#64748b';c.lineWidth=1.5;c.beginPath();c.moveTo(-16,-8);c.lineTo(16,-8);c.lineTo(13,18);c.lineTo(-13,18);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(-8,-8,5,Math.PI,0);c.arc(8,-8,5,Math.PI,0);c.stroke();}
 c.restore();}

/* ---------- FASE 1 ---------- */
const M1=[{n:'Casca de banana',k:'banana',p:[100,75,45,20,6,0,0],cor:'#ca8a04'},{n:'Pão',k:'pao',p:[100,85,62,40,22,10,4],cor:'#16a34a'},{n:'Folha seca',k:'folha',p:[100,96,90,83,75,67,59],cor:'#92400e'},{n:'Papel',k:'papel',p:[100,94,85,73,61,50,40],cor:'#64748b'},{n:'Sacola plástica',k:'sacola',p:[100,100,100,100,100,100,100],cor:'#0ea5e9'}];
function f1(){FSC=1.25;G={t:0,w:0,obs:new Set(),D:M1.map(()=>[]),dig:-1,dt:0,fim:0,aD:null,fase:'aula'};telaJogo('O que apodrece?','semana 0');
 const X=i=>66+i*88,Y0=96;
 const cena=(c,mostra,w)=>{M1.forEach((m,i)=>{const x=X(i);const ab=mostra&&G.obs.has(i);pote(c,x,Y0,ab);if(!mostra||ab)item(c,m.k,x,Y0+70,m.p[w]/100);
   c.fillStyle=INK;c.font='700 10px system-ui';c.textAlign='center';c.fillText(m.n,x,Y0+150);if(mostra&&!ab&&G.fase==='jogo'&&!G.fim){c.fillStyle=VD;c.font='700 9px system-ui';c.fillText('toque para cavar',x,Y0-8);}});};
 const P=[{t:'Vamos montar um experimento que dura 6 semanas. Em cada pote colocamos terra do jardim, um pouco úmida, e enterramos um material diferente: casca de banana, pão, folha seca, papel e uma sacola plástica.',d:c=>cena(c,false,0)},
  {t:'Os potes ficam lado a lado, na mesma sala, com a mesma terra e a mesma água. Assim, a única diferença entre eles é o material enterrado. Toda semana desenterramos com cuidado, olhamos quanto sobrou e enterramos de novo.',d:c=>{cena(c,false,0);c.fillStyle='#fff';c.strokeStyle='#e7e5e4';c.beginPath();c.roundRect(40,272,420,70,10);c.fill();c.stroke();txtQ(c,['*igual em todos: terra, água, lugar e tempo','*diferente: o material enterrado'],56,300,12);}},
  {t:'No caderno de campo vamos anotar quanto sobrou de cada material, em porcentagem: 100% é inteiro, 0% é quando sumiu. Com as anotações vamos montar um gráfico de linhas, uma linha para cada material.',d:c=>{const O={x0:60,y0:60,w:380,h:220,xmin:0,xmax:6,ymin:0,ymax:100,xt:[0,1,2,3,4,5,6],yt:[0,50,100],yf:v=>v+'%',titulo:'quanto sobrou × semanas'};eixos(c,O);c.fillStyle=MUT;c.font='600 12px system-ui';c.textAlign='center';c.fillText('aqui aparecerão as suas anotações',250,180);}}];
 const ctrl=()=>{const n=G.obs.size;$('ctrl').innerHTML=n===5&&G.w<6?'<button class="btn" id="bSm">Passar 1 semana</button>':'';if($('bSm'))$('bSm').onclick=()=>{G.w++;G.obs=new Set();$('info').textContent=`semana ${G.w}`;acao(`Semana ${G.w}. Desenterre os 5 potes e anote.`);ctrl();};};
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim)return;const i=M1.findIndex((_,k)=>Math.abs(x-X(k))<38&&y>Y0-14&&y<Y0+140);if(i<0||G.obs.has(i))return;G.obs.add(i);G.D[i][G.w]=M1[i].p[G.w];
  acao(`${M1[i].n}, semana ${G.w}: sobrou ${M1[i].p[G.w]}%.${G.obs.size<5?' Cave os outros potes.':''}`);
  if(G.obs.size===5&&G.w===6){G.fim=1;const certo=G.hip===0;acao(`Fim das 6 semanas. A casca de banana sumiu primeiro e a sacola ficou inteira. Sua hipótese foi: ${G.hipT}. ${certo?'Você acertou.':'O resultado foi outro, e tudo bem: é assim que se aprende.'}`);
   botao('Ver a explicação',()=>fimFase(200,true,'Quem faz o material sumir são os decompositores: fungos e bactérias que vivem na terra e se alimentam de restos de seres vivos. A casca de banana e o pão são macios e cheios de água e açúcar, por isso foram comidos primeiro. No pão dava para ver o bolor, que é um fungo. A folha seca e o papel são feitos de fibras duras, e demoram mais. A sacola plástica não serve de alimento para esses decompositores e continuou inteira. Quando os decompositores comem os restos, devolvem ao solo os nutrientes que as plantas vão usar de novo.','Se a sacola plástica não apodrece, para onde vão as sacolas que jogamos fora?'));}
  if(!G.fim)ctrl();};
 G.upd=()=>{};
 G.desenha=c=>{if(AU(c))return;c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);c.fillStyle=INK;c.font='800 14px system-ui';c.textAlign='left';c.fillText(`Semana ${G.w} de 6`,30,40);cena(c,true,G.w);
  painelR(c,20,320);rotulo(c,492,40,'Caderno de campo');const O={x0:520,y0:84,w:204,h:136,xmin:0,xmax:6,ymin:0,ymax:100,xt:[0,2,4,6],yt:[0,50,100],yf:v=>v+'%',titulo:'% que sobrou'};const{X:XX,Y:YY}=eixos(c,O);
  M1.forEach((m,i)=>{const pts=G.D[i].map((v,w)=>[w,v]).filter(p=>p[1]!=null);c.strokeStyle=m.cor;c.lineWidth=2;c.beginPath();pts.forEach(([w,v],j)=>j?c.lineTo(XX(w),YY(v)):c.moveTo(XX(w),YY(v)));c.stroke();pts.forEach(([w,v])=>{c.fillStyle=m.cor;c.beginPath();c.arc(XX(w),YY(v),2.5,0,7);c.fill();});});
  M1.forEach((m,i)=>{c.fillStyle=m.cor;c.fillRect(494+(i%2)*120,246+Math.floor(i/2)*16,10,10);c.fillStyle=INK;c.font='500 10px system-ui';c.textAlign='left';c.fillText(m.n,508+(i%2)*120,255+Math.floor(i/2)*16);});
  if(G.hipT){c.fillStyle=MUT;c.font='600 10px system-ui';c.fillText(`Hipótese: ${G.hipT}`,494,306);}};
 rodar();aula(P,()=>hipotese('Qual material vai sumir primeiro?',M1.map(m=>m.n),()=>{G.fase='jogo';G.obs=new Set(M1.map((_,i)=>i));M1.forEach((m,i)=>G.D[i][0]=100);acao('Semana 0: os 5 materiais foram enterrados inteiros. Toque em Passar 1 semana.');ctrl();}));}

/* ---------- FASE 2 ---------- */
const P2=[{n:'Seco',a:0,b:.1,fim:85},{n:'Úmido',a:.4,b:.6,fim:12},{n:'Encharcado',a:.9,b:1,fim:55}];
function f2(){FSC=1.25;G={t:0,m:[0,0,0],sem:-1,fim:0,aD:null,fase:'aula'};telaJogo('Seco, úmido ou encharcado?','preparando');
 const X=i=>90+i*150,Y0=110;
 const potes=(c,ms,s)=>{P2.forEach((p,i)=>{const x=X(i);pote(c,x,Y0,false);const m=ms[i];
   if(m>0){c.fillStyle=`rgba(14,165,233,${.15+.45*m})`;const top=Y0+126-108*Math.min(1,m*1.05);c.fillRect(x-30,top,60,Y0+126-top);if(m>=.9){c.fillStyle='rgba(56,189,248,.8)';c.fillRect(x-31,Y0+12,62,8);}}
   const pr=s<0?1:1-(1-p.fim/100)*Math.min(1,s/4);item(c,'banana',x,Y0+60,pr);
   if(s>=2&&i===2){for(let k=0;k<3;k++){c.strokeStyle='rgba(120,113,108,.6)';c.lineWidth=1.5;c.beginPath();const yy=Y0-10-k*12-(G.t*20%12);c.moveTo(x-10+k*10,yy);c.quadraticCurveTo(x-4+k*10,yy-6,x-10+k*10,yy-12);c.stroke();}c.fillStyle=VM;c.font='700 9px system-ui';c.textAlign='center';c.fillText('cheiro ruim',x,Y0-48);}
   c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText(`Pote ${'ABC'[i]}: ${p.n}`,x,Y0+150);
   c.fillStyle='#e5e7eb';c.fillRect(x-40,Y0+160,80,8);c.fillStyle='#0ea5e9';c.fillRect(x-40,Y0+160,80*m,8);c.fillStyle='rgba(21,128,61,.35)';c.fillRect(x-40+80*p.a,Y0+157,80*(p.b-p.a)+1,14);
   c.fillStyle=MUT;c.font='600 9px system-ui';c.fillText(`água: ${Math.round(m*100)}%`,x,Y0+182);});};
 const P=[{t:'Os decompositores são seres vivos. Será que eles precisam de água? E de ar? Vamos preparar três potes iguais, cada um com uma casca de banana, mas com quantidades diferentes de água.',d:c=>potes(c,[0,.5,1],-1)},
  {t:'Para saber se a terra está no ponto, fazemos o teste da esponja: apertamos um punhado na mão. Se não sai nenhuma gota, mas a terra fica grudada como uma esponja torcida, está úmida. Se escorre água entre os dedos, está encharcada.',d:c=>{c.fillStyle='#fff';c.strokeStyle='#e7e5e4';c.beginPath();c.roundRect(40,40,560,250,10);c.fill();c.stroke();
   [['Seca','esfarela na mão','#d6a574'],['Úmida','gruda, sem pingar','#78350f'],['Encharcada','escorre água','#57270b']].forEach(([a,b,cor],i)=>{const x=130+i*180;c.fillStyle=cor;c.beginPath();c.arc(x,140,40,0,7);c.fill();if(i===2){c.fillStyle='#38bdf8';[0,1,2].forEach(k=>{c.beginPath();c.ellipse(x-14+k*14,196+k*6,3,6,0,0,7);c.fill();});}
    c.fillStyle=INK;c.font='800 14px system-ui';c.textAlign='center';c.fillText(a,x,228);c.font='500 12px system-ui';c.fillText(b,x,248);});}},
  {t:'Sua tarefa: deixar o pote A seco, o pote B úmido e o pote C encharcado, regando até a barra de água entrar na faixa verde. Depois passamos 4 semanas e comparamos.',d:c=>potes(c,[0,.5,.95],-1)}];
 const ok=()=>P2.every((p,i)=>G.m[i]>=p.a-1e-9&&G.m[i]<=p.b+1e-9);
 const ctrl=()=>{$('ctrl').innerHTML=P2.map((p,i)=>`<button class="tool" data-r="${i}">Regar pote ${'ABC'[i]}</button>`).join('')+'<button class="btn ghost" id="bEs">Esvaziar</button>'+(ok()?'<button class="btn" id="bSm">Passar 4 semanas</button>':'');
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const i=+b.dataset.r;G.m[i]=Math.min(1,Math.round((G.m[i]+.1)*10)/10);G.erro=G.m[i]>P2[i].b;acao(G.erro?`O pote ${'ABC'[i]} passou do ponto. Toque em Esvaziar e comece de novo.`:ok()?'Os três potes estão no ponto. Toque em Passar 4 semanas.':'Continue regando até cada barra entrar na faixa verde.');ctrl();});
  $('bEs').onclick=()=>{G.m=[0,0,0];ctrl();};if($('bSm'))$('bSm').onclick=()=>{G.sem=0;$('ctrl').innerHTML='';};};
 G.upd=dt=>{if(G.sem<0||G.fim)return;G.sem=Math.min(4,G.sem+dt*.8);$('info').textContent=`semana ${Math.floor(G.sem)}`;if(G.sem>=4){G.fim=1;const certo=G.hip===1;
   acao(`Depois de 4 semanas sobrou ${P2[0].fim}% da banana no pote seco, ${P2[1].fim}% no úmido e ${P2[2].fim}% no encharcado, que ficou com cheiro ruim. Sua hipótese foi: ${G.hipT}. ${certo?'Você acertou.':'O resultado foi outro.'}`);
   botao('Ver a explicação',()=>fimFase(200,true,'Os decompositores precisam de água e de ar ao mesmo tempo. Na terra seca falta água, e eles quase param de trabalhar. Na terra úmida há água e também espaços com ar entre os grãos, e a decomposição é rápida. Na terra encharcada a água ocupa todos os espaços e o ar acaba. Outros micro-organismos, que vivem sem oxigênio, assumem o trabalho, mais devagar e soltando gases de cheiro ruim. Por isso uma composteira bem cuidada fica úmida como esponja torcida e nunca encharcada.','O que acontece com as folhas que caem num lago, onde o fundo tem pouco oxigênio?'));}};
 G.desenha=c=>{if(AU(c))return;c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);potes(c,G.m,G.sem);
  painelR(c,20,320);rotulo(c,492,40,'Caderno de campo');c.font='700 11px system-ui';c.fillStyle=MUT;c.textAlign='left';c.fillText('Pote',492,62);c.textAlign='right';c.fillText('Banana que sobrou',732,62);
  P2.forEach((p,i)=>linhaM(c,492,84+i*24,`${'ABC'[i]}: ${p.n}`,G.fim?`${p.fim}%`:'...',G.fim?MR:MUT));if(G.hipT)linhaM(c,492,170,'Hipótese',G.hipT,ACC2);
  c.fillStyle=MUT;c.font='500 10px system-ui';c.textAlign='left';quebra(c,'Faixa verde embaixo de cada pote: a quantidade de água pedida. Valores do modelo do jogo.',492,196,236,13);};
 rodar();aula(P,()=>hipotese('Em qual pote a casca de banana vai sumir mais rápido?',['Seco','Úmido','Encharcado'],()=>{G.fase='jogo';acao('Regue os potes B e C até a faixa verde. O pote A fica seco.');ctrl();}));}

/* ---------- FASE 3 ---------- */
function f3(){FSC=1.25;const DES=[{v:6,m:4,txt:'Esta composteira está com cheiro de amônia e cheia de mosquinhas.',tot:0},{v:1,m:9,txt:'Esta composteira está fria há semanas e nada apodrece.',tot:0},{v:0,m:0,txt:'Agora monte do zero uma composteira com exatamente 12 baldes.',tot:12}];
 G={t:0,k:0,v:0,m:0,ok:false,fim:0,aD:null,fase:'aula',erro:0};telaJogo('Verdes e marrons','composteira 1 de 3');
 const r=()=>G.v?G.m/G.v:G.m?99:0;
 const est=()=>{const x=r();if(!G.v&&!G.m)return{t:'vazia',c:MUT};if(x<1.5)return{t:'molhada, cheiro de amônia, moscas',c:VM};if(x>4)return{t:'seca e fria, nada acontece',c:'#0369a1'};if(x>=2&&x<=3)return{t:'equilibrada, esquenta e cheira a terra',c:OK};return{t:'quase lá',c:'#ca8a04'};};
 const bin=(c,v,m,x0,y0)=>{c.fillStyle='#e7e5e4';c.fillRect(x0,y0,200,240);c.strokeStyle='#57534e';c.lineWidth=3;c.strokeRect(x0,y0,200,240);
  const tot=v+m,seq=[];for(let i=0;i<tot;i++)seq.push(i*v/Math.max(1,tot)%1<v/Math.max(1,tot)?'v':'m');let vv=0,mm=0;const lay=[];for(let i=0;i<tot;i++){if(vv/Math.max(1,v)<=mm/Math.max(1,m)&&vv<v){lay.push('v');vv++;}else{lay.push('m');mm++;}}
  const h=Math.min(12,230/Math.max(1,tot));lay.forEach((t,i)=>{const y=y0+236-(i+1)*h;c.fillStyle=t==='v'?'#65a30d':'#a16207';c.fillRect(x0+3,y,194,h-1);const rr=RNG(i*7+3);for(let k=0;k<6;k++){c.fillStyle=t==='v'?'#bef264':'#fcd34d';c.fillRect(x0+10+rr()*176,y+rr()*(h-3),5,2);}});
  const e=est();if(r()<1.5&&tot){for(let k=0;k<4;k++){const fx=x0+40+k*40+Math.sin(G.t*6+k)*8,fy=y0-14+Math.cos(G.t*5+k)*6;c.fillStyle='#1f2937';c.beginPath();c.arc(fx,fy,2.5,0,7);c.fill();c.strokeStyle='rgba(31,41,55,.5)';c.lineWidth=1;c.beginPath();c.ellipse(fx-3,fy-3,3,1.5,-.5,0,7);c.ellipse(fx+3,fy-3,3,1.5,.5,0,7);c.stroke();}}
  if(r()>=2&&r()<=3){for(let k=0;k<3;k++){c.strokeStyle='rgba(148,163,184,.6)';c.lineWidth=2;c.beginPath();const yy=y0-6-k*10-(G.t*18%10);c.moveTo(x0+60+k*40,yy);c.quadraticCurveTo(x0+66+k*40,yy-6,x0+60+k*40,yy-12);c.stroke();}}};
 const P=[{t:'Uma composteira é uma caixa onde ajudamos os decompositores a transformar restos em adubo. Eles precisam de dois tipos de comida: os verdes, restos úmidos como cascas de frutas e grama cortada, e os marrons, restos secos como folhas secas, serragem e papelão.',d:c=>{bin(c,4,8,60,70);c.fillStyle='#65a30d';c.fillRect(320,110,26,18);c.fillStyle='#a16207';c.fillRect(320,170,26,18);txtQ(c,['*verdes','úmidos, cheios de nitrogênio'],356,124,12.5);txtQ(c,['*marrons','secos, cheios de carbono'],356,184,12.5);}},
  {t:'Se colocamos verdes demais, a composteira fica molhada, cheira a amônia e atrai moscas. Se colocamos marrons demais, ela fica seca e fria e nada acontece. No meio do caminho ela esquenta e cheira a terra de mata.',d:c=>{bin(c,6,3,30,70);bin(c,4,9,250,70);c.fillStyle=VM;c.font='800 12px system-ui';c.textAlign='center';c.fillText('verdes demais',130,330);c.fillStyle=OK;c.fillText('equilibrada',350,330);}},
  {t:'No jogo usamos uma regra prática simplificada: para cada balde de verdes, entre 2 e 3 baldes de marrons. Você vai consertar duas composteiras com problema e depois montar uma do zero.',d:c=>{c.fillStyle='#fff';c.strokeStyle='#e7e5e4';c.beginPath();c.roundRect(60,90,520,150,10);c.fill();c.stroke();txtQ(c,['*Regra do jogo','1 balde de verdes para 2 a 3 baldes de marrons','*Exemplo','4 verdes e 10 marrons: 10 ÷ 4 = 2,5 (equilibrada)'],84,124,13);}}];
 const ini=()=>{const D=DES[G.k];G.v=D.v;G.m=D.m;G.ok=false;$('info').textContent=`composteira ${G.k+1} de 3`;acao(`${D.txt} Use os botões para corrigir.`);ctrl();};
 const ctrl=()=>{$('ctrl').innerHTML='<button class="tool" id="bV">+ 1 balde verde</button><button class="tool" id="bM">+ 1 balde marrom</button><button class="btn ghost" id="bR">Recomeçar</button>';
  $('bV').onclick=()=>add('v');$('bM').onclick=()=>add('m');$('bR').onclick=()=>{G.erro++;ini();};};
 const add=t=>{if(G.ok)return;if(G.v+G.m>=20){acao('A composteira está cheia. Toque em Recomeçar.');return;}G[t]++;const D=DES[G.k],x=r(),bom=x>=2&&x<=3&&(!D.tot||G.v+G.m===D.tot);
  if(D.tot&&G.v+G.m>D.tot){acao(`Passou de ${D.tot} baldes. Toque em Recomeçar.`);return;}
  if(bom){G.ok=true;acao(`Correto! ${G.v} verdes e ${G.m} marrons: ${G.m} ÷ ${G.v} = ${f1x(x)}. A composteira está equilibrada.`);$('ctrl').innerHTML=`<button class="btn" id="bNx3">${G.k<2?'Próxima composteira':'Concluir'}</button>`;$('bNx3').onclick=()=>{G.k++;if(G.k<3)ini();else fecha();};}
  else acao(`${G.v} verdes e ${G.m} marrons. Situação: ${est().t}.${D.tot?` Total: ${G.v+G.m} de ${D.tot} baldes.`:''}`);};
 const fecha=()=>{G.fim=1;$('ctrl').innerHTML='';acao('As três composteiras estão equilibradas.');botao('Ver a explicação',()=>fimFase(Math.max(80,200-10*G.erro),true,'Os decompositores usam o carbono como fonte de energia e o nitrogênio para construir o próprio corpo. Os restos marrons trazem muito carbono e os verdes trazem mais nitrogênio. Com nitrogênio sobrando, ele escapa como amônia, o gás de cheiro forte. Com carbono sobrando, os micro-organismos não crescem e a composteira esfria. Os técnicos medem essa mistura pela relação entre carbono e nitrogênio, e uma revisão científica indica que a mistura inicial funciona bem com cerca de 25 a 30 partes de carbono para 1 de nitrogênio (Bernal e colegas, 2009). A regra de 2 a 3 baldes de marrons do jogo é uma simplificação para a escola.','Que restos da cozinha e do pátio da sua escola seriam verdes, e quais seriam marrons?'));};
 G.upd=()=>{};
 G.desenha=c=>{if(AU(c))return;c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);bin(c,G.v,G.m,120,90);
  const O={x0:40,y0:30,w:400};c.fillStyle='#e5e7eb';c.fillRect(40,346,400,12);const lx=v=>40+400*clamp(Math.log(v/.25)/Math.log(48),0,1);c.fillStyle='rgba(21,128,61,.5)';c.fillRect(lx(2),346,lx(3)-lx(2),12);
  if(G.v||G.m){c.fillStyle=INK;c.beginPath();const px=lx(Math.max(.25,Math.min(12,r())));c.moveTo(px,342);c.lineTo(px-6,334);c.lineTo(px+6,334);c.fill();}
  c.fillStyle=MUT;c.font='600 9px system-ui';c.textAlign='left';c.fillText('verdes demais',40,340);c.textAlign='right';c.fillText('marrons demais',440,340);
  painelR(c,20,320);rotulo(c,492,40,`Composteira ${Math.min(3,G.k+1)} de 3`);linhaM(c,492,64,'Baldes verdes',`${G.v}`,'#4d7c0f');linhaM(c,492,88,'Baldes marrons',`${G.m}`,MR);linhaM(c,492,112,'Marrons ÷ verdes',G.v?f1x(r()):'...');
  const e=est();c.fillStyle=e.c;c.font='700 11px system-ui';c.textAlign='left';quebra(c,`Situação: ${e.t}`,492,140,236,15);
  if(DES[Math.min(2,G.k)].tot)linhaM(c,492,186,'Total de baldes',`${G.v+G.m} de 12`);if(G.ok)selo(c,492,300,true,'CORRETO');};
 rodar();aula(P,()=>{G.fase='jogo';ini();});}

/* ---------- FASE 4 ---------- */
const ORG=[{n:'Minhoca',x:90,y:270,f:'Engole terra e restos e solta o húmus, um adubo fino e escuro. Seus túneis deixam o ar entrar.'},{n:'Tatuzinho',x:330,y:110,f:'É um crustáceo, parente dos camarões, que vive na terra. Tritura folhas em pedaços menores.'},{n:'Colêmbolo',x:200,y:190,f:'Bichinho de 1 a 2 milímetros que pula. Come fungos e ajuda a espalhá-los.'},{n:'Ácaro',x:400,y:250,f:'Aracnídeo minúsculo, parente das aranhas. Muitos comem fungos e restos em decomposição.'},{n:'Larva de mosca-soldado',x:150,y:80,f:'A larva da Hermetia illucens come restos de comida muito depressa. Não é a mosca doméstica.'},{n:'Fungo',x:270,y:300,f:'Os fios brancos são hifas. Os fungos soltam substâncias que digerem papel, folhas e madeira.'},{n:'Lacraia',x:60,y:150,f:'É predadora: caça outros bichinhos da composteira. Toda comunidade tem quem come e quem é comido.'}];
function f4(){FSC=1.25;G={t:0,lx:240,ly:180,ach:new Set(),bac:false,micro:false,fim:0,aD:null,fase:'aula'};telaJogo('Lupa na composteira','0 de 8');
 const R=()=>MOB()?74:54;
 const fundo=c=>{c.fillStyle='#57270b';c.fillRect(20,20,440,330);const r=RNG(3);for(let i=0;i<220;i++){c.fillStyle=['#78350f','#a16207','#3f2a14','#854d0e'][i%4];c.beginPath();c.ellipse(20+r()*440,20+r()*330,2+r()*6,1+r()*3,r()*3,0,7);c.fill();}
  for(let i=0;i<10;i++){c.fillStyle='rgba(250,250,249,.85)';const x=40+r()*400,y=40+r()*290;c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y+3);c.lineTo(x+3,y+9);c.fill();}};
 const bicho=(c,o)=>{const{x,y}=o;c.save();c.translate(x,y);
  if(o.n==='Minhoca'){c.strokeStyle='#e879a0';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-28,0);c.bezierCurveTo(-10,-14,10,14,28,0);c.stroke();c.lineCap='butt';}
  else if(o.n==='Tatuzinho'){c.fillStyle='#64748b';c.beginPath();c.ellipse(0,0,14,9,0,0,7);c.fill();c.strokeStyle='#334155';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*5,-8);c.lineTo(i*5,8);c.stroke();}}
  else if(o.n==='Colêmbolo'){c.fillStyle='#e2e8f0';c.beginPath();c.ellipse(0,0,7,3.5,0,0,7);c.fill();c.strokeStyle='#e2e8f0';c.lineWidth=1;c.beginPath();c.moveTo(-6,0);c.lineTo(-11,-4);c.moveTo(6,0);c.lineTo(10,3);c.stroke();}
  else if(o.n==='Ácaro'){c.fillStyle='#dc2626';c.beginPath();c.arc(0,0,5,0,7);c.fill();c.strokeStyle='#dc2626';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-4,-3+i*2);c.lineTo(-9,-5+i*3);c.moveTo(4,-3+i*2);c.lineTo(9,-5+i*3);c.stroke();}}
  else if(o.n==='Larva de mosca-soldado'){c.fillStyle='#d6d3d1';c.beginPath();c.ellipse(0,0,14,5,.2,0,7);c.fill();c.strokeStyle='#78716c';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*5,-5);c.lineTo(i*5,5);c.stroke();}}
  else if(o.n==='Fungo'){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.2;const r=RNG(77);for(let i=0;i<14;i++){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo((r()-.5)*30,(r()-.5)*30,(r()-.5)*44,(r()-.5)*44);c.stroke();}}
  else if(o.n==='Lacraia'){c.strokeStyle='#b45309';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-24,4);c.quadraticCurveTo(0,-10,24,2);c.stroke();c.lineWidth=1;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(i*5,-2);c.lineTo(i*5-2,-9);c.moveTo(i*5,2);c.lineTo(i*5-2,8);c.stroke();}c.lineCap='butt';}
  c.restore();};
 const micro=c=>{c.fillStyle='#1f2937';c.fillRect(20,20,440,330);c.save();c.beginPath();c.arc(240,185,150,0,7);c.clip();c.fillStyle='#f0f9ff';c.fillRect(90,35,300,300);const r=RNG(5);
  for(let i=0;i<40;i++){const x=110+r()*260+Math.sin(G.t*2+i)*4,y=55+r()*260+Math.cos(G.t*2+i)*4;c.fillStyle=i%3?'#7c3aed':'#db2777';c.beginPath();if(i%2)c.ellipse(x,y,7,2.5,r()*3,0,7);else c.arc(x,y,3,0,7);c.fill();}c.restore();
  c.strokeStyle='#94a3b8';c.lineWidth=6;c.beginPath();c.arc(240,185,150,0,7);c.stroke();c.fillStyle='#fff';c.font='700 11px system-ui';c.textAlign='center';c.fillText('gota da composteira no microscópio',240,344);};
 const P=[{t:'Quem trabalha dentro da composteira? Muitos seres vivos, quase todos pequenos demais para ver de longe. Vamos usar uma lupa, como os cientistas fazem no campo.',d:c=>{fundo(c);c.save();c.beginPath();c.arc(250,180,60,0,7);c.clip();bicho(c,ORG[2]);bicho(c,{n:'Ácaro',x:270,y:200});c.restore();c.strokeStyle='#334155';c.lineWidth=5;c.beginPath();c.arc(250,180,60,0,7);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(292,222);c.lineTo(340,270);c.stroke();}},
  {t:'Alguns seres são tão pequenos que nem a lupa mostra. As bactérias só aparecem no microscópio, que aumenta centenas de vezes. Elas são as mais numerosas da composteira e são elas que a deixam quente.',d:c=>micro(c)},
  {t:'Sua missão: arraste a lupa pela composteira e toque em cada bichinho quando ele aparecer. São 7 na lupa e mais um tipo de ser vivo no microscópio. Cada descoberta vai para o caderno de campo.',d:c=>{fundo(c);c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.roundRect(60,130,360,90,10);c.fill();txtQ(c,['*8 descobertas','7 com a lupa e 1 com o microscópio'],80,164,13);}}];
 const ctrl=()=>{$('ctrl').innerHTML=`<button class="btn ghost" id="bMi">${G.micro?'Voltar para a lupa':'Usar o microscópio'}</button>`;$('bMi').onclick=()=>{G.micro=!G.micro;ctrl();acao(G.micro?'Toque na gota para registrar o que você vê.':'Arraste a lupa pela composteira.');};};
 const achou=(n,f)=>{if(G.ach.has(n))return;G.ach.add(n);$('info').textContent=`${G.ach.size} de 8`;acao(`<b>${n}.</b> ${f}`);
  if(G.ach.size===8){G.fim=1;botao('Ver a explicação',()=>fimFase(200,true,'A composteira é uma comunidade inteira. Fungos e bactérias digerem os restos por fora do corpo e transformam folhas e cascas em substâncias simples. Minhocas, tatuzinhos e larvas trituram os pedaços e aumentam a superfície para os micro-organismos agirem. Colêmbolos e ácaros comem fungos, e a lacraia caça os outros bichinhos. Há produtores de adubo, consumidores e predadores, como numa floresta. Sem os decompositores, os restos de folhas e animais se acumulariam e os nutrientes não voltariam ao solo para as plantas.','Por que não devemos jogar inseticida numa composteira, mesmo que ela tenha muitos bichinhos?'));}};
 ptr((x,y)=>{if(!G.micro){G.lx=x;G.ly=y;}});ptr((x,y)=>{if(!G.micro){G.lx=x;G.ly=y;}},'pointerdown');
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim)return;if(G.micro){if(Math.hypot(x-240,y-185)<150)achou('Bactérias','As mais numerosas da composteira. Ao comer os restos, liberam calor: por isso o meio da composteira fica quente.');return;}
  G.lx=x;G.ly=y;const o=ORG.find(o=>Math.hypot(o.x-x,o.y-y)<30&&Math.hypot(o.x-G.lx,o.y-G.ly)<R());if(o)achou(o.n,o.f);};
 G.upd=()=>{};
 G.desenha=c=>{if(AU(c))return;c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);
  if(G.micro)micro(c);else{fundo(c);c.save();c.beginPath();c.arc(G.lx,G.ly,R(),0,7);c.clip();c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,0,W,H);ORG.forEach(o=>bicho(c,o));c.restore();
   ORG.forEach(o=>{if(G.ach.has(o.n)){c.strokeStyle='#bef264';c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,20,0,7);c.stroke();}});
   c.strokeStyle='#334155';c.lineWidth=5;c.beginPath();c.arc(G.lx,G.ly,R(),0,7);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(G.lx+R()*.7,G.ly+R()*.7);c.lineTo(G.lx+R()*.7+40,G.ly+R()*.7+40);c.stroke();}
  painelR(c,20,320);rotulo(c,492,40,'Descobertas');[...ORG.map(o=>o.n),'Bactérias'].forEach((n,i)=>linhaM(c,492,64+i*22,n,G.ach.has(n)?'sim':'...',G.ach.has(n)?OK:MUT));};
 rodar();aula(P,()=>{G.fase='jogo';ctrl();acao('Arraste a lupa pela composteira e toque nos bichinhos que aparecerem.');});}

/* ---------- FASE 5 ---------- */
const RES=[['Casca de banana','C','Resto de fruta: alimento para os decompositores.'],['Garrafa PET limpa','R','Plástico limpo vai para a reciclagem.'],['Borra de café','C','Resto orgânico que a composteira aceita bem.'],['Embalagem metalizada de salgadinho','A','Camadas de plástico e alumínio grudadas: na maioria das cidades não é reciclada e vira rejeito.'],['Folhas varridas do pátio','C','Material marrom, ótimo para equilibrar a composteira.'],['Lata de alumínio','R','O alumínio pode ser reciclado muitas vezes.'],['Casca de ovo','C','Se decompõe devagar e devolve cálcio ao solo.'],['Esponja de cozinha usada','A','Mistura de materiais suja: rejeito.'],['Caixa de papelão','R','Papelão limpo e seco vai para a reciclagem. Picado, também pode entrar como marrom na composteira.'],['Resto de carne com osso','A','Na composteira da escola atrai ratos e moscas; por isso vai para o descarte comum.'],['Casca de laranja','C','Resto de fruta para a composteira.'],['Pote de vidro','R','O vidro pode ser reciclado.'],['Resto de salada','C','Resto vegetal para a composteira.'],['Fralda descartável','A','Material sujo e misturado: rejeito.'],['Jornal velho','R','Papel limpo vai para a reciclagem.']];
function f5(){FSC=1.25;G={t:0,i:0,cont:{C:0,R:0,A:0},err:0,fim:0,aD:null,fase:'aula',fb:null};telaJogo('O lixo da escola',`0 de ${RES.length}`);
 const NOM={C:'Composteira',R:'Reciclagem',A:'Rejeito (aterro)'},COR={C:'#4d7c0f',R:'#0369a1',A:'#57534e'};
 const lixeiras=(c,dest)=>{['C','R','A'].forEach((k,i)=>{const x=40+i*145;c.fillStyle=COR[k];c.beginPath();c.roundRect(x,240,120,90,8);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(x-4,232,128,12);
   c.fillStyle='#fff';c.font='800 12px system-ui';c.textAlign='center';c.fillText(NOM[k],x+60,276);c.font='800 20px system-ui';c.fillText(dest?dest[k]:'',x+60,306);});};
 const P=[{t:'Depois do lanche, a escola enche sacos de lixo. Mas será que tudo aquilo é lixo mesmo? Vamos separar cada resíduo em três destinos.',d:c=>lixeiras(c,null)},
  {t:'Composteira: restos de comida vegetal, cascas e folhas. Reciclagem: plástico, metal, vidro e papel limpos. Rejeito: o que não dá para compostar nem reciclar, e só esse deveria ir para o aterro sanitário.',d:c=>{lixeiras(c,null);txtQ(c,['*Composteira: restos vegetais','*Reciclagem: plástico, metal, vidro, papel','*Rejeito: o que sobra de verdade'],60,80,13);}},
  {t:'A Política Nacional de Resíduos Sólidos, a Lei 12.305 de 2010, diz a ordem: primeiro não gerar, depois reduzir, reutilizar, reciclar, tratar, e só no fim mandar o rejeito para o aterro. A compostagem é uma forma de tratar os restos orgânicos.',d:c=>{['não gerar','reduzir','reutilizar','reciclar','tratar','rejeito ao aterro'].forEach((t,i)=>{const w=440-i*56;c.fillStyle=mix('#4d7c0f','#57534e',i/5);c.fillRect(320-w/2,40+i*48,w,40);c.fillStyle='#fff';c.font='800 13px system-ui';c.textAlign='center';c.fillText(t,320,65+i*48);});}}];
 const ctrl=()=>{$('ctrl').innerHTML=['C','R','A'].map(k=>`<button class="tool" data-d="${k}">${NOM[k]}</button>`).join('');document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>esc(b.dataset.d));};
 const esc=d=>{if(G.fim||G.i>=RES.length)return;const[n,cer,why]=RES[G.i];if(d!==cer){G.err++;G.fb={ok:false,n};acao(`Não é bem assim: <b>${n}</b> vai para ${NOM[cer]}. ${why}`);}else{G.fb={ok:true,n};acao(`Isso! <b>${n}</b>: ${why}`);}
  G.cont[cer]++;G.i++;$('info').textContent=`${G.i} de ${RES.length}`;if(G.i>=RES.length){G.fim=1;$('ctrl').innerHTML='';const a=G.cont.A;
   acao(`Separação concluída. Antes, os ${RES.length} resíduos iam para o aterro. Agora só ${a} vão. ${G.err?`Você teve ${G.err} ${G.err>1?'enganos':'engano'}, e cada um veio com a explicação.`:'Nenhum engano!'}`);
   botao('Ver a explicação',()=>fimFase(Math.max(80,200-5*G.err),true,`Dos ${RES.length} resíduos do lanche, ${G.cont.C} podiam ir para a composteira e ${G.cont.R} para a reciclagem. Só ${a} eram rejeitos de verdade. Quando tudo vai junto para o aterro, os restos de comida apodrecem sem ar e soltam gases e um líquido escuro, o chorume. Separando, a escola transforma resto em adubo para a horta e devolve materiais para a indústria. A Lei 12.305, de 2010, a Política Nacional de Resíduos Sólidos, coloca o aterro como último destino, só para os rejeitos.`,'Que proposta a sua turma pode levar à direção para diminuir o lixo do lanche?'));}};
 G.upd=()=>{};
 G.desenha=c=>{if(AU(c))return;c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);
  if(!G.fim&&G.fase==='jogo'){const n=RES[G.i][0];c.fillStyle='#fff';c.strokeStyle='#d6d3d1';c.lineWidth=2;c.beginPath();c.roundRect(80,50,340,110,14);c.fill();c.stroke();c.fillStyle=MUT;c.font='700 10px system-ui';c.textAlign='center';c.fillText(`resíduo ${G.i+1} de ${RES.length}`,250,74);c.fillStyle=INK;c.font='800 18px system-ui';quebraC(c,n,250,112,300,24);}
  if(G.fim){const O={x0:80,y0:50,w:320,h:150,xmin:-.5,xmax:1.5,ymin:0,ymax:RES.length+3,xt:[0,1],yt:[0,5,10,15],xf:v=>v?'depois':'antes',titulo:'resíduos que vão para o aterro'};const{X,Y}=eixos(c,O);
   [[0,RES.length],[1,G.cont.A]].forEach(([x,v])=>{c.fillStyle=x?'#4d7c0f':'#57534e';c.fillRect(X(x)-36,Y(v),72,Y(0)-Y(v));c.fillStyle=INK;c.font='800 13px system-ui';c.textAlign='center';c.fillText(v,X(x),Y(v)-6);});}
  if(G.fb&&!G.fim){c.fillStyle=G.fb.ok?OK:VM;c.font='800 12px system-ui';c.textAlign='center';c.fillText(G.fb.ok?'certo':'veja a explicação acima',250,186);}
  lixeiras(c,G.fase==='jogo'?G.cont:null);
  painelR(c,20,320);rotulo(c,492,40,'Balanço da separação');['C','R','A'].forEach((k,i)=>linhaM(c,492,64+i*24,NOM[k],`${G.cont[k]}`,COR[k]));linhaM(c,492,140,'Enganos',`${G.err}`,G.err?VM:OK);
  c.fillStyle=MUT;c.font='500 10px system-ui';c.textAlign='left';quebra(c,'Toque no destino nos botões abaixo do quadro. Cada engano mostra a explicação.',492,166,236,13);};
 rodar();aula(P,()=>{G.fase='jogo';ctrl();acao('Para onde vai este resíduo? Toque no destino.');});}

function quebraC(c,t,x,y,w,lh){const p=t.split(' ');let l='',ls=[];p.forEach(s=>{const tt=l?l+' '+s:s;if(c.measureText(tt).width>w&&l){ls.push(l);l=s;}else l=tt;});ls.push(l);ls.forEach((s,i)=>c.fillText(s,x,y+(i-(ls.length-1)/2)*lh));}
const _fimFase=fimFase;
fimFase=function(pts,ok,oque,perg,extra){let img='';try{const cv=$('cv');if(cv)img=`<img alt="Resultado da fase" src="${cv.toDataURL('image/png')}" style="display:block;width:100%;max-width:640px;margin:12px auto;border:1px solid var(--line);border-radius:10px">`;}catch(e){}
 _fimFase(pts,ok,oque,perg,(extra||'')+img);const el=document.querySelector('.card.res');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};
