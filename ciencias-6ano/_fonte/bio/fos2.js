/* ---------- fósseis extras ---------- */
function fos2(c,k,x,y,s){s=s||1;if(['concha','peixe','folha','osso'].includes(k))return fos(c,k,x,y,s);c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#57534e';c.lineWidth=2;
 if(k==='pegada'){c.fillStyle='#a8a29e';c.beginPath();c.ellipse(0,6,9,12,0,0,7);c.fill();c.stroke();[[-12,-14],[0,-20],[12,-14]].forEach(v=>{c.beginPath();c.moveTo(v[0]*.4,-4);c.lineTo(v[0],v[1]);c.lineWidth=5;c.stroke();});}
 else if(k==='toca'){c.strokeStyle='#78716c';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-22,-14);c.bezierCurveTo(-6,-14,-14,14,4,10);c.quadraticCurveTo(18,6,22,16);c.stroke();}
 else if(k==='ambar'){c.fillStyle='rgba(245,158,11,.85)';c.beginPath();c.ellipse(0,0,22,16,.3,0,7);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.ellipse(0,0,6,3,0,0,7);c.fill();c.strokeStyle=INK;c.lineWidth=1;[-4,0,4].forEach(v=>{c.beginPath();c.moveTo(v,-2);c.lineTo(v-3,-7);c.moveTo(v,2);c.lineTo(v-3,7);c.stroke();});c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(-10,-6,4,2,.3,0,7);c.fill();}
 else if(k==='agua'){c.fillStyle='rgba(196,181,253,.8)';c.beginPath();c.arc(0,-2,16,Math.PI,0);c.closePath();c.fill();c.stroke();c.strokeStyle='#8b5cf6';[-10,-3,4,11].forEach(v=>{c.beginPath();c.moveTo(v,-2);c.quadraticCurveTo(v+4,8,v,18);c.stroke();});}
 else if(k==='molde'){c.fillStyle='#a8a29e';c.beginPath();c.roundRect(-24,-18,48,36,6);c.fill();c.stroke();c.strokeStyle='#57534e';c.beginPath();c.arc(0,4,11,Math.PI,0);c.stroke();[-6,0,6].forEach(v=>{c.beginPath();c.moveTo(0,4);c.lineTo(v,-6);c.stroke();});}
 else if(k==='marca'){c.fillStyle='#a8a29e';c.beginPath();c.roundRect(-24,-18,48,36,6);c.fill();c.stroke();c.save();c.scale(.8,.8);fos(c,'folha',0,0,1);c.restore();}
 else if(k==='seco'){c.fillStyle='#fde047';c.beginPath();c.arc(-14,-12,7,0,7);c.fill();c.fillStyle='#16a34a';c.beginPath();c.ellipse(6,8,14,6,.4,0,7);c.fill();}
 else if(k==='chuva'){fos(c,'osso',0,6,.8);c.strokeStyle='#0ea5e9';[-14,-2,10].forEach(v=>{c.beginPath();c.moveTo(v,-20);c.lineTo(v-3,-10);c.stroke();});}
 c.restore();}
