'use strict';
// A sighting belongs to a point chosen by the player, never to a camera target.
function observe(q=null){
 if(!active||finished||panel.open||mode!=='fly'||route||carry||brace||high()||isRace()||kind==='perch')return;
 const tx=q?q.x:p.x+p.dir*85,ty=q?q.y:p.y;
 const z=q?2.25:1;
 eye={tx,ty,x:tx,y:ty,z:1,tz:z,t:0,registered:false,animal:null,charge:0,armed:!!q,release:0,pulse:0,aim:null};
 p.vx=p.vy=0;point=null;view('eye');sfx('focus');
}
function leaveEye(){
 if(mode!=='eye'||!eye)return;
 eye=null;view('fly');camera(1,true);
}
function eyeRect(){
 const e=eye,base=Math.max(w/1450,h/H,.5),s=base*e.z;
 const x=clamp(e.x-w*.5/s,0,Math.max(0,W-w/s)),y=clamp(e.y-h*.5/s,0,Math.max(0,H-h/s));
 return {x,y,s,cx:(e.x-x)*s,cy:(e.y-y)*s}
}
function boundSight(){
 eye.tx=clamp(eye.tx,42,W-42);eye.ty=clamp(eye.ty,52,GROUND+1);
}
function zoomEye(z,q=null){
 if(!eye||mode!=='eye')return;
 const r=eyeRect();
 if(q){eye.tx=r.x+q.x/r.s;eye.ty=r.y+q.y/r.s;boundSight()}
 eye.tz=clamp(z,1,4.5);eye.armed=eye.tz>=1.55;
 if(!eye.armed)unfocus();
}
function centerEye(){
 if(!eye)return;
 zoomEye(eye.tz>=1.55?1:2.55);
}
function panEye(dx,dy){
 if(!eye)return;
 const {s}=eyeRect();eye.tx-=dx/s;eye.ty-=dy/s;boundSight();
}
function sectorStrip(){
 const sw=Math.min(w*.51,228);
 return {x:(w-sw)*.5,y:h-(h<340?44:70),sw};
}
function eyeTap(q){
 const e=eye,r=eyeRect();
 const bar=sectorStrip();
 if(!animals.some(a=>a.alive&&!a.hide&&Math.hypot(a.x-r.x-q.x/r.s,a.y-r.y-q.y/r.s)<34)&&Math.abs(q.y-bar.y)<13&&q.x>=bar.x-6&&q.x<=bar.x+bar.sw+6){
  e.tx=(q.x-bar.x)*W/bar.sw;e.ty=405;boundSight();zoomEye(1);return
 }
 let pos={x:r.x+q.x/r.s,y:r.y+q.y/r.s};
 e.tx=pos.x;e.ty=pos.y;boundSight();
 if(e.tz<1.55)zoomEye(2.55);
 e.armed=true;e.pulse=.32;
}
function unfocus(){
 const e=eye;
 if(e.charge>.75&&e.animal&&!e.registered)sfx('lost');
 e.charge=0;e.animal=null;e.registered=false;e.release=0;
}
function alignedAnimal(e){
 if(!e.armed||e.z<1.5)return null;
 const tolerance=sightRadius();
 for(let a of animals)if(a.alive&&!a.hide&&a.cover<.80&&dist(a,e)<tolerance)return a;
 return null;
}
function sightRadius(){
 const s=eyeRect().s;
 return Math.min((level<2?30:level<13?25:21),Math.max(15,Math.min(w,h)*.157/s))
}
function far(a){return dist(a,p)>900}
function readyStrike(){
 return eye&&eye.registered&&eye.animal===alignedAnimal(eye)&&huntable(eye.animal)&&
  !far(eye.animal)&&(kind!=='ambush'||p.rest>=.6||p.grace>0);
}
function recordSighting(){
 const a=eye?.animal;
 if(!a||!eye.registered||a!==alignedAnimal(eye))return;
 if(kind==='eye'&&census.has(a.type)){flash('Espécie já registrada');return}
 if(!a.seen){
  a.seen=true;known.add(a.type);if(a.type<3)known.add(5);
  score+=125;sfx('mark');flash(animalNames[a.type]+'  +125',1.25);
 }
 if(kind==='eye'){
  census.add(a.type);done=census.size;passCheck();
  if(mode==='eye'){zoomEye(1);eye.armed=false}
 }
}
function updateEye(dt){
 const e=eye;
 if(p.perch){p.rest+=dt;p.hidden=p.rest>=.6}
 else p.grace=Math.max(0,p.grace-dt);
 if(flock){
  if(p.hidden){chase(dt)}
  else if(flock.stage!=='wait'||(flock.delay-=dt)<=0){
   leaveEye();chase(.012);return
  }
 }
 e.t+=dt;e.pulse=Math.max(0,e.pulse-dt);
 const v=moveVector(),speed=e.z<1.5?650:Math.max(112,415/e.z);
 if(Math.hypot(v.x,v.y)>.08){e.tx+=v.x*speed*dt;e.ty+=v.y*speed*dt}
 boundSight();
 // Searching from a branch is stable. In open flight there is only
 // a short interval to look around before the bird must resume flying.
 if(kind!=='eye'&&!p.perch&&e.t>=14){leaveEye();flash('Pouse para observar por mais tempo',1.5);return}
 let f=1-Math.exp(-dt*18);
 e.x=mix(e.x,e.tx,f);e.y=mix(e.y,e.ty,f);e.z=mix(e.z,e.tz,1-Math.exp(-dt*11));
 explored.add(Math.floor(e.x/GAP));
 let a=alignedAnimal(e);
 if(a){
  if(e.animal!==a){unfocus();e.animal=a;sfx('lock')}
  e.release=0;
  e.charge=Math.min(1,e.charge+dt/(level===0?.94:1.14+level*.017));
  if(!e.registered&&e.charge>=1){
   e.registered=true;sfx('mark');
   if(kind!=='eye')recordSighting();
   hud()
  }
 }else{
  e.release+=dt;
  if(e.release>.095)e.charge=Math.max(0,e.charge-dt*2.15);
  if(e.release>.16&&e.registered){e.registered=false;sfx('lost')}
  if(e.release>.42||e.charge<=0)unfocus();
 }
}
function eyeHint(){
 const e=eye,a=e.animal;
 if(!a&&kind!=='eye'&&!p.perch&&e.t>10)return 'Retomando o voo em '+Math.ceil(14-e.t)+' s';
 if(a&&a.cover>=.80)return 'Encoberto pelas folhas';
 if(a&&e.registered){
  if(kind==='eye')return animalNames[a.type]+(census.has(a.type)?' · já registrado':' · registre agora');
  if(!huntable(a))return animalNames[a.type]+' · procure outra presa';
  if(far(a))return 'Longe demais · volte e voe '+(a.x>p.x?'à direita':'à esquerda');
  if(kind==='ambush'&&p.rest<.6&&!p.grace)return 'Volte e pouse no galho';
  return animalNames[a.type]+' · mergulhe agora'
 }
 if(a)return 'Mantenha o animal no círculo';
 if(e.tz>=1.55)return 'Arraste até o animal ficar no centro';
 if(kind==='eye'&&census.size>0){
  const missing=[0,1,2,3].filter(i=>!census.has(i));
  return 'Busque '+missing.map(i=>['preguiça','macaco','quati','ouriço'][i]).join(' · ');
 }
 if(kind==='boa')return 'Encontre a cobra no galho';
 if(kind==='monkey'||kind==='eat'&&lastFood===0)return 'Procure um macaco em movimento';
 if(kind==='eat'&&lastFood===1)return 'Ache uma preguiça sob um galho';
 if(kind!=='eye')return 'Toque na preguiça ou no macaco';
 return 'Arraste a mata e toque no animal'
}
function eyeActions(){
 let e=eye,typed=e.animal;
 const list=['back',e.tz>=1.55?'wide':'focus:primary'];
 if(kind==='eye')list.push('record'+(typed&&e.registered&&!census.has(typed.type)?':gold':''));
 else list.push('dive'+(readyStrike()?':gold':''));
 return list;
}
function drawSurvey(){
 const {x,y,sw}=sectorStrip();
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();ctx.roundRect(-11,-11,sw+22,22,11);ctx.fillStyle='#061e18be';ctx.fill();
 for(let i=0;i<7;i++){
  ctx.fillStyle=trees[i].removed?'#ab7659':explored.has(i)?'#b8d897':'#ffffff52';
  ctx.beginPath();ctx.roundRect(i*sw/7+1,-2,sw/7-2,4,2);ctx.fill()
 }
 if(kind!=='eye'){
  ctx.fillStyle='#ffe49c';ctx.beginPath();ctx.moveTo(p.x/W*sw,-1);ctx.lineTo(p.x/W*sw-4,-8);ctx.lineTo(p.x/W*sw+4,-8);ctx.fill();
 }
 const r=eyeRect();ctx.strokeStyle='#fff5c6';ctx.lineWidth=1.6;
 ctx.beginPath();ctx.roundRect(r.x/W*sw,-6,Math.max(6,w/r.s/W*sw),12,4);ctx.stroke();ctx.restore()
}
// Retain a single settled forest frame for the current viewpoint. Moving
// animals, the leaves hiding them, rain and the reticle still redraw on top.
function scopeForest(e,r){
 const inMotion=Math.abs(e.tx-e.x)+Math.abs(e.ty-e.y)>.08||Math.abs(e.z-e.tz)>.001;
 if(inMotion||!ready(img('arvore-b'))||!ready(img('visao-solo'))){
  e.cacheId=null;paintForest();return;
 }
 const id=[w,h,cv.width,r.x.toFixed(1),r.y.toFixed(1),r.s.toFixed(3)].join('/');
 if(id!==e.cacheId||clock-e.frozen>.48){
  paintForest(true);
  if(!e.cache||e.cache.width!==cv.width||e.cache.height!==cv.height)e.cache=newLayer(cv.width,cv.height);
  e.cache.getContext('2d').drawImage(cv,0,0);e.cacheId=id;e.frozen=clock;
 }else ctx.drawImage(e.cache,0,0,w,h);
 ctx.save();ctx.scale(cam.s,cam.s);ctx.translate(-cam.x,-cam.y);
 paintWildlife();ctx.restore()
}
function renderEye(){
 const e=eye,r=eyeRect(),backup={...cam};
 Object.assign(cam,{x:r.x,y:r.y,s:r.s});scopeForest(e,r);Clima.front(mission.sky,.68,wind);Object.assign(cam,backup);
 const grad=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.29,w/2,h/2,Math.max(w,h)*.64);
 grad.addColorStop(0,'#0a1f1500');grad.addColorStop(1,'#061a10ae');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(r.cx,r.cy);
 const radius=Math.max(22,sightRadius()*r.s),col=e.registered?'#c7ff84':e.animal?'#ffdf86':'#fffde2';
 ctx.shadowColor='#071710';ctx.shadowBlur=4;ctx.lineCap='round';
 ctx.strokeStyle=col;ctx.lineWidth=1.8;
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI*.5);ctx.beginPath();ctx.arc(0,0,radius,-.38,.38);ctx.stroke();
  ctx.beginPath();ctx.moveTo(radius-5,0);ctx.lineTo(radius+6,0);ctx.stroke()
 }
 ctx.beginPath();ctx.arc(0,0,2.1,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();
 if(e.charge){
  ctx.beginPath();ctx.arc(0,0,radius+9,-Math.PI*.5,Math.PI*(e.charge*2-.5));ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke();
 }
 ctx.restore();drawSurvey();
 setText('zoomValue',e.z.toFixed(1).replace('.',',')+'×')
}

// A single ballistic path is fixed at takeoff. No correction after launch.
function hunt(){
 if(!active||finished||panel.open||carry||route||brace||kind==='perch'||kind==='eye'||isRace()||high())return;
 if(mode==='fly'){observe();return}
 if(mode!=='eye'||!readyStrike()){flash('Mantenha a presa na mira',.7);return}
 const a=eye.animal,r=rate(a),accuracy=1-clamp(dist(a,eye)/sightRadius(),0,1);
 const duration=1.53+Math.min(.46,dist(a,p)/1500)-.009*level;
 const predicted=coordinates(a,a.run+r*duration);
 const dir=predicted.x>=p.x?1:-1,to={x:predicted.x-dir*29,y:predicted.y-33};
 const center=.65+.18*Math.random(),width=.095+.035*accuracy-level*.0018;
 leaveEye();
 routeTo('strike',a,{rate:r,dir,to,duration,center,width,pressed:false,valid:false});
 hud();
}
function closeTalons(){
 const g=route;if(!g||g.kind!=='strike'||g.pressed)return;
 g.pressed=true;g.when=g.t/g.duration;
 g.valid=Math.abs(g.when-g.center)<=g.width;
 sfx(g.valid?'grip':'miss');
}
function missedDive(a,r){
 challenge.bad++;a.hide=3.2;a.alert=.65;misses++;p.clearUntil=clock+.6;
 const text=!r.pressed?'Você não fechou as garras':r.when<r.center?'Cedo demais':'Tarde demais';
 if(misses>=3){misses=0;hurt('Três mergulhos perdidos',9)}
 else{energy=Math.max(0,energy-7);flash(text+' · −7 de energia',1.5)}
 if(!r.pressed)sfx('miss');
}
function diveTiming(){
 const g=route;if(g?.kind!=='strike')return;
 const frac=g.t/g.duration;
 if(!g.cued&&frac>=g.center-g.width){g.cued=true;if(!g.pressed)sfx('rush')}
 const sw=Math.min(350,w*.72),x=(w-sw)*.5,y=h-(h<340?56:83);
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle='#071e18ed';ctx.beginPath();ctx.roundRect(-14,-17,sw+28,43,16);ctx.fill();
 ctx.beginPath();ctx.roundRect(0,0,sw,10,5);ctx.fillStyle='#a66446';ctx.fill();
 ctx.fillStyle='#a2ce72';ctx.fillRect((g.center-g.width)*sw,-3,g.width*2*sw,16);
 ctx.fillStyle='#d8ff94';ctx.fillRect((g.center-.4*g.width)*sw,-3,g.width*.8*sw,16);
 ctx.beginPath();ctx.arc((g.pressed?g.when:frac)*sw,5,10,0,Math.PI*2);ctx.strokeStyle='#142e22';ctx.lineWidth=2.6;
 ctx.fillStyle=g.pressed?(g.valid?'#cfff8f':'#ff8068'):'#fff8e5';ctx.fill();ctx.stroke();
 ctx.restore();
}
function huntTitle(){
 if(kind==='eat'&&!carry)return lastFood===1?'Cace a preguiça':lastFood===0?'Cace o macaco':'Cace e coma';
 return mission.title;
}
function huntingHint(){
 if(kind==='ambush'&&p.rest<.6&&!p.grace)return p.perch?'Fique imóvel…':'Voe até um poleiro e pouse';
 if(kind==='boa')return 'Observe e localize a cobra';
 if(kind==='monkey'||kind==='eat'&&lastFood===0)return 'Observe e ache um macaco';
 if(kind==='eat'&&lastFood===1)return 'Observe sob os galhos';
 if(kind==='fuel')return 'Cace e coma para repor energia';
 return p.hidden?'Observe em silêncio':'Observe para achar a presa'
}
function closeToLand(b=bestBranch()){
 return b&&dist(b,p)<=220;
}
function landingHint(){
 const b=bestBranch();return closeToLand(b)?(kind==='nest'?'Pouse no ninho':'Pouse no galho'):(kind==='nest'?'Voe até o ninho':'Voe até o galho marcado')
}
