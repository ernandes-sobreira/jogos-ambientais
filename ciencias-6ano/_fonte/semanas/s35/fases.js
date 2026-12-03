/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · O gnômon no pátio",ic:'01',obj:"Prever a direção da sombra em cinco horários.",passos:[["1", "Leia o que a pesquisadora diz e escolha sua hipótese."], ["2", "Pense de que lado está o Sol."], ["3", "Preveja a sombra."]],ini:()=>f1()},
 {nome:"Nível 2 · Que horas são?",ic:'02',obj:"Classificar seis sombras como de manhã, meio-dia ou tarde.",passos:[["1", "Observe a sombra."], ["2", "Veja direção e comprimento."], ["3", "Classifique."]],ini:()=>f2()},
 {nome:"Nível 3 · O relógio de sol",ic:'03',obj:"Ler quatro horas num relógio de sol sem números.",passos:[["1", "Observe a sombra."], ["2", "Conte as linhas."], ["3", "Escolha a hora."]],ini:()=>f3()},
 {nome:"Nível 4 · Quem se move?",ic:'04',obj:"Acompanhar uma pessoa numa Terra que gira e dizer o momento do dia.",passos:[["1", "Observe a posição."], ["2", "Diga o momento."], ["3", "Gire a Terra."]],ini:()=>f4()},
 {nome:"Nível 5 · A sombra e a rotação",ic:'05',obj:"Responder a quatro questões sobre sombra e rotação.",passos:[["1", "Leia a questão."], ["2", "Use o que viu."], ["3", "Toque na resposta."]],ini:()=>f5()}
];
function telaJogo(chip,info){const F=FASES[S.f];
 $('tela').innerHTML=`<div class="card"><div class="row top"><div><div class="eyebrow">Fase ${S.f+1} de ${FASES.length}</div><div class="titulo" id="chip">${chip}</div></div><div class="row"><span class="pill" id="info">${info||''}</span><button class="help" id="bAj" aria-label="Como jogar">?</button></div></div>
 <div class="obj"><b>Objetivo</b><span>${F.obj}</span></div><div class="acao"><span id="acao"></span></div>
 <div class="row" id="vBar" style="display:none;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="tool" data-v="int">Tela inteira</button><button class="tool" data-v="exp">Experimento</button><button class="tool" data-v="cad">Caderno</button></div>
 <div id="cvW" style="overflow:hidden;border-radius:10px"><canvas class="cena" id="cv"></canvas></div><div class="ctrl" id="ctrl"></div><div class="mets" id="mets"></div></div>`;
 $('bAj').onclick=ajuda;
 const cv=$('cv');document.querySelectorAll('#vBar button').forEach(b=>b.onclick=()=>vista(b.dataset.v));vista('exp');
 cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(G&&G.tap)G.tap(x,y);});}
function intro(){parar();G=null;cx=null;hud();const F=FASES[S.f];$('rankBox').style.display='none';
 $('tela').innerHTML=`<div class="card intro"><div class="ic">${F.ic}</div><div class="n">FASE ${S.f+1} DE ${FASES.length}</div><h2>${F.nome}</h2><div class="obj" style="text-align:left;max-width:460px;margin:12px auto 0"><b>Objetivo</b><span>${F.obj}</span></div>
 <div class="passos">${F.passos.map(p=>`<div><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')}</div><button class="btn" id="bGo">Começar</button></div>`;
 $('bGo').onclick=()=>{S.fp=0;F.ini();};}
function fimFase(pts,ok,oque,pergunta,extraHtml){
 parar();pts=Math.max(0,Math.round(pts));S.fp=0;S.tot+=pts;S.res[S.f]={pts,ok,oque};hud();
 $('tela').innerHTML=`<div class="card res"><div class="eyebrow">Fase ${S.f+1} · ${FASES[S.f].nome}</div><div class="big">+${pts}</div>
 <p class="${ok?'ok':'no'}">${ok?'Meta cumprida':'Meta não cumprida'}</p>${extraHtml||''}
 <div class="pensa"><b>Síntese</b><br>${oque}</div><div class="pensa"><b>Para discutir</b><br>${pergunta}</div>
 <div class="row" style="justify-content:center"><button class="btn" id="bNx">${S.f<FASES.length-1?'Próxima fase':'Ver relatório'}</button></div></div>`;
 $('bNx').onclick=()=>{S.f++;if(S.f<FASES.length)intro();else relatorio();};}
function ptr(fn,ev){const cv=$('cv');cv.style.touchAction='none';cv.addEventListener(ev||'pointermove',e=>{const r=cv.getBoundingClientRect();fn((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,e);});}
function opcoes(perg,ops,cb){$('ctrl').innerHTML=`<div style="width:100%"><b>${perg}</b><div style="display:grid;gap:6px;margin-top:8px">${ops.map((t,i)=>`<button class="tool" style="text-align:left" data-o="${i}">${t}</button>`).join('')}</div></div>`;
 document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-o]').forEach(x=>x.classList.toggle('on',x===b));cb(+b.dataset.o,b);});}

let VISTA='exp';
function nitido(){const cv=$('cv');if(!cv)return;const r=cv.getBoundingClientRect().width||W;const s=Math.min(4,Math.max(1.5,r*(window.devicePixelRatio||1)/W));cv.width=Math.round(W*s);cv.height=Math.round(H*s);cx=cv.getContext('2d');cx.setTransform(s,0,0,s,0,0);}
function vista(v){VISTA=v;const cv=$('cv'),w=$('cvW');if(!cv||!w)return;const mob=w.clientWidth<600,bar=$('vBar');if(bar)bar.style.display=mob?'flex':'none';
 cv.style.maxWidth=mob?'':`calc(76vh*${W}/${H})`;cv.style.marginLeft=cv.style.marginRight=mob?'':'auto';if(!mob||v==='int'){cv.style.width='100%';cv.style.transform='';}else{cv.style.width=(760/480*100)+'%';cv.style.transform=v==='cad'?'translateX(-36.84%)':'';}
 document.querySelectorAll('#vBar button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));nitido();}
window.addEventListener('resize',()=>{if($('cv'))vista(VISTA);});
const f1x=v=>(Math.round(v*10)/10).toFixed(1).replace('.',',');
const INK='#1f2421',MUT='#5f6b66',LINE='#dfe3e0',ACC='#0f766e',ACC2='#134e4a',BLUE='#2563a8';
const ajuste=(xs,ys)=>{const n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;xs.forEach((x,i)=>{sxy+=(x-mx)*(ys[i]-my);sxx+=(x-mx)**2;});const b=sxy/sxx;return{b,a:my-b*mx};};
function eixos(c,o){const{x0,y0,w,h,xmin,xmax,ymin,ymax,xt,yt,xf,yf,titulo}=o;const X=v=>x0+(v-xmin)/(xmax-xmin)*w,Y=v=>y0+h-(v-ymin)/(ymax-ymin)*h;
 c.fillStyle='#fff';c.fillRect(x0,y0,w,h);c.strokeStyle='#eef0ee';c.lineWidth=1;c.font='500 10.5px system-ui';c.fillStyle=MUT;
 yt.forEach(v=>{c.beginPath();c.moveTo(x0,Y(v)+.5);c.lineTo(x0+w,Y(v)+.5);c.stroke();c.textAlign='right';c.fillText(yf?yf(v):v,x0-6,Y(v)+3.5);});
 xt.forEach(v=>{c.textAlign='center';c.fillText(xf?xf(v):v,X(v),y0+h+14);c.fillStyle=MUT;c.fillRect(X(v)-.5,y0+h,1,4);});
 c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0,y0+h);c.lineTo(x0+w,y0+h);c.stroke();
 if(titulo){c.fillStyle=INK;c.font='700 11px system-ui';c.textAlign='left';c.fillText(titulo.toUpperCase(),x0,y0-10);}return{X,Y};}
function painelR(c,y,h){c.fillStyle='#fff';c.fillRect(478,y,268,h);c.strokeStyle=LINE;c.lineWidth=1;c.strokeRect(478.5,y+.5,267,h-1);}
function rotulo(c,x,y,t,cor){c.fillStyle=cor||MUT;c.font='700 10px system-ui';c.textAlign='left';c.fillText(t.toUpperCase(),x,y);}
function linhaM(c,x,y,lab,val,cor){c.font='500 12.5px system-ui';c.fillStyle=INK;c.textAlign='left';c.fillText(lab,x,y);c.font='700 12.5px system-ui';c.textAlign='right';c.fillStyle=cor||INK;c.fillText(val,x+240,y);c.strokeStyle='#f0f2f0';c.lineWidth=1;c.beginPath();c.moveTo(x,y+6);c.lineTo(x+240,y+6);c.stroke();}
function fonte(c,t){c.fillStyle=MUT;c.font='500 10px system-ui';c.textAlign='left';c.fillText(t,24,H-8);}

(()=>{const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font');Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{get(){return d.get.call(this);},set(v){d.set.call(this,String(v).replace(/(\d+(?:\.\d+)?)px/,(m,n)=>(+n*FSC).toFixed(1)+'px'));},configurable:true});})();
let FSC=1.25;
const ptrU=fn=>ptr(fn,'pointerup');
const AZ='#0ea5e9',AZ2='#0369a1';
const nf=v=>Math.round(v).toLocaleString('pt-BR');
function quebra(c,t,x,y,w,lh){lh*=FSC;const ws=t.split(' ');let l='';for(const p of ws){if(c.measureText(l+p).width>w&&l){c.fillText(l,x,y);l='';y+=lh;}l+=p+' ';}c.fillText(l,x,y);return y;}
function botao(txt,fn,extra){$('ctrl').innerHTML=(extra||'')+`<span class="small" style="color:var(--mut)">Analise o resultado com calma.</span><button class="btn" id="bCont">${txt}</button>`;$('bCont').onclick=()=>{$('ctrl').innerHTML='';fn();};}
const RNG=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const MOB=()=>window.innerWidth<600;
const TE='#92400e',TE2='#b45309',VM='#dc2626',OK='#15803d',AGUA='#bae6fd';
function selo(c,x,y,ok,t){c.fillStyle=ok?'#dcfce7':'#fee2e2';c.beginPath();c.roundRect(x,y,240,30,6);c.fill();c.fillStyle=ok?OK:'#b91c1c';c.font='800 13px system-ui';c.textAlign='center';c.fillText(t,x+120,y+20);}
/* ---------- professora e hipótese ---------- */
function _prof(c){const x=704,y=262;c.fillStyle='#78350f';c.beginPath();c.arc(x,y-56,17,Math.PI,0);c.fill();c.fillRect(x-17,y-56,6,16);c.fillRect(x+11,y-56,6,16);
 c.fillStyle='#e0ac69';c.beginPath();c.arc(x,y-52,14,0,7);c.fill();c.fillStyle='#1f2937';c.beginPath();c.arc(x-5,y-54,1.8,0,7);c.arc(x+5,y-54,1.8,0,7);c.fill();
 c.strokeStyle='#1f2937';c.lineWidth=1.5;c.beginPath();c.arc(x,y-49,5,.3,Math.PI-.3);c.stroke();c.fillStyle='#fff';c.strokeStyle='#64748b';c.lineWidth=2;c.beginPath();c.roundRect(x-21,y-36,42,64,10);c.fill();c.stroke();c.fillStyle=ACC;c.beginPath();c.moveTo(x-8,y-36);c.lineTo(x,y-22);c.lineTo(x+8,y-36);c.fill();c.strokeStyle='#64748b';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y-22);c.lineTo(x,y+28);c.stroke();c.fillStyle=ACC;c.fillRect(x+6,y-12,10,3);c.strokeStyle='#1f2937';c.lineWidth=1.6;c.beginPath();c.arc(x-5,y-54,4.5,0,7);c.moveTo(x+9.5,y-54);c.arc(x+5,y-54,4.5,0,7);c.moveTo(x-.5,y-54);c.lineTo(x+.5,y-54);c.stroke();
 c.strokeStyle='#78350f';c.lineWidth=3;c.beginPath();c.moveTo(x-18,y-18);c.lineTo(x-58,y-52);c.stroke();c.fillStyle='#e0ac69';c.beginPath();c.arc(x-18,y-18,5,0,7);c.fill();
 c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText('Pesquisadora',x,y+46);}
function quadro(c){c.fillStyle='#fafaf9';c.fillRect(0,0,W,H);c.strokeStyle='#e7e5e4';c.lineWidth=2;c.strokeRect(8,8,640,H-16);}
function aula(P,depois){let i=0;vista(MOB()?'exp':'int');const vai=()=>{G.aD=P[i].d;acao(`<b style="color:var(--main)">Pesquisadora:</b> ${P[i].t}`);
  $('ctrl').innerHTML=(i?'<button class="btn ghost" id="bAv">Voltar</button>':'')+`<button class="btn" id="bAp">${i<P.length-1?'Continuar':'Começar'}</button><span class="small" style="color:var(--mut);margin-left:6px">explicação ${i+1} de ${P.length}</span>`;
  if(i)$('bAv').onclick=()=>{i--;vai();};$('bAp').onclick=()=>{if(i<P.length-1){i++;vai();}else{G.aD=null;$('ctrl').innerHTML='';vista('exp');depois();}};};vai();}
function hipotese(perg,ops,depois){acao(`<b style="color:var(--main)">Sua hipótese:</b> ${perg} Escolha antes de fazer o experimento.`);G.aD=c=>{const fs=typeof FSC==='number'?FSC:1;c.save();c.fillStyle='rgba(255,255,255,.96)';c.strokeStyle=ACC2;c.lineWidth=3;c.beginPath();c.roundRect(30,110,420,300,18);c.fill();c.stroke();c.fillStyle=ACC2;c.font='800 13px system-ui';c.textAlign='left';c.fillText('Sua hipótese:'.toUpperCase(),54,146);c.fillStyle=INK;c.font="800 18px system-ui";quebra(c,perg,54,182,372,24);c.fillStyle=MUT;c.font='700 13px system-ui';c.fillText('Escolha antes de fazer o experimento.',54,372);c.fillText('Responda nos botões abaixo. Não vale ponto.',54,394);c.restore();};$('ctrl').innerHTML=ops.map((o,k)=>`<button class="tool" data-h="${k}">${o}</button>`).join('');
 document.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{G.hip=+b.dataset.h;G.aD=null;G.hipT=ops[G.hip];$('ctrl').innerHTML='';depois();});}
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


function prof(c){if(MOB()){c.save();c.beginPath();c.rect(408,0,72,43);c.clip();c.translate(446-704,25-208);_prof(c);c.restore();}else{c.save();c.translate(0,70);_prof(c);c.restore();}}
function alca(c,x,y,dir,cor){c.save();c.shadowColor='rgba(15,23,42,.3)';c.shadowBlur=6;c.shadowOffsetY=2;c.fillStyle=cor||ACC;c.beginPath();c.arc(x,y,17,0,7);c.fill();c.restore();c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x,y,17,0,7);c.stroke();c.fillStyle='#fff';
 const T=(a,b,d,e,g,h)=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineTo(g,h);c.fill();};
 if(dir==='v'){T(x,y-12,x-6,y-3,x+6,y-3);T(x,y+12,x-6,y+3,x+6,y+3);}else{T(x-12,y,x-3,y-6,x-3,y+6);T(x+12,y,x+3,y-6,x+3,y+6);}}
function sombra(c,x,y,w){c.fillStyle='rgba(15,23,42,.12)';c.beginPath();c.ellipse(x,y,w,w*.2,0,0,7);c.fill();}
function chao(c,y){const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,'#eff6ff');g.addColorStop(1,'#f8fafc');c.fillStyle=g;c.fillRect(0,0,W,y);c.fillStyle='#e2e8f0';c.fillRect(0,y,W,H-y);c.fillStyle='#cbd5e1';c.fillRect(0,y,W,2);}
function crianca(c,x,y,cam,cab,pele){sombra(c,x,y,22);c.fillStyle='#334155';c.beginPath();c.roundRect(x-11,y-36,9,36,3);c.roundRect(x+2,y-36,9,36,3);c.fill();
 c.fillStyle=cam;c.beginPath();c.roundRect(x-16,y-80,32,50,10);c.fill();c.fillStyle=pele;c.beginPath();c.arc(x,y-96,15,0,7);c.fill();
 c.fillStyle=cab;c.beginPath();c.arc(x,y-100,15.5,Math.PI,0);c.fill();c.fillStyle='#1f2937';c.beginPath();c.arc(x-5,y-96,1.8,0,7);c.arc(x+5,y-96,1.8,0,7);c.fill();
 c.strokeStyle='#1f2937';c.lineWidth=1.5;c.beginPath();c.arc(x,y-92,5,.3,Math.PI-.3);c.stroke();}
function ondas(c,x,y,a0,a1,n,al,cor){c.strokeStyle=cor||ACC;c.lineWidth=2.5;c.lineCap='round';for(let k=0;k<n;k++){c.globalAlpha=al*(1-k/(n+1));c.beginPath();c.arc(x,y,12+k*9,a0,a1);c.stroke();}c.globalAlpha=1;c.lineCap='butt';}
const hipL=c=>{if(G.hipT){c.fillStyle=MUT;c.font='600 10px system-ui';c.textAlign='left';quebra(c,`Hipótese: ${G.hipT}`,492,H-70,236,13);}};


function placar(){S.fp=0;G.pop=[];G._lt=0;G.extra=c=>{if(!c||G.aD)return;const dt=Math.max(0,G.t-G._lt);G._lt=G.t;const t=`fase: ${S.fp} pts`;c.font='800 12px system-ui';const tw=c.measureText(t).width;c.fillStyle='#fff';c.strokeStyle=ACC;c.lineWidth=1.5;c.beginPath();c.roundRect(468-tw-18,6,tw+18,24,12);c.fill();c.stroke();c.fillStyle=ACC2;c.textAlign='center';c.fillText(t,468-tw/2-9,23);
  G.pop.forEach(p=>{p.t+=dt;const a=Math.max(0,1-p.t/1.4);c.globalAlpha=a;c.font='800 24px system-ui';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff';const s=(p.n>0?'+':'')+p.n;c.strokeText(s,p.x,p.y-p.t*36);c.fillStyle=p.n>0?'#15803d':'#dc2626';c.fillText(s,p.x,p.y-p.t*36);c.globalAlpha=1;});G.pop=G.pop.filter(p=>p.t<1.4);};}
function pt(n,x,y){S.fp=Math.max(0,S.fp+n);hud();if(G.pop)G.pop.push({n,x:x||240,y:y||150,t:0});}
const rg=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;};
function fundoC(c,a,b){c.fillStyle='#fff';c.fillRect(0,0,480,H);[[60,90,270,a],[430,470,310,b],[410,50,170,b],[40,530,190,a]].forEach(([x,y,r,cor],i)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rg(cor,i<2?.24:.13));g.addColorStop(1,rg(cor,0));c.fillStyle=g;c.fillRect(0,0,480,H);});}
function fita(c,t,cor){c.font='800 15px system-ui';const w=c.measureText(t).width;c.fillStyle='#fff';c.beginPath();c.roundRect(14,12,w+28,30,15);c.fill();c.fillStyle=rg(cor,.2);c.strokeStyle=rg(cor,.8);c.lineWidth=1.5;c.beginPath();c.roundRect(14,12,w+28,30,15);c.fill();c.stroke();c.fillStyle=INK;c.textAlign='left';c.fillText(t,28,32);}
function cartao(c,x,y,w,h,cor,sel){c.save();c.shadowColor=rg(cor,.4);c.shadowBlur=sel?18:9;c.shadowOffsetY=4;c.fillStyle='#fff';c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.restore();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,rg(cor,.3));g.addColorStop(1,rg(cor,.08));c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,14);c.fill();c.strokeStyle=sel?cor:rg(cor,.65);c.lineWidth=sel?4:2;c.stroke();}
function cad(c,cor,t){painelR(c,20,H-40);c.fillStyle=rg(cor,.18);c.fillRect(479,21,266,34);c.fillStyle=cor;c.fillRect(479,21,6,34);rotulo(c,496,42,t||'Caderno de campo',INK);}
function selo(c,x,y,t,cor){c.font='800 12px system-ui';const w=c.measureText(t).width;c.fillStyle='#fff';c.beginPath();c.roundRect(x-w/2-10,y-15,w+20,22,11);c.fill();c.fillStyle=rg(cor,.18);c.strokeStyle=cor;c.lineWidth=1.5;c.beginPath();c.roundRect(x-w/2-10,y-15,w+20,22,11);c.fill();c.stroke();c.fillStyle=cor;c.textAlign='center';c.fillText(t,x,y);}
function marcaL(c,x0,x1,y,txt,cor){cor=cor||ACC;c.strokeStyle=cor;c.lineWidth=3;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();alca(c,x0-18,y,'v',cor);c.font='800 14px system-ui';const tw=c.measureText(txt).width,p=x0-40-tw-18;c.fillStyle='#fff';c.strokeStyle=cor;c.lineWidth=2;c.beginPath();c.roundRect(p,y-14,tw+18,28,14);c.fill();c.stroke();c.fillStyle=cor;c.textAlign='left';c.fillText(txt,p+9,y+5);}
function contagotas(c,x,y,cor){c.fillStyle='#b45309';c.beginPath();c.ellipse(x,y-34,13,17,0,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.strokeStyle='#78716c';c.lineWidth=2;c.beginPath();c.moveTo(x-8,y-20);c.lineTo(x+8,y-20);c.lineTo(x+3,y+22);c.lineTo(x-3,y+22);c.closePath();c.fill();c.stroke();c.fillStyle=cor||'#d97706';c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y-6);c.lineTo(x+3,y+20);c.lineTo(x-3,y+20);c.fill();}

function mixH(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');}
const CK={agua:['rgba(56,189,248,.5)','água'],oleo:['rgba(250,204,21,.8)','óleo'],areia:['#d6a85c','areia'],limalha:['#94a3b8','limalha de ferro']};
function camadas(L,y,h){let b=y-4;return L.map(([k,f])=>{const r={k,y1:b,y0:b-f*h};b=r.y0;return r;});}
function bequer(c,x,y,w,h,L,o){o=o||{};const R=camadas(L,y,h),rn=RNG(5);c.save();c.beginPath();c.roundRect(x-w/2+3,y-h,w-6,h-3,[0,0,14,14]);c.clip();c.fillStyle='rgba(241,245,249,.7)';c.fillRect(x-w/2,y-h,w,h);R.forEach(r=>{c.fillStyle=o.cor&&r.k==='agua'?o.cor:CK[r.k][0];c.fillRect(x-w/2,r.y0,w,r.y1-r.y0);if(r.k==='areia'||r.k==='limalha'){c.fillStyle=r.k==='areia'?'#92400e':'#1e293b';for(let q=0;q<70;q++){c.beginPath();c.arc(x-w/2+rn()*w,r.y0+rn()*(r.y1-r.y0),1.8,0,7);c.fill();}}});
 if(o.gelo){const a=R.find(r=>r.k==='agua');[[-.25,0],[.05,-6],[.28,2]].forEach(([dx,dy])=>{c.fillStyle='rgba(255,255,255,.9)';c.strokeStyle='#0ea5e9';c.lineWidth=2;c.beginPath();c.roundRect(x+dx*w-13,a.y0-10+dy,26,24,5);c.fill();c.stroke();});}
 if(o.fundo>0){c.fillStyle=o.fc||'#fff';c.strokeStyle='#94a3b8';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y-4,Math.min(w*.42,18+o.fundo*2.2),Math.min(26,5+o.fundo*.9),0,Math.PI,0);c.fill();c.stroke();}
 if(o.giro){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;for(let q=0;q<3;q++){c.beginPath();c.ellipse(x,y-h*.35,w*.12+q*w*.11,8+q*5,0,o.giro*9+q,o.giro*9+q+3.6);c.stroke();}}
 c.restore();c.strokeStyle='#475569';c.lineWidth=3.5;c.beginPath();c.moveTo(x-w/2-6,y-h-6);c.lineTo(x-w/2,y-h);c.lineTo(x-w/2,y-16);c.quadraticCurveTo(x-w/2,y,x-w/2+16,y);c.lineTo(x+w/2-16,y);c.quadraticCurveTo(x+w/2,y,x+w/2,y-16);c.lineTo(x+w/2,y-h);c.stroke();return R;}
function regua(c,x0,x1,y,v,vmax,passo,txt,cor){c.strokeStyle='#64748b';c.lineWidth=4;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();for(let q=0;q<=vmax+1e-9;q+=passo){const x=x0+q*(x1-x0)/vmax;c.strokeStyle='#64748b';c.lineWidth=2;c.beginPath();c.moveTo(x,y-8);c.lineTo(x,y+8);c.stroke();c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText(q,x,y-14);}const sx=x0+v*(x1-x0)/vmax;c.fillStyle=cor;c.beginPath();c.arc(sx,y,9,0,7);c.fill();selo(c,clamp(sx,x0+30,x1-30),y-40,txt,cor);}

/* ===== BIO: motor comum da trilha (2º bimestre) ===== */
var fimH=(msg,hc)=>acao(`${msg} Sua hipótese foi: ${G.hipT}. ${G.hip===hc?'Você acertou!':'O resultado foi outro, e é assim que a ciência funciona.'}`);
function blob(c,x,y,rx,ry,t,amp,fill,st,lw){c.beginPath();for(let k=0;k<=48;k++){const a=k/48*6.2832,w=1+amp*Math.sin(a*3+t*1.4)+amp*.6*Math.cos(a*5-t);const px=x+Math.cos(a)*rx*w,py=y+Math.sin(a)*ry*w;k?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fillStyle=fill;c.fill();if(st){c.strokeStyle=st;c.lineWidth=lw||3;c.stroke();}}
function nucleo(c,x,y,r,cor){c.fillStyle=rg(cor||'#7c3aed',.35);c.strokeStyle=cor||'#6d28d9';c.lineWidth=2.5;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();c.fillStyle=cor||'#6d28d9';c.beginPath();c.arc(x+r*.25,y-r*.15,r*.3,0,7);c.fill();}
function mito(c,x,y,a,s){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#fdba74';c.strokeStyle='#c2410c';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,9*s,4.5*s,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-6*s,0);for(let k=0;k<5;k++)c.lineTo(-6*s+k*3*s,(k%2?-2.5:2.5)*s);c.stroke();c.restore();}
function cloro(c,x,y,a,s){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#4ade80';c.strokeStyle='#15803d';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,8*s,4.5*s,0,0,7);c.fill();c.stroke();c.fillStyle='#15803d';[-4,0,4].forEach(d=>{c.fillRect(d*s-1,-2*s,2,4*s);});c.restore();}
function cel(c,tipo,x,y,s,t,o){o=o||{};s=s||1;t=t||0;c.save();
 if(tipo==='animal'){blob(c,x,y,70*s,56*s,t,.035,'rgba(252,231,243,.95)','#be185d',3);if(!o.semMito)[[-38,18,.4],[30,30,-.6],[-12,-30,1.2],[40,-18,.2]].forEach(m=>mito(c,x+m[0]*s,y+m[1]*s,m[2]+t*.2,s));nucleo(c,x+8*s,y-4*s,17*s);}
 else if(tipo==='vegetal'){c.fillStyle='rgba(220,252,231,.95)';c.strokeStyle='#15803d';c.lineWidth=7*s;c.beginPath();c.roundRect(x-66*s,y-46*s,132*s,92*s,10*s);c.fill();c.stroke();c.strokeStyle='#86efac';c.lineWidth=2;c.beginPath();c.roundRect(x-58*s,y-38*s,116*s,76*s,8*s);c.stroke();c.fillStyle='rgba(186,230,253,.85)';c.strokeStyle='#38bdf8';c.lineWidth=1.5;c.beginPath();c.roundRect(x-30*s,y-30*s,82*s,60*s,22*s);c.fill();c.stroke();[[-48,-26],[-50,4],[-44,28],[60,-30],[60,28],[-20,32],[20,-34]].forEach((p,k)=>cloro(c,x+p[0]*s,y+p[1]*s,k+t*.1,s));nucleo(c,x-38*s,y-6*s,12*s);}
 else if(tipo==='bacteria'){c.strokeStyle='#166534';c.lineWidth=2.5;c.beginPath();for(let k=0;k<=30;k++){const px=x+55*s+k*2.2*s,py=y+Math.sin(k*.6-t*6)*5*s;k?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();c.fillStyle='rgba(187,247,208,.95)';c.lineWidth=4*s;c.beginPath();c.roundRect(x-58*s,y-26*s,116*s,52*s,26*s);c.fill();c.stroke();c.strokeStyle='#7c3aed';c.lineWidth=2;c.beginPath();for(let k=0;k<=40;k++){const px=x-30*s+k*1.5*s,py=y+Math.sin(k*.9)*7*s;k?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
 else if(tipo==='neuronio'){c.strokeStyle='#7c3aed';c.lineCap='round';c.lineWidth=4*s;[[-.4,1],[.9,.9],[2.2,1.1],[3.4,.8],[4.4,1]].forEach(([a,l])=>{c.beginPath();c.moveTo(x-40*s,y);const ex=x-40*s+Math.cos(a+1.6)*34*s*l,ey=y+Math.sin(a+1.6)*34*s*l;c.lineTo(ex,ey);c.lineTo(ex+Math.cos(a+2)*14*s,ey+Math.sin(a+2)*14*s);c.stroke();});c.lineWidth=5*s;c.beginPath();c.moveTo(x-40*s,y);c.bezierCurveTo(x,y+18*s,x+30*s,y-16*s,x+70*s,y);c.stroke();c.lineWidth=3*s;[-14,0,14].forEach(d=>{c.beginPath();c.moveTo(x+70*s,y);c.lineTo(x+86*s,y+d*s);c.stroke();});c.fillStyle='#ddd6fe';c.strokeStyle='#6d28d9';c.lineWidth=3;c.beginPath();c.arc(x-40*s,y,17*s,0,7);c.fill();c.stroke();nucleo(c,x-40*s,y,7*s);}
 else if(tipo==='hemacia'){c.fillStyle='#dc2626';c.strokeStyle='#991b1b';c.lineWidth=3;c.beginPath();c.ellipse(x,y,46*s,40*s,0,0,7);c.fill();c.stroke();c.fillStyle='#f87171';c.beginPath();c.ellipse(x,y,22*s,18*s,0,0,7);c.fill();}
 else if(tipo==='muscular'){c.fillStyle='rgba(254,202,202,.95)';c.strokeStyle='#b91c1c';c.lineWidth=3;c.beginPath();c.ellipse(x,y,86*s,20*s,0,0,7);c.fill();c.stroke();c.strokeStyle='rgba(185,28,28,.45)';c.lineWidth=2;for(let k=-70;k<=70;k+=8){const h=Math.sqrt(Math.max(0,1-(k/86)**2))*18*s;c.beginPath();c.moveTo(x+k*s,y-h);c.lineTo(x+k*s,y+h);c.stroke();}[-40,8,50].forEach(d=>nucleo(c,x+d*s,y,6*s,'#7f1d1d'));}
 else if(tipo==='cebola'){c.fillStyle='rgba(254,249,195,.9)';c.strokeStyle='#a16207';c.lineWidth=3*s;c.beginPath();c.rect(x-55*s,y-22*s,110*s,44*s);c.fill();c.stroke();nucleo(c,x+(o.nx||10)*s,y,8*s,'#a16207');}
 else if(tipo==='boca'){c.fillStyle='rgba(253,230,238,.9)';c.strokeStyle='#db2777';c.lineWidth=2.5*s;c.beginPath();[[-40,-22],[10,-34],[46,-10],[36,26],[-12,34],[-46,10]].forEach((p,k)=>k?c.lineTo(x+p[0]*s,y+p[1]*s):c.moveTo(x+p[0]*s,y+p[1]*s));c.closePath();c.fill();c.stroke();nucleo(c,x+2*s,y,7*s,'#9d174d');}
 else if(tipo==='elodea'){c.fillStyle='rgba(220,252,231,.9)';c.strokeStyle='#15803d';c.lineWidth=3*s;c.beginPath();c.rect(x-48*s,y-20*s,96*s,40*s);c.fill();c.stroke();for(let k=0;k<9;k++)cloro(c,x+(-38+((k*23+t*8)%76))*s,y+(k%2?-9:9)*s,k,s*.8);}
 c.restore();}
function ico2(c,k,x,y,t){c.save();c.translate(x,y);c.lineWidth=2.5;c.strokeStyle='#475569';const O=(a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(a,b,r,0,7);c.fill();c.stroke();};
 if(k==='folha'){c.fillStyle='#4ade80';c.strokeStyle='#15803d';c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(30,-6,0,30);c.quadraticCurveTo(-30,-6,0,-30);c.fill();c.stroke();c.beginPath();c.moveTo(0,-26);c.lineTo(0,30);c.stroke();}
 else if(k==='pedra'){c.fillStyle='#a8a29e';c.beginPath();c.moveTo(-30,18);c.lineTo(-24,-10);c.lineTo(0,-22);c.lineTo(28,-6);c.lineTo(26,20);c.closePath();c.fill();c.stroke();}
 else if(k==='pele'){c.fillStyle='#f5c9a8';c.strokeStyle='#9a3412';c.beginPath();c.roundRect(-20,-6,40,34,10);c.fill();c.stroke();[-15,-5,5,15].forEach((d,i)=>{c.beginPath();c.roundRect(d-4.5,-30+(i===0||i===3?6:0),9,30,4.5);c.fill();c.stroke();});}
 else if(k==='madeira'){c.fillStyle='#a16207';c.beginPath();c.roundRect(-30,-14,60,28,6);c.fill();c.stroke();c.fillStyle='#fde68a';c.beginPath();c.ellipse(-30,0,8,14,0,0,7);c.fill();c.stroke();c.strokeStyle='#a16207';c.lineWidth=1.5;c.beginPath();c.ellipse(-30,0,4,7,0,0,7);c.stroke();}
 else if(k==='plastico'){c.fillStyle='rgba(186,230,253,.9)';c.beginPath();c.roundRect(-13,-20,26,46,7);c.fill();c.stroke();c.fillStyle='#0ea5e9';c.beginPath();c.roundRect(-6,-30,12,10,2);c.fill();c.stroke();}
 else if(k==='bact'){cel(c,'bacteria',-8,0,.42,t);}
 c.restore();}

/* ---------- motores ---------- */
function classif(o){FSC=1.25;const IT=o.IT,px=k=>30+(k%3)*150,py=k=>90+Math.floor(k/3)*190;
 G={t:0,p:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo(o.tit,'item 1 de 6');placar();
 const cena=(c,p,t)=>{fundoC(c,o.bg[0],o.bg[1]);fita(c,o.fita,o.cor[0]);for(let k=0;k<6;k++){const x=px(k),y=py(k),f=k<p;cartao(c,x,y,130,150,f?o.cor[IT[k][2]]:'#94a3b8',k===p);c.fillStyle=INK;c.font='800 11.5px system-ui';c.textAlign='center';c.fillText(IT[k][0],x+65,y+24);o.des(c,IT[k][1],x+65,y+80,t);c.font='800 10.5px system-ui';c.fillStyle=f?o.cor[IT[k][2]]:MUT;c.fillText(f?o.lab[IT[k][2]]:k===p?'e agora?':'',x+65,y+138);}c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='center';c.fillText(o.dica,240,500);};
 const P=o.P.map((tx,j)=>({t:tx,d:c=>cena(c,j*2,0)}));
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':o.bt.map((b,j)=>`<button class="btn" data-r="${j}">${b}</button>`).join('');document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=G.p,it=IT[k];if(+b.dataset.r!==it[2]){G.err++;pt(-10,px(k)+65,py(k)+60);acao(o.erro);return;}pt(30,px(k)+65,py(k)+60);G.p++;$('info').textContent=`item ${Math.min(6,G.p+1)} de 6`;if(G.p<6){acao(`${it[0]}: ${it[3]}`);return;}pt(20,240,280);G.fim=1;$('ctrl').innerHTML='';fimH(o.fim,o.hc);botao('Ver a explicação',()=>fimFase(S.fp,true,o.sint,o.perg));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.p,G.t);cad(c,o.cor[0]);IT.forEach((e,j)=>linhaM(c,492,78+j*24,e[4]||e[0],j<G.p?o.cd[e[2]]:'...',j<G.p?ACC2:MUT));linhaM(c,492,232,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese(o.hq,o.hops,()=>{G.fase='jogo';ctrl();acao(o.ini);}));}

function multi(o){FSC=1.25;const Q=o.Q,n=Q.length;
 G={t:0,i:0,R:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo(o.tit,`questão 1 de ${n}`);placar();
 const cena=(c,i,t)=>{const q=Q[i];fundoC(c,o.bg[0],o.bg[1]);fita(c,o.fita,o.cor);cartao(c,20,58,440,160,o.cor);if(q.d)o.des(c,q.d,92,138,t);c.fillStyle=MUT;c.font='800 11px system-ui';c.textAlign='left';const tx=q.d?172:40,tw=q.d?276:396;c.fillText(`QUESTÃO ${i+1} DE ${n}`,tx,86);c.fillStyle=INK;c.font='800 14.5px system-ui';quebra(c,q.q,tx,112,tw,17);q.ops.forEach((op,j)=>{cartao(c,20,236+j*78,440,66,['#0284c7','#ea580c','#16a34a'][j]);c.fillStyle=INK;c.font='800 13px system-ui';c.textAlign='left';c.fillText(`${'ABC'[j]}.`,38,274+j*78);quebra(c,op,64,c.measureText(op).width>370?265+j*78:274+j*78,380,14);});c.fillStyle=MUT;c.font='700 11.5px system-ui';c.textAlign='center';c.fillText('Toque na melhor resposta.',240,494);};
 const P=o.P.map((tx,j)=>({t:tx,d:c=>cena(c,Math.min(n-1,j),0)}));
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim||x<20||x>460)return;const j=[0,1,2].findIndex(q=>y>=236+q*78&&y<=302+q*78);if(j<0)return;const q=Q[G.i];if(j!==q.c){G.err++;pt(-10,240,270+j*78);acao(q.no||'Não é essa. Releia a pergunta e compare as três opções.');return;}pt(q.p||Math.floor(180/n),240,270+j*78);G.R[G.i]=q.val;G.i++;if(G.i<n){$('info').textContent=`questão ${G.i+1} de ${n}`;acao(`${q.ok} Próxima questão.`);return;}G.i=n-1;pt(200-Math.floor(180/n)*n,240,200);G.fim=1;fimH(o.fim,o.hc);botao('Ver a explicação',()=>fimFase(S.fp,true,o.sint,o.perg));};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.i,G.t);cad(c,o.cor);Q.forEach((q,j)=>linhaM(c,492,78+j*24,q.cad,G.R[j]||'...',G.R[j]?ACC2:MUT));linhaM(c,492,90+n*24,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese(o.hq,o.hops,()=>{G.fase='jogo';$('ctrl').innerHTML='';acao(o.ini);}));}

function ordem(o){FSC=1.25;const ET=o.ET,n=ET.length,step=n>5?64:74,py=k=>90+k*step;
 G={t:0,p:0,err:0,fim:0,aD:null,fase:'aula',ord:ET.map((_,j)=>j).sort(()=>Math.random()-.5)};telaJogo(o.tit,`etapa 1 de ${n}`);placar();
 const cena=(c,p,t)=>{fundoC(c,o.bg[0],o.bg[1]);fita(c,o.fita,o.cor);for(let k=0;k<n;k++){const f=k<p;cartao(c,40,py(k),400,step-10,f?o.cor:'#94a3b8',k===p);c.fillStyle=f?o.cor:'#94a3b8';c.beginPath();c.arc(76,py(k)+(step-10)/2,16,0,7);c.fill();c.fillStyle='#fff';c.font='800 14px system-ui';c.textAlign='center';c.fillText(k+1,76,py(k)+(step-10)/2+5);c.textAlign='left';c.fillStyle=f?INK:MUT;c.font='800 14px system-ui';c.fillText(f?ET[k]:'?',106,py(k)+24);c.font='700 11.5px system-ui';c.fillStyle=MUT;c.fillText(f?o.DS[k]:'',106,py(k)+43);if(f&&o.des)o.des(c,k,404,py(k)+(step-10)/2,t);}if(o.rod){c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='center';c.fillText(o.rod,240,py(n)+14);}};
 const P=o.P.map((tx,j)=>({t:tx,d:c=>cena(c,[0,Math.ceil(n/2),n-1][j],0)}));
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':G.ord.filter(j=>j>=G.p).map(j=>`<button class="tool" data-e="${j}">${ET[j]}</button>`).join('');document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const j=+b.dataset.e;if(j!==G.p){G.err++;pt(-10,240,py(G.p)+28);acao(o.ER(j,G.p));return;}pt(Math.floor(180/n),240,py(j)+28);G.p++;$('info').textContent=`etapa ${Math.min(n,G.p+1)} de ${n}`;if(G.p<n){acao(`${ET[j]}: ${o.DS[j]}. ${o.prox||'Qual vem depois?'}`);ctrl();return;}pt(200-Math.floor(180/n)*n,240,280);G.fim=1;$('ctrl').innerHTML='';fimH(o.fim,o.hc);botao('Ver a explicação',()=>fimFase(S.fp,true,o.sint,o.perg));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.p,G.t);cad(c,o.cor);ET.forEach((e,j)=>linhaM(c,492,78+j*24,`${j+1}. ${j<G.p?(o.cad?o.cad[j]:e):'...'}`,'',ACC2));linhaM(c,492,90+n*24,'Fora de ordem',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese(o.hq,o.hops,()=>{G.fase='jogo';ctrl();acao(o.ini);}));}
/* ---------- ícones do tempo ---------- */
function ict(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 if(k==='terra'){c.fillStyle='#f97316';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.stroke();c.fillStyle='#fde047';[[-6,-6],[7,4],[-2,9]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();});}
 else if(k==='cel'){c.fillStyle='#bbf7d0';[[-8,-4],[8,6],[6,-10]].forEach(p=>{c.beginPath();c.ellipse(p[0],p[1],9,6,.5,0,7);c.fill();c.stroke();});}
 else if(k==='dino'){c.fillStyle='#65a30d';c.beginPath();c.moveTo(-26,6);c.quadraticCurveTo(-10,-6,4,-2);c.lineTo(14,-14);c.quadraticCurveTo(24,-16,24,-8);c.lineTo(14,-6);c.lineTo(10,4);c.quadraticCurveTo(4,10,-4,10);c.closePath();c.fill();c.stroke();c.fillRect(-6,8,4,12);c.fillRect(2,8,4,12);c.fillStyle=INK;c.beginPath();c.arc(19,-11,1.5,0,7);c.fill();}
 else if(k==='humano'){c.strokeStyle='#334155';c.lineWidth=3;c.lineCap='round';c.fillStyle='#fdba74';c.beginPath();c.arc(0,-16,6,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(0,-10);c.lineTo(0,6);c.moveTo(-10,-4);c.lineTo(10,-4);c.moveTo(0,6);c.lineTo(-7,20);c.moveTo(0,6);c.lineTo(7,20);c.stroke();}
 else if(k==='hoje'){c.fillStyle='#fff';c.beginPath();c.arc(0,0,18,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(0,-12);c.moveTo(0,0);c.lineTo(8,4);c.stroke();}
 else if(k==='amonite'){fos(c,'concha',0,0,1.2);}
 else if(k==='ptero'){c.fillStyle='#a16207';c.beginPath();c.moveTo(-28,-4);c.lineTo(0,2);c.lineTo(28,-4);c.lineTo(4,8);c.lineTo(-4,8);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(0,2);c.lineTo(10,-6);c.lineTo(20,-4);c.stroke();}
 else if(k==='piram'){c.fillStyle='#fcd34d';c.beginPath();c.moveTo(-24,14);c.lineTo(0,-16);c.lineTo(24,14);c.closePath();c.fill();c.stroke();}
 else if(k==='voce'){ict(c,'humano',0,0,1);c.fillStyle='#ec4899';c.beginPath();c.arc(14,-18,5,0,7);c.fill();}
 else if(k==='rocha'){rk(c,'granito',0,0,1);}
 c.restore();}
/* ---------- rochas e fósseis ---------- */
function rk(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';const R=RNG(k.length*7+3);
 const forma=()=>{c.beginPath();c.moveTo(-26,10);c.lineTo(-20,-12);c.lineTo(-2,-18);c.lineTo(20,-12);c.lineTo(26,8);c.lineTo(10,18);c.lineTo(-16,18);c.closePath();};
 const C={granito:'#e7d5c9',basalto:'#44403c',arenito:'#fcd34d',calcario:'#f5f5f4',marmore:'#fafafa',ardosia:'#64748b'};
 c.fillStyle=C[k]||'#a8a29e';forma();c.fill();c.save();forma();c.clip();
 if(k==='granito'){for(let i=0;i<40;i++){c.fillStyle=['#1f2937','#fda4af','#fff'][i%3];c.fillRect(-26+R()*52,-18+R()*36,3,3);}}
 if(k==='basalto'){for(let i=0;i<10;i++){c.fillStyle='#292524';c.beginPath();c.arc(-24+R()*48,-16+R()*32,2,0,7);c.fill();}}
 if(k==='arenito'){c.strokeStyle='#d97706';c.lineWidth=1.5;[-10,-2,6,14].forEach(v=>{c.beginPath();c.moveTo(-28,v);c.lineTo(28,v+2);c.stroke();});for(let i=0;i<30;i++){c.fillStyle='#b45309';c.fillRect(-26+R()*52,-18+R()*36,1.6,1.6);}}
 if(k==='calcario'){c.strokeStyle='#a8a29e';c.lineWidth=1.5;c.beginPath();c.arc(4,2,7,Math.PI,0);c.stroke();[-4,4,12].forEach(v=>{c.beginPath();c.moveTo(4,2);c.lineTo(v,-4);c.stroke();});}
 if(k==='marmore'){c.strokeStyle='#94a3b8';c.lineWidth=1.5;c.beginPath();c.moveTo(-24,-8);c.quadraticCurveTo(-4,4,8,-12);c.quadraticCurveTo(14,6,26,4);c.stroke();}
 if(k==='ardosia'){c.strokeStyle='#334155';c.lineWidth=1.5;[-12,-6,0,6,12].forEach(v=>{c.beginPath();c.moveTo(-28,v+6);c.lineTo(28,v-6);c.stroke();});}
 c.restore();c.strokeStyle='#334155';c.lineWidth=2;forma();c.stroke();c.restore();}
function fos(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#57534e';c.fillStyle='#d6d3d1';c.lineWidth=2;
 if(k==='concha'){c.beginPath();for(let a=0;a<14;a+=.2){const r=1.3*a;a?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(0,0);}c.stroke();}
 else if(k==='peixe'){c.beginPath();c.ellipse(0,0,18,8,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.stroke();for(let i=-10;i<=10;i+=5){c.beginPath();c.moveTo(i,-6);c.lineTo(i,6);c.stroke();}c.beginPath();c.moveTo(16,0);c.lineTo(26,-8);c.lineTo(26,8);c.closePath();c.stroke();}
 else if(k==='folha'){c.beginPath();c.moveTo(-20,10);c.lineTo(20,-10);c.stroke();for(let i=-14;i<=14;i+=6){c.beginPath();c.moveTo(i,-i/2);c.lineTo(i+4,-i/2-9);c.moveTo(i,-i/2);c.lineTo(i-4,-i/2+9);c.stroke();}}
 else if(k==='osso'){c.fillStyle='#f5f5f4';c.beginPath();c.roundRect(-16,-4,32,8,3);c.fill();c.stroke();[-16,16].forEach(v=>{c.beginPath();c.arc(v,-4,5,0,7);c.arc(v,4,5,0,7);c.fill();c.stroke();});}
 c.restore();}
/* ---------- Terra, navio, Lua ---------- */
function globo(c,x,y,r,op){op=op||{};c.save();c.fillStyle='#38bdf8';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.clip();c.fillStyle='#65a30d';[[-.3,-.2,.35,.25],[.35,.15,.25,.35],[-.1,.45,.2,.12]].forEach(e=>{c.beginPath();c.ellipse(x+e[0]*r,y+e[1]*r,e[2]*r,e[3]*r,.4,0,7);c.fill();});if(op.noite){c.fillStyle='rgba(15,23,42,.55)';c.fillRect(x,y-r,r,2*r);}c.restore();c.strokeStyle='#0369a1';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,7);c.stroke();}
function navio(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#7c2d12';c.beginPath();c.moveTo(-30,0);c.lineTo(30,0);c.lineTo(22,12);c.lineTo(-22,12);c.closePath();c.fill();c.strokeStyle='#334155';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-50);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(2,-48);c.lineTo(26,-8);c.lineTo(2,-8);c.closePath();c.fill();c.stroke();c.fillStyle='#dc2626';c.fillRect(0,-56,12,7);c.restore();}
function icoR(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 if(k==='navio'){c.fillStyle='#38bdf8';c.fillRect(-28,6,56,10);navio(c,0,6,.45);}
 else if(k==='eclipse'){c.fillStyle='#e5e7eb';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.stroke();c.fillStyle='rgba(127,29,29,.75)';c.beginPath();c.arc(-14,-4,20,0,7);c.save();c.clip();c.beginPath();c.arc(0,0,20,0,7);c.restore();c.fill();}
 else if(k==='estrela'){c.fillStyle='#facc15';[[0,-16],[-12,0],[12,-2],[0,14],[5,2]].forEach((p,j)=>{c.beginPath();c.arc(p[0],p[1],j===4?2:4,0,7);c.fill();});}
 else if(k==='foto'){globo(c,0,0,20,{});}
 else if(k==='plano'){c.fillStyle='#86efac';c.fillRect(-28,4,56,10);ict(c,'humano',0,-10,.6);}
 else if(k==='fala'){c.fillStyle='#fff';c.beginPath();c.roundRect(-24,-18,48,28,8);c.fill();c.stroke();c.beginPath();c.moveTo(-8,10);c.lineTo(-14,20);c.lineTo(0,10);c.fill();c.stroke();c.fillStyle=INK;c.font='800 14px system-ui';c.textAlign='center';c.fillText('!!',0,0);}
 else if(k==='mapa'){c.fillStyle='#fef3c7';c.fillRect(-24,-16,48,32);c.strokeRect(-24,-16,48,32);c.fillStyle='#65a30d';c.beginPath();c.ellipse(-6,0,10,7,0,0,7);c.fill();c.beginPath();c.ellipse(12,-4,6,8,0,0,7);c.fill();}
 else if(k==='volta'){globo(c,0,0,18,{});c.strokeStyle='#dc2626';c.lineWidth=3;c.beginPath();c.arc(0,0,24,-.3,5.2);c.stroke();c.fillStyle='#dc2626';c.beginPath();c.moveTo(24*Math.cos(5.2)+5,24*Math.sin(5.2));c.lineTo(24*Math.cos(5.2)-5,24*Math.sin(5.2)-2);c.lineTo(24*Math.cos(5.2),24*Math.sin(5.2)+6);c.fill();}
 else if(k==='sol'){c.fillStyle='#facc15';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.strokeStyle='#f59e0b';for(let a=0;a<8;a++){c.beginPath();c.moveTo(Math.cos(a*.785)*18,Math.sin(a*.785)*18);c.lineTo(Math.cos(a*.785)*24,Math.sin(a*.785)*24);c.stroke();}}
 c.restore();}
/* ---------- gnômon: modelo de equinócio a 16° sul ---------- */
var LAT=-16*Math.PI/180;
function solV(h){const H=(h-12)*15*Math.PI/180;return {e:-Math.sin(H),n:-Math.sin(LAT)*Math.cos(H),u:Math.cos(LAT)*Math.cos(H)};}
function sombra(h,alt){const s=solV(h);if(s.u<=0.02)return null;return {x:-s.e/s.u*alt,y:s.n/s.u*alt};}/* tela: x leste+, y sul+ (para baixo) */
function chao(c,x,y,r){c.fillStyle='#bbf7d0';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#16a34a';c.lineWidth=1.5;c.stroke();c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText('N',x,y-r+16);c.fillText('S',x,y+r-6);c.fillText('L',x+r-12,y+4);c.fillText('O',x-r+12,y+4);}
function gno(c,x,y,h,alt,cor){const s=sombra(h,alt);if(s){c.strokeStyle=cor||'rgba(30,41,59,.75)';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+s.x,y+s.y);c.stroke();}c.fillStyle='#7c2d12';c.beginPath();c.arc(x,y,6,0,7);c.fill();return s;}
/* declinação aproximada do Sol no dia d do ano (modelo do jogo) */
function decl(d){return 23.44*Math.sin((d-81)*2*Math.PI/365);}
/* sombra do meio-dia a 16 S: valor com sinal, positivo = aponta para o sul, em unidades da altura */
function sombraMD(d){const z=(-16)-decl(d);return Math.tan(Math.abs(z)*Math.PI/180)*(z<0?1:-1);}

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
 sint:'As sombras para o oeste eram de manhã, e a mais longa era a mais cedo. As sombras para o leste eram de tarde, e a mais longa era a do fim da tarde. As bem curtas eram perto do meio-dia. Direção e comprimento juntos dizem a hora: é assim que funciona um relógio de sol.',perg:'Uma sombra comprida para o leste: é cedo ou tarde?',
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
 sint:'A sombra muda de direção porque a Terra gira e o Sol muda de posição no céu. Ela é mais curta perto do meio-dia, quando o Sol está mais alto. A Terra leva cerca de um dia para dar uma volta em torno de si. E as estrelas parecem girar à noite pelo mesmo motivo. Esta semana mostrou a primeira parte da EF06CI14, a sombra ao longo do dia. Na próxima, a sombra ao longo do ano.',perg:'Se você medisse a sombra do meio-dia todo mês, ela seria sempre igual?',
 hq:'O Sol realmente gira em volta da Terra a cada dia?',hops:['Sim, todo dia','Não, a Terra é que gira','Só no verão'],hc:1});}
const _fimFase=fimFase;
fimFase=function(pts,ok,oque,perg,extra){let img='';try{const cv=$('cv');if(cv)img=`<img alt="Resultado da fase" src="${cv.toDataURL('image/png')}" style="display:block;width:100%;max-width:640px;margin:12px auto;border:1px solid var(--line);border-radius:10px">`;}catch(e){}
 _fimFase(pts,ok,oque,perg,(extra||'')+img);const el=document.querySelector('.card.res');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};
