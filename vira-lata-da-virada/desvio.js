/* Encontros narrativos e desvio da bola. Nenhum deles avança o relógio da rua. */
const Desvio=(()=>{
'use strict'
const {max,min,abs}=Math
const plan=(fila)=>fila.filter(p=>p.kind!=='resgate')
function encounter(queue,e){
 if(e.done)return null
 const i=queue.findIndex(p=>e.time>=p.time-.1&&(p.kind==='agente'?['agente','rede'].includes(e.type):['bar','bar2','final'].includes(e.type)))
 return i<0?null:queue.splice(i,1)[0].kind
}
function intro(kind,level,event){
 return {kind:'encontro',foe:kind,level,event,t:0,duration:3.6}
}
function ball(level,event){
 const variants=[[260,500,735],[225,472,710],[285,535,780]]
 return {kind:'bola',level,event,t:0,phase:'throw',left:8.5,duration:8.5,x:0,ball:210,z:0,v:0,boost:0,cool:0,slow:0,
  obstacles:variants[level%3].map((x,i)=>({x,type:['cone','grade','barril'][i],done:false})),won:false}
}
function jump(b){
 if(b.phase!=='chase'||b.z>0)return false
 b.z=.01;b.v=268;return true
}
function dash(b){
 if(b.phase==='throw'){if(b.t>=1.55){b.phase='chase';b.t=0}return true}
 if(b.phase!=='chase'||b.cool>0)return false
 b.slow=0;b.boost=.9;b.cool=1.65;return true
}
function step(b,dt,emit){
 b.t+=dt
 if(b.phase==='throw'){
  if(b.t>=2.65){b.phase='chase';b.t=0;emit('go')}
  return
 }
 if(b.phase==='result'){if(b.t>=1.55){b.phase='done';emit('end')}return}
 if(b.phase!=='chase')return
 b.left=max(0,b.left-dt)
 b.cool=max(0,b.cool-dt);b.boost=max(0,b.boost-dt);b.slow=max(0,b.slow-dt)
 if(b.z>0){b.v-=580*dt;b.z=max(0,b.z+b.v*dt)}
 const prev=b.x
 b.x+=dt*(b.slow?44:b.boost?169:100)
 b.ball=min(980,b.ball+dt*max(34,125-b.t*14))
 for(const o of b.obstacles){
  if(!o.done&&prev<o.x&&b.x>=o.x){
   o.done=true
   if(b.z<23){b.slow=.9;b.boost=0;emit('bump',o)}
   else emit('pass',o)
  }
 }
 if(b.ball-b.x<=21||b.left<=0){
   b.won=b.ball-b.x<=21
   b.x=min(b.x,b.ball-15);b.phase='result';b.t=0;emit(b.won?'catch':'miss')
 }
}
return {plan,encounter,intro,ball,jump,dash,step}
})()
if(typeof module!=='undefined')module.exports=Desvio
