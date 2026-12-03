/* ---------- ícones de revisão ---------- */
function icoV(c,k,x,y,s){s=s||1;c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=2;c.strokeStyle='#334155';
 const copo=(f)=>{c.save();c.beginPath();c.moveTo(-16,-20);c.lineTo(16,-20);c.lineTo(12,20);c.lineTo(-12,20);c.closePath();c.clip();f();c.restore();c.beginPath();c.moveTo(-16,-20);c.lineTo(-12,20);c.lineTo(12,20);c.lineTo(16,-20);c.stroke();};
 if(k==='sal')copo(()=>{c.fillStyle='rgba(125,211,252,.7)';c.fillRect(-20,-10,40,32);});
 else if(k==='oleo')copo(()=>{c.fillStyle='rgba(125,211,252,.7)';c.fillRect(-20,2,40,20);c.fillStyle='rgba(250,204,21,.8)';c.fillRect(-20,-10,40,12);});
 else if(k==='areia')copo(()=>{c.fillStyle='rgba(125,211,252,.7)';c.fillRect(-20,-10,40,32);c.fillStyle='#d97706';c.fillRect(-20,10,40,12);});
 else if(k==='alcool')copo(()=>{c.fillStyle='rgba(203,213,225,.8)';c.fillRect(-20,-10,40,32);});
 else if(k==='bolo'){c.fillStyle='#fbbf24';c.beginPath();c.roundRect(-22,-8,44,24,6);c.fill();c.stroke();c.fillStyle='#92400e';c.fillRect(-22,-8,44,6);c.strokeStyle='#ef4444';[-8,0,8].forEach(v=>{c.beginPath();c.moveTo(v,-14);c.quadraticCurveTo(v+4,-20,v,-26);c.stroke();});}
 else if(k==='bicarb')copo(()=>{c.fillStyle='rgba(254,243,199,.9)';c.fillRect(-20,-14,40,36);for(let i=0;i<10;i++){c.strokeStyle='#0ea5e9';c.beginPath();c.arc(-10+(i*7)%22,-8+(i*11)%24,2.5,0,7);c.stroke();}});
 else if(k==='salina'){c.fillStyle='rgba(125,211,252,.6)';c.fillRect(-26,0,52,14);c.fillStyle='#fff';[-16,-2,12].forEach(v=>{c.beginPath();c.moveTo(v-7,0);c.lineTo(v,-12);c.lineTo(v+7,0);c.fill();c.stroke();});icoR(c,'sol',18,-18,.5);}
 else if(k==='cafe'){c.fillStyle='#fff';c.beginPath();c.moveTo(-18,-18);c.lineTo(18,-18);c.lineTo(0,8);c.closePath();c.fill();c.stroke();c.fillStyle='#78350f';c.beginPath();c.moveTo(-10,-14);c.lineTo(10,-14);c.lineTo(0,0);c.closePath();c.fill();c.fillStyle='#92400e';c.fillRect(-2,10,4,6);c.fillRect(-12,16,24,6);}
 else if(k==='balde'){c.fillStyle='#e5e7eb';c.beginPath();c.moveTo(-18,-16);c.lineTo(18,-16);c.lineTo(14,20);c.lineTo(-14,20);c.closePath();c.fill();c.stroke();c.fillStyle='rgba(180,83,9,.25)';c.fillRect(-16,-8,32,18);c.fillStyle='#92400e';c.fillRect(-14,10,28,9);}
 else if(k==='panela'){c.fillStyle='#94a3b8';c.beginPath();c.roundRect(-20,-6,40,20,4);c.fill();c.stroke();c.fillStyle='#fff';c.fillRect(-14,6,28,4);c.strokeStyle='#cbd5e1';[-8,0,8].forEach(v=>{c.beginPath();c.moveTo(v,-10);c.quadraticCurveTo(v+4,-16,v,-22);c.stroke();});c.fillStyle='#f97316';c.fillRect(-14,16,28,4);}
 else if(k==='suco'){c.fillStyle='#fff';c.beginPath();c.arc(0,-4,16,0,Math.PI);c.fill();c.stroke();c.strokeStyle='#64748b';for(let i=-12;i<=12;i+=4){c.beginPath();c.moveTo(i,-4);c.lineTo(i*.6,8);c.stroke();}c.fillStyle='#f59e0b';c.fillRect(-10,14,20,8);}
 else if(k==='diaNoite'){globo(c,0,0,20,{noite:1});}
 else if(k==='ano'){c.fillStyle='#fff';c.fillRect(-20,-18,40,36);c.strokeRect(-20,-18,40,36);c.fillStyle='#ea580c';c.fillRect(-20,-18,40,9);c.fillStyle=INK;c.font='800 11px system-ui';c.textAlign='center';c.fillText('365',0,12);}
 else if(k==='estacao'){['#16a34a','#f59e0b','#ea580c','#38bdf8'].forEach((cl,j)=>{c.fillStyle=cl;c.beginPath();c.moveTo(0,0);c.arc(0,0,20,j*Math.PI/2,(j+1)*Math.PI/2);c.fill();});}
 else if(k==='hemi'){globo(c,0,0,20,{});c.strokeStyle='#fff';c.beginPath();c.moveTo(-20,0);c.lineTo(20,0);c.stroke();}
 else if(k==='sombra'){c.fillStyle='#bbf7d0';c.fillRect(-24,8,48,6);c.strokeStyle='#7c2d12';c.lineWidth=4;c.beginPath();c.moveTo(0,8);c.lineTo(0,-20);c.stroke();c.strokeStyle='rgba(30,41,59,.7)';c.beginPath();c.moveTo(0,10);c.lineTo(-22,10);c.stroke();}
 else if(k==='cal'){c.fillStyle='#fff';c.fillRect(-20,-18,40,36);c.strokeRect(-20,-18,40,36);c.strokeStyle='#cbd5e1';c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-20,-18+i*9);c.lineTo(20,-18+i*9);c.stroke();c.beginPath();c.moveTo(-20+i*10,-18);c.lineTo(-20+i*10,18);c.stroke();}}
 c.restore();}
