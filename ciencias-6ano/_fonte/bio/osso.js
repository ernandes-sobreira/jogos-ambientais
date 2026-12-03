/* ---------- esqueleto ---------- */
function ossoL(c,x1,y1,x2,y2,w,cor){c.save();c.strokeStyle=cor||'#e7e5e4';c.lineCap='round';c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.fillStyle=cor||'#e7e5e4';[[x1,y1],[x2,y2]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],w*.72,0,7);c.fill();});c.strokeStyle='rgba(120,113,108,.55)';c.lineWidth=1.5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore();}
function esqueleto(c,x,y,s,F,hi,t){F=F||{};const on=k=>F[k]||F.todos,hc=k=>hi===k?'#fbbf24':'#e7e5e4',ghost=k=>{c.save();c.globalAlpha=hi===k?.9:.22;};c.save();c.lineJoin='round';
 const P={cranio:()=>{c.fillStyle=hc('cranio');c.strokeStyle='#78716c';c.lineWidth=2.5;c.beginPath();c.arc(x,y-170*s,30*s,0,7);c.fill();c.stroke();c.beginPath();c.roundRect(x-18*s,y-148*s,36*s,18*s,6*s);c.fill();c.stroke();c.fillStyle='#57534e';[-11,11].forEach(d=>{c.beginPath();c.arc(x+d*s,y-174*s,6*s,0,7);c.fill();});},
  coluna:()=>{for(let k=0;k<12;k++){c.fillStyle=hc('coluna');c.strokeStyle='#78716c';c.lineWidth=1.5;c.beginPath();c.roundRect(x-7*s,y-130*s+k*13.5*s,14*s,10*s,3*s);c.fill();c.stroke();}},
  costelas:()=>{c.strokeStyle=hc('costelas');c.lineWidth=5*s;for(let k=0;k<6;k++){const yy=y-115*s+k*12*s,w=(44-k*2)*s;c.beginPath();c.ellipse(x,yy+10*s,w,16*s,0,3.4,6.0);c.stroke();}c.fillStyle=hc('costelas');c.beginPath();c.roundRect(x-5*s,y-118*s,10*s,62*s,4*s);c.fill();},
  bacia:()=>{c.fillStyle=hc('bacia');c.strokeStyle='#78716c';c.lineWidth=2.5;c.beginPath();c.moveTo(x-48*s,y+12*s);c.quadraticCurveTo(x-30*s,y+70*s,x,y+52*s);c.quadraticCurveTo(x+30*s,y+70*s,x+48*s,y+12*s);c.quadraticCurveTo(x,y+30*s,x-48*s,y+12*s);c.fill();c.stroke();},
  umero:()=>{[-1,1].forEach(d=>ossoL(c,x+d*52*s,y-112*s,x+d*64*s,y-30*s,9*s,hc('umero')));},
  antebraco:()=>{[-1,1].forEach(d=>{ossoL(c,x+d*64*s,y-30*s,x+d*70*s,y+48*s,6*s,hc('antebraco'));ossoL(c,x+d*68*s,y-28*s,x+d*78*s,y+46*s,5*s,hc('antebraco'));});},
  femur:()=>{[-1,1].forEach(d=>ossoL(c,x+d*26*s,y+52*s,x+d*28*s,y+150*s,11*s,hc('femur')));},
  tibia:()=>{[-1,1].forEach(d=>ossoL(c,x+d*28*s,y+156*s,x+d*28*s,y+240*s,8*s,hc('tibia')));}};
 ['tibia','femur','bacia','antebraco','umero','costelas','coluna','cranio'].forEach(k=>{if(on(k))P[k]();else{ghost(k);c.setLineDash([4,4]);P[k]();c.setLineDash([]);c.restore();}});c.restore();}
