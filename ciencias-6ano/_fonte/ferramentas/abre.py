import sys,json
d=sys.argv[1];J=json.load(open(d+'abre.json'));p=d+'jogo/index.html';s=open(p).read()
def R(a,b,n=1):
    global s;assert s.count(a)>=1,a[:60];s=s.replace(a,b,n)
# avatar de cientista
R("c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-1,-24,2,24);","c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-1,-24,2,24);c.fillStyle='#fff';c.strokeStyle='#94a3b8';c.lineWidth=.6;[-1,1].forEach(k=>{c.beginPath();c.moveTo(k*16,0);c.quadraticCurveTo(k*17,-21,k*6,-25);c.lineTo(k*3.4,-25);c.lineTo(k*1.4,-13);c.lineTo(k*1.4,0);c.closePath();c.fill();c.stroke();});c.fillStyle='#0f766e';c.fillRect(-12,-15,5,3.4);c.fillStyle='#fff';c.fillRect(-11.2,-14.2,3.4,.8);")
R("c.strokeStyle=cam;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-11,-20);c.lineTo(-4,-9);c.stroke();","c.strokeStyle='#94a3b8';c.lineWidth=6.8;c.lineCap='round';c.beginPath();c.moveTo(-11,-20);c.lineTo(-4,-9);c.stroke();c.strokeStyle='#fff';c.lineWidth=5.6;c.beginPath();c.moveTo(-11,-20);c.lineTo(-4,-9);c.stroke();")
R("if(a.chapeu==='bone'){","if(a.chapeu==='oculos'){c.strokeStyle='#0f766e';c.lineWidth=1.1;c.beginPath();c.moveTo(-9.4,-39.4);c.lineTo(9.4,-39.4);c.stroke();c.fillStyle='rgba(186,230,253,.6)';[-3.6,3.6].forEach(k=>{c.beginPath();c.roundRect(k-3.1,-41.6,6.2,4.6,1.6);c.fill();c.stroke();});}\n if(a.chapeu==='bone'){")
R("const CHAPEUS=[['nenhum','Sem'],['bone','Boné'],['campo','Chapéu']];","const CHAPEUS=[['oculos','Óculos de proteção'],['campo','Chapéu de campo'],['nenhum','Nenhum']];")
R("camisa:0,chapeu:'campo',nome:''}","camisa:0,chapeu:'oculos',nome:''}")
R("localStorage.getItem('bc_avatar')","localStorage.getItem('bc_avatar2')");R("localStorage.setItem('bc_avatar',","localStorage.setItem('bc_avatar2',")
i=s.index('function inicio(){');j=s.index('function novo(){',i)
novo=r'''function inicio(){parar();G=null;cx=null;$('hud').style.display='none';$('rankBox').style.display='block';
 $('tela').innerHTML=`<div class="card mis"><div class="mtop"><span class="mp a">Trilha de Ciências · 6º ano</span><span class="mp b">Semana __SEM__ de 40</span><span class="mp c">BNCC __BNCC__</span></div>
 <div class="perg"><span>Pergunta de pesquisa da semana</span>__PERG__</div>
 <div class="fala"><canvas id="cP" width="192" height="192"></canvas><div><b>Pesquisadora</b><p>__FALA__</p></div></div>
 <div class="row" style="margin-top:16px"><button class="btn" id="bE">Entrar para a equipe</button><button class="btn ghost" id="bG">Plano de aula do professor</button><a class="btn ghost" href="../" style="text-decoration:none">Ver a trilha</a></div>
 <div class="nivt">Sua missão em 5 níveis</div><div class="nivs">${FASES.map((F,i)=>`<div class="nv"><div class="bar">${[0,1,2,3,4].map(q=>`<i class="${q<=i?'on':''}" style="height:${8+q*5}px"></i>`).join('')}</div><div><b>${F.nome.split(' · ')[0]}</b><span>${F.nome.split(' · ')[1]||''}</span></div></div>`).join('')}</div>
 <p class="small" style="margin-top:12px">Unidade temática: __UNI__ · Objeto de conhecimento: __OBJ__</p></div>`;
 const c=$('cP').getContext('2d');c.fillStyle='#f0fdfa';c.fillRect(0,0,192,192);c.save();c.scale(2.6,2.6);c.translate(37-704,62-262);_prof(c);c.restore();
 $('bE').onclick=perfil;$('bG').onclick=guia;
}
function perfil(){$('rankBox').style.display='none';
 $('tela').innerHTML=`<div class="card"><h2 style="margin:0 0 12px">Seu crachá de pesquisador</h2><div class="perf">
 <div class="cr"><canvas id="cA" width="240" height="240"></canvas><div class="crn"><span>Equipe de pesquisa · 6º ano</span><input class="nome" id="iN" maxlength="20" placeholder="Escreva seu nome" value="${esc(A.nome)}"><em>Semana __SEM__ · __TIT__</em></div></div>
 <div class="opts">
 <div class="l">Pele</div><div class="sw" id="sP">${PELES.map((c,i)=>`<button style="background:${c}" data-i="${i}" class="${A.pele===i?'on':''}" aria-label="pele ${i+1}"></button>`).join('')}</div>
 <div class="l">Cabelo</div><div class="sw" id="sE">${ESTILOS.map(([k,t])=>`<button class="tx ${A.estilo===k?'on':''}" data-k="${k}">${t}</button>`).join('')}</div>
 <div class="sw" id="sC">${CABS.map((c,i)=>`<button style="background:${c}" data-i="${i}" class="${A.cab===i?'on':''}" aria-label="cor ${i+1}"></button>`).join('')}</div>
 <div class="l">Roupa por baixo do jaleco</div><div class="sw" id="sT">${CAMISAS.map((c,i)=>`<button style="background:${c}" data-i="${i}" class="${A.camisa===i?'on':''}" aria-label="roupa ${i+1}"></button>`).join('')}</div>
 <div class="l">Equipamento</div><div class="sw" id="sH">${CHAPEUS.map(([k,t])=>`<button class="tx ${A.chapeu===k?'on':''}" data-k="${k}">${t}</button>`).join('')}</div>
 </div></div>
 <div class="row" style="margin-top:14px"><button class="btn" id="bJ">Começar o Nível 1</button><button class="btn ghost" id="bV">Voltar</button></div></div>`;
 const pinta=()=>{const c=$('cA').getContext('2d');c.clearRect(0,0,240,240);c.fillStyle='#f0fdfa';c.fillRect(0,0,240,240);c.fillStyle='#99f6e4';c.beginPath();c.arc(120,270,130,0,7);c.fill();avatar(c,120,246,3.9,A,true);};
 pinta();
 const liga=(id,f)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{f(b);salvaA();document.querySelectorAll('#'+id+' button').forEach(x=>x.classList.toggle('on',x===b));pinta();});
 liga('sP',b=>A.pele=+b.dataset.i);liga('sC',b=>A.cab=+b.dataset.i);liga('sT',b=>A.camisa=+b.dataset.i);liga('sE',b=>A.estilo=b.dataset.k);liga('sH',b=>A.chapeu=b.dataset.k);
 $('iN').oninput=e=>{A.nome=e.target.value;salvaA();};
 $('bJ').onclick=novo;$('bV').onclick=inicio;
}
'''
for k,v in [('__SEM__',J['semana']),('__BNCC__',J['bncc']),('__PERG__',J['pergunta']),('__FALA__',J['fala']),('__UNI__',J['unidade']),('__OBJ__',J['objeto']),('__TIT__',J['titulo'])]:novo=novo.replace(k,v)
s=s[:i]+novo+s[j:]
css='''<style>
.mtop{display:flex;gap:8px;flex-wrap:wrap}.mp{font-size:.78rem;font-weight:800;padding:6px 12px;border-radius:999px}.mp.a{background:#ccfbf1;color:#115e59}.mp.b{background:#e0e7ff;color:#3730a3}.mp.c{background:#fef3c7;color:#92400e}
.perg{margin-top:14px;font-size:1.45rem;font-weight:800;line-height:1.25;color:var(--deep);background:linear-gradient(135deg,rgba(94,234,212,.28),rgba(165,180,252,.28));border:2px solid rgba(13,148,136,.4);border-radius:18px;padding:16px 18px}.perg span{display:block;font-size:.74rem;letter-spacing:.06em;text-transform:uppercase;color:#0f766e;margin-bottom:6px}
.fala{display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:center;margin-top:14px;background:#fff;border:2px solid #e0e7ff;border-radius:18px;padding:12px 14px;box-shadow:0 6px 18px rgba(99,102,241,.12)}.fala canvas{width:96px;height:96px;border-radius:50%;border:3px solid #99f6e4}.fala b{color:#4338ca;font-size:.85rem}.fala p{margin:4px 0 0;line-height:1.45;font-size:.95rem}
.nivt{margin-top:16px;font-weight:800;font-size:.8rem;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}.nivs{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:8px}.nv{background:#fff;border:2px solid var(--line);border-radius:14px;padding:10px;display:grid;gap:6px}.nv b{display:block;font-size:.78rem;color:#0f766e}.nv span{font-size:.84rem;font-weight:700;line-height:1.25;display:block}
.bar{display:flex;gap:3px;align-items:flex-end;height:30px}.bar i{width:7px;border-radius:3px;background:#e2e8f0}.bar i.on{background:linear-gradient(180deg,#f59e0b,#ef4444)}
.perf{display:grid;grid-template-columns:260px 1fr;gap:18px;align-items:start}.cr{background:linear-gradient(135deg,rgba(94,234,212,.22),rgba(165,180,252,.22));border:2px solid var(--line);border-radius:18px;padding:12px;display:grid;gap:10px;justify-items:center}.cr canvas{width:150px;height:150px;border-radius:16px}.crn{width:100%;display:grid;gap:6px}.crn span{font-size:.7rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#0f766e}.crn em{font-style:normal;font-size:.78rem;color:var(--mut);font-weight:700}
@media(max-width:640px){.nivs{grid-template-columns:1fr}.nv{grid-template-columns:44px 1fr;align-items:center;padding:8px 10px}.perg{font-size:1.2rem}.fala{grid-template-columns:72px 1fr}.fala canvas{width:72px;height:72px}.perf{grid-template-columns:1fr;gap:10px}.cr{grid-template-columns:104px 1fr;justify-items:start;align-items:center;padding:10px}.cr canvas{width:104px;height:104px}.opts{gap:5px}.sw button{width:30px;height:30px}.sw .tx{padding:5px 9px;font-size:.8rem}}
</style></head>'''
assert s.count('</head>')==1;s=s.replace('</head>',css)
open(p,'w').write(s);print('ABRE_OK')
