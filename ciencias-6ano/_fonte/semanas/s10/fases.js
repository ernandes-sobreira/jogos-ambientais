/* ================= FASES ================= */
const FASES=[
 {nome:'Nível 1 · Misturas',ic:'01',obj:'Classificar seis misturas em homogêneas ou heterogêneas.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Observe a mistura em destaque.'],['3','Classifique.']],ini:()=>f1()},
 {nome:'Nível 2 · O método certo',ic:'02',obj:'Escolher o método de separação adequado para quatro misturas.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Veja o que precisa ser separado.'],['3','Escolha o método.']],ini:()=>f2()},
 {nome:'Nível 3 · Três materiais, um só pote',ic:'03',obj:'Separar ferro, areia e sal misturados, escolhendo as etapas na ordem certa.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Pense em uma propriedade de cada material.'],['3','Escolha a próxima etapa.']],ini:()=>f3()},
 {nome:'Nível 4 · Física ou química?',ic:'04',obj:'Decidir, em seis cenas, se houve mudança física ou transformação química.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Pergunte se surgiu uma substância nova.'],['3','Classifique.']],ini:()=>f4()},
 {nome:'Nível 5 · Materiais e decisões',ic:'05',obj:'Responder a quatro questões sobre materiais sintéticos, medicamentos e plásticos.',passos:[['1','Preveja quantos erros vai cometer.'],['2','Leia a questão com calma.'],['3','Toque na melhor resposta.']],ini:()=>f5()}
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

function ico(c,k,x,y,t,s){c.save();c.translate(x,y);c.scale(s||1,s||1);c.lineWidth=2.5;c.strokeStyle='#475569';t=t||0;
 const R=(x,y,w,h,f,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r==null?4:r);c.fill();c.stroke();},O=(x,y,r,f,st)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(st)c.stroke();},E=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill();},FL=(x,y,s)=>{s*=1+.08*Math.sin(t*9);c.fillStyle='#f97316';c.beginPath();c.moveTo(x,y-24*s);c.quadraticCurveTo(x+15*s,y-4*s,x,y+4*s);c.quadraticCurveTo(x-15*s,y-4*s,x,y-24*s);c.fill();O(x,y-3*s,4*s,'#fde047');},BB=(x0,y0,w,h,n)=>{for(let q=0;q<n;q++){const u=(t*.7+q/n)%1;c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='#38bdf8';c.lineWidth=1.5;c.beginPath();c.arc(x0+((q*37)%w),y0-u*h,3,0,7);c.fill();c.stroke();}c.strokeStyle='#475569';c.lineWidth=2.5;};
 switch(k){
 case 'gelo':E(0,20,34,7,'#7dd3fc');R(-16,-18,32,32,'#e0f2fe',6);break;
 case 'rasga':c.save();c.rotate(-.12);R(-32,-24,26,46,'#fff',2);c.restore();c.save();c.rotate(.14);R(6,-22,26,46,'#fff',2);c.restore();break;
 case 'fogo':R(-22,-2,44,26,'#fff',2);E(10,22,14,5,'#57534e');FL(-4,0,1.3);break;
 case 'prego':c.strokeStyle='#64748b';c.lineWidth=7;c.beginPath();c.moveTo(-30,14);c.lineTo(26,-14);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(22,-20);c.lineTo(30,-8);c.stroke();[[-16,7],[-2,0],[10,-6],[-24,11]].forEach(p=>O(p[0],p[1],4.5,'#c2410c'));break;
 case 'lata':c.fillStyle='#cbd5e1';c.beginPath();c.moveTo(-18,-24);c.lineTo(16,-22);c.lineTo(8,-2);c.lineTo(18,24);c.lineTo(-16,22);c.lineTo(-8,0);c.closePath();c.fill();c.stroke();break;
 case 'bolo':R(-30,-2,60,24,'#b45309',6);R(-30,-14,60,14,'#fde68a',6);O(0,-18,4,'#dc2626');break;
 case 'ferve':FL(0,34,.9);R(-28,-6,56,30,'#94a3b8',5);E(0,-6,26,5,'#bae6fd');BB(-18,-8,36,22,5);break;
 case 'eferv':R(-20,-26,40,52,'#e0f2fe',5);c.fillStyle='rgba(56,189,248,.45)';c.fillRect(-18,-10,36,34);E(0,18,9,4,'#fff');BB(-12,14,24,24,6);break;
 case 'maca':O(0,2,24,'#fef3c7',1);O(-8,-2,7,'#a16207');O(8,6,8,'#a16207');O(2,-10,5,'#b45309');c.fillStyle='#166534';c.fillRect(-2,-30,4,8);break;
 case 'tinta':O(-13,0,17,'#3b82f6');O(13,0,17,'#facc15');E(0,0,8,14,'#22c55e');break;
 case 'vela':E(0,26,20,5,'#e7e5e4');R(-8,-4,16,30,'#fef9c3',3);FL(0,-8,1);break;
 case 'lamp':O(0,-6,20,'#fde047',1);R(-8,12,16,14,'#94a3b8',3);break;
 case 'mant':R(-30,10,60,10,'#334155',3);E(0,8,22,5,'#fde047');R(-12,-10,24,16,'#fde047',4);break;
 case 'fosf':c.strokeStyle='#a16207';c.lineWidth=6;c.beginPath();c.moveTo(-26,22);c.lineTo(14,-8);c.stroke();c.strokeStyle='#475569';c.lineWidth=2.5;O(16,-10,6,'#1c1917');FL(16,-14,1.1);break;
 case 'ovo':R(26,0,26,7,'#334155',3);O(0,4,28,'#334155',1);O(0,4,19,'#fff');O(2,4,7,'#f59e0b');break;}
 c.restore();}

const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
function mini(c,k,x,y){c.save();c.translate(x,y);c.lineWidth=2.5;c.strokeStyle='#475569';const rn=RNG(k.length*7);
 if(k==='granito'){c.fillStyle='#d6d3d1';c.beginPath();c.moveTo(-32,26);c.lineTo(-26,-14);c.lineTo(2,-28);c.lineTo(32,-8);c.lineTo(28,26);c.closePath();c.fill();c.stroke();for(let q=0;q<16;q++){c.fillStyle=['#1c1917','#fca5a5','#f8fafc'][q%3];c.beginPath();c.arc(-20+rn()*42,-12+rn()*32,3.5,0,7);c.fill();}c.restore();return;}
 c.fillStyle='rgba(125,211,252,.55)';c.fillRect(-24,-10,48,38);if(k==='oleo'){c.fillStyle='#fde047';c.fillRect(-24,-22,48,12);}if(k==='areia'){c.fillStyle='#b08d57';c.fillRect(-24,16,48,12);}c.fillStyle='rgba(0,0,0,0)';c.beginPath();c.moveTo(-26,-34);c.lineTo(-26,24);c.quadraticCurveTo(-26,30,-20,30);c.lineTo(20,30);c.quadraticCurveTo(26,30,26,24);c.lineTo(26,-34);c.stroke();c.restore();}
function grade(c,IT,p,t,des,lab,cor){const px=k=>30+(k%3)*150,py=k=>90+Math.floor(k/3)*190;for(let k=0;k<IT.length;k++){const x=px(k),y=py(k),f=k<p;cartao(c,x,y,130,150,f?cor[IT[k][2]]:'#94a3b8',k===p);c.fillStyle=INK;c.font='800 11.5px system-ui';c.textAlign='center';c.fillText(IT[k][0],x+65,y+24);des(IT[k][1],x+65,y+80);c.font='700 10px system-ui';c.fillStyle=f?cor[IT[k][2]]:MUT;c.fillText(f?lab[IT[k][2]]:k===p?'e agora?':'',x+65,y+134);}}
function classif(o){FSC=1.25;const IT=o.IT,px=k=>30+(k%3)*150,py=k=>90+Math.floor(k/3)*190;
 G={t:0,p:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo(o.tit,'item 1 de 6');placar();
 const cena=(c,p,t)=>{fundoC(c,o.bg[0],o.bg[1]);fita(c,o.fita,o.cor[0]);grade(c,IT,p,t,(k,x,y)=>o.des(c,k,x,y,t),o.lab,o.cor);c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='center';c.fillText(o.dica,240,500);};
 const P=o.P.map((t,j)=>({t,d:c=>cena(c,j*2,0)}));
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':`<button class="btn" data-r="0">${o.bt[0]}</button><button class="btn" data-r="1">${o.bt[1]}</button>`;document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const k=G.p,it=IT[k];if(+b.dataset.r!==it[2]){G.err++;pt(-10,px(k)+65,py(k)+60);acao(o.erro);return;}pt(30,px(k)+65,py(k)+60);G.p++;$('info').textContent=`item ${Math.min(6,G.p+1)} de 6`;if(G.p<6){acao(`${it[0]}: ${it[3]}`);return;}pt(20,240,280);G.fim=1;$('ctrl').innerHTML='';acao(prevT());botao('Ver a explicação',()=>fimFase(S.fp,true,o.sint,o.perg));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.p,G.t);cad(c,o.cor[0]);IT.forEach((e,j)=>linhaM(c,492,78+j*24,e[0],j<G.p?o.cd[e[2]]:'...',j<G.p?ACC2:MUT));linhaM(c,492,232,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quantos erros você acha que vai cometer neste nível?',PRV,()=>{G.fase='jogo';ctrl();acao(o.ini);}));}

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Misturas',fita:'Homogênea ou heterogênea?',bg:['#7dd3fc','#fcd34d'],cor:['#0284c7','#ea580c'],lab:['homogênea','heterogênea'],cd:['homogênea','heterogênea'],bt:['Homogênea','Heterogênea'],dica:'homogênea: uma fase só · heterogênea: mais de uma fase',des:(c,k,x,y)=>mini(c,k,x,y),
 IT:[['Água + sal','sal',0,'O sal se dissolve e some de vista. Vê-se uma fase só.'],['Água + óleo','oleo',1,'O óleo fica por cima da água. São duas fases.'],['Água + açúcar','acucar',0,'O açúcar se dissolve. Vê-se uma fase só.'],['Água + areia','areia',1,'A areia desce para o fundo. São duas fases.'],['Granito','granito',1,'Dá para ver grãos de cores diferentes na rocha. São várias fases.'],['Água + álcool','alcool',0,'Os dois líquidos se misturam por completo. Uma fase só.']],
 P:['Primeira parada do desafio: as misturas. Uma mistura é homogênea quando tem aspecto uniforme, com uma fase só. É heterogênea quando dá para distinguir mais de uma fase.','Hoje não há hipótese sobre o experimento. Antes de cada nível você vai prever quantos erros vai cometer. Prever o próprio desempenho ajuda a descobrir o que precisa ser revisto.','São seis misturas, uma de cada vez. Classifique cada uma nos botões. Resposta errada perde pontos.'],
 erro:'Olhe de novo: dá para ver uma fase só ou mais de uma?',ini:'Primeira mistura: água e sal. Homogênea ou heterogênea?',
 sint:'Água com sal, água com açúcar e água com álcool são misturas homogêneas: têm uma fase só, e os componentes não podem ser distinguidos a olho nu. Água com óleo, água com areia e o granito são misturas heterogêneas: dá para ver mais de uma fase. Essa foi a habilidade EF06CI01, das semanas 01 e 02. Se você errou aqui, vale rejogar a semana 01.',perg:'O ar que você respira é uma mistura homogênea ou heterogênea? E o ar com fumaça?'});}

/* ---------- FASE 2 ---------- */
function f2(){FSC=1.25;const MT=['Catação','Ímã','Filtração','Evaporação'],MX=[['Feijão com pedrinhas','Tirar as pedrinhas do feijão.',0,'Os pedaços são grandes e diferentes: dá para separar com a mão.','p',['#7c2d12','#a8a29e']],['Sal dissolvido na água','Recuperar o sal.',3,'A água evapora e o sal fica no fundo.','b','sal'],['Limalha de ferro na areia','Tirar o ferro da areia.',1,'O ferro é atraído pelo ímã e a areia não.','p',['#1e293b','#e7c98a']],['Areia na água','Tirar a areia da água.',2,'A água atravessa o filtro e a areia fica retida.','b','areia']];
 G={t:0,i:0,R:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 2 · O método certo','mistura 1 de 4');placar();
 const cena=(c,i)=>{const e=MX[i],rn=RNG(40+i);fundoC(c,'#a7f3d0','#7dd3fc');fita(c,'Qual método separa?','#0f766e');cartao(c,20,60,440,76,'#0f766e');c.fillStyle=INK;c.font='800 16px system-ui';c.textAlign='left';c.fillText(e[0],38,90);c.fillStyle=MUT;c.font='700 12px system-ui';c.fillText(`Objetivo: ${e[1]}`,38,114);
  if(e[4]==='p'){c.fillStyle='#f1f5f9';c.strokeStyle='#475569';c.lineWidth=3;c.beginPath();c.ellipse(240,330,170,90,0,0,7);c.fill();c.stroke();for(let q=0;q<90;q++){const a=rn()*6.28,r=Math.sqrt(rn());c.fillStyle=e[5][q%4===0?0:1];if(i===0)c.fillStyle=e[5][q%6===0?1:0];c.beginPath();c.ellipse(240+Math.cos(a)*r*150,330+Math.sin(a)*r*74,i===0?8:4,i===0?5:4,a,0,7);c.fill();}}
  else{bequer(c,240,450,220,280,[['agua',.6]],{cor:'rgba(125,211,252,.5)'});if(e[5]==='areia'){c.fillStyle='#b08d57';c.strokeStyle='#78350f';c.lineWidth=2;c.beginPath();c.roundRect(140,420,200,22,5);c.fill();c.stroke();}else selo(c,240,330,'o sal está dissolvido','#0369a1');}};
 const P=[{t:'Segunda parada: separar misturas. Cada método aproveita uma diferença entre os materiais: o tamanho, a atração pelo ímã, o fato de um deles ser sólido e o outro líquido, ou a facilidade de evaporar.',d:c=>cena(c,0)},
  {t:'Não existe método melhor que os outros. Existe o método adequado para cada mistura e para cada objetivo. Antes de escolher, pergunte: qual é a diferença entre os materiais que estão misturados?',d:c=>cena(c,1)},
  {t:'São quatro misturas. Leia o objetivo e escolha o método nos botões. Antes, preveja quantos erros vai cometer.',d:c=>cena(c,2)}];
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':MT.map((m,j)=>`<button class="btn" data-m="${j}">${m}</button>`).join('');document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const j=+b.dataset.m,e=MX[G.i];if(j!==e[2]){G.err++;pt(-10,240,300);acao(`${MT[j]} não resolve aqui. Qual é a diferença entre os materiais desta mistura?`);return;}pt(45,240,300);G.R[G.i]=MT[j].toLowerCase();G.i++;if(G.i<4){$('info').textContent=`mistura ${G.i+1} de 4`;acao(`${e[3]} Próxima mistura.`);return;}G.i=3;pt(20,240,200);G.fim=1;$('ctrl').innerHTML='';acao(prevT());
   botao('Ver a explicação',()=>fimFase(S.fp,true,'Feijão e pedrinhas se separam por catação, porque os pedaços são grandes e diferentes. O sal volta da água por evaporação. O ferro sai da areia com o ímã. A areia sai da água por filtração. Em cada caso, o método aproveita uma propriedade que um material tem e o outro não. Essa foi a habilidade EF06CI03, das semanas 03, 04 e 05. Se você errou aqui, vale rejogar a semana 03.','Como você separaria uma mistura de arroz, clipes de metal e sal?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.i);cad(c,'#0f766e');['Feijão e pedrinhas','Sal na água','Ferro na areia','Areia na água'].forEach((e,j)=>linhaM(c,492,78+j*24,e,G.R[j]||'...',G.R[j]?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quantos erros você acha que vai cometer neste nível?',PRV,()=>{G.fase='jogo';ctrl();acao('Primeira mistura: feijão com pedrinhas. Qual método separa?');}));}

/* ---------- FASE 3 ---------- */
function f3(){FSC=1.25;const ST=['Passar o ímã','Adicionar água','Filtrar','Evaporar a água'],OR=[2,0,3,1],OK_=['O ímã puxou toda a limalha de ferro. Sobraram areia e sal.','O sal se dissolveu na água. A areia continua sólida.','A areia ficou no filtro. Passou a água com o sal dissolvido.','A água evaporou e o sal ficou no fundo. Os três materiais estão separados.'],ER=['','Sem tirar o ferro antes, ele vai enferrujar na água. Comece pelo que sai a seco.','Ainda não há líquido para filtrar. A areia e o sal são dois sólidos misturados.','Ainda não há água para evaporar.'];
 G={t:0,p:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 3 · Três materiais, um só pote','etapa 1 de 4');placar();
 const cena=(c,p)=>{const rn=RNG(31);fundoC(c,'#fcd34d','#a5b4fc');fita(c,'Qual é a próxima etapa?','#a16207');if(p>=1&&p<4)bequer(c,150,450,220,290,[['agua',p===1?0:.6]],{cor:'rgba(125,211,252,.5)'});else{c.fillStyle='#f1f5f9';c.strokeStyle='#475569';c.lineWidth=3;c.beginPath();c.ellipse(150,400,120,50,0,0,7);c.fill();c.stroke();}
  for(let q=0;q<120;q++){const k=q%3,x=60+rn()*180,y=p>=1&&p<4?410+rn()*30:372+rn()*56;if(k===0&&p>=1)continue;if(k===1&&p>=3)continue;if(k===2&&(p===2||p===3))continue;c.fillStyle=['#1e293b','#c9a25a','#ffffff'][k];c.strokeStyle='#94a3b8';c.lineWidth=k===2?1:0;c.beginPath();c.arc(x,y,3.2,0,7);c.fill();if(k===2)c.stroke();}
  if(p===2||p===3)selo(c,150,300,'sal dissolvido na água','#0369a1');
  [['Ferro','#1e293b',1],['Areia','#c9a25a',3],['Sal','#e2e8f0',4]].forEach((f,j)=>{const y=100+j*118,ok=p>=f[2];cartao(c,300,y,160,104,ok?'#16a34a':'#94a3b8');c.fillStyle=INK;c.font='800 14px system-ui';c.textAlign='left';c.fillText(f[0],318,y+30);c.font='700 11.5px system-ui';c.fillStyle=ok?'#15803d':MUT;c.fillText(ok?'separado':'ainda na mistura',318,y+52);if(ok){for(let q=0;q<14;q++){c.fillStyle=f[1];c.strokeStyle='#64748b';c.lineWidth=1;c.beginPath();c.arc(322+q*9,y+78-(q%2)*6,4,0,7);c.fill();c.stroke();}}});
  c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='center';c.fillText('pote com limalha de ferro, areia e sal, tudo misturado e seco',240,500);};
 const P=[{t:'Terceira parada: um problema de verdade. Alguém misturou limalha de ferro, areia e sal em um pote. Um método só não resolve: é preciso combinar vários, em uma ordem que faça sentido.',d:c=>cena(c,0)},
  {t:'Pense em uma propriedade de cada material. O ferro é atraído pelo ímã. O sal se dissolve na água. A areia não faz nem uma coisa nem outra. Essas diferenças indicam o caminho.',d:c=>cena(c,1)},
  {t:'São quatro etapas. Escolha nos botões qual vem a seguir. Etapa fora de ordem perde pontos. Antes, preveja quantos erros vai cometer.',d:c=>cena(c,2)}];
 const ctrl=()=>{$('ctrl').innerHTML=G.fim?'':OR.filter(j=>j>=G.p).map(j=>`<button class="btn" data-e="${j}">${ST[j]}</button>`).join('');document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{const j=+b.dataset.e;if(j!==G.p){G.err++;pt(-10,150,300);acao(G.p===0?ER[j]:G.p===1?(j===2?ER[2]:ER[3]):'Ainda não há só água e sal no pote. O que precisa sair antes?');return;}pt(45,150,300);G.p++;$('info').textContent=`etapa ${Math.min(4,G.p+1)} de 4`;if(G.p<4){acao(`${OK_[j]} Qual é a próxima etapa?`);ctrl();return;}pt(20,240,200);G.fim=1;$('ctrl').innerHTML='';acao(`${OK_[3]} ${prevT()}`);
   botao('Ver a explicação',()=>fimFase(S.fp,true,'A ordem foi: ímã, água, filtração e evaporação. O ímã tira o ferro a seco. A água dissolve o sal e deixa a areia sólida. O filtro segura a areia. A evaporação devolve o sal. Cada etapa prepara a seguinte, como na estação de tratamento de água da semana 05. Resolver um problema combinando métodos, em ordem, é o nível mais alto da habilidade EF06CI03. Se a ordem deu trabalho, vale rejogar as semanas 04 e 05.','E se a mistura tivesse também pó de serragem, que flutua na água? Em que etapa ele sairia?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.p);cad(c,'#a16207');ST.forEach((e,j)=>linhaM(c,492,78+j*24,`${j+1}. ${j<G.p?e:'...'}`,'',ACC2));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quantos erros você acha que vai cometer neste nível?',PRV,()=>{G.fase='jogo';ctrl();acao('O pote tem ferro, areia e sal, tudo seco. Qual é a primeira etapa?');}));}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Física ou química?',fita:'Surgiu substância nova?',bg:['#c4b5fd','#fcd34d'],cor:['#0284c7','#ea580c'],lab:['mudança física','transf. química'],cd:['física','química'],bt:['Mudança física','Transformação química'],dica:'pista não é prova: pergunte se surgiu uma substância nova',des:(c,k,x,y,t)=>ico(c,k,x,y-4,t,1.3),
 IT:[['Água fervendo','ferve',0,'As bolhas são vapor da própria água. Nada novo se formou.'],['Efervescente','eferv',1,'O comprimido reage com a água e forma um gás novo.'],['Ovo fritando','ovo',1,'O calor transforma a clara e a gema. O ovo não volta a ser cru.'],['Manteiga derretendo','mant',0,'Só mudou de estado. Se esfriar, endurece de novo.'],['Vela queimando','vela',1,'A parafina queima e vira gases. A vela é consumida.'],['Tintas misturadas','tinta',0,'As tintas só se misturaram. Nenhuma substância nova se formou.']],
 P:['Quarta parada: as transformações. Em uma mudança física, o material continua o mesmo. Em uma transformação química, surge uma substância que não existia antes.','Lembre das pistas: gás, mudança de cor, sólido novo, mudança de temperatura, luz e cheiro novo. E lembre também que pista não é prova, porque a mesma pista aparece em mudanças físicas.','São seis cenas, escolhidas para confundir. Classifique cada uma nos botões. Antes, preveja quantos erros vai cometer.'],
 erro:'Não decida só pela pista. Depois da mudança, existe ali alguma substância que não existia antes?',ini:'Primeira cena: água fervendo. Mudança física ou transformação química?',
 sint:'Água fervendo, manteiga derretendo e tintas misturadas são mudanças físicas: os materiais continuam os mesmos. Comprimido efervescente, ovo fritando e vela queimando são transformações químicas: surgem substâncias novas. As cenas foram escolhidas porque as pistas enganam: a água fervendo faz bolhas e a tinta muda de cor, sem nenhuma transformação química. Essa foi a habilidade EF06CI02, das semanas 06 e 07. Se você errou aqui, vale rejogar a semana 07.',perg:'Qual destas seis cenas foi a mais difícil de classificar? Por quê?'});}

/* ---------- FASE 5 ---------- */
function f5(){FSC=1.25;const QS=[['Qual grupo tem só materiais sintéticos?',['Algodão, lã e madeira','PET, náilon e isopor','PET, algodão e madeira'],1,'PET, náilon e isopor não existem na natureza: são fabricados.','sintéticos'],['Por que o antibiótico pode parar de funcionar?',['As bactérias resistentes sobram e se multiplicam','O remédio perde a validade em um dia','As bactérias aprendem a se esconder'],0,'O antibiótico seleciona as bactérias que já eram resistentes.','resistência'],['Microplásticos são fragmentos com menos de...',['5 metros','5 centímetros','5 milímetros'],2,'Menos de 5 milímetros: pequenos demais para recolher com facilidade.','5 mm'],['Qual decisão pesa melhor benefício e impacto?',['Proibir todas as seringas descartáveis','Queimar as garrafas PET no quintal','Trocar copos descartáveis por reutilizáveis'],2,'Mantém o benefício e reduz o lixo. Proibir seringas tiraria um benefício que salva vidas.','trocar']];
 G={t:0,i:0,R:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 5 · Materiais e decisões','questão 1 de 4');placar();
 const cena=(c,i)=>{const e=QS[i];fundoC(c,'#86efac','#c4b5fd');fita(c,'Escolha a melhor resposta','#6d28d9');cartao(c,20,60,440,130,'#6d28d9');c.fillStyle=MUT;c.font='800 11px system-ui';c.textAlign='left';c.fillText(`QUESTÃO ${i+1} DE 4`,40,92);c.fillStyle=INK;c.font='800 16px system-ui';const w=e[0].split(' ');let l='',yy=124;w.forEach(p=>{if(c.measureText(l+p).width>390){c.fillText(l,40,yy);l='';yy+=24;}l+=p+' ';});c.fillText(l,40,yy);e[1].forEach((o,j)=>{cartao(c,20,212+j*80,440,66,['#0284c7','#ea580c','#16a34a'][j]);c.fillStyle=INK;c.font='800 13px system-ui';c.textAlign='left';c.fillText(`${'ABC'[j]}.  ${o}`,40,251+j*80);});c.fillStyle=MUT;c.font='700 11.5px system-ui';c.textAlign='center';c.fillText('Toque na resposta.',240,480);};
 const P=[{t:'Última parada: os materiais sintéticos. Eles não existem na natureza e nascem da pesquisa científica. Medicamentos e plásticos são os dois grandes exemplos.',d:c=>cena(c,0)},
  {t:'Todo material sintético tem dois lados: os benefícios que traz e os impactos que causa. Avaliar é pesar os dois, caso a caso.',d:c=>cena(c,1)},
  {t:'São quatro questões sobre as semanas 08 e 09. Leia com calma e toque na melhor resposta. Antes, preveja quantos erros vai cometer.',d:c=>cena(c,2)}];
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim||x<20||x>460)return;const j=[0,1,2].findIndex(q=>y>=212+q*80&&y<=278+q*80);if(j<0)return;const e=QS[G.i];if(j!==e[2]){G.err++;pt(-10,240,245+j*80);acao('Não é essa. Releia a questão e compare as três opções.');return;}pt(45,240,245+j*80);G.R[G.i]=e[4];G.i++;if(G.i<4){$('info').textContent=`questão ${G.i+1} de 4`;acao(`${e[3]} Próxima questão.`);return;}G.i=3;pt(20,240,200);G.fim=1;acao(prevT());
  botao('Ver a explicação',()=>fimFase(S.fp,true,'PET, náilon e isopor são sintéticos. O antibiótico deixa de funcionar quando as bactérias resistentes sobram e se multiplicam. Microplásticos são fragmentos com menos de 5 milímetros. E a melhor decisão é a que mantém o benefício e reduz o impacto. Essa foi a habilidade EF06CI04, das semanas 08 e 09. Você terminou o 1º bimestre: nove semanas sobre a matéria e suas transformações. Compare as cinco previsões que fez hoje com os erros que cometeu. Saber onde você se enganou sobre si mesmo é o melhor guia para estudar. No próximo bimestre, o assunto muda: a vida, a começar pela célula.','Em qual dos cinco níveis sua previsão ficou mais longe do resultado? O que isso diz sobre o que rever?'));};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.i);cad(c,'#6d28d9');['Sintéticos','Antibiótico','Microplástico','Decisão'].forEach((e,j)=>linhaM(c,492,78+j*24,e,G.R[j]||'...',G.R[j]?ACC2:MUT));linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quantos erros você acha que vai cometer neste nível?',PRV,()=>{G.fase='jogo';$('ctrl').innerHTML='';acao('Primeira questão. Toque na melhor resposta.');}));}
const _fimFase=fimFase;
fimFase=function(pts,ok,oque,perg,extra){let img='';try{const cv=$('cv');if(cv)img=`<img alt="Resultado da fase" src="${cv.toDataURL('image/png')}" style="display:block;width:100%;max-width:640px;margin:12px auto;border:1px solid var(--line);border-radius:10px">`;}catch(e){}
 _fimFase(pts,ok,oque,perg,(extra||'')+img);const el=document.querySelector('.card.res');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});};
