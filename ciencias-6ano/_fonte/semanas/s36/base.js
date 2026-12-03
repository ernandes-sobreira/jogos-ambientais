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
const f1x=v=>(Math.round(v*10)/10).toString().replace('.',',');

let VISTA='exp';
function nitido(){const cv=$('cv');if(!cv)return;const r=cv.getBoundingClientRect().width||W;const s=Math.min(4,Math.max(1.5,r*(window.devicePixelRatio||1)/W));cv.width=Math.round(W*s);cv.height=Math.round(H*s);cx=cv.getContext('2d');cx.setTransform(s,0,0,s,0,0);}
function vista(v){VISTA=v;const cv=$('cv'),w=$('cvW');if(!cv||!w)return;const mob=w.clientWidth<600,bar=$('vBar');if(bar)bar.style.display=mob?'flex':'none';
 cv.style.maxWidth=mob?'':`calc(76vh*${W}/${H})`;cv.style.marginLeft=cv.style.marginRight=mob?'':'auto';if(!mob||v==='int'){cv.style.width='100%';cv.style.transform='';}else{cv.style.width=(760/480*100)+'%';cv.style.transform=v==='cad'?'translateX(-36.84%)':'';}
 document.querySelectorAll('#vBar button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));nitido();}
window.addEventListener('resize',()=>{if($('cv'))vista(VISTA);});
