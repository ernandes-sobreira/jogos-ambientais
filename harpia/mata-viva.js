'use strict';
// Positions, poses, cover, hits and the two cameras use the same forest coordinates.
const wildArt=['poses-capuchin','poses-sloth','poses-porcupine','mata-verde','mata-galho','mata-cipo'];
let census,misses,lastFood,explored,noiseAt;
function shuffled(xs){
 const a=xs.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function populate(){
 census=new Set();misses=0;lastFood=-1;explored=new Set();resetBonus();noiseAt=0;
 preload(wildArt);
 // Four species occupy separate patches. Replaying the mission changes both
 // the patch and the relative height. The survey never marks an animal.
 const order=kind==='eye'?[Math.random()<.5?1:0,...shuffled([0,1,3,3,2,2])]:[];
 for(let i=0;i<7;i++){
  const t=trees[i]; t.seed=Math.random()*7;
  if(t.removed)continue;
  const slots=shuffled(t.limbs.filter(b=>!b.nest&&!marks.includes(b)));
  function add(type,b){
   if(type!==2&&!b)return;
   if((type===0&&b.j===3||type===1&&b.j===0)&&slots.length){
    const alt=slots.findIndex(z=>z.j!==3&&z.j!==0);
    if(alt>=0){const tmp=b;b=slots[alt];slots[alt]=tmp}
   }
   const face=Math.random()<.5?-1:1;
   const animal={type,id:type,face,origin:face,phase:Math.random()*6.28,alive:true,seen:false,
    run:Math.random()*2,hide:0,alert:0,base:b?b.x+face*(Math.random()*16+5):t.x+128*face,
    leap:0,b,cover:0,side:b?(b.x<t.x?-1:1):face,tree:t};
   if(b)b.animal=animal;
   animals.push(animal);
  }
  // Keep the sight lines varied on replays. Preserve free branches for landing.
  if(kind==='eye'){
   const type=order[i];add(type,type===2?undefined:slots.pop());
   if(i===0)add(1-type,slots.pop());
   if(i===4&&type!==0)add(0,slots.pop());
  }else if(isRace()||kind==='perch'){
   if(i%2===0)add(1,slots.pop());else if(!mission.fire)add(2);
  }else{
   if(kind==='boa'){
    if(i===0||i===3||i===5)add(8,slots.pop());
    add(i%2,slots.pop());
   }else{
    add(i%2||kind==='monkey'?1:0,slots.pop());
    if(!i||i===3||i===6)add(i%2||kind==='monkey'?0:1,slots.pop());
   }
   if(i%3===1&&slots.length>1)add(3,slots.pop());
   if(i===1||i===5)add(2);
  }
 }
 animalsStep(0)
}
function rate(a){
 let base=[.26,.41,.70,.36,0,0,0,0,.38][a.type];
 return base*(1+(a.type===1||a.type===2?.58:.16)*a.alert);
}
function coordinates(a,t){
 let u=t%2,s=Math.sin(Math.PI*t),dir=u<1?1:-1,b=a.b;
 if(a.type===1){
  const leap=clamp((u%1-.51)/.46,0,1),hop=4*leap*(1-leap);
  let x=a.base+dir*((ease(leap)-.5)*106+5*Math.sin(u%1*12));
  return {x,y:b.y-26-hop*(b.j===0?35:62)-2*Math.sin(t*13),face:dir,leap};
 }
 if(a.type===2)return {x:a.base+Math.sin(t*1.75)*167,y:GROUND-21+Math.sin(t*21)*2,face:Math.cos(t*1.75)<0?-1:1};
 if(a.type===0)return {x:a.base+s*18,y:b.bottom+26+Math.sin(t*6.28)*1.5,face:a.origin};
 if(a.type===3)return {x:a.base+s*37,y:b.y-19+Math.sin(t*9)*1.4,face:Math.cos(t*Math.PI)<0?-1:1};
 return {x:a.base+s*29,y:b.y-22-Math.sin(t*6.28)*5,face:a.origin}
}
function animalsStep(dt){
 for(const a of animals){
  if(!a.alive)continue;
  const d=dist(p||{x:0,y:0},a);
  const shadow=p&&p.y<a.y&&Math.abs(p.x+(a.y-p.y)*.19-a.x)<57;
  if(dt){
   const shake=!p.perch&&mode==='fly'&&!route&&(d<190||shadow&&d<415);
   a.alert=clamp(a.alert+dt*(shake?1.5:-.56),0,1);
   if(a.alert>=1&&a.hide<=0){
    if(!carry&&huntable(a))challenge.alarms++;
    a.hide=a.type===0?1.3:2.4;a.alert=.4;
    if(!carry&&!isRace()&&kind!=='perch'&&clock>noiseAt){sfx('alarm');noiseAt=clock+2;flash('Sua sombra assustou a presa',1)}
   }
   a.hide=Math.max(0,a.hide-dt);
  }
  const before=a.leap;
  a.run+=dt*(route?.subject===a&&route.kind==='strike'?route.rate:rate(a));
  Object.assign(a,coordinates(a,a.run));
  a.sway=Math.sin(clock*1.45+a.phase)*.55+Math.sin(clock*.93+a.phase)*.45;
  const occlusion=(a.side*(a.x-a.base)+(a.type===1?-16:0))+(a.type===0?26:17)*a.sway;
  a.cover=a.hide>0?1:clamp((occlusion+3)/46,0,1);
  if(a.type===2&&!a.hide)a.cover=clamp((Math.abs(a.x-a.base)-118)/46,0,1);
  if(a.type===1&&a.leap>0&&a.leap<1)a.cover*=1-3.6*a.leap*(1-a.leap);
  const gaze=eye||p;
  if(dt&&clock>noiseAt&&Math.abs(a.x-gaze.x)<530&&((a.leap>0&&before===0)||a.type!==1&&a.sway>.84)){
   window.ForestAudio?.play('rustle',clamp((a.x-gaze.x)/400,-1,1));noiseAt=clock+1.9;
  }
 }
}
function forestGrowth(){
 if(isRace())return;
 for(let [i,t] of trees.entries()){
  if(t.removed||t.x<cam.x-505||t.x>cam.x+w/cam.s+505)continue;
  const flip=!!(i%2),seed=t.seed;
  const wave=Math.sin(clock*1.5+seed)*3;
  Mata.draw(ctx,'vine',t.x+(flip?116:-112)+wave,-18,97+seed*5,flip);
  Mata.draw(ctx,'roots',t.x+(flip?-287:300)+wave*.8,-8,79+seed*5,!flip);
  Mata.draw(ctx,'broad',t.x-67,796,272,flip);
  Mata.draw(ctx,'fern',t.x+167,797,202+wave,flip);
  for(let b of t.limbs){
   let sign=b.x<t.x?-1:1;
   const factor=Math.sin(seed*7+b.j);
   Mata.draw(ctx,b.j%2?'bromelia':'fern',b.x-sign*111,b.y+16,126+24*factor+wave*.5,sign<0);
   if(b.j===1||b.j===2)Mata.draw(ctx,'roots',b.x-sign*100,b.bottom-17,40+10*factor,sign<0);
   Mata.draw(ctx,(i+b.j)%3===0?'berries':'branch',b.x+sign*35,b.y+19,144+factor*18+wave,sign<0);
  }
 }
}
function paintWildlife(){

 for(const a of animals){
  if(!a.alive||a.x<cam.x-230||a.x>cam.x+w/cam.s+230||a.y<cam.y-275||a.y>cam.y+h/cam.s+240)continue;
  const {type,x,y,face,run,side,b}=a;
  ctx.save();
  const hide=clamp(a.hide*3,0,1);ctx.globalAlpha=(1-.21*a.cover)*(1-hide*.92);
  if(type===0)Poses.sloth(ctx,x,y-29,face,run,78);
  else if(type===8)Boa.onBranch(ctx,x,b.y+5,run*2.5);
  else if(type===1){
   if(a.leap>0&&a.leap<1)Fauna.monkey(ctx,x,y+25,face,a.leap,100);
   else Poses.capuchin(ctx,x,b.y+3,face,run*1.55,70);
  }else if(type===2)Fauna.coati(ctx,x,y+22,face,run*3.24,99);
  else Poses.porcupine(ctx,x,b.y+2,face,run*1.5,71);
  ctx.restore();
  if(isRace())continue;
  if(type===0){
   Mata.draw(ctx,'vine',a.base+side*(72-26*a.sway-hide*34),b.bottom-23,99+hide*35,side<0);
  }else if(type!==2){
   Mata.draw(ctx,'bromelia',a.base+side*(85-17*a.sway-hide*40),b.y+12,129+hide*40,side<0);
  }else{
   for(const dir of [-1,1])Mata.draw(ctx,'shrub',a.base+dir*(203-10*a.sway),GROUND+18,154,dir===1);
  }
 }
 if(!isRace())for(let t of trees){
  if(t.removed||t.x<cam.x-500||t.x>cam.x+w/cam.s+500)continue;
  Mata.draw(ctx,'shrub',t.x+Math.cos(t.seed)*91,896,295,t.flip);
  Mata.draw(ctx,'broad',t.x-326,891,278+Math.sin(clock+t.seed)*4,!t.flip);
 }
}

function paintWake(){
 const q=p.foliage;
 if(!q||clock-q.t>1.15)return;
 const t=clock-q.t;
 ctx.save();ctx.scale(cam.s,cam.s);ctx.translate(q.x-cam.x,q.y-cam.y);
 ctx.globalAlpha=Math.min(.9,(1.15-t)*1.35);
 for(let j=0;j<14;j++){
  const angle=j*2.4,speed=45+Math.sin(j*1.19)*65;
  let dx=(Math.cos(angle)*speed+26*wind)*t,dy=(-65+speed*Math.sin(angle))*t+178*t*t;
  ctx.save();ctx.translate(dx,dy);ctx.rotate(angle+(j%2?1:-1)*t*7);
  ctx.scale(.42+Math.abs(Math.sin(j+t*8))*.6,1);
  ctx.fillStyle=['#779345','#c3bc61','#647733','#bfcf76'][j%4];
  ctx.beginPath();ctx.moveTo(0,-5);ctx.quadraticCurveTo(6,1,0,8);ctx.quadraticCurveTo(-5,2,0,-5);ctx.fill();ctx.restore();
 }
 ctx.restore();
}
