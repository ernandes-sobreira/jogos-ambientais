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
/* ---------- Terra em corte ---------- */
function terraC(c,x,y,R,op){op=op||{};const hi=op.hi||'',L=[['crosta',1,'#65a30d'],['manto',.97,'#ea580c'],['next',.55,'#facc15'],['nint',.19,'#fef3c7']];c.save();L.forEach(l=>{c.fillStyle=l[2];c.beginPath();c.arc(x,y,R*l[1],0,7);c.fill();});c.strokeStyle='#7c2d12';c.lineWidth=1.5;L.forEach(l=>{c.beginPath();c.arc(x,y,R*l[1],0,7);c.stroke();});
 if(hi){const l=L.find(z=>z[0]===hi),ix=L.indexOf(l),ri=R*l[1],ro=ix<3?R*L[ix+1][1]:0;c.strokeStyle='#db2777';c.lineWidth=4;c.beginPath();c.arc(x,y,ri,0,7);c.stroke();if(ro){c.beginPath();c.arc(x,y,ro,0,7);c.stroke();}}
 if(op.cut){c.fillStyle='rgba(255,255,255,.0)';}
 if(op.lab){c.font='800 11px system-ui';c.textAlign='left';[['crosta',R*.985,-.5],['manto',R*.76,-.2],['núcleo externo',R*.37,.15],['núcleo interno',0,0]].forEach((l,k)=>{const px=x+Math.cos(l[2])*l[1],py=y+Math.sin(l[2])*l[1]+(k===3?4:0);const w=c.measureText(l[0]).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(px-(k===3?w/2:0)-4,py-12,w+8,17,6);c.fill();c.fillStyle=INK;c.textAlign=k===3?'center':'left';c.fillText(l[0],px,py);});}
 c.restore();}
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
/* ---------- coluna da atmosfera (fora de escala) ---------- */
var CAM=[['troposfera','#bae6fd'],['estratosfera','#93c5fd'],['mesosfera','#a5b4fc'],['termosfera','#c4b5fd'],['exosfera','#e9d5ff']];
function atmC(c,x,y,w,h,op){op=op||{};const n=5,hh=h/n;CAM.forEach((l,j)=>{const yy=y+h-(j+1)*hh;c.fillStyle=l[1];c.fillRect(x,yy,w,hh);if(op.hi===j){c.strokeStyle='#db2777';c.lineWidth=4;c.strokeRect(x+2,yy+2,w-4,hh-4);}if(op.lab){c.fillStyle=INK;c.font='800 12px system-ui';c.textAlign='left';c.fillText(op.lab===2&&!op.ok?.[j]?'?':l[0],x+8,yy+18);}});
 c.fillStyle='#65a30d';c.fillRect(x,y+h,w,10);}
function atmI(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 if(k==='nuvem')esf(c,'nuvem',0,0,1);
 else if(k==='ar'){c.strokeStyle='#0ea5e9';c.lineWidth=3;c.beginPath();c.arc(-8,0,8,0,7);c.stroke();c.beginPath();c.arc(10,-6,6,0,7);c.stroke();c.beginPath();c.arc(8,12,5,0,7);c.stroke();}
 else if(k==='ozonio'){c.fillStyle='#fde68a';c.beginPath();c.arc(-22,-14,9,0,7);c.fill();c.strokeStyle='#f59e0b';c.setLineDash([4,3]);c.beginPath();c.moveTo(-14,-8);c.lineTo(0,4);c.stroke();c.setLineDash([]);c.fillStyle='#38bdf8';c.fillRect(-28,6,56,8);c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText('O₃',14,0);}
 else if(k==='meteoro'){c.strokeStyle='#f97316';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-24,-16);c.lineTo(10,8);c.stroke();c.fillStyle='#fde047';c.beginPath();c.arc(12,10,6,0,7);c.fill();}
 else if(k==='aurora'){['#22c55e','#a855f7','#06b6d4'].forEach((cl,j)=>{c.strokeStyle=cl;c.lineWidth=4;c.beginPath();c.moveTo(-26,8-j*7);c.quadraticCurveTo(-8,-14-j*7,6,4-j*7);c.quadraticCurveTo(16,14-j*7,26,-4-j*7);c.stroke();});}
 else if(k==='frio'){c.strokeStyle='#2563eb';c.lineWidth=3;for(let a=0;a<6;a++){const r=a*Math.PI/3;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(r)*18,Math.sin(r)*18);c.stroke();}}
 else if(k==='balao'){c.fillStyle='#f43f5e';c.beginPath();c.arc(0,-8,14,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(0,6);c.lineTo(0,20);c.stroke();c.fillStyle='#fbbf24';c.fillRect(-5,18,10,7);}
 c.restore();}
const PRV=['Nenhum','Um ou dois','Três ou mais'],prevT=()=>`Você previu: ${G.hipT.toLowerCase()}. Você cometeu ${G.err} ${G.err===1?'erro':'erros'}. ${(G.hip===0&&G.err===0)||(G.hip===1&&G.err>0&&G.err<3)||(G.hip===2&&G.err>=3)?'A previsão bateu com o resultado.':G.err<[0,1,3][G.hip]?'Você foi melhor do que esperava.':'Vale rever esse assunto com calma.'}`;
fimH=(msg)=>acao(`${msg} ${prevT()}`);
const HQ='Quantos erros você acha que vai cometer neste nível?';
const pilula=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.5);c.fillStyle='#f472b6';c.beginPath();c.roundRect(-22,-9,22,18,[9,0,0,9]);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(0,-9,22,18,[0,9,9,0]);c.fill();c.strokeStyle='#334155';c.lineWidth=2;c.beginPath();c.roundRect(-22,-9,44,18,9);c.stroke();c.restore();};

/* ---------- FASE 1 ---------- */
function f1(){classif({tit:'Nível 1 · Natural ou sintético?',fita:'De onde vem o material?',bg:['#bbf7d0','#bae6fd'],cor:['#16a34a','#2563eb'],lab:['natural','sintético'],cd:['natural','sintético'],bt:['Natural','Sintético'],dica:'veio pronto da natureza ou foi produzido numa indústria?',des:(c,k,x,y,t)=>k==='pilula'?pilula(c,x,y,1.3):ico2(c,k,x,y,t),
 IT:[['Madeira','madeira',0,'A madeira vem das árvores.'],['Garrafa PET','plastico',1,'O plástico é produzido pela indústria.','Garrafa'],['Pedra','pedra',0,'Rochas se formam na natureza.'],['Comprimido','pilula',1,'Medicamentos são produzidos com ciência e tecnologia.'],['Folha','folha',0,'Folhas são partes de plantas.'],['Sacola','plastico',1,'Sacolas plásticas são sintéticas.']],
 P:['Desafio final do 6º ano. Primeira parada: os materiais, das semanas 08 e 09.','Antes de cada nível você vai prever quantos erros vai cometer. No fim, o jogo compara a previsão com o resultado.','São seis materiais. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: veio pronto da natureza ou foi fabricado?',ini:'Primeiro material: madeira.',fim:'Seis materiais classificados.',
 sint:'Madeira, pedra e folha são naturais. Garrafa PET, comprimido e sacola plástica são sintéticos, produzidos com ciência e tecnologia. Materiais sintéticos trazem benefícios, como os remédios, e também impactos, como o lixo plástico nos rios. Essa foi a habilidade EF06CI04, das semanas 08 e 09.',perg:'Cite um benefício e um impacto de um material sintético da sua casa.',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 2 ---------- */
function f2(){ordem({tit:'Nível 2 · Do bíceps ao corpo',fita:'Monte a escada do músculo',cor:'#db2777',bg:['#fbcfe8','#fed7aa'],ET:['Célula muscular','Tecido muscular','Bíceps','Sistema muscular','Organismo'],DS:['a unidade que se contrai','células iguais juntas','um órgão do braço','todos os músculos','a pessoa inteira'],cad:['célula','tecido','órgão','sistema','organismo'],
 des:(c,k,x,y,t)=>{c.fillStyle=['#fecdd3','#fda4af','#fb7185','#f43f5e','#be123c'][k];c.beginPath();c.arc(x,y,6+k*3,0,7);c.fill();},
 ER:(j,p)=>j>p?'Esse degrau é grande demais para agora.':'Esse degrau já ficou para trás.',
 P:['Segunda parada: os níveis de organização, das semanas 13 e 14, com os músculos das semanas 21 a 23.','Monte a escada do bíceps, da menor unidade até o organismo inteiro.','São cinco degraus. Escolha nos botões o próximo. Fora de ordem perde pontos.'],
 ini:'Qual é o primeiro degrau, o menor?',fim:'A escada do músculo está completa.',rod:'célula, tecido, órgão, sistema, organismo',
 sint:'A célula muscular forma o tecido muscular, que forma o bíceps, um órgão. Os músculos do corpo formam o sistema muscular, que trabalha com os sistemas ósseo e nervoso no organismo. Foram as habilidades EF06CI05, EF06CI06 e EF06CI09.',perg:'Que outro órgão você conseguiria colocar numa escada assim?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 3 ---------- */
function f3(){multi({tit:'Nível 3 · Sentidos e escolhas',fita:'Sistema nervoso e visão',cor:'#7c3aed',bg:['#e9d5ff','#fbcfe8'],des:(c,k,x,y,t)=>cerebroL(c,x-12,y-14,.3,t,{}),
 Q:[{d:'cer',q:'Quem enxerga mal de perto, por hipermetropia, usa lente...',ops:['Divergente','Convergente','Escura'],c:1,ok:'A hipermetropia se corrige com lente convergente.',cad:'Hipermetropia',val:'convergente'},
  {d:'cer',q:'Onde a imagem que o olho capta é interpretada?',ops:['No cérebro','Na lente do olho','No nariz'],c:0,ok:'O olho capta e o cérebro interpreta.',cad:'Visão',val:'cérebro'},
  {d:'cer',q:'Os nervos levam mensagens entre...',ops:['O coração e o pulmão','O estômago e o fígado','O cérebro e o corpo'],c:2,ok:'O sistema nervoso liga cérebro, medula e corpo.',cad:'Nervos',val:'cérebro-corpo'},
  {d:'cer',q:'Recusar um energético que oferecem antes de dormir é uma escolha que...',ops:['Protege o sono','Não muda nada','Faz mal à saúde'],c:0,ok:'A cafeína pode atrapalhar o sono.',cad:'Escolha',val:'protege'}],
 P:['Terceira parada: o sistema nervoso, a visão e as escolhas, das semanas 15 a 25.','Lembre: o olho capta a imagem, o cérebro interpreta, e substâncias psicoativas mudam o funcionamento do sistema nervoso.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A hipermetropia se corrige com lente convergente. O cérebro interpreta as imagens captadas pelo olho. Os nervos levam mensagens entre o cérebro e o corpo. E recusar um energético à noite protege o sono. Foram as habilidades EF06CI07, EF06CI08 e EF06CI10.',perg:'Que hábito ajuda a cuidar do seu sistema nervoso?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 4 ---------- */
function f4(){classif({tit:'Nível 4 · Do centro ao céu',fita:'De que parte da Terra é?',bg:['#fed7aa','#bae6fd'],cor:['#ea580c','#6366f1','#a16207'],lab:['interior','atmosfera','rochas'],cd:['interior','atmosfera','rochas'],bt:['Interior da Terra','Atmosfera','Rochas e fósseis'],dica:'lá dentro, lá em cima ou na superfície?',des:(c,k,x,y,t)=>k==='next'||k==='manto'?(c.save(),c.beginPath(),c.arc(x,y,36,0,7),c.clip(),terraC(c,x,y,36,{hi:k}),c.restore()):k==='ozonio'||k==='aurora'?atmI(c,k,x,y,1.4):k==='concha'?fos(c,k,x,y,1.5):rk(c,k,x,y,1.3),
 IT:[['Metal líquido','next',0,'O núcleo externo é de metal líquido.'],['Ozônio','ozonio',1,'A camada de ozônio fica na estratosfera.'],['Fóssil','concha',2,'Fósseis ficam em rochas sedimentares.'],['Rocha lenta','manto',0,'O manto é de rocha quente que se move devagar.'],['Auroras','aurora',1,'As auroras aparecem na termosfera.'],['Mármore','marmore',2,'O mármore é uma rocha metamórfica.']],
 P:['Quarta parada: as camadas da Terra, as rochas e os fósseis, das semanas 26 a 32.','Lembre: o interior tem crosta, manto e núcleo; a atmosfera tem camadas com fenômenos diferentes; e as rochas guardam fósseis.','São seis cartões. Classifique cada um. Resposta errada perde pontos.'],
 erro:'Pergunte: isso fica lá dentro, lá em cima ou nas rochas da superfície?',ini:'Primeiro cartão: metal líquido.',fim:'Seis cartões classificados.',
 sint:'Metal líquido e rocha lenta ficam no interior: núcleo externo e manto. Ozônio e auroras ficam na atmosfera. Concha fóssil e mármore são assunto das rochas. Foram as habilidades EF06CI11 e EF06CI12.',perg:'Que camada da Terra você gostaria de visitar, se pudesse?',
 hq:HQ,hops:PRV,hc:-1});}

/* ---------- FASE 5 ---------- */
function f5(){multi({tit:'Nível 5 · A Terra se move',fita:'Forma e movimentos',cor:'#ea580c',bg:['#fed7aa','#fde68a'],des:(c,k,x,y,t)=>icoR(c,k,x,y,2),
 Q:[{d:'eclipse',q:'A sombra da Terra na Lua é sempre redonda. Isso é evidência de que a Terra é...',ops:['Plana','Esférica','Quadrada'],c:1,ok:'Só a esfera faz sombra sempre redonda.',cad:'Eclipse',val:'esférica'},
  {d:'sol',q:'Eratóstenes calculou o tamanho da Terra usando...',ops:['Satélites','Um avião','Duas sombras'],c:2,ok:'Ângulo da sombra e distância entre as cidades.',cad:'Eratóstenes',val:'sombras'},
  {d:'volta',q:'A sombra do gnômon muda de manhã à tarde por causa da...',ops:['Rotação','Translação','Chuva'],c:0,ok:'A rotação muda a posição do Sol no céu.',cad:'Sombra do dia',val:'rotação'},
  {d:'foto',q:'As estações do ano existem principalmente por causa...',ops:['Da distância ao Sol','Da inclinação do eixo','Das nuvens no céu de inverno'],c:1,ok:'O eixo inclinado durante a translação.',cad:'Estações',val:'eixo inclinado'}],
 P:['Última parada do ano: a forma e os movimentos da Terra, das semanas 33 a 37.','Lembre do navio, do eclipse, de Eratóstenes, do gnômon e da lanterna.','São quatro questões. Toque na melhor resposta. Resposta errada perde pontos.'],
 ini:'Primeira questão. Toque na resposta.',fim:'Quatro questões respondidas.',
 sint:'A sombra sempre redonda no eclipse é evidência da Terra esférica. Eratóstenes calculou o tamanho da Terra com sombras em duas cidades. A rotação muda a sombra ao longo do dia. E as estações vêm da inclinação do eixo durante a translação. Foram as habilidades EF06CI13 e EF06CI14. Com isso termina a trilha de 40 semanas do 6º ano.',perg:'Olhando suas previsões de hoje, que semana você vai rever nas férias?',
 hq:HQ,hops:PRV,hc:-1});}
