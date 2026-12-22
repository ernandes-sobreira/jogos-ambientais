/* Boa constrictor. Contact points use world units. */
(() => {
 'use strict';
 const {sin,cos,PI}=Math;
 function ring(c,x,y,a,b,tilt,thick){
  c.save();c.translate(x,y);c.rotate(tilt);
  const g=c.createLinearGradient(0,-b-thick/2,0,b+thick/2);
  for(const [t,col] of [[0,'#f5df98'],[.25,'#a78a57'],[.5,'#88613b'],[.75,'#d5b473'],[1,'#67401e']])g.addColorStop(t,col);
  c.beginPath();c.ellipse(0,0,a,b,0,0,PI*2);
  c.strokeStyle='#251b10';c.lineWidth=thick+2;c.stroke();
  c.strokeStyle=g;c.lineWidth=thick;c.stroke();
  // Alternating saddles and paler centres along each coil.
  for(let i=0;i<14;i++){
   let t=2*PI*(i+.3)/14,p=a*cos(t),q=b*sin(t),r=Math.atan2(b*cos(t),-a*sin(t));
   c.save();c.translate(p,q);c.rotate(r);
   let half=Math.hypot(a*sin(t),b*cos(t))*.145;
   c.scale(half,thick*.46);
   c.fillStyle='#48301f';c.beginPath();c.moveTo(-1,-1);c.quadraticCurveTo(-.1,-.1,-.97,.9);c.lineTo(1,.9);
   c.quadraticCurveTo(.1,0,1,-1);c.closePath();c.fill();
   c.fillStyle='#946438';c.beginPath();c.ellipse(0,-.53,.45,.27,0,0,PI*2);c.fill();c.restore();
  }
  c.restore();
 }
 const poses=[
  [65,71,645,364,377,422,93],
  [778,66,643,368,1060,423,104],
  [55,480,639,502,365,970,97],
  [768,447,728,542,1068,979,110]
 ];
 function onBranch(c,x,y,t=0){
  const photo=img('boa-galho');
  if(ready(photo)){
   const motion=.5-.5*cos(t*2.1+.52*sin(t*1.72));
   const [left,top,width,height,cx,cy,span]=poses[Math.min(3,Math.floor(motion*3.7))];
   const k=span/width;
   c.save();c.translate(x-5,y);
   c.beginPath();c.ellipse(0,0,39,5,0,0,PI*2);c.fillStyle='rgba(20,13,5,.44)';c.fill();
   c.drawImage(photo,left,top,width,height,(left-cx)*k,(top-cy)*k,width*k,height*k);
   c.restore();
   return;
  }
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  const lift=sin(t*1.77),sweep=sin(t*1.33),breath=sin(t*2.4);
  c.fillStyle='rgba(19,20,8,.47)';c.beginPath();c.ellipse(-6,0,41,5,0,0,PI*2);c.fill();
  ring(c,-6,-14,33,8,-.055,15);
  ring(c,-9,-24+breath*.6,26,7,.135,14);
  ring(c,-9,-32+breath*.9,18,5.5,-.18,11);
  // Articulated neck emerges from the back coil; the chin tracks a moving point.
  const hx=30+sweep*6,hy=-36+lift*8+breath;
  c.beginPath();c.moveTo(-10,-34+breath);c.bezierCurveTo(-21,-58+lift*7,9,hy-2,hx,hy);
  c.strokeStyle='#261c0f';c.lineWidth=12;c.stroke();
  c.strokeStyle='#bc955a';c.lineWidth=10;c.stroke();
  c.lineCap='butt';c.setLineDash([4,6]);c.lineWidth=9;c.strokeStyle='#513319';c.stroke();
  c.setLineDash([]);c.lineWidth=2.1;c.strokeStyle='#f9d5927a';c.stroke();
  c.translate(hx,hy);c.rotate(.07+cos(t*1.77)*.16);
  const chin=c.createLinearGradient(0,-8,0,7);
  chin.addColorStop(0,'#e2c08c');chin.addColorStop(.47,'#9d7446');chin.addColorStop(.68,'#c2935e');chin.addColorStop(1,'#ffe3ad');
  c.beginPath();c.moveTo(-5,4);c.bezierCurveTo(-13,-8,-4,-11,7,-8);c.bezierCurveTo(15,-6,21,-4,20,0);
  c.bezierCurveTo(20,7,4,8,-5,4);c.closePath();
  c.fillStyle=chin;c.fill();c.lineWidth=1.1;c.strokeStyle='#362411';c.stroke();
  c.fillStyle='#372113';c.beginPath();c.moveTo(-7,0);c.lineTo(9,-3.6);c.lineTo(13,-2);c.lineTo(-5,3);c.closePath();c.fill();
  c.beginPath();c.moveTo(5,2);c.quadraticCurveTo(14,3.5,20,1);c.lineWidth=.8;c.stroke();
  c.fillStyle='#e6ac41';c.beginPath();c.arc(9,-2.9,2.2,0,2*PI);c.fill();
  c.fillStyle='#140e0b';c.beginPath();c.ellipse(9,-2.9,1,2.1,0,0,2*PI);c.fill();
  c.fillStyle='#ffffd0';c.fillRect(8.9,-4.2,1,1);c.fillStyle='#201807';c.fillRect(16.8,-3,1.4,1);
  const flick=Math.max(0,sin(t*2.9)-.72)*43;
  if(flick>1){
   const ry=1+sin(t*34)*2;c.beginPath();c.moveTo(19,1.4);c.quadraticCurveTo(21+flick*.36,ry+1,20+flick,ry);
   c.lineTo(21+flick*1.33,ry-1.8);c.moveTo(20+flick,ry);c.lineTo(21+flick*1.33,ry+1.8);c.strokeStyle='#721f33';c.lineWidth=1.1;c.stroke();
  }
  c.restore();
 }
 function carry(c,t=0,wrap=0){
  const im=img('boa-voo');if(!ready(im))return;
  const tight=Math.max(0,Math.min(1,wrap)), cycle=t*(1.82+.03*sin(t*1.6)), down=cycle%1>.51;
  const high=tight>=.49, col=down?656:0, ax=col+338,ay=high?876:272;
  c.save();
  c.translate(sin(t*18)*tight*1.4,1.5*sin(cycle*2*PI));
  c.rotate(tight*(sin(t*13)*.048+sin(t*25)*.015));
  const k=.241;
  c.scale(k,k);c.translate(-ax,-ay);
  // The hanging tail in the left panel overlaps the next row's bounding box.
  // Follow the transparent seam instead of cutting off a tail or flight feather.
  if(!down){
   c.beginPath();c.moveTo(0,600);c.lineTo(211,600);c.lineTo(260,641);c.lineTo(347,641);c.lineTo(395,600);c.lineTo(656,600);
   c.lineTo(656,high?1199:0);c.lineTo(0,high?1199:0);c.closePath();c.clip();
  }
  const top=high?(down?770:600):0,block=high?1199-top:645;
  c.drawImage(im,col,top,656,block,col,top,656,block);
  c.restore();
 }
 window.Boa=Object.freeze({onBranch,carry});
})();
