/* Os instantes indicam quando cada desafio alcança as patas. A geometria
   visual pode mudar com a orientação da tela sem mudar a janela de salto. */
const Campanha=(()=>{
'use strict'
const PACE=2.2
const stages=[
 ['Rua do Bar','Fuja da carrocinha!',0,0,.756,17.8,
 '2.1 agente | 4.05 bueiro | 5.78 gato | 6.73 bola | 7.65 moto | 9.85 bar | 11.4 cao | 12.65 grade | 14.6 rede | 16.2 cone'],
 ['Feira da Lua','Cuidado com os carrinhos!',1,0,.884,19.6,
 '2.1 carrinho | 3.6 barril | 5.1 bravo | 6.55 barril | 8.1 bar | 9.9 carrinho | 11.4 agente | 12.75 caixa | 14.3 bueiro | 15.5 cao | 16.75 carrinho | 18.15 rede'],
 ['Cais do Pantanal','Pule os jacarés!',1,1,.785,19,
 '2.15 jacare | 3.55 onda | 5.15 gato | 6.65 jacare | 7.92 barril | 9.3 bar2 | 10.85 agente | 12.4 cao | 13.7 onda | 14.85 jacare | 16.1 onda | 17.62 rede'],
 ['Galerias','Escape dos jatos de vapor!',2,0,.76,19.6,
 '2.1 vapor | 3.65 bueiro | 5 agente | 6.48 gato | 7.78 vapor | 9.04 barril | 10.3 bravo | 11.65 bueiro | 12.9 vapor | 14.2 gato | 15.6 agente | 16.82 vapor | 18.1 rede'],
 ['Campinho','Faça gols e desvie das bolas com X!',2,1,.73,19.6,
 '2.2 bola | 3.9 bola | 5.3 cao | 6.66 bola | 7.9 pipa | 9.29 agente | 10.6 bar2 | 12.16 bola | 13.37 bravo | 14.6 bueiro | 15.75 bola | 16.9 bola | 18.32 rede'],
 ['Parque de Diversões','Passe por baixo das pipas!',3,0,.772,21,
 '2 pipa | 3.42 carrinho | 4.68 cao | 5.95 agente | 7.3 pipa | 8.55 barril | 9.93 bar2 | 11.4 rede | 12.73 moto | 13.86 carrinho | 14.97 grade | 16.15 pipa | 17.34 bravo | 18.47 carrinho | 19.62 agente'],
 ['Praia da Ressaca','Pule as ondas e salve a turma!',3,1,.784,21.7,
 '2.2 onda | 3.39 onda | 4.65 bravo | 5.96 bola | 7.15 pipa | 8.4 onda | 9.62 gato | 10.85 bar2 | 12.23 onda | 13.41 barril | 14.65 agente | 15.85 bola | 16.91 onda | 18.06 cao | 19.16 onda | 20.35 rede'],
 ['Festa da Virada','Última fuga até a meia-noite!',4,0,.81,25,
 '2 rede | 3.25 agente | 4.4 bravo | 5.54 bueiro | 6.67 bola | 7.8 carrinho | 9.04 bar2 | 10.55 pipa | 11.75 vapor | 12.91 cao | 14.06 moto | 15.15 grade | 16.22 bueiro | 17.32 agente | 18.45 rede | 19.59 bravo | 20.7 barril | 21.82 agente | 23.17 final']
].map(([name,motto,img,row,base,duration,plan],id)=>({name,motto,img,row,base,duration:duration*PACE,id,plan:plan.split('|').map(s=>{const [n,type]=s.trim().split(' ');return {time:Number(n)*PACE,type}})}))
const small=['cone','grade','lixo'],dogs=['cao','bravo'],talk=['cao','bravo','gato','bola','moto']
const h={bueiro:5,vapor:31,bola:25,bravo:24,cao:20,barril:20,agente:37,rede:32,jacare:17,carrinho:26,onda:20,cone:15,lixo:18,grade:16}
const isBar=o=>['bar','bar2','final'].includes(o.type)
const speed=(i)=>(.17+i*.007)*1.16
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const laneOf=e=>e.lane||0
const delta=(a,e)=>e.time-a.t-(a.moveX||0)/speed(a.id)
const sameLane=(a,e,tolerance=.55)=>Math.abs((a.lane||0)-laneOf(e))<=tolerance
function move(a,dt,dx=0,dy=0){
 if(a.fall||a.ended)return
 const x0=a.moveX||0,y0=a.lane||0
 if(dx||dy){a.destination=null;const n=Math.max(1,Math.hypot(dx,dy));a.moveX=clamp(x0+dx/n*dt*.32,-.22,.25);a.lane=clamp(y0+dy/n*dt*2.0,-1,1)}
 else if(a.destination){const p=a.destination,x=p.x-x0,y=p.y-y0;a.moveX=clamp(x0+clamp(x,-dt*.32,dt*.32),-.22,.25);a.lane=clamp(y0+clamp(y,-dt*2,dt*2),-1,1);if(Math.abs(x)<.005&&Math.abs(y)<.018)a.destination=null}
 if(Math.abs(a.moveX-x0)>.0001)a.face=a.moveX>x0?1:-1
 else if(!dx)a.face=1
}
const windowS={bueiro:.134,vapor:.095,bravo:.091,cao:.087,bola:.073,agente:.073,jacare:.106,rede:.06}
const near=(a)=>a.events.find(e=>!e.done&&!e.trap&&talk.includes(e.type)&&delta(a,e)<=1.65&&delta(a,e)>=-.25&&sameLane(a,e,1.05))
const missions=[
 ['Faça as pazes','talk',['cao','bravo'],1],
 ['Pule os carrinhos','pass',['carrinho'],3],
 ['Pule os jacarés','pass',['jacare'],3],
 ['Acalme os gatos','talk',['gato'],2],
 ['Bolas e gols','talk',['bola'],4],
 ['Pegue as caixas','collect',['caixa'],3],
 ['Pule as ondas','pass',['onda'],5],
 ['Escape dos puçás','pass',['agente','rede'],5]
].map(([text,event,types,goal])=>({text,event,types,goal}))
function credit(r,event,obj){
 const m=missions[r.id]
 if(r.progress>=m.goal||event!==m.event||!m.types.includes(obj.type||obj.kind))return false
 return ++r.progress===m.goal
}
function stage(id,rand=Math.random){
 const events=stages[id].plan.map((o,n)=>{
  let {type,time}=o
  if(small.includes(type)&&id!==0)type=small[Math.floor(rand()*3)]
  if(dogs.includes(type)&&rand()>.68)type=type==='cao'?'bravo':'cao'
  const wobble=(rand()-.5)*(id<3?.18:.10)
  return {type,time:time+(isBar(o)?0:wobble),id:n,lane:type==='rede'?0:isBar(o)?-1:([0,-1,1,0,1,-1][(n+id)%6]),done:false}
 })
 // No Campinho sobram quatro bolas válidas para a missão.
 const balls=events.filter(e=>e.type==='bola')
 const count=id===4?2:id===6||id===7?1:0
 for(let i=0;i<count&&balls.length;i++){
  const [ball]=balls.splice(Math.floor(rand()*balls.length),1)
  ball.trap=true
 }
 const items=[{time:PACE,alt:17,kind:'rocket',lane:0}]
 for(const e of events){
  if(isBar(e))continue
  if(['agente','bueiro','jacare','carrinho','vapor','grade','cone','lixo'].includes(e.type))items.push({time:e.time,lane:e.lane,alt:69,kind:'rocket'})
  else if(e.type==='caixa'||e.type==='pipa')items.push({time:e.time,lane:e.lane,alt:16,kind:'caixa'})
  else if(e.type==='rede'||e.type==='barril'&&rand()>.48)items.push({time:e.time,lane:e.lane,alt:91,kind:'heart'})
 }
 return {id,speed:speed(id),pace:PACE,moveX:0,lane:0,face:1,destination:null,events,items,progress:0,t:0,z:0,v:0,jumps:0,shout:0,boost:0,hurt:0,fall:0,ended:false}
}
function jump(a){
 if(a.ended||a.fall>0||a.jumps>=2)return false
 a.v=a.jumps===0?238:194;a.jumps++;a.z=Math.max(.04,a.z);return true
}
function bark(a,emit){
 if(a.ended||a.shout>0||a.fall>0)return
 a.shout=.36;const e=near(a)
 if(e){
  e.done=true;e.calm=a.t
  if(e.type==='moto')a.boost=2.94
  emit('talk',e)
 }else emit('bark')
}
function step(a,dt,emit){
 if(a.ended)return
 a.t+=dt
 for(const k of ['shout','boost','hurt','fall'])a[k]=Math.max(0,a[k]-dt)
 if(a.z>0){
  a.v-=405*dt;a.z=Math.min(103,Math.max(0,a.z+a.v*dt))
  if(a.z>=103)a.v=0
  if(!a.z){a.jumps=0;a.v=0}
 }
 for(const q of a.items){
  if(q.done||Math.abs(delta(a,q))>.17||!sameLane(a,q,.62))continue
  if(a.boost>0||Math.abs(q.alt-a.z-19)<22){
   q.done=true
   emit('collect',q)
  }
 }
 for(const e of a.events){
  if(e.done)continue
  const dx=delta(a,e),k=e.type,nominal=e.time-a.t
  if(nominal>2.65&&dx>2.3)break
  if(!e.seen&&nominal<1.85){e.seen=true;if(emit('see',e)===true)return}
  if(isBar(e)){
   if(nominal<=0){e.done=true;emit('enter',e);return}
   continue
  }
  if(k==='gato'||k==='moto'||k==='caixa'){
    if(dx<-.25){e.done=true;if(k==='gato')emit('misspet',e)}
    continue
  }
  const width=(windowS[k]||.086)*1.9
  if(dx>width)continue
  if(dx< -width||a.boost>0){
   e.done=true
   if(a.boost>0){e.shield=a.t;if(dogs.includes(k))e.calm=a.t}
   emit('pass',e);continue
  }
  const hit=sameLane(a,e)&&(k==='pipa'?a.z>10&&a.z<87:a.z<h[k])
  if(hit){
   e.done=true
   if(!a.hurt){
    a.hurt=.89;e.collided=a.t
    if(k==='bueiro'||k==='vapor'){a.fall=.47;a.z=a.v=a.jumps=0}
    emit('hit',e)
    if(a.ended)return
   }
  }
 }
 if(a.t>=stages[a.id].duration){a.ended=true;emit('complete')}
}
return {PACE,stages,missions,credit,stage,step,jump,bark,isBar,near,dogs,talk,speed,small,move,delta,sameLane,laneOf}
})()
if(typeof module!=='undefined')module.exports=Campanha
