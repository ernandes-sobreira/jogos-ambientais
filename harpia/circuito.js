// Each passage owns its approach. Times and distances use the same units as step().
function routeLeg(g) {
 if(g.leg)return g.leg;
 const i=g.i;
 const gust=mission.wind&&i&&!g.under&&(
  mission.fire ? (i===3||mission.cut&&i===5) : i%2===1
 );
 // Never spawn a falling limb above a logged clearing.
 const fall=i&&!gust&&!(mission.cut&&(trees[i].removed||trees[i-1].removed))&&
  (!mission.mob||mission.wind||i%2===1);
 let a=g.leg={kind:gust?'gust':fall?'fall':'clear',t:0,tip:'',used:false};
 if(gust) {
  // Push across the flight path. Leave room on the other side to compensate.
  a.dir=g.y<380?1:-1;
  a.force=mission.sky==='storm'?273:242;
 }else if(fall) {
  a.up=g.y>370;
  a.x=g.x-(g.under?504:484);
  // The falling limb has a fixed launch time and trajectory. Braking or
  // accelerating changes when the bird crosses this trajectory.
  a.cross=(a.x-p.x)/mission.pace;
  a.launch=a.cross-Math.sqrt(((a.up?586:154)+80)/490);
 }
 return a;
}
function routeTip(){
 const g=gates[done],a=g?.leg;
 if(!g||!a||g.hit||flock&&flock.stage!=='wait')return '';
 if(a.tip)return a.tip;
 if(g.under&&g.x-p.x<430)return 'Passe na parte alta do aro';
 return '';
}
// Shared by the simulation and renderer. The first 80 units lie above the screen.
function brokenLimb(a,at=a.t){
 let t=at-a.launch;
 return {x:a.x-184*(at-a.cross),y:-80+490*t*t,
  angle:(a.up?-1:1)*(.78-t*1.24),air:t>=0&&t<1.36};
}
function fallingContact(limb){
 if(!limb.air)return false;
 const dx=p.x-limb.x,dy=p.y-limb.y,cs=Math.cos(limb.angle),sn=Math.sin(limb.angle);
 const reach=clamp(dx*cs+dy*sn,-65,65);
 return Math.hypot(dx-reach*cs,dy-reach*sn)<39;
}
function fireline(g){
 const beat=.5+.5*Math.sin(stageTime*(mission.wind?2.78:2.13)+g.i*1.72);
 return g.y+g.radius+38-(mission.wind?132:121)*beat*beat;
}
function routeForce(g,dt){
 const a=routeLeg(g),d=g.x-p.x;
 a.t+=dt;
 if(a.kind==='gust'){
  if(d<485&&!a.warned){
   a.warned=true;
   a.tip=a.dir>0?'Rajada ↓  ·  Mire acima':'Rajada ↑  ·  Mire abaixo';
   if(!flock||flock.stage==='wait')flash(a.tip,1.22);
   sfx('focus');
  }
  return a.dir*a.force*clamp((294-d)/76,0,1);
 }
 if(a.kind==='fall'&&!a.used){
  let l=brokenLimb(a);
  if(!a.warned){
   a.warned=true;
   a.tip=a.up?'Galho caindo  ·  Suba ou freie':'Galho caindo  ·  Desça ou freie';
   if(!flock||flock.stage==='wait')flash(a.tip,1.16);
   sfx('rustle');
  }
  if(a.t>=a.launch&&!a.snapped){a.snapped=true;sfx('branch')}
  if(l.x<p.x-110||a.snapped&&(!l.air||l.y>790)){a.used=true;a.tip=''}
  else if(fallingContact(l)&&!roll) {
   a.used=true;a.tip='';
   if(hurt('Atingida na queda do galho',9))p.vy+=190;
  }
 }
 return 0;
}
function raceFlight(dt){
 const gate=gates[done];if(!gate)return;
 const v=moveVector(),speed=mission.pace,push=routeForce(gate,dt);
 if(finished)return;
 if(Math.abs(v.y)>.08)altitude=null;
 const vy=altitude===null?v.y*535:clamp((altitude-p.y)*(push?2.08:6.8),-535,535);
 const cruise=speed*(slow>0?.38:boost>0?1.65:1);
 p.vx=mix(p.vx,Math.max(69,cruise+v.x*84+wind*35),1-Math.exp(-dt*7));
 p.vy=mix(p.vy,vy+wind*(push?53:102)+push+(mission.sky==='storm'?38:0),1-Math.exp(-dt*12));
 p.x+=p.vx*dt;p.y=clamp(p.y+p.vy*dt,82,702);
 p.pitch=mix(p.pitch,clamp(p.vy/770,-.19,.39),1-Math.exp(-dt*8));p.beat+=dt*(p.vy<-25?1.47:.91);
 if(Math.floor(p.beat/.52)!==p.wing){p.wing=Math.floor(p.beat/.52);if(p.wing%4<2)sfx('wing')}
 if(!gate.hit&&barrierContact(gate)){
  gate.hit=true;hurt(gate.under?'As chamas te atingiram':'Bateu no galho',12);
  if(finished)return;
 }
 if(p.x<gate.x)return;
 let miss=Math.abs(p.y-gate.y)>gate.radius;
 if(miss&&!gate.hit){hurt('Fora da passagem',6);if(finished)return}
 if(miss||gate.hit){
  p.x=gate.x-392;p.vx=speed*.65;p.vy=0;boost=0;slow=.52;gate.hit=false;
  if(gate.leg.kind==='gust'){gate.leg.warned=false;gate.leg.tip=''}
  camera(1,true);return;
 }
 const perfect=Math.abs(p.y-gate.y)<gate.radius*.34;
 gate.reward=180+(boost>0?60:0)+(perfect?90:0);
 gate.perfect=perfect;gate.at=stageTime;
 clearCount++;score+=gate.reward;sfx('mark');
 done++;known.add(6);passCheck();
}
function barrierContact(g){
 if(g.under)return Math.abs(p.x-(g.x-66))<100&&p.y+18>=fireline(g);
 // Keep the static habitat snags in their original coordinates.
 if(g.i==null){
  const t=(p.x-g.tx)*(g.dir||1)/326;
  if(t<0||t>1.02)return false;
  return Math.abs(p.y-(g.by+Math.sin(t*Math.PI)*28-13*t))<(t<.22?52:41);
 }
 const t=(p.x-g.tx)/222;
 if(t<-.04||t>1.04)return false;
 const axis=g.by+13-31*Math.pow(Math.max(0,t),3);
 return Math.abs(p.y-axis)<(t<.2?50:39);
}
// Keep the cue in front of the eagle, even on a narrow phone.
function drawRouteCue(x,y,dir,color){
 const s=cam.s,k=clamp(.78/s,1,1.48);
 ctx.save();ctx.translate(clamp(x,p.x+94/s,cam.x+(w-38)/s),clamp(y,cam.y+97/s,cam.y+(h-60)/s));
 ctx.scale(k,k*dir);
 ctx.fillStyle='#0b261fef';ctx.strokeStyle=color;ctx.lineWidth=2.7;
 ctx.beginPath();ctx.arc(0,0,28,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.lineWidth=4.6;ctx.beginPath();ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=-11;i<8;i+=12){ctx.moveTo(-11,i);ctx.lineTo(0,i+10);ctx.lineTo(11,i)}
 ctx.stroke();ctx.restore();
}
function drawApproach(g){
 const a=g.leg;
 if(!a||!a.warned)return;
 const s=cam.s;
 ctx.save();ctx.scale(s,s);ctx.translate(-cam.x,-cam.y);
 if(a.kind==='gust'){
  const x=g.x-294,dir=a.dir;
  const c=ctx.createLinearGradient(x,0,g.x,0);
  c.addColorStop(0,'#61ccf800');c.addColorStop(.3,'#71dfff36');c.addColorStop(1,'#71c2ff0c');
  ctx.fillStyle=c;ctx.fillRect(x,0,294,H);
  ctx.lineWidth=2.5;ctx.lineCap='round';ctx.strokeStyle='#d3f8ffbb';
  for(let j=0;j<18;j++){
   const xx=x+18+(j*113)%214;
   const q=(j*173+a.t*(276+27*(j%4)))%(H+170)-85;
   const yy=dir===1?q:H-q;
   ctx.beginPath();ctx.moveTo(xx,yy-dir*55);
   ctx.quadraticCurveTo(xx+14,yy-dir*30,xx+4,yy);ctx.stroke();
  }
  if(g.x-p.x>100)drawRouteCue(g.x-105,g.y-dir*113,-dir,'#b1f9ff');
 }else if(a.kind==='fall'){
  const l=brokenLimb(a);
  if(!a.used){
   // The red trace samples the actual ballistic arc, from the limb to the ground.
   ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
   const t=Math.max(a.launch,a.t),end=a.launch+1.35;
   const z=brokenLimb(a,t),b=brokenLimb(a,end);
   ctx.moveTo(z.x,z.y);
   ctx.quadraticCurveTo((z.x+b.x)/2,z.y+490*(t-a.launch)*(end-t),b.x,b.y);
   ctx.lineWidth=114;ctx.strokeStyle='#ff481c43';ctx.stroke();
   ctx.lineWidth=3;ctx.setLineDash([8,10]);ctx.strokeStyle='#ffd296ee';ctx.stroke();ctx.setLineDash([]);
   // Leaves precede the crack. A double chevron signals the safer altitude.
   for(let j=0;j<9;j++){
    const q=(j*.283+a.t*.99)%1;
    const xx=a.x+120-171*q+Math.sin(j+q*9)*30,yy=q*482;
    ctx.fillStyle=j%2?'#edb242':'#b2c855';ctx.beginPath();
    ctx.ellipse(xx,yy,8,3.2,q*11+j,0,Math.PI*2);ctx.fill();
   }
   drawRouteCue(a.x,a.up?170:592,a.up?-1:1,'#ffdc73');
  }
  if(l.air){
   ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.angle);
   ctx.shadowColor='#ff8837';ctx.shadowBlur=7;
   let im=img('risco');if(ready(im))ctx.drawImage(im,-78,-24,156,48);
   ctx.strokeStyle='#ff934d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-77,-17);ctx.lineTo(-77,20);ctx.stroke();ctx.restore();
  }
 }
 ctx.restore();
}
function drawRoute(parts=gates){
 const s=cam.s;
 for(let g of parts){
  const x=(g.x-cam.x)*s,y=(g.y-cam.y)*s,r=(g.radius||0)*s;
  if(g.i!=null&&g.i===done)drawApproach(g);
  if(x< -285*s||x>w+250*s)continue;
  if(g.under){
   const base=Math.max(h+22,(H-cam.y+38)*s),top=(fireline(g)-cam.y)*s;
   Clima.fire(x-66*s,base,222*s,base-top,clock);
   if(g.i===done){
    ctx.save();ctx.strokeStyle='#ffbd69';ctx.lineWidth=1.75;
    ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(x-166*s,top);ctx.lineTo(x+34*s,top);ctx.stroke();ctx.restore();
   }
  }else{
   const bx=(g.tx-cam.x)*s,by=(g.by-cam.y)*s,im=img('risco');
   const z=g.i==null?s:s*.71;
   ctx.save();if(g.dir<0){ctx.translate(bx*2,0);ctx.scale(-1,1)}
   if(ready(im))ctx.drawImage(im,bx-12*z,by-46*z,343*z,107*z);
   ctx.save();ctx.beginPath();ctx.moveTo(bx+273*z,by-1*z);ctx.lineTo(bx+313*z,by-19*z);
   ctx.lineWidth=3.8;ctx.lineCap='round';ctx.strokeStyle='#ff8c45';ctx.shadowColor='#ff5320';ctx.shadowBlur=9;ctx.stroke();ctx.restore();ctx.restore();
  }
  if(g.i==null)continue;
  if(g.i<done){
   const age=stageTime-g.at;
   if(age<.98){
    ctx.save();ctx.globalAlpha=clamp((.98-age)*3.3,0,1);
    ctx.font='800 14px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=4;
    ctx.strokeStyle='#09271d';ctx.fillStyle=g.perfect?'#ffe482':'#e9f6df';
    const txt=(g.perfect?'Centro  ':'')+'+'+g.reward,xx=Math.max(57,x+age*64),yy=clamp(y-70*s-age*47,80,h-42);
    ctx.strokeText(txt,xx,yy);ctx.fillText(txt,xx,yy);ctx.restore();
   }
   continue;
  }
  const current=g.i===done;
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();ctx.ellipse(0,0,r*.41,r,0,0,2*Math.PI);ctx.lineWidth=7;ctx.strokeStyle='#092d27a6';ctx.stroke();
  ctx.fillStyle='#fbe06c15';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle=g.hit?'#ff8562':current?'#ffe57a':'#fffbe2cc';ctx.stroke();
  if(current){
   ctx.shadowColor='#fff095';ctx.shadowBlur=5;ctx.lineWidth=4;ctx.lineCap='round';
   ctx.beginPath();
   for(let j of [-1,1]){ctx.moveTo(j*r*.40,0);ctx.lineTo(j*r*.26,0)}
   ctx.stroke();
  }
  ctx.restore();
 }
 const g=gates[done];
 if(g){
  const x=(g.x-cam.x)*s,y=(g.y-cam.y)*s;
  if(x>w-24||y<88||y>h-40)beacon(g,'');
 }
}
