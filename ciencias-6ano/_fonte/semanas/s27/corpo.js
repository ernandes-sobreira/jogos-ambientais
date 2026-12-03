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
/* ---------- ícones das esferas ---------- */
function esf(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 if(k==='rocha'){c.fillStyle='#a8a29e';c.beginPath();c.moveTo(-26,16);c.lineTo(-18,-8);c.lineTo(-2,-18);c.lineTo(16,-10);c.lineTo(26,16);c.closePath();c.fill();c.stroke();c.fillStyle='#d6d3d1';c.beginPath();c.moveTo(-10,-6);c.lineTo(-2,-14);c.lineTo(6,-6);c.closePath();c.fill();}
 else if(k==='rio'){c.fillStyle='#60a5fa';c.beginPath();c.moveTo(-28,-10);c.quadraticCurveTo(0,-22,28,-10);c.lineTo(28,14);c.quadraticCurveTo(0,2,-28,14);c.closePath();c.fill();c.strokeStyle='#fff';[-2,6].forEach(v=>{c.beginPath();c.moveTo(-18,v);c.quadraticCurveTo(0,v-6,18,v);c.stroke();});}
 else if(k==='gelo'){c.fillStyle='#e0f2fe';c.beginPath();c.moveTo(-26,16);c.lineTo(-14,-14);c.lineTo(0,-4);c.lineTo(12,-20);c.lineTo(26,16);c.closePath();c.fill();c.stroke();c.fillStyle='#7dd3fc';c.fillRect(-26,12,52,6);}
 else if(k==='vento'){c.strokeStyle='#0ea5e9';c.lineWidth=3;c.lineCap='round';[-10,0,10].forEach((v,j)=>{c.beginPath();c.moveTo(-26,v);c.lineTo(10-j*4,v);c.arc(10-j*4,v-5,5,Math.PI/2,-Math.PI*1.2,true);c.stroke();});}
 else if(k==='nuvem'){c.fillStyle='#fff';c.beginPath();c.arc(-12,4,12,0,7);c.arc(4,-4,15,0,7);c.arc(18,6,10,0,7);c.fill();c.fillRect(-12,4,30,10);c.strokeStyle='#94a3b8';c.beginPath();c.moveTo(-24,14);c.lineTo(28,14);c.stroke();}
 else if(k==='peixe'){c.fillStyle='#f59e0b';c.beginPath();c.ellipse(0,0,20,10,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(18,0);c.lineTo(28,-9);c.lineTo(28,9);c.closePath();c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(-10,-2,2,0,7);c.fill();}
 else if(k==='arvore'){c.fillStyle='#92400e';c.fillRect(-4,0,8,20);c.fillStyle='#ec4899';c.beginPath();c.arc(0,-8,17,0,7);c.fill();c.stroke();}
 else if(k==='terra'){c.fillStyle='#38bdf8';c.beginPath();c.arc(0,0,24,0,7);c.fill();c.fillStyle='#65a30d';c.beginPath();c.ellipse(-6,-6,10,8,.4,0,7);c.fill();c.beginPath();c.ellipse(10,8,7,9,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=4;c.beginPath();c.arc(0,0,28,0,7);c.stroke();}
 c.restore();}

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Quatro esferas',fita:'Em que esfera está?',bg:['#bae6fd','#bbf7d0'],cor:['#a16207','#2563eb','#0ea5e9','#16a34a'],lab:['litosfera','hidrosfera','atmosfera','biosfera'],cd:['litosfera','hidrosfera','atmosfera','biosfera'],bt:['Litosfera','Hidrosfera','Atmosfera','Biosfera'],dica:'rocha, água, ar ou vida?',des:(c,k,x,y,t)=>esf(c,k,x,y,1.3),
 IT:[['Areia da praia','rocha',0,'Areia é rocha em grãos: faz parte da litosfera.','Areia'],['Rio Paraguai','rio',1,'Rios, lagos, oceanos e geleiras formam a hidrosfera.','Rio'],['Vento','vento',2,'O vento é ar em movimento: atmosfera.'],['Peixe pintado','peixe',3,'Todos os seres vivos formam a biosfera.','Pintado'],['Geleira','gelo',1,'A água congelada também é hidrosfera.'],['Ipê','arvore',3,'Plantas são seres vivos: biosfera.']],
 P:['Por fora, a Terra também se organiza em partes chamadas esferas. Cada uma reúne um tipo de material do planeta.','A litosfera é a parte de rocha e solo. A hidrosfera é toda a água: rios, mares, geleiras e água subterrânea. A atmosfera é a camada de ar. A biosfera reúne todos os seres vivos.','São seis cartões. Classifique cada um nos botões. Resposta errada perde pontos.'],
 erro:'Pergunte: isso é rocha, água, ar ou ser vivo?',ini:'Primeiro cartão: areia da praia.',fim:'Seis cartões classificados.',
 sint:'A superfície da Terra tem quatro esferas. A litosfera é a camada de rocha e solo, que inclui a crosta. A hidrosfera é toda a água do planeta, líquida ou congelada. A atmosfera é a camada de ar que envolve a Terra. A biosfera reúne todos os seres vivos e os lugares onde eles vivem. A semana passada mostrou o interior; esta semana mostra a parte de fora do planeta.',perg:'Em qual esfera você vive? Será que dá para viver em uma só?',
 hq:'O ar que respiramos faz parte de qual esfera?',hops:['Da hidrosfera','Da atmosfera','Da litosfera'],hc:1});}

/* ---------- FASE 2: paisagem ---------- */
function f2(){FSC=1.25;const NM={lit:'litosfera',hid:'hidrosfera',atm:'atmosfera',bio:'biosfera'},
 OB=[['nuvem','atm',110,105],['vento','atm',380,175],['passaro','bio',290,110],['neve','hid',105,215],['montanha','lit',110,320],['rocha','lit',230,480],['lago','hid',415,440],['peixe','bio',315,455],['arvore','bio',255,320]],
 PR=['atm','hid','lit','bio','bio','lit','atm','hid','bio'];
 G={t:0,i:0,U:{},err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 2 · As esferas na paisagem','0 de 9');placar();
 const cena=(c,t)=>{fundoC(c,'#bae6fd','#fef9c3');fita(c,'Encontre na paisagem','#0284c7');
  c.fillStyle='#e0f2fe';c.fillRect(20,60,450,220);
  c.fillStyle='#a8a29e';c.beginPath();c.moveTo(20,400);c.lineTo(110,200);c.lineTo(200,400);c.closePath();c.fill();c.fillStyle='#f8fafc';c.beginPath();c.moveTo(85,256);c.lineTo(110,200);c.lineTo(135,256);c.closePath();c.fill();
  c.fillStyle='#bbf7d0';c.fillRect(20,380,450,140);c.fillStyle='#86efac';c.fillRect(20,380,450,10);
  c.fillStyle='#38bdf8';c.beginPath();c.ellipse(360,450,90,40,0,0,7);c.fill();
  esf(c,'nuvem',110+Math.sin(t*.5)*6,105,1.5);esf(c,'vento',380,175,1.2);esf(c,'rocha',230,480,1);esf(c,'arvore',255,330,1.6);c.fillStyle='#92400e';c.fillRect(250,350,10,30);esf(c,'peixe',315,455,.9);
  c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();const py=110+Math.sin(t*2)*4;c.moveTo(270,py);c.quadraticCurveTo(280,py-10,290,py);c.quadraticCurveTo(300,py-10,310,py);c.stroke();
  OB.forEach((o,j)=>{if(G.U[j]){selo(c,o[2],o[3]-30,NM[o[1]],'#16a34a');}});};
 const P=[{t:'Numa só paisagem do Pantanal aparecem as quatro esferas ao mesmo tempo. Olhe com atenção: céu, morro, lago, plantas e bichos.','d':c=>cena(c,0)},
  {t:'A pesquisadora vai pedir um exemplo de cada esfera. Toque em um elemento da paisagem que pertença à esfera pedida. Cada elemento só vale uma vez.','d':c=>cena(c,0)},
  {t:'São nove pedidos. Toque errado perde pontos.','d':c=>cena(c,0)}];
 const pede=()=>acao(`Pedido ${G.i+1} de 9: toque em algo da ${NM[PR[G.i]]}.`);
 G.tap=(x,y)=>{if(G.fase!=='jogo'||G.fim)return;const ex=PR[G.i],near=OB.map((o,j)=>[j,Math.hypot(x-o[2],y-o[3])]).filter(z=>z[1]<38&&!G.U[z[0]]).sort((a,b)=>(OB[a[0]][1]===ex?0:1)-(OB[b[0]][1]===ex?0:1)||a[1]-b[1]);if(!near.length)return;const j=near[0][0];
  if(OB[j][1]!==ex){G.err++;pt(-10,x,y);acao(`Isso é da ${NM[OB[j][1]]}. O pedido é ${NM[ex]}.`);return;}G.U[j]=1;pt(20,x,y);G.i++;$('info').textContent=`${G.i} de 9`;
  if(G.i<9){pede();return;}pt(20,240,200);G.fim=1;fimH('Quatro esferas numa paisagem.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'Na mesma paisagem estavam as quatro esferas. Nuvem e vento são atmosfera. Lago e neve são hidrosfera. Morro e rocha são litosfera. Pássaro, peixe e árvore são biosfera. Repare que a nuvem é feita de gotinhas de água, mas está no ar: as esferas se misturam. O peixe vive dentro da hidrosfera e a árvore tem raízes na litosfera. As esferas não são caixas separadas, e sim partes que se tocam o tempo todo.','A nuvem é atmosfera ou hidrosfera? Defenda sua resposta.'));};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#0284c7');['lit','hid','atm','bio'].forEach((k,j)=>{const n=OB.filter((o,i)=>G.U[i]&&o[1]===k).length;linhaM(c,492,78+j*24,NM[k],`${n}`,n?ACC2:MUT);});linhaM(c,492,184,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Uma paisagem comum tem quantas esferas ao mesmo tempo?',['Só uma','Duas','As quatro'],()=>{G.fase='jogo';pede();}));}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Esferas que conversam',fita:'Que esferas interagem?',cor:'#0284c7',bg:['#bae6fd','#bbf7d0'],des:(c,k,x,y,t)=>esf(c,k,x,y,2),
 Q:[{d:'nuvem',q:'Chuva caindo sobre um rio. Que esferas se encontram?',ops:['Atmosfera e hidrosfera','Litosfera e biosfera','Só a biosfera'],c:0,ok:'A água sai do ar e entra no rio.',cad:'Chuva',val:'atm + hid'},
  {d:'arvore',q:'Raízes de árvore rachando uma rocha. Que esferas?',ops:['Atmosfera e hidrosfera','Só a litosfera','Biosfera e litosfera'],c:2,ok:'O ser vivo modifica a rocha.',cad:'Raízes',val:'bio + lit'},
  {d:'peixe',q:'Um peixe respira o oxigênio dissolvido na água. Que esferas?',ops:['Biosfera e hidrosfera','Litosfera e atmosfera','Só a hidrosfera'],c:0,ok:'O ser vivo depende da água.',cad:'Peixe',val:'bio + hid'},
  {d:'vento',q:'O vento leva a areia e desgasta um morro. Que esferas?',ops:['Hidrosfera e biosfera','Atmosfera e litosfera','Só a atmosfera'],c:1,ok:'O ar em movimento modifica a rocha.',cad:'Vento',val:'atm + lit'}],
 P:['As esferas não ficam isoladas. Elas trocam matéria e se modificam o tempo todo.','Quando chove, água passa do ar para o chão. Quando uma planta cresce, ela tira água e sais do solo e gás do ar.','São quatro situações. Toque no par de esferas que interagem. Resposta errada perde pontos.'],
 ini:'Primeira situação. Toque na resposta.',fim:'Quatro situações analisadas.',
 sint:'Na chuva, atmosfera e hidrosfera se encontram. Nas raízes que racham rochas, a biosfera modifica a litosfera. O peixe que respira na água liga biosfera e hidrosfera. O vento que desgasta o morro liga atmosfera e litosfera. Essas trocas acontecem o tempo todo e explicam por que uma mudança numa esfera, como poluir um rio, acaba afetando as outras.',perg:'Que esferas são afetadas por uma queimada no Pantanal?',
 hq:'Uma planta crescendo usa materiais de quantas esferas?',hops:['De uma só','De várias','De nenhuma'],hc:1});}

/* ---------- FASE 4 ---------- */
function f4(){ordem({tit:'Nível 4 · A viagem da gota',fita:'Siga a gota de água',cor:'#0284c7',bg:['#bae6fd','#bbf7d0'],ET:['Oceano','Nuvem','Chuva no morro','Raiz do ipê'],DS:['hidrosfera','atmosfera','litosfera','biosfera'],cad:['oceano','nuvem','morro','ipê'],
 des:(c,k,x,y,t)=>esf(c,['rio','nuvem','rocha','arvore'][k],x,y,.9),
 ER:(j,p)=>j>p?'Antes disso a gota precisa passar por outro lugar.':'A gota já passou por aí.',
 P:['Uma gota de água pode passar pelas quatro esferas. Ela não fica presa em uma só.','Esta gota começa no oceano. O sol aquece a água, ela evapora e sobe para o ar. Depois cai como chuva sobre um morro, entra no solo e é absorvida pela raiz de uma planta.','Escolha nos botões a próxima parada da gota. Fora de ordem perde pontos.'],
 ini:'A gota começa no oceano. Qual é a primeira parada?',fim:'A gota passou pelas quatro esferas.',rod:'a água circula entre as esferas',
 sint:'A gota saiu da hidrosfera, no oceano, subiu como vapor para a atmosfera, caiu como chuva na litosfera e foi absorvida pela biosfera, na raiz do ipê. Depois, a planta pode devolver essa água ao ar pela transpiração, e o ciclo continua. O ciclo da água é um dos melhores exemplos de como as esferas estão ligadas.',perg:'Como essa gota pode voltar ao oceano?',
 hq:'Uma gota de água pode passar por mais de uma esfera?',hops:['Não, fica sempre no oceano','Só pela hidrosfera','Sim, por todas'],hc:2});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · O planeta por fora',fita:'Explique as esferas',cor:'#0284c7',bg:['#bbf7d0','#bae6fd'],des:(c,k,x,y,t)=>esf(c,k,x,y,2),
 Q:[{d:'terra',q:'Onde fica a biosfera?',ops:['Só no fundo do mar','Onde há vida, nas outras esferas','Acima das nuvens'],c:1,ok:'A vida ocupa partes das outras três esferas.',cad:'Biosfera',val:'onde há vida'},
  {d:'gelo',q:'A água subterrânea, embaixo da terra, é de qual esfera?',ops:['Hidrosfera','Litosfera','Atmosfera'],c:0,ok:'Toda água do planeta é hidrosfera.',cad:'Água no solo',val:'hidrosfera'},
  {d:'rocha',q:'A crosta da semana passada faz parte de qual esfera?',ops:['Da atmosfera','Da hidrosfera','Da litosfera'],c:2,ok:'A litosfera inclui a crosta.',cad:'Crosta',val:'litosfera'},
  {d:'rio',q:'Esgoto jogado no rio afeta só a hidrosfera?',ops:['Sim, só a água','Não, afeta a vida também','Só afeta o ar'],c:1,ok:'Peixes e pessoas dependem do rio.',cad:'Esgoto',val:'várias esferas'}],
 P:['Agora junte tudo: as quatro esferas e as trocas entre elas.','Lembre que a vida ocupa as outras esferas e que um problema numa esfera chega às outras.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A biosfera fica onde há vida, dentro das outras esferas. Toda água é hidrosfera, até a que fica embaixo da terra. A crosta faz parte da litosfera. E o esgoto no rio não fica só na água: afeta peixes, plantas e pessoas. Na próxima semana a trilha sobe pela atmosfera para conhecer suas camadas.',perg:'Qual esfera você mais usa no seu dia? Dá para escolher só uma?',
 hq:'A água embaixo da terra pertence a qual esfera?',hops:['À litosfera','À hidrosfera','À biosfera'],hc:1});}
