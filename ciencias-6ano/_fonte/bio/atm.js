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
