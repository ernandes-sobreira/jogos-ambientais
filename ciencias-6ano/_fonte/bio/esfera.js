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
