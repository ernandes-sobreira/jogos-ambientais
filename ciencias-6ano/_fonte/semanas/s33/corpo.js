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

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Prova ou não prova?',fita:'Isso é evidência?',bg:['#bae6fd','#fed7aa'],cor:['#16a34a','#dc2626'],lab:['é evidência','não é evidência'],cd:['evidência','não é'],bt:['É evidência','Não é evidência'],dica:'é uma observação que alguém pode repetir e conferir?',des:(c,k,x,y,t)=>icoR(c,k,x,y,1.3),
 IT:[['Navio','navio',0,'O casco some antes do mastro: a superfície é curva.'],['Chão plano','plano',1,'A Terra é tão grande que a curva não aparece de perto.'],['Eclipse','eclipse',0,'A sombra da Terra na Lua é sempre redonda.'],['Famoso disse','fala',1,'Fama não é evidência: o que conta é a observação.'],['Estrelas','estrela',0,'Viajando para o norte ou para o sul, aparecem estrelas diferentes.'],['Mapa plano','mapa',1,'O mapa é uma representação achatada, não uma observação da forma.']],
 P:['Há mais de dois mil anos, pensadores gregos já tinham argumentos de que a Terra é redonda. Hoje temos ainda mais evidências.','Uma evidência é uma observação que qualquer pessoa pode repetir e conferir. Opinião, fama ou aparência de perto não são evidências.','São seis cartões. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: é uma observação que dá para repetir e conferir?',ini:'Primeiro cartão: um navio sumindo no horizonte.',fim:'Seis cartões avaliados.',
 sint:'Navio sumindo pelo casco, sombra redonda da Terra na Lua durante o eclipse e estrelas diferentes conforme a viagem para o norte ou o sul são evidências: observações que qualquer pessoa pode repetir. O chão parecer plano não prova nada, porque a Terra é enorme e a curva não aparece de perto. Fama não é evidência. E o mapa é plano porque é um desenho achatado, não uma observação.',perg:'Que evidência você conseguiria observar sozinho, sem equipamento?',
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
 sint:'Dar a volta ao mundo navegando sempre na mesma direção só é possível numa Terra fechada. As estrelas mudam porque a curva da Terra esconde parte do céu. Fotos do espaço são a evidência mais direta hoje. E a sombra no eclipse convence porque é sempre redonda, em qualquer posição. Na próxima semana você vai além de provar que a Terra é redonda: vai medir o tamanho dela com uma sombra.',perg:'Se alguém disser que a Terra é plana, que evidência você apresentaria primeiro?',
 hq:'Precisamos de foto do espaço para saber que a Terra é redonda?',hops:['Sim, só a foto prova','Não, há outras evidências','Nenhuma prova existe'],hc:1});}
