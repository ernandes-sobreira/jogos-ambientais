/* A mira não segue as mesas. A posição do ponteiro, no instante do
   disparo, decide se o foguete atinge o balde e quanto vale o acerto. */
const Mira=(()=>{
 const {cos,sin,min,max,round,abs,PI,hypot,atan2}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const promise='Desculpa, Caramelo! A gente não vai mais soltar fogos!'
 const talkAt=.76, minScene=1.15, duration=4.70
 function reset(kind,level){
  const practice=kind==='treino',duration=practice?65:kind==='final'?42:kind==='bar2'?34:28
  const a={kind,practice,level,t:0,left:duration,duration,u:.52,v:.65,shots:0,hits:0,streak:0,wave:0,apology:null,shot:null,projectiles:[],holding:false,holdingButton:false,next:false,delay:0,
   reload:0,complete:0,start:.58,flash:'',flashUntil:0,won:false,done:false}
  wave(a)
  return a
 }
 function wave(a){
  const n=a.practice?Math.min(3,1+Math.floor((a.wave+1)/2)):a.kind==='final'?3:a.kind==='bar2'?2:1
  a.tables=Array.from({length:n},(_,i)=>({i,style:(i+a.level+a.wave)%3,hit:null,fellAt:null,quote:'',locked:false}))
  a.wave++;a.complete=0;a.next=false
 }
 function layout(a,W,H){
  const vertical=W<=H,slim=W/H<.69,num=a.tables.length
  const floorW=vertical?W*.5:W*.51
  const base=H*.998
  const sGun=min(H*.00352,W*.00397)
  const aimX=a.u*W,aimY=a.v*H,angle=clamp(atan2(aimX-floorW,base-aimY),-1.25,1.25)
  const active=!a.done,drift=(a.practice?min(1,a.wave*.19):a.level/7)*.65
  const tables=a.tables.map((obj,i)=>{
   let x,y,s
   if(num===1){
    s=min(W/286,H/226)
    x=W*(.5+(a.wave%2?-.063:.063));y=.527*H
   }else if(num===2){
    if(slim){s=min(W/257,H/520);x=W*(i?.687:.317);y=H*(i?.624:.387)}
    else {s=min(W/358,H/218);x=W*(i?.747:.251);y=H*(i?.55:.477)}
   }else if(W/H<1.35){
    if(i===2){s=min(W/245,H/439);x=W*.5;y=H*.633}
    else{s=min(W/344,H/475);x=W*(i?.738:.261);y=H*.392}
   }else{
    s=min(W/670,H/235);x=W*(.18+.32*i);y=H*(i===1?.561:.465)
   }
   const clock=obj.frozenAt??a.t
   const swing=sin(clock*(1.25+drift*1.6)+i*2.6+a.wave*2)
   const wobble=cos(clock*1.91+i)
   const sideRoom=min(x,W-x)-s*79
   const dx=swing*min(max(0,sideRoom),W*(num<=1?.082:.032))*drift
   const dy=wobble*drift*H*(slim?.012:.019)
   x+=dx;y+=dy
   const rad=max(s*15,min(W,H)*.051)
   return {x,y,s,r:rad,obj,active:active&&obj.hit===null&&!obj.locked}
  })
  return {tables,angle,base,floorW,sGun,aimX,aimY}
 }
 function point(a,u,v){
  if(a.done)return
  a.u=clamp(u,0,1);a.v=clamp(v,0,1)
 }
 function target(a,scene){
  let closest=null
  for(const b of scene.tables){
   if(!b.active)continue
   const distance=hypot(scene.aimX-b.x,scene.aimY-b.y)/b.r
   if(distance<=1&&(!closest||distance<closest.distance))closest={b,distance}
  }
  return closest
 }
 function fire(a,W,H,bag,emit){
  if(!a||a.done||a.left<=0||a.delay>0)return false
  const scene=layout(a,W,H),pick=target(a,scene)
  const {angle,sGun,floorW,base}=scene
  const table=pick?.b||scene.tables.find(b=>abs(scene.aimX-b.x)<=78*b.s&&scene.aimY>=b.y-80*b.s&&scene.aimY<=b.y+57*b.s)
  const length=min(sGun*80,hypot(scene.aimX-floorW,scene.aimY-base)*.82)
  const q={x:(floorW+sin(angle)*length)/W,y:(base-cos(angle)*length)/H,
   u:a.u,v:a.v,age:0,pick,table:table?.obj,angle,duration:.24}
  if(pick){pick.b.obj.locked=true;pick.b.obj.frozenAt=a.t}
  a.projectiles.push(q);a.shot=q;a.delay=.135;a.shots++
  // A munição da mira é ilimitada. As cargas da corrida não são consumidas.
  emit('launch')
  return true
 }
 function advance(a){
  if(!a||!a.complete||a.done)return false
  a.next=true;return true
 }
 function step(a,dt,bag,emit){
  if(a.done)return
  a.t+=dt;a.start=max(0,a.start-dt)
  a.left=max(0,a.left-dt);a.delay=max(0,a.delay-dt)
  const flying=[]
  for(const q of a.projectiles){
   q.age+=dt
   if(q.age<q.duration){flying.push(q);continue}
   if(q.table&&q.table.fellAt===null){q.table.fellAt=a.t;q.table.frozenAt??=a.t}
   if(q.pick&&q.pick.b.obj.hit===null){
    const b=q.pick.b.obj;b.hit=a.t;b.locked=false;b.quote=promise
    a.hits++;a.streak++;const bonus=round((1-q.pick.distance)*150)
    const value=250+bonus+min(a.streak-1,5)*40
    emit('strike',{q,bonus,value})
    a.flash='+'+value+(bonus>=112?'  Na mosca!':'  Bicho em paz!')
    if(a.tables.every(o=>o.hit!==null))a.complete=1
   }else{
    a.streak=0;emit('wide',q);a.flash=a.complete?'Mais fogos de luz!':'Explodiu! +0 · Acerte o balde.'
   }
   a.flashUntil=a.t+.85
  }
  a.projectiles=flying;a.shot=flying.at(-1)||null
  if(a.complete&&a.next){
   if(a.practice&&a.left>0){wave(a);a.projectiles=[];a.shot=null;a.delay=0;emit('back',a)}
   else{a.won=!a.practice||a.hits>=6;a.done=true;emit('exit',a)}
  }else if(a.left<=0&&!a.projectiles.length){
   a.done=true;a.won=a.practice?a.hits>=6:!!a.complete;emit('exit',a)
  }
 }

 return {reset,point,layout,target,fire,step,advance,promise,talkAt,minScene,duration}
})()
if(typeof module!=='undefined')module.exports=Mira
