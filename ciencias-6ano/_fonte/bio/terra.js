/* ---------- Terra em corte ---------- */
function terraC(c,x,y,R,op){op=op||{};const hi=op.hi||'',L=[['crosta',1,'#65a30d'],['manto',.97,'#ea580c'],['next',.55,'#facc15'],['nint',.19,'#fef3c7']];c.save();L.forEach(l=>{c.fillStyle=l[2];c.beginPath();c.arc(x,y,R*l[1],0,7);c.fill();});c.strokeStyle='#7c2d12';c.lineWidth=1.5;L.forEach(l=>{c.beginPath();c.arc(x,y,R*l[1],0,7);c.stroke();});
 if(hi){const l=L.find(z=>z[0]===hi),ix=L.indexOf(l),ri=R*l[1],ro=ix<3?R*L[ix+1][1]:0;c.strokeStyle='#db2777';c.lineWidth=4;c.beginPath();c.arc(x,y,ri,0,7);c.stroke();if(ro){c.beginPath();c.arc(x,y,ro,0,7);c.stroke();}}
 if(op.cut){c.fillStyle='rgba(255,255,255,.0)';}
 if(op.lab){c.font='800 11px system-ui';c.textAlign='left';[['crosta',R*.985,-.5],['manto',R*.76,-.2],['núcleo externo',R*.37,.15],['núcleo interno',0,0]].forEach((l,k)=>{const px=x+Math.cos(l[2])*l[1],py=y+Math.sin(l[2])*l[1]+(k===3?4:0);const w=c.measureText(l[0]).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(px-(k===3?w/2:0)-4,py-12,w+8,17,6);c.fill();c.fillStyle=INK;c.textAlign=k===3?'center':'left';c.fillText(l[0],px,py);});}
 c.restore();}
