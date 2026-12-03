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
const icoE2=(c,k,x,y,s)=>{s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 if(k==='perto'){icoR(c,'sol',-14,0,.7);globo(c,18,0,9,{});c.strokeStyle='#dc2626';c.beginPath();c.moveTo(-2,14);c.lineTo(10,14);c.stroke();}
 else if(k==='hemi'){globo(c,0,0,22,{});c.fillStyle='rgba(250,204,21,.45)';c.beginPath();c.arc(0,0,22,0,Math.PI);c.fill();c.strokeStyle='#334155';c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.stroke();}
 else if(k==='eixo'){globo(c,0,0,18,{});c.rotate(.41);c.strokeStyle='#dc2626';c.lineWidth=3;c.beginPath();c.moveTo(0,-28);c.lineTo(0,28);c.stroke();}
 else if(k==='orbita'){c.strokeStyle='#ea580c';c.setLineDash([4,3]);c.beginPath();c.ellipse(0,0,26,24,0,0,7);c.stroke();c.setLineDash([]);icoR(c,'sol',0,0,.5);}
 else if(k==='apaga'){c.fillStyle='#94a3b8';c.beginPath();c.arc(0,0,14,0,7);c.fill();c.fillStyle=INK;c.font='800 16px system-ui';c.textAlign='center';c.fillText('?',0,6);}
 else if(k==='quatro'){['#16a34a','#f59e0b','#ea580c','#38bdf8'].forEach((cl,j)=>{c.fillStyle=cl;c.beginPath();c.moveTo(0,0);c.arc(0,0,22,j*Math.PI/2,(j+1)*Math.PI/2);c.fill();});}
 else if(k.startsWith('lat')){const v=+k.slice(3);globo(c,0,0,22,{});const yy=-Math.sin(v*Math.PI/180)*22;c.strokeStyle='#dc2626';c.lineWidth=3;c.beginPath();c.moveTo(-Math.cos(v*Math.PI/180)*22,yy);c.lineTo(Math.cos(v*Math.PI/180)*22,yy);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.stroke();}
 c.restore();};

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Mito ou fato?',fita:'Mito ou fato sobre as estações?',bg:['#fed7aa','#bae6fd'],cor:['#16a34a','#dc2626'],lab:['fato','mito'],cd:['fato','mito'],bt:['Fato','Mito'],dica:'o que as observações mostram?',des:(c,k,x,y,t)=>icoE2(c,k,x,y,1.4),
 IT:[['Mais perto','perto',1,'A distância ao Sol varia pouco e não explica as estações.'],['Opostos','hemi',0,'Quando é verão no sul, é inverno no norte.'],['Eixo inclinado','eixo',0,'O eixo é inclinado cerca de 23,5 graus.'],['Varia pouco','orbita',0,'A distância Terra-Sol varia só uns 3% no ano.'],['Sol enfraquece','apaga',1,'O Sol não enfraquece no inverno.'],['Quatro iguais','quatro',1,'Perto do equador as estações são pouco marcadas.']],
 P:['Muita gente acredita que o verão acontece quando a Terra está mais perto do Sol. Será?','Duas pistas: a distância entre a Terra e o Sol varia só cerca de 3% ao longo do ano. E quando é verão no hemisfério sul, é inverno no norte, no mesmo dia, com a mesma distância.','São seis afirmações. Classifique cada uma como mito ou fato. Resposta errada perde pontos.'],
 erro:'Lembre das duas pistas: distância quase igual e hemisférios com estações opostas.',ini:'Primeira afirmação: o verão acontece quando a Terra está mais perto do Sol.',fim:'Seis afirmações classificadas.',
 sint:'É mito que o verão vem da proximidade com o Sol, que o Sol enfraquece no inverno e que todo lugar tem quatro estações iguais. São fatos que os hemisférios têm estações opostas, que o eixo é inclinado cerca de 23,5 graus e que a distância ao Sol varia pouco. Se a distância fosse a causa, os dois hemisférios teriam a mesma estação ao mesmo tempo. A causa é a inclinação do eixo.',perg:'Que pergunta você faria a alguém que acredita no mito da distância?',
 hq:'O verão acontece porque a Terra fica mais perto do Sol?',hops:['Sim, é isso','Não, é a inclinação do eixo','Só no Brasil'],hc:1});}

/* ---------- FASE 2: a lanterna ---------- */
function f2(){FSC=1.25;const AN=[90,60,30],Q=['Qual inclinação recebe mais energia em cada pedaço do chão?',['Luz bem de frente, 90°','Luz inclinada, 30°','Tanto faz'],0];
 G={t:0,a:0,M:{},q:0,err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 2 · A lanterna e o chão','0 de 3 medidas');placar();
 const cena=(c,t)=>{fundoC(c,'#fef9c3','#fed7aa');fita(c,'Lanterna e chão','#ea580c');const a=AN[G.a]*Math.PI/180,x=240,y=380,w=32/Math.sin(a);
  c.fillStyle='#d6d3d1';c.fillRect(40,y,400,18);const lx=x-Math.cos(a)*190,ly=y-Math.sin(a)*190;c.fillStyle='rgba(250,204,21,.35)';c.beginPath();c.moveTo(lx-Math.sin(a)*16,ly+Math.cos(a)*16);c.lineTo(lx+Math.sin(a)*16,ly-Math.cos(a)*16);c.lineTo(x+w/2,y);c.lineTo(x-w/2,y);c.closePath();c.fill();
  c.save();c.translate(lx,ly);c.rotate(a);c.fillStyle='#334155';c.fillRect(-46,-14,40,28);c.fillStyle='#fde047';c.fillRect(-8,-16,10,32);c.restore();
  c.fillStyle='#facc15';c.fillRect(x-w/2,y,w,6);for(let i=0;i<Math.round(w/8);i++){c.fillStyle='#ea580c';c.fillRect(x-w/2+i*8+2,y+8,4,4);}
  c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText(`luz a ${AN[G.a]}° do chão`,x,y+42);
  cartao(c,270,72,200,112,'#ea580c');c.fillStyle=MUT;c.font='800 10.5px system-ui';c.textAlign='left';c.fillText('ÁREA ILUMINADA',282,92);AN.forEach((v,j)=>{c.fillStyle=G.M[j]?INK:MUT;c.font='700 11px system-ui';c.fillText(`${v}°: ${G.M[j]||'...'}`,282,116+j*22);});};
 const P=[{t:'Vamos testar a causa das estações com uma lanterna, como se faz em sala. A lanterna é o Sol; o chão é um pedaço da Terra.','d':c=>cena(c,0)},
  {t:'A lanterna manda sempre a mesma quantidade de luz. Quando a luz chega inclinada, ela se espalha numa área maior, e cada pedaço do chão recebe menos energia.','d':c=>cena(c,0)},
  {t:'Meça a área iluminada nas três inclinações e depois responda. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}if(G.q){$('ctrl').innerHTML=Q[1].map((o,j)=>`<button class="btn ghost" data-q="${j}">${o}</button>`).join('');acao(Q[0]);document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(+b.dataset.q!==Q[2]){G.err++;pt(-10,240,300);acao('A mesma luz numa área maior: cada pedaço recebe mais ou menos?');return;}pt(60,240,300);pt(20,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Luz de frente concentra energia.',1);
   botao('Ver a explicação',()=>fimFase(S.fp,true,'Com a luz de frente, a 90°, a área iluminada foi a menor e cada pedaço recebeu mais energia. A 30°, a mesma luz se espalhou pelo dobro da área. No verão, o Sol do meio-dia fica mais alto e seus raios chegam mais de frente; no inverno, mais inclinados. Além disso, no verão os dias são mais longos. A inclinação do eixo é o que muda o ângulo dos raios ao longo do ano. As áreas do jogo foram calculadas pela geometria, em relação à área a 90°.','Por que uma placa solar é instalada inclinada, e não deitada?'));});return;}
  $('ctrl').innerHTML=AN.map((v,j)=>`<button class="tool${G.a===j?' on':''}" data-a="${j}">${v}°</button>`).join('')+'<button class="btn" id="bMe">Medir área</button>';
  document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{G.a=+b.dataset.a;ctrl();});$('bMe').onclick=()=>{if(G.M[G.a])return;const r=1/Math.sin(AN[G.a]*Math.PI/180);G.M[G.a]=`${r.toFixed(2).replace('.',',')} x a área de 90°`;pt(40,240,380);const n=Object.keys(G.M).length;$('info').textContent=`${n} de 3 medidas`;acao(`${AN[G.a]}°: área ${G.M[G.a]}.`);if(n===3)G.q=1;ctrl();};};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');AN.forEach((v,j)=>linhaM(c,492,78+j*24,`${v}°`,G.M[j]?G.M[j].split(' ')[0]+' x':'...',G.M[j]?ACC2:MUT));linhaM(c,492,160,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Luz de frente ou inclinada: qual aquece mais o chão?',['A de frente','A inclinada','As duas iguais'],()=>{G.fase='jogo';ctrl();acao('Escolha a inclinação e meça a área.');}));}

/* ---------- FASE 3: hemisférios ---------- */
function f3(){FSC=1.25;const ES=['Verão','Inverno','Primavera ou outono'],QS=[['junho','sul',1],['junho','norte',0],['dezembro','sul',0],['dezembro','norte',1],['março','sul',2]];
 G={t:0,k:0,R:[],err:0,fim:0,aD:null,fase:'aula'};telaJogo('Nível 3 · Sul e norte','pergunta 1 de 5');placar();
 const cena=(c,t)=>{fundoC(c,'#fde68a','#e0e7ff');const q=QS[Math.min(G.k,4)],m=q[0];fita(c,`Mês: ${m}`,'#ea580c');icoR(c,'sol',60,270,1.5);for(let i=0;i<5;i++){c.strokeStyle='rgba(245,158,11,.5)';c.lineWidth=2;c.beginPath();c.moveTo(92,190+i*40);c.lineTo(140,190+i*40);c.stroke();}
  const X=300,Y=270,R=110,tilt=m==='junho'?-23.5:m==='dezembro'?23.5:0;c.save();c.translate(X,Y);globo(c,0,0,R,{});c.fillStyle='rgba(15,23,42,.45)';c.beginPath();c.arc(0,0,R,-Math.PI/2,Math.PI/2);c.fill();c.rotate(tilt*Math.PI/180);c.strokeStyle='#dc2626';c.lineWidth=3;c.beginPath();c.moveTo(0,-R-24);c.lineTo(0,R+24);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(-R,0);c.lineTo(R,0);c.stroke();c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='center';c.fillText('Norte',0,-R-30);c.fillText('Sul',0,R+40);c.restore();
  c.fillStyle=MUT;c.font='700 11px system-ui';c.textAlign='left';c.fillText(m==='março'?'nenhum polo inclinado para o Sol':`polo ${m==='junho'?'norte':'sul'} inclinado para o Sol`,170,520);};
 const P=[{t:'Agora veja a Terra inteira de lado, com o Sol à esquerda. O eixo vermelho mostra a inclinação.','d':c=>cena(c,0)},
  {t:'O hemisfério que está inclinado para o Sol recebe os raios mais de frente e tem dias mais longos: é verão nele. O outro hemisfério recebe raios mais inclinados: é inverno. Quando nenhum está inclinado para o Sol, é primavera ou outono.','d':c=>cena(c,0)},
  {t:'Responda a estação em cada hemisfério e mês. Resposta errada perde pontos.','d':c=>cena(c,0)}];
 const ctrl=()=>{if(G.fim){$('ctrl').innerHTML='';return;}const q=QS[G.k];$('ctrl').innerHTML=ES.map((o,j)=>`<button class="btn ghost" data-q="${j}">${o}</button>`).join('');acao(`Em ${q[0]}, que estação é no hemisfério ${q[1]}?`);document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(+b.dataset.q!==q[2]){G.err++;pt(-10,300,270);acao(`Olhe o hemisfério ${q[1]}: está inclinado para o Sol, para longe dele ou nenhum dos dois?`);return;}pt(32,300,270);G.R.push(ES[q[2]]);G.k++;$('info').textContent=`pergunta ${Math.min(5,G.k+1)} de 5`;if(G.k<5){ctrl();return;}pt(40,240,200);G.fim=1;$('ctrl').innerHTML='';fimH('Estações opostas nos dois hemisférios.',1);
  botao('Ver a explicação',()=>fimFase(S.fp,true,'Em junho, o polo norte está inclinado para o Sol: é verão no norte e inverno no sul. Em dezembro, é o contrário. Em março, nenhum polo está inclinado para o Sol, e os dois hemisférios estão entre o verão e o inverno, em estações opostas: outono no sul e primavera no norte. É por isso que o Natal no Brasil é no calor e, na Europa, no frio.','Se você fosse passar as férias de julho no hemisfério norte, que roupa levaria?'));});};
 G.upd=dt=>{G.t+=dt;};
 G.desenha=c=>{if(AU(c))return;cena(c,G.t);cad(c,'#ea580c');QS.forEach((q,i)=>linhaM(c,492,74+i*22,`${q[0].slice(0,3)} ${q[1]}`,G.R[i]?G.R[i].split(' ')[0].toLowerCase():'...',G.R[i]?ACC2:MUT));linhaM(c,492,196,'Erros',`${G.err}`,G.err?VM:MUT);hipL(c);};
 rodar();aula(P,()=>hipotese('Quando é verão no Brasil, que estação é na Europa?',['Também verão','Inverno','Sempre primavera'],()=>{G.fase='jogo';ctrl();}));}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Perto ou longe do equador',fita:'Estações marcadas ou não?',bg:['#bae6fd','#fed7aa'],cor:['#2563eb','#16a34a'],lab:['bem marcadas','pouco marcadas'],cd:['marcadas','pouco'],bt:['Bem marcadas','Pouco marcadas'],dica:'quanto mais longe do equador, mais muda',des:(c,k,x,y,t)=>icoE2(c,k,x,y,1.4),
 IT:[['2° norte','lat2',1,'Perto do equador, o Sol fica alto o ano todo.'],['45° sul','lat-45',0,'Longe do equador, verão e inverno são bem diferentes.'],['60° norte','lat60',0,'Muito longe do equador: estações bem marcadas.'],['5° sul','lat-5',1,'Perto do equador, a temperatura muda pouco no ano.'],['35° sul','lat-35',0,'Longe do equador: inverno frio e verão quente.'],['Equador','lat0',1,'No equador, o Sol do meio-dia fica sempre alto.']],
 P:['A inclinação do eixo afeta mais uns lugares que outros. As estações são mais marcadas nas regiões mais distantes do equador.','Perto do equador, o Sol do meio-dia fica alto durante o ano todo e a duração do dia muda pouco. Por isso a temperatura varia pouco, e as estações costumam ser lembradas pela chuva e pela seca.','São seis lugares, marcados pela distância do equador. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Perto ou longe do equador?',ini:'Primeiro lugar: a 2 graus ao norte do equador.',fim:'Seis lugares classificados.',
 sint:'Lugares a 35, 45 e 60 graus do equador têm estações bem marcadas: invernos frios e verões quentes. Lugares no equador ou a poucos graus dele têm estações pouco marcadas na temperatura. Cáceres, a cerca de 16 graus sul, fica no meio do caminho: lá as estações costumam ser percebidas mais pela seca e pela cheia do que pelo frio. Esta classificação é um modelo simplificado: relevo, oceanos e altitude também influenciam o clima.',perg:'Como as pessoas da sua cidade percebem as estações do ano?',
 hq:'As quatro estações são iguais no mundo todo?',hops:['Sim, iguais','Não, dependem do lugar','Não existem estações'],hc:1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · Explique as estações',fita:'Por que existem estações',cor:'#ea580c',bg:['#fed7aa','#bae6fd'],des:(c,k,x,y,t)=>icoE2(c,k,x,y,2),
 Q:[{d:'eixo',q:'Se o eixo da Terra não fosse inclinado, haveria estações como as de hoje?',ops:['Sim, iguais','Não, quase não haveria','Haveria mais estações'],c:1,ok:'Sem inclinação, os raios chegariam igual o ano todo.',cad:'Sem inclinação',val:'quase sem'},
  {d:'orbita',q:'Por que a distância ao Sol não explica as estações?',ops:['Varia pouco','Porque o Sol está parado','Porque a Terra não se move'],c:0,ok:'As duas pistas derrubam o mito.',cad:'Distância',val:'não explica'},
  {d:'hemi',q:'No verão do hemisfério sul, os raios do Sol ao meio-dia chegam...',ops:['Mais inclinados','Mais de frente','Do lado sul sempre'],c:1,ok:'Mais de frente, mais energia por área.',cad:'Raios',val:'de frente'},
  {d:'quatro',q:'Em dezembro, que estação começa no hemisfério norte?',ops:['O verão','A primavera','O inverno'],c:2,ok:'Estações opostas: verão no sul, inverno no norte.',cad:'Dezembro norte',val:'inverno'}],
 P:['Agora junte tudo: o eixo inclinado, a luz de frente ou inclinada e os hemisférios opostos.','Lembre: a causa é a inclinação do eixo durante a translação, e não a distância ao Sol.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'Sem a inclinação do eixo quase não haveria estações. A distância ao Sol varia pouco e não explica por que os hemisférios têm estações opostas. No verão, os raios chegam mais de frente e trazem mais energia por área. Em dezembro começa o verão no sul e o inverno no norte. Com esta semana fecha a EF06CI14. As próximas semanas usam tudo o que você aprendeu no ano.',perg:'Que conselho você daria a um colega que confunde rotação e translação?',
 hq:'A causa das estações é a inclinação do eixo?',hops:['Não, é a distância','Sim, junto com a translação','Não, são as nuvens'],hc:1});}
