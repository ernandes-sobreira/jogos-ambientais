/* ---------- olho em corte ---------- */
function olhoC(c,x,y,s,t,op){op=op||{};const R=110*s,pu=(op.pup||1);c.save();
 c.fillStyle='#fff';c.strokeStyle='#64748b';c.lineWidth=4;c.beginPath();c.arc(x,y,R,0,7);c.fill();c.stroke();
 c.strokeStyle='#f472b6';c.lineWidth=7*s;c.beginPath();c.arc(x,y,R-6*s,-1.25,1.25);c.stroke();
 c.fillStyle='rgba(186,230,253,.55)';c.strokeStyle='#0284c7';c.lineWidth=3;c.beginPath();c.ellipse(x-R+4*s,y,26*s,52*s,0,1.57,4.71);c.fill();c.stroke();
 c.fillStyle=op.irisCor||'#7c3aed';const gap=12*s*pu;c.fillRect(x-R+18*s,y-50*s,8*s,50*s-gap);c.fillRect(x-R+18*s,y+gap,8*s,50*s-gap);
 c.fillStyle='rgba(224,242,254,.9)';c.strokeStyle='#0369a1';c.lineWidth=2.5;c.beginPath();c.ellipse(x-R+48*s,y,14*s*(op.crist||1),34*s,0,0,7);c.fill();c.stroke();
 c.fillStyle='#facc15';c.strokeStyle='#a16207';c.lineWidth=2;c.beginPath();c.roundRect(x+R-8*s,y+14*s,60*s,18*s,8*s);c.fill();c.stroke();
 if(op.cego){c.fillStyle='#111827';c.beginPath();c.arc(x+R-6*s,y+23*s,6*s,0,7);c.fill();}
 if(op.lab){c.font='800 12px system-ui';c.textAlign='center';[['córnea',x-R-14*s,y-64*s],['íris',x-R+22*s,y-72*s],['cristalino',x-R+52*s,y+56*s],['retina',x+R-22*s,y-86*s],['nervo óptico',x+R+24*s,y+52*s]].forEach(l=>{const w=c.measureText(l[0]).width;c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.roundRect(l[1]-w/2-6,l[2]-13,w+12,19,7);c.fill();c.fillStyle=INK;c.fillText(l[0],l[1],l[2]);});}
 if(op.raios){const fx=x+R-8*s,oy=op.oy||40*s;c.strokeStyle='rgba(234,179,8,.9)';c.lineWidth=2.2;[[-oy,0],[-oy,-14*s],[-oy,14*s]].forEach(([a,b])=>{c.beginPath();c.moveTo(x-R-90*s,y+a);c.lineTo(x-R+48*s,y+b);c.lineTo(fx,y+oy*.45);c.stroke();});c.strokeStyle='rgba(56,189,248,.9)';[[oy,0],[oy,14*s],[oy,-14*s]].forEach(([a,b])=>{c.beginPath();c.moveTo(x-R-90*s,y+a);c.lineTo(x-R+48*s,y+b);c.lineTo(fx,y-oy*.45);c.stroke();});c.strokeStyle='#a16207';c.lineWidth=4;c.beginPath();c.moveTo(fx-4,y+oy*.45);c.lineTo(fx-4,y-oy*.45);c.stroke();c.fillStyle='#a16207';c.beginPath();c.moveTo(fx-4,y+oy*.45+8);c.lineTo(fx-10,y+oy*.45-2);c.lineTo(fx+2,y+oy*.45-2);c.fill();}
 c.restore();}
function arvoreObj(c,x,y,h,inv){c.save();c.translate(x,y);if(inv)c.scale(1,-1);c.strokeStyle='#78350f';c.lineWidth=Math.max(2,h*.08);c.beginPath();c.moveTo(0,h/2);c.lineTo(0,0);c.stroke();c.fillStyle='#ec4899';[[0,-h*.22,h*.28],[-h*.2,-h*.1,h*.2],[h*.2,-h*.1,h*.2]].forEach(b=>{c.beginPath();c.arc(b[0],b[1],b[2],0,7);c.fill();});c.restore();}
