/* ================= FASES ================= */
const FASES=[
 {nome:"Nível 1 · Células",ic:'01',obj:"Classificar seis células como animal, vegetal ou bactéria.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Procure núcleo, parede e cloroplastos."], ["3", "Classifique."]],ini:()=>f1()},
 {nome:"Nível 2 · Do coração ao corpo",ic:'02',obj:"Ordenar os níveis de organização do coração até o organismo.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense no que forma cada degrau."], ["3", "Escolha o próximo degrau."]],ini:()=>f2()},
 {nome:"Nível 3 · Sistema nervoso",ic:'03',obj:"Responder a quatro questões sobre estruturas e funções do sistema nervoso.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Leia a questão."], ["3", "Toque na resposta."]],ini:()=>f3()},
 {nome:"Nível 4 · A lente certa",ic:'04',obj:"Escolher a lente que corrige seis casos de defeito da visão.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Descubra o defeito."], ["3", "Escolha a lente."]],ini:()=>f4()},
 {nome:"Nível 5 · Tudo junto",ic:'05',obj:"Ligar os assuntos do bimestre em quatro questões.",passos:[["1", "Preveja quantos erros vai cometer."], ["2", "Pense em mais de um assunto."], ["3", "Toque na resposta."]],ini:()=>f5()}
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

/* ---------- corpo e órgãos ---------- */
function coracao(c,x,y,s,t){const b=1+.05*Math.sin(t*6);s*=b;c.fillStyle='#ef4444';c.strokeStyle='#991b1b';c.lineWidth=3;c.beginPath();c.moveTo(x,y+30*s);c.bezierCurveTo(x-48*s,y-2*s,x-30*s,y-42*s,x,y-18*s);c.bezierCurveTo(x+30*s,y-42*s,x+48*s,y-2*s,x,y+30*s);c.fill();c.stroke();c.strokeStyle='#1d4ed8';c.lineWidth=5*s;c.beginPath();c.moveTo(x-8*s,y-22*s);c.lineTo(x-12*s,y-40*s);c.stroke();c.strokeStyle='#b91c1c';c.beginPath();c.moveTo(x+6*s,y-22*s);c.quadraticCurveTo(x+10*s,y-44*s,x+24*s,y-40*s);c.stroke();}
function estomago(c,x,y,s){c.fillStyle='#f9a8d4';c.strokeStyle='#be185d';c.lineWidth=3;c.beginPath();c.moveTo(x-10*s,y-36*s);c.bezierCurveTo(x+40*s,y-40*s,x+44*s,y+20*s,x+10*s,y+30*s);c.bezierCurveTo(x-20*s,y+38*s,x-40*s,y+20*s,x-30*s,y+6*s);c.bezierCurveTo(x-10*s,y+14*s,x+10*s,y,x-4*s,y-24*s);c.closePath();c.fill();c.stroke();c.strokeStyle='rgba(190,24,93,.4)';c.lineWidth=2;for(let k=0;k<4;k++){c.beginPath();c.arc(x+6*s,y+4*s,(10+k*6)*s,.3,2.4);c.stroke();}}
function corpo(c,x,y,s,F,t){F=F||{};c.save();c.fillStyle='rgba(254,226,226,.55)';c.strokeStyle='#64748b';c.lineWidth=2.5;c.beginPath();c.arc(x,y-150*s,30*s,0,7);c.fill();c.stroke();c.beginPath();c.roundRect(x-52*s,y-112*s,104*s,180*s,30*s);c.fill();c.stroke();[[-1],[1]].forEach(([d])=>{c.beginPath();c.roundRect(x+d*62*s-12*s,y-104*s,24*s,150*s,12*s);c.fill();c.stroke();c.beginPath();c.roundRect(x+d*22*s-14*s,y+62*s,28*s,130*s,14*s);c.fill();c.stroke();});
 if(F.art||F.vei){[['art','#dc2626',-4],['vei','#2563eb',4]].forEach(([k,cor,o])=>{if(!F[k])return;c.strokeStyle=cor;c.lineWidth=3;[[x+o*s,y-60*s,x+o*s-62*s,y+40*s],[x+o*s,y-60*s,x+o*s+62*s,y+40*s],[x+o*s,y-60*s,x+o*s-22*s,y+180*s],[x+o*s,y-60*s,x+o*s+22*s,y+180*s],[x+o*s,y-60*s,x+o*s,y-150*s]].forEach(l=>{c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke();});});}
 if(F.pul){c.fillStyle='rgba(251,113,133,.8)';c.strokeStyle='#be123c';c.lineWidth=2;[-1,1].forEach(d=>{c.beginPath();c.ellipse(x+d*26*s,y-68*s,20*s,34*s,0,0,7);c.fill();c.stroke();});}
 if(F.tra){c.strokeStyle='#0ea5e9';c.lineWidth=6*s;c.beginPath();c.moveTo(x-3*s,y-136*s);c.lineTo(x-3*s,y-98*s);c.stroke();}
 if(F.nar){c.fillStyle='#0ea5e9';c.beginPath();c.arc(x,y-150*s,6*s,0,7);c.fill();}
 if(F.boc){c.fillStyle='#e11d48';c.beginPath();c.ellipse(x,y-136*s,9*s,4*s,0,0,7);c.fill();}
 if(F.eso){c.strokeStyle='#db2777';c.lineWidth=4*s;c.beginPath();c.moveTo(x+4*s,y-132*s);c.lineTo(x+6*s,y-30*s);c.stroke();}
 if(F.fig){c.fillStyle='#92400e';c.beginPath();c.moveTo(x-46*s,y-36*s);c.lineTo(x+6*s,y-40*s);c.lineTo(x-30*s,y-6*s);c.closePath();c.fill();}
 if(F.est)estomago(c,x+18*s,y-20*s,.55*s);
 if(F.int){c.strokeStyle='#f472b6';c.lineWidth=5*s;c.beginPath();for(let k=0;k<=60;k++){const a=k*.42,r=(6+k*.4)*s;const px=x+Math.cos(a)*r,py=y+30*s+Math.sin(a)*r*.7;k?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
 if(F.ing){c.strokeStyle='#a16207';c.lineWidth=8*s;c.beginPath();c.moveTo(x-42*s,y+62*s);c.lineTo(x-42*s,y+2*s);c.lineTo(x+42*s,y+2*s);c.lineTo(x+42*s,y+62*s);c.stroke();}
 if(F.cor)coracao(c,x+12*s,y-60*s,.42*s,t);
 c.restore();}
function planta(c,x,y,s,t){c.strokeStyle='#a16207';c.lineWidth=3;[[-30,40],[0,50],[26,44],[-14,56]].forEach(r=>{c.beginPath();c.moveTo(x,y+100*s);c.quadraticCurveTo(x+r[0]*s*.5,y+(100+r[1]*.6)*s,x+r[0]*s,y+(100+r[1])*s);c.stroke();});c.strokeStyle='#15803d';c.lineWidth=6*s;c.beginPath();c.moveTo(x,y+100*s);c.lineTo(x,y-110*s);c.stroke();[[-1,-80],[1,-40],[-1,0],[1,40]].forEach(([d,h])=>{c.save();c.translate(x,y+h*s);c.rotate(d*.7+Math.sin(t+h)*.05);c.fillStyle='#4ade80';c.strokeStyle='#15803d';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*30*s,-24*s,d*64*s,0);c.quadraticCurveTo(d*30*s,22*s,0,0);c.fill();c.stroke();c.restore();});}
function folhaG(c,x,y,s){c.fillStyle='#4ade80';c.strokeStyle='#15803d';c.lineWidth=3;c.beginPath();c.moveTo(x,y-120*s);c.quadraticCurveTo(x+110*s,y-20*s,x,y+120*s);c.quadraticCurveTo(x-110*s,y-20*s,x,y-120*s);c.fill();c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(x,y-110*s);c.lineTo(x,y+120*s);c.stroke();for(let k=-3;k<=3;k++){[-1,1].forEach(d=>{c.beginPath();c.moveTo(x,y+k*28*s);c.lineTo(x+d*50*s,y+k*28*s-26*s);c.stroke();});}}
function tecido(c,tipo,x,y,t){c.save();c.beginPath();c.roundRect(x-150,y-120,300,240,20);c.clip();c.fillStyle='#fff';c.fillRect(x-150,y-120,300,240);for(let r=-4;r<=4;r++)for(let k=-3;k<=3;k++){if(tipo==='veg')cel(c,'vegetal',x+k*64+(r%2?32:0),y+r*46,.48,t);else cel(c,'muscular',x+k*92+(r%2?46:0),y+r*26,.55,t);}c.restore();c.strokeStyle='#64748b';c.lineWidth=3;c.beginPath();c.roundRect(x-150,y-120,300,240,20);c.stroke();}
function pic(c,p,x,y,t){if(p==='org_h')corpo(c,x,y,1,{},t);else if(p==='sis_dig')corpo(c,x,y,1,{boc:1,eso:1,est:1,fig:1,int:1,ing:1},t);else if(p==='sis_card')corpo(c,x,y,1,{cor:1,art:1,vei:1},t);else if(p==='org_est')estomago(c,x,y,2.6);else if(p==='org_cor')coracao(c,x,y,2.6,t);else if(p==='tec_mus')tecido(c,'mus',x,y,t);else if(p==='cel_mus')cel(c,'muscular',x,y,1.6,t);else if(p==='planta')planta(c,x,y,1,t);else if(p==='org_folha')folhaG(c,x,y,1);else if(p==='tec_folha')tecido(c,'veg',x,y,t);else if(p==='cel_veg')cel(c,'vegetal',x,y,1.6,t);}

function ico3(c,k,x,y,t){c.save();if(k==='est')estomago(c,x,y,.85);else if(k==='sang'){for(let q=0;q<7;q++){c.fillStyle='#dc2626';c.beginPath();c.ellipse(x-28+(q*19)%56,y-18+Math.floor(q/3)*18,9,7,0,0,7);c.fill();}c.fillStyle='#f8fafc';c.strokeStyle='#94a3b8';c.lineWidth=1.5;c.beginPath();c.arc(x+18,y+16,8,0,7);c.fill();c.stroke();}else if(k==='dig')corpo(c,x,y+10,.2,{boc:1,eso:1,est:1,fig:1,int:1,ing:1},t);else if(k==='folha')ico2(c,'folha',x,y,t);else if(k==='card')corpo(c,x,y+10,.2,{cor:1,art:1,vei:1},t);else if(k==='mus'){for(let r=-1;r<=1;r++)cel(c,'muscular',x+(r?10:-6),y+r*16,.36,t);}c.restore();}
/* ---------- sistema nervoso: desenhos ---------- */
function cerebroL(c,x,y,s,t,op){op=op||{};c.save();const H=op.hi||'';
 c.fillStyle=H==='tronco'?'#fde68a':'#fcd9b6';c.strokeStyle='#b45309';c.lineWidth=3;c.beginPath();c.roundRect(x+12*s,y+70*s,34*s,130*s,16*s);c.fill();c.stroke();
 c.fillStyle=H==='cerebelo'?'#fde68a':'#f9a8d4';c.strokeStyle='#be185d';c.beginPath();c.ellipse(x+88*s,y+100*s,60*s,38*s,0,0,7);c.fill();c.stroke();c.strokeStyle='rgba(190,24,93,.45)';c.lineWidth=2;for(let k=-2;k<=2;k++){c.beginPath();c.ellipse(x+88*s,y+100*s+k*9*s,52*s-Math.abs(k)*8*s,4*s,0,0,7);c.stroke();}
 c.fillStyle=H==='cerebro'?'#fde68a':'#fbcfe8';c.strokeStyle='#be185d';c.lineWidth=3;c.beginPath();c.ellipse(x,y,150*s,104*s,0,0,7);c.fill();c.stroke();c.strokeStyle='rgba(190,24,93,.45)';c.lineWidth=2.5;for(let k=0;k<9;k++){c.beginPath();const a=-2.6+k*.55;c.moveTo(x+Math.cos(a)*40*s,y+Math.sin(a)*30*s);c.quadraticCurveTo(x+Math.cos(a+.2)*90*s,y+Math.sin(a+.3)*70*s,x+Math.cos(a)*138*s,y+Math.sin(a)*94*s);c.stroke();}
 if(op.lab){c.font='800 13px system-ui';c.textAlign='center';[['cérebro',x-30*s,y-10*s],['cerebelo',x+92*s,y+150*s],['tronco encefálico',x-60*s,y+180*s]].forEach(l=>{const w=c.measureText(l[0]).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(l[1]-w/2-8,l[2]-15,w+16,22,8);c.fill();c.fillStyle=INK;c.fillText(l[0],l[1],l[2]);});c.strokeStyle='#64748b';c.lineWidth=1.5;c.beginPath();c.moveTo(x-10*s,y+176*s);c.lineTo(x+14*s,y+160*s);c.stroke();}
 c.restore();}
function sisNerv(c,x,y,s,t,op){op=op||{};const L=op.les,sel=op.sel||{},cor=k=>sel[k]?'#dc2626':'#eab308';corpo(c,x,y,s,{},t);c.save();
 const zona=(k,path)=>{if(sel[k]){c.fillStyle='rgba(220,38,38,.18)';c.beginPath();path();c.fill();}};
 zona('bracos',()=>{c.roundRect(x-74*s,y-104*s,24*s,150*s,12*s);c.roundRect(x+50*s,y-104*s,24*s,150*s,12*s);});zona('pernas',()=>{c.roundRect(x-36*s,y+62*s,28*s,130*s,14*s);c.roundRect(x+8*s,y+62*s,28*s,130*s,14*s);});zona('tronco',()=>c.roundRect(x-52*s,y-112*s,104*s,180*s,30*s));zona('cabeca',()=>c.arc(x,y-150*s,30*s,0,7));
 c.fillStyle='#f9a8d4';c.strokeStyle='#be185d';c.lineWidth=2;c.beginPath();c.ellipse(x,y-156*s,22*s,16*s,0,0,7);c.fill();c.stroke();
 c.strokeStyle='#eab308';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(x,y-140*s);c.lineTo(x,y+40*s);c.stroke();
 c.lineWidth=2.5*s;[[-1],[1]].forEach(([d])=>{c.strokeStyle=L==='braco'&&d<0?'#94a3b8':'#eab308';c.beginPath();c.moveTo(x,y-96*s);c.lineTo(x+d*62*s,y-80*s);c.lineTo(x+d*62*s,y+44*s);c.stroke();c.strokeStyle='#eab308';c.beginPath();c.moveTo(x,y+36*s);c.lineTo(x+d*22*s,y+70*s);c.lineTo(x+d*22*s,y+188*s);c.stroke();[[-60],[-20],[10]].forEach(([h])=>{c.beginPath();c.moveTo(x,y+h*s);c.lineTo(x+d*44*s,y+(h+16)*s);c.stroke();});});
 if(L){const ly={pescoco:-128,costas:-10,braco:-82}[L],lx=L==='braco'?x-62*s:x;c.strokeStyle='#dc2626';c.lineWidth=4;c.beginPath();c.moveTo(lx-12,y+ly*s-8);c.lineTo(lx+12,y+ly*s+8);c.moveTo(lx+12,y+ly*s-8);c.lineTo(lx-12,y+ly*s+8);c.stroke();}
 c.restore();}
function ico6(c,k,x,y,t){c.save();c.lineWidth=2.5;c.strokeStyle='#475569';if(k==='panela'){c.fillStyle='#94a3b8';c.beginPath();c.roundRect(x-26,y-6,52,26,6);c.fill();c.stroke();c.beginPath();c.moveTo(x+26,y);c.lineTo(x+44,y-6);c.stroke();vaporS(c,x,y-12,t);}else if(k==='olho'){c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,30,16,0,0,7);c.fill();c.stroke();c.fillStyle='#7c3aed';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(x,y,4,0,7);c.fill();const u=(t*.8)%1;c.fillStyle='#a16207';c.beginPath();c.arc(x+44-u*20,y-20+u*10,4,0,7);c.fill();}else if(k==='lapis'){c.save();c.translate(x,y);c.rotate(-.6);c.fillStyle='#facc15';c.fillRect(-30,-5,50,10);c.strokeRect(-30,-5,50,10);c.fillStyle='#f5c9a8';c.beginPath();c.moveTo(20,-5);c.lineTo(32,0);c.lineTo(20,5);c.fill();c.restore();}else if(k==='bola'){c.fillStyle='#fff';c.beginPath();c.arc(x,y,22,0,7);c.fill();c.stroke();c.fillStyle='#111';c.beginPath();for(let q=0;q<5;q++){const a=q*1.2566-1.57;c.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);}c.fill();}else if(k==='joelho'){c.strokeStyle='#9a3412';c.fillStyle='#f5c9a8';c.lineWidth=12;c.lineCap='round';c.beginPath();c.moveTo(x-34,y-14);c.lineTo(x-2,y);c.lineTo(x+10+Math.sin(t*4)*6,y+30);c.stroke();c.lineWidth=3;c.strokeStyle='#475569';c.beginPath();c.moveTo(x+22,y-26);c.lineTo(x+4,y-6);c.stroke();c.fillStyle='#64748b';c.fillRect(x+16,y-34,14,9);}else if(k==='mao'){ico2(c,'pele',x,y,t);}c.restore();}
function vaporS(c,x,y,t){c.strokeStyle='rgba(100,116,139,.6)';c.lineWidth=2;for(let q=-1;q<2;q++){c.beginPath();for(let s=0;s<=10;s++){const yy=y-s*3,xx=x+q*14+Math.sin(s*.7+t*3+q)*4;s?c.lineTo(xx,yy):c.moveTo(xx,yy);}c.stroke();}}
function olhoF(c,x,y,s,off,lens,ls,t){const R=110*s,cx=x-R+46*s,rx=x+R-4*s,fx=rx+off*s;c.save();c.fillStyle='#fff';c.strokeStyle='#64748b';c.lineWidth=Math.max(2,3*s);c.beginPath();c.arc(x,y,R,0,7);c.fill();c.stroke();c.strokeStyle='#f472b6';c.lineWidth=6*s;c.beginPath();c.arc(x,y,R-5*s,-1.1,1.1);c.stroke();c.fillStyle='rgba(224,242,254,.9)';c.strokeStyle='#0369a1';c.lineWidth=2;c.beginPath();c.ellipse(cx,y,12*s,32*s,0,0,7);c.fill();c.stroke();
 const gx=x-R-60*s;if(lens){c.fillStyle='rgba(186,230,253,.7)';c.strokeStyle='#0284c7';c.lineWidth=2;const w=(6+ls*.15)*s,h=46*s;c.beginPath();if(lens==='conv'){c.ellipse(gx,y,w,h,0,0,7);}else{c.moveTo(gx-w,y-h);c.lineTo(gx+w,y-h);c.quadraticCurveTo(gx,y,gx+w,y+h);c.lineTo(gx-w,y+h);c.quadraticCurveTo(gx,y,gx-w,y-h);}c.fill();c.stroke();}
 [-32,-16,16,32].forEach(o=>{c.strokeStyle=o<0?'rgba(234,179,8,.95)':'rgba(56,189,248,.95)';c.lineWidth=Math.max(1.5,2*s);const oc=lens?o*(1+(lens==='div'?1:-1)*ls*.006):o;c.beginPath();c.moveTo(x-R-110*s,y+o*s);if(lens){c.lineTo(gx,y+o*s);}c.lineTo(cx,y+oc*s);const ex=rx,ey=y+oc*s+(ex-cx)*(-oc*s)/(fx-cx);c.lineTo(ex,ey);c.stroke();});
 c.fillStyle='#dc2626';c.beginPath();c.arc(fx,y,4*s+1,0,7);c.fill();const sp=Math.abs(off)*s*.45;if(sp>1.5){c.strokeStyle='rgba(220,38,38,.5)';c.lineWidth=5*s;c.beginPath();c.moveTo(rx,y-sp);c.lineTo(rx,y+sp);c.stroke();}c.restore();}

function ico8(c,k,x,y,t){c.save();if(k==='lousa'){c.fillStyle='#14532d';c.fillRect(x-34,y-22,68,40);c.save();c.filter='blur(2px)';c.fillStyle='#fff';c.font='800 13px system-ui';c.textAlign='center';c.fillText('ABC',x,y+4);c.restore();}else if(k==='bula'){c.fillStyle='#fff';c.strokeStyle='#64748b';c.lineWidth=2;c.beginPath();c.roundRect(x-22,y-26,44,52,4);c.fill();c.stroke();c.save();c.filter='blur(1.5px)';c.fillStyle='#334155';for(let q=0;q<6;q++)c.fillRect(x-16,y-18+q*7,32,3);c.restore();}else if(k==='cornea'){c.fillStyle='rgba(186,230,253,.8)';c.strokeStyle='#0284c7';c.lineWidth=3;c.beginPath();c.ellipse(x,y,32,18,.3,0,7);c.fill();c.stroke();}else olhoF(c,x+16,y+2,.3,k,0,0,t);c.restore();}

const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
fimH=(msg)=>acao(`${msg} ${prevT()}`);
const HQ='Quantos erros você acha que vai cometer neste nível?';

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Células',fita:'Animal, vegetal ou bactéria?',bg:['#f9a8d4','#86efac'],cor:['#be185d','#16a34a','#0284c7'],lab:['animal','vegetal','bactéria'],cd:['animal','vegetal','bactéria'],bt:['Animal','Vegetal','Bactéria'],dica:'procure núcleo, parede celular e cloroplastos',des:(c,k,x,y,t)=>cel(c,k,x,y,k==='bacteria'?.58:k==='muscular'?.62:.85,t),
 IT:[['Folha de elódea','elodea',1,'Parede e cloroplastos: vegetal.'],['Hemácia','hemacia',0,'Célula do sangue humano: animal. Perde o núcleo ao amadurecer.'],['Bactéria','bacteria',2,'Sem núcleo: bactéria.'],['Fibra muscular','muscular',0,'Célula muscular: animal.'],['Cebola','cebola',1,'Parede celular, mesmo sem cloroplastos: vegetal.'],['Bochecha','boca',0,'Núcleo e sem parede: animal.']],
 P:['Desafio do 2º bimestre. Primeira parada: as células, das semanas 11 e 12.','Antes de cada nível você vai prever quantos erros vai cometer. No fim do nível, o jogo compara a previsão com o resultado.','São seis células. Classifique cada uma nos botões. Resposta errada perde pontos.'],
 erro:'Procure as pistas: núcleo, parede celular, cloroplastos.',ini:'Primeira célula: folha de elódea. Animal, vegetal ou bactéria?',fim:'Seis células classificadas.',
 sint:'Elódea e cebola são células vegetais: têm parede celular. Hemácia, fibra muscular e bochecha são animais. A bactéria não tem núcleo. A hemácia é a pegadinha: é animal, mas perde o núcleo ao amadurecer. Essa foi a habilidade EF06CI05, das semanas 11 e 12. Se você errou aqui, vale rejogar a semana 12.',perg:'Que estrutura você procurou primeiro para decidir?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 2 ---------- */
function f2(){ordem({tit:'Nível 2 · Do coração ao corpo',fita:'Monte a escada do coração',cor:'#dc2626',bg:['#fca5a5','#c4b5fd'],ET:['Célula muscular do coração','Tecido muscular','Coração','Sistema cardiovascular','Organismo'],DS:['a unidade que se contrai','células parecidas juntas','órgão formado por tecidos','coração, artérias e veias','a pessoa inteira'],cad:['célula','tecido','órgão','sistema','organismo'],
 ER:(j,p)=>j>p?'Esse degrau é grande demais para agora. O que se forma a partir do degrau anterior?':'Esse degrau já ficou para trás.',
 P:['Segunda parada: os níveis de organização, das semanas 13 e 14.','Você vai montar a escada do coração, da menor unidade até o organismo inteiro.','São cinco degraus. Escolha nos botões o próximo degrau. Fora de ordem perde pontos.'],
 ini:'Qual é o primeiro degrau, o menor?',fim:'A escada do coração está completa.',rod:'célula, tecido, órgão, sistema, organismo',
 sint:'A célula muscular do coração forma o tecido muscular, que, com outros tecidos, forma o coração. O coração, com artérias e veias, forma o sistema cardiovascular, que trabalha junto com os outros sistemas no organismo. Essa foi a habilidade EF06CI06, das semanas 13 e 14. Se você errou aqui, vale rejogar a semana 13.',perg:'Que outro sistema depende do sistema cardiovascular?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Sistema nervoso',fita:'Estruturas e funções',cor:'#ca8a04',bg:['#fde68a','#f9a8d4'],des:(c,k,x,y,t)=>k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):k==='neu'?cel(c,'neuronio',x-6,y,.62,t):ico6(c,k,x,y,t),
 Q:[{d:'cer',q:'Qual parte do encéfalo cuida do equilíbrio?',ops:['O cérebro','O tronco encefálico','O cerebelo'],c:2,ok:'O cerebelo cuida do equilíbrio e da coordenação.',cad:'Equilíbrio',val:'cerebelo'},
  {d:'neu',q:'Em que ordem o impulso percorre o neurônio?',ops:['Dendritos, corpo, axônio','Axônio, corpo, dendritos','Corpo, dendritos, axônio'],c:0,ok:'Entra pelos dendritos e sai pelas terminações do axônio.',cad:'Neurônio',val:'dendrito ao axônio'},
  {d:'panela',q:'Na panela quente, quem manda a ordem de tirar a mão?',ops:['O cérebro, depois de pensar','A medula espinal','O próprio músculo'],c:1,ok:'É um reflexo: a medula responde.',cad:'Reflexo',val:'medula'},
  {d:'olho',q:'Um nervo leva a mensagem dos sentidos. Quem cria a sensação?',ops:['O cérebro','O órgão dos sentidos','O nervo'],c:0,ok:'Quem sente é o cérebro.',cad:'Sensação',val:'cérebro'}],
 P:['Terceira parada: o sistema nervoso, das semanas 15, 16 e 17.','Lembre: encéfalo e medula formam a central; os nervos levam as mensagens; reflexos passam pela medula; quem interpreta é o cérebro.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na melhor resposta.',fim:'Quatro questões respondidas.',
 sint:'O cerebelo cuida do equilíbrio. O impulso entra pelos dendritos, passa pelo corpo celular e sai pelo axônio. Na panela quente, a medula responde num reflexo. E quem cria as sensações é o cérebro. Essa foi a habilidade EF06CI07, das semanas 15 a 17. Se você errou aqui, vale rejogar a semana 16.',perg:'Que questão deste nível foi a mais difícil para você?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · A lente certa',fita:'Que lente corrige?',bg:['#93c5fd','#c4b5fd'],cor:['#0284c7','#ea580c','#7c3aed'],lab:['divergente','convergente','cilíndrica'],cd:['divergente','convergente','cilíndrica'],bt:['Divergente','Convergente','Cilíndrica'],dica:'primeiro descubra o defeito, depois a lente',des:(c,k,x,y,t)=>ico8(c,k,x,y,t),
 IT:[['Foco antes da retina',-60,0,'Miopia: lente divergente.','Foco antes'],['Avó não lê a bula','bula',1,'Vista cansada: lente convergente.'],['Córnea irregular','cornea',2,'Astigmatismo: lente cilíndrica.'],['Não vê a lousa','lousa',0,'Vê mal de longe: miopia, lente divergente.'],['Foco atrás da retina',55,1,'Hipermetropia: lente convergente.','Foco atrás'],['Foco bem antes',-80,0,'Miopia forte: divergente mais forte.','Foco bem antes']],
 P:['Quarta parada: a visão e as lentes, das semanas 18 e 19.','Miopia pede lente divergente. Hipermetropia e vista cansada pedem convergente. Astigmatismo pede cilíndrica.','São seis casos. Escolha a lente nos botões. Resposta errada perde pontos.'],
 erro:'Descubra o defeito primeiro: foco antes, foco depois ou córnea irregular?',ini:'Primeiro caso: o foco cai antes da retina. Que lente?',fim:'Seis lentes escolhidas.',
 sint:'Os focos antes da retina e quem não vê a lousa têm miopia: lente divergente. A avó que não lê a bula e o foco atrás da retina pedem lente convergente. A córnea irregular pede lente cilíndrica. Essa foi a habilidade EF06CI08, das semanas 18 e 19. Se você errou aqui, vale rejogar a semana 19.',perg:'Explique para um colega a diferença entre miopia e vista cansada.',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · Tudo junto',fita:'Ligue os assuntos do bimestre',cor:'#7c3aed',bg:['#c4b5fd','#86efac'],des:(c,k,x,y,t)=>k==='corpo'?corpo(c,x,y+14,.32,{cor:1,pul:1,est:1,int:1,art:1,vei:1},t):k==='cer'?cerebroL(c,x-12,y-14,.3,t,{}):k==='olho'?ico6(c,'olho',x,y,t):cel(c,k,x,y,.8,t),
 Q:[{d:'neuronio',q:'O neurônio e a hemácia são células muito diferentes. O que explica a diferença?',ops:['A forma combina com a função','Um é vivo e o outro não','Um tem membrana e o outro não'],c:0,ok:'Cada célula tem a forma do trabalho que faz.',cad:'Células',val:'forma e função'},
  {d:'corpo',q:'Na corrida, quem avisa o coração e os pulmões para acelerarem?',ops:['O estômago','O sistema nervoso','Os ossos'],c:1,ok:'O sistema nervoso coordena os outros sistemas.',cad:'Coordenação',val:'nervoso'},
  {d:'olho',q:'Ler a lousa envolve que níveis de organização?',ops:['Só a célula da retina, sozinha','Só o olho, sem ajuda do cérebro','Células, órgãos e sistemas'],c:2,ok:'Células da retina, o olho e o sistema nervoso trabalham juntos.',cad:'Ler a lousa',val:'tudo junto'},
  {d:'cer',q:'Por que o encéfalo precisa de sangue o tempo todo?',ops:['Precisa de oxigênio e nutrientes','Para ficar mais vermelho e quente','Para pensar mais alto que os outros'],c:0,ok:'Os neurônios são células e dependem do sangue.',cad:'Encéfalo',val:'oxigênio'}],
 P:['Última parada: juntar os assuntos. Célula, níveis de organização, sistema nervoso e visão são partes de uma mesma história.','Em cada questão, pense em mais de um assunto ao mesmo tempo.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na melhor resposta.',fim:'Quatro ligações feitas.',
 sint:'A forma de cada célula combina com sua função. O sistema nervoso coordena o coração e a respiração. Ler a lousa junta células da retina, o olho e o sistema nervoso. E o encéfalo depende do sangue porque é feito de células que precisam de oxigênio e nutrientes. Você terminou o 2º bimestre: da célula até a visão. Compare suas cinco previsões com os erros: é o melhor guia para saber o que rever. No próximo bimestre, a trilha segue com o corpo em movimento: ossos, músculos e articulações.',perg:'Em qual dos cinco níveis sua previsão ficou mais longe do resultado? O que isso diz sobre o que rever?',
 hq:HQ,hops:PRV,hc:-1});}
const _fimFase=fimFase;
fimFase=function(pts,ok,oque,perg,extra){let img='';try{const cv=$('cv');if(cv)img=`<img alt="Resultado da fase" src="${cv.toDataURL('image/png')}" style="display:block;width:100%;max-width:640px;margin:12px auto;border:1px solid var(--line);border-radius:10px">`;}catch(e){}
 _fimFase(pts,ok,oque,perg,(extra||'')+img);const el=document.querySelector('.card.res');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};
