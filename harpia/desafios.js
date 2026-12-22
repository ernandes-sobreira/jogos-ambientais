'use strict';
// Game difficulty is in world units and simulated seconds, not field estimates.
let mission,kind,lives,safety,damage,record,defeat,wind,warning,flock,gates,altitude,slow,boost,roll,restRoll,brace,hitStop,clearCount;
const isRace=()=>kind==='race', high=()=>kind==='high';
function setupChallenge(){
 prepareFlight();lives=3;damage=safety=0;wind=slow=boost=roll=restRoll=hitStop=clearCount=0;
 defeat='';warning=false;brace=null;flock=null;altitude=null;gates=[];
 if(high()){Alto.init(mission.tier,mission.n);return}
 if(isRace()){
  const path=[[330,548,238,454,254,544,326],[495,219,406,565,226,492,278],[303,536,262,414,202,466,310]][level%3];
  for(let i=0;i<mission.n;i++){
   const t=trees[i],x=t.x+200,under=mission.fire&&(i%2===0||mission.cut&&t.removed);
   const y=under?210+32*(i%3):path[i];
   const radius=level<5?120:level<16?105:91;
   gates.push({i,x,y,radius,under,tx:t.x,by:y+(y>370?-1:1)*(radius+70),hit:false});
  }
  p.x=143;p.y=346;p.vx=mission.pace;p.vy=0;
 }
 if(mission.mob)spawnFlock(3.6);
}
function lose(reason){
 if(finished||mode==='pass')return;
 defeat=reason;lives=Math.max(0,lives);
 sfx('loss');endGame();
}
function hurt(reason,cost=9){
 if(safety>0||finished||mode!=='fly'||roll>0&&reason.includes('bando'))return false;
 lives--;damage=.65;safety=1.65;hitStop=.16;
 energy=Math.max(0,energy-cost);combo=0;sfx('hit');stats.hits++;
 flash(reason+'  ·  −1 vida',1.28);
 if(lives<=0||energy<=0)lose(lives<=0?reason:'Sem energia');
 return true;
}
function releasePrey(){
 if(!carry)return;
 challenge.dropped++;carry.alive=true;carry.alert=.65;carry=null;chosen=focus=route=brace=null;
}
function spawnFlock(delay){
 flock={delay,t:0,x:0,y:0,stage:'wait',n:mission.mob>1?6:4};
}
function chase(dt){
 let a=flock;
 if(!a||brace)return;
 if(a.stage==='wait'){
  a.delay-=dt;if(a.delay>0)return;
  a.stage='aim';a.t=0;a.dir=p.x>W-515?-1:1;a.y=p.y;a.x=p.x+360*a.dir;
  sfx('alarm');flash('Bando! Desvie ou esquive',1.05);
 }
 a.t+=dt;
 if(a.stage==='aim'){
  a.x=p.x+a.dir*(305-85*a.t);
  if(a.t>=1.3){
   a.stage='dash';a.t=0;
   const s=a.dir*(a.x-p.x);a.vx=p.vx-a.dir*(s/.56);
  }
 }else{
  a.x+=a.vx*dt;
  if(a.t<1.0&&!a.used&&Math.abs(a.x-p.x)<57&&Math.abs(a.y-p.y)<62){
   a.used=true;
   if(!p.hidden&&!roll&&!route?.locked&&hurt('O bando te expulsou',8)&&!finished){
    releasePrey();perchRelease();point=route=null;
    p.vy=p.y<400?210:-210;p.vx=-150;
    if(!isRace())p.x=clamp(p.x-a.dir*85,45,W-45);
   }else if(roll||p.hidden){challenge.evade++;score+=90;flash('Bando evitado  +90',.9)}
  }
  if(a.t>1.45){
   if(!a.used){challenge.evade++;score+=90;flash('Bando evitado  +90',.9)}
   spawnFlock(mission.mob>1?3.2:5.2);
  }
 }
}
function drawFlock(){
 const a=flock;if(!a||a.stage==='wait'||brace)return;
 const x=(a.x-cam.x)*cam.s,y=(a.y-cam.y)*cam.s;
 if(a.stage==='aim'){
  ctx.save();
  let g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ff452800');g.addColorStop(.56,'#ff692235');g.addColorStop(1,'#ff6e304f');
  ctx.fillStyle=g;ctx.fillRect(0,y-50*cam.s,w,100*cam.s);
  ctx.strokeStyle='#ffe5accc';ctx.lineWidth=1.4;ctx.setLineDash([7,6]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();ctx.restore();
 }
 for(let i=a.n-1;i>=0;i--){
  const dx=a.dir*(i*28+9*Math.cos(4*clock+i)),dy=Math.sin(i*3.93+clock*5)*(i?52:12);
  Fauna.bird(ctx,x+dx*cam.s,y+dy*cam.s,-a.dir,clock*4.2+i*.17,Math.max(36,(65-i*2)*cam.s));
 }
}
function trialTouch(q){
 if(high()){Alto.tap(q);return}
 if(brace){grip();return}
 if(!isRace())return;
 altitude=clamp(cam.y+q.y/cam.s,90,694);
}
function ability(key){
 if(key==='dodge'&&restRoll<=0){roll=1.19;restRoll=3.8;sfx('wing')}
 if(key==='brake'){slow=slow>0?0:2.35;boost=0}
 if(key==='speed'&&energy>6&&boost<=0){boost=1.15;slow=0;energy-=2.5;sfx('wing')}
}
function beginBoa(){
 brace={time:0,duration:mission.grips===3?10:12,need:mission.grips,ok:0,hold:0};
 route=null;p.vx=p.vy=0;sfx('hiss');flash('A cobra se enrolou!',.85);actionKey='';hud();
}
const pulse=()=>.5-.49*Math.cos(brace.time*(level>12?4.75:3.9));
function grip(){
 let b=brace;if(!b||b.hold>0)return;
 b.hold=.31;
 if(Math.abs(pulse()-.5)<.238){
  b.ok++;sfx('grip');flash('Firme!  '+b.ok+'/'+b.need,.45);
  if(b.ok>=b.need){
   brace=null;score+=150;flash('Pouse para comer',1);
   routeTo('lift',{x:p.x+p.dir*105,y:p.y-50});
  }
 }else{challenge.missGrip++;b.time+=.5;energy=Math.max(0,energy-2);flash('Aperte na faixa verde',.54)}
}
function fight(dt){
 const b=brace;b.hold=Math.max(0,b.hold-dt);b.time+=dt;p.beat+=dt*1.4;
 p.vy=24*Math.cos(clock*5);p.y+=dt*p.vy;
 if(b.time>=b.duration){
  releasePrey();hurt('A cobra escapou',11);p.vx=-65;p.vy=-55;
 }
}
function gripDisplay(){
 if(!brace)return;
 const b=brace;
 const width=Math.min(310,w*.78),x=w/2-width/2,y=h-81;
 ctx.save();ctx.fillStyle='#0a241fe8';ctx.beginPath();ctx.roundRect(x-11,y-30,width+22,58,15);ctx.fill();
 ctx.font='bold 14px system-ui';ctx.fillStyle='#fffdea';ctx.fillText('Pegada  '+b.ok+'/'+b.need,x,y-10);
 ctx.textAlign='right';ctx.fillStyle='#ffdb88';ctx.fillText(Math.ceil(b.duration-b.time)+' s',x+width,y-10);
 ctx.fillStyle='#b45638';ctx.beginPath();ctx.roundRect(x,y,width,14,7);ctx.fill();
 ctx.fillStyle='#b3e885';ctx.fillRect(x+width*.262,y,width*.476,14);
 ctx.beginPath();ctx.arc(x+pulse()*width,y+7,9,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#112d1b';ctx.lineWidth=2;ctx.stroke();ctx.restore();
}

// Only the splintered limbs project into the flight path. The green limbs
// behind them are the depth plane used for perching.
let snags=[],drops=[];
function prepareFlight(){
 drops=[];snags=[];
 if(high()||isRace())return;
 for(let i=0;i<trees.length;i++){
  const t=trees[i];
  if(t.removed)continue;
  // Different clearances expose low routes, climbing routes and returns.
  const by=i===0?408:[404,333,430,364,408,318,369][(i+level)%7]+(Math.random()-.5)*36;
  const dir=i===0?1:((i+level)%2?-1:1);
  snags.push({tx:t.x,by,x:t.x+dir*170,y:by,dir,under:false});
  if(i>0&&level>3&&(!t.limbs[0].nest||dir<0)){
   const v=(i+level)%2?243:547;
   snags.push({tx:t.x,by:v,x:t.x-dir*170,y:v,dir:-dir,under:false});
  }
 }
}
function hitLimb(){
 if(!snags.length||p.perch||route||brace||safety>0||roll>0||p.clearUntil>clock)return;
 const z=snags.find(barrierContact);
 if(!z)return;
 if(hurt('Bateu no galho',9)&&!finished){
  releasePrey();point=null;
  p.vy=-175;p.y=Math.max(84,z.by-94);p.vx=-p.dir*190;
 }
}
function bloodStep(dt){
 if(!ui.detailed){drops=[];return}
 if(carry&&!brace&&mode==='fly'&&!p.perch&&(clock>(p.nextBlood||0))){
  p.nextBlood=clock+.13+.12*Math.abs(Math.sin(5*clock));
  drops.push({x:p.x+p.dir*(12*Math.sin(27*clock)),y:p.y+47,vx:p.vx*.56,vy:38+Math.max(0,p.vy)*.37,r:2.25+Math.sin(clock*7),life:.86});
 }
 for(let d of drops){d.life-=dt;d.x+=d.vx*dt;d.vy+=884*dt;d.y+=d.vy*dt}
 drops=drops.filter(d=>d.life>0&&d.y<GROUND);
}
function drawDrops(){
 if(!ui.detailed||!drops.length)return;
 ctx.save();
 for(let d of drops){
  let x=(d.x-cam.x)*cam.s,y=(d.y-cam.y)*cam.s;
  let r=Math.max(1.45,d.r*cam.s);
  ctx.globalAlpha=Math.min(1,d.life*2);ctx.fillStyle='#9a1817';ctx.beginPath();
  ctx.ellipse(x,y,r,r*1.8,-Math.atan2(d.vx,d.vy),0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f47657';ctx.fillRect(x-r*.42,y-r*.7,r*.55,r*.78);
 }
 ctx.restore();
}
function snakeClose(){
 const t=ease(Math.min(1,brace.time/.38));
 const x=mix((p.x-cam.x)*cam.s,w*.5,t);
 const y=mix((p.y-cam.y)*cam.s,Math.max(h*.40,Math.min(117,h*.44)),t);
 const k=mix(clamp(cam.s,.73,1.45),Math.min(3.5,w/169,(h-142)/149),t);
 ctx.save();ctx.fillStyle='rgba(8,26,16,'+t*.52+')';ctx.fillRect(0,0,w,h);
 ctx.translate(x,y);ctx.scale(k*p.dir,k);
 Boa.carry(ctx,clock,clamp(.29+.25*Math.sin(clock*3)+brace.time/brace.duration-.075*brace.ok,0,1));
 ctx.restore();
}

