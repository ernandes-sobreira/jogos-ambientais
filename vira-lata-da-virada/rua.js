// Tempo da pista em segundos. Pausas, duelos e mudanças de orientação não adiantam os projéteis.
const Rua=(()=>{
'use strict'
const {min,max,abs,sin,PI}=Math
const patterns=[
 [3.01,-6.44,10.66,15.46],
 [1.18,4.43,-7.31,10.6,15,17.47],
 [1.25,-4.39,7.28,10.11,13.05,16.73],
 [1.17,4.34,-7.13,9.72,-13.51,16.22,18.74],
 [1.19,-4.6,8.56,11.38,-13.97,16.36,17.7],
 [1.14,3.99,6.62,9.24,-12.07,14.4,16.72,18.94],
 [1.25,-4.01,6.54,9,11.52,-13.99,16.4,18.63],
 [1.06,2.67,-4.97,7.27,9.74,12.29,-14.63,16.75,18.99,21.23]
]
function init(r){
 Object.assign(r,{rockets:patterns[r.id].map((n,i)=>({type:'foguete',time:abs(n)*(r.pace||2.2),lane:[0,-1,1,0][i%4],z:n<0?65:18,dive:r.id>=2&&n>0&&i%3===1})),
   shots:[],reload:0,cool:0,back:0,stun:0,spin:0,spinTime:.72,rage:0,charge:null})
}
const delta=(r,e)=>e.time-r.t-(r.moveX||0)/(r.speed||(.17+.007*r.id))
const moto=r=>r.events.find(e=>e.type==='moto'&&!e.done&&delta(r,e)<=2.25&&delta(r,e)>=-.25)
const rocket=r=>r.rockets.find(e=>!e.done&&e.time-r.t<=2.0&&e.time>=r.t)
const guard=r=>r.events.find(e=>!e.done&&e.type==='agente'&&delta(r,e)<=2.25&&delta(r,e)>=-.15)
const net=r=>r.events.find(e=>!e.done&&e.type==='rede'&&delta(r,e)<=2.15&&delta(r,e)>=-.15)
const target=r=>{
 const f=rocket(r),a=guard(r)
 return a&&(!f||a.time<f.time)?a:f
}
const reverse=r=>r.rage>0
const drift=r=>r.rage?-.073*sin(PI*r.rage/2.55)**2+.022*sin(r.rage*15):0
function fire(r,bag,direction,emit,choice=null){
 if(r.ended||r.fall||r.cool>0||bag.ammo<=0)return false
 const dir=reverse(r)?-direction:direction
 const enemy=dir<0?null:(!reverse(r)&&choice||target(r))
 const duration=dir<0?.175:enemy?min(.25,max(.06,(enemy.time-r.t)*.27)):.36
 r.shots.push({dir,enemy,z:r.z+20,start:r.t,duration})
 bag.ammo--;r.cool=.23;r.back=dir<0?.25:0
 if(!bag.ammo)r.reload=1.65
 emit('launch');return true
}
function flip(r,jump,emit){
 if(!jump(r))return false
 r.v=r.jumps===1?324:229
 r.spinTime=r.jumps===1?.78:.58;r.spin=r.spinTime
 emit('spin');return true
}
function rush(r,emit){
 const e=moto(r)
 if(!e||r.ended||r.fall||r.charge)return false
 e.done=true;r.charge={e,start:r.t};r.v=r.z=r.jumps=0;r.spin=0
 emit('run',e);return true
}
function step(r,dt,bag,emit){
 for(const k of ['cool','back','stun','spin','rage','reload'])r[k]=max(0,r[k]-dt)
 if(!bag.ammo&&!r.reload){bag.ammo=2;emit('reload')}
 if(r.charge){
  const {e,start}=r.charge,t=r.t-start
  if(t>=.27&&e.tumble==null){e.tumble=r.t;emit('crash',e)}
  if(t>.7)r.charge=null
 }
 r.shots=r.shots.filter(q=>{
   if(r.t-q.start<q.duration)return true
   if(q.dir<0){
    if(!r.stun){r.stun=2.85;emit('van',q)}
    else emit('spark',q)
   }else if(q.enemy&&!q.enemy.done){
    const e=q.enemy;e.done=true;e.struck=r.t
    emit(e.type==='agente'?'guard':'stop',q)
   }else emit('wideShot',q)
   return false
 })
 if(r.stun)for(const e of r.events){
  if(e.type==='rede'&&!e.done&&e.time-r.t<.62){
   e.done=true;e.struck=r.t;emit('escape',e)
  }
 }
 for(const e of r.rockets){
  if(e.done)continue
  const delta=e.time-r.t
  if(!e.warned&&delta<1.85){e.warned=true;emit('incoming',e)}
  if(delta>0)continue
  e.done=true
  if(r.fall||r.hurt||r.boost||r.charge||abs((r.lane||0)-(e.lane||0))>.59||abs(r.moveX||0)>.12||r.z>e.z+3||r.z+36<e.z)emit('dodge',e)
  else{r.rage=2.55;r.shout=0;emit('rage',e)}
 }
}
return {init,moto,rocket,guard,net,target,reverse,drift,fire,flip,rush,step}
})()
if(typeof module!=='undefined')module.exports=Rua
