// Controles independentes da taxa de quadros. A corrida congela durante cada encontro.
const Aventura=(()=>{
'use strict'
const {min,max,hypot,sin,cos,PI,round,abs}=Math
const clamp=(n,a,b)=>min(b,max(a,n))
const agenda=[
 [[8.8,'resgate'],[13.23,'agente']],
 [[.04,'festeiro']],
 [[.04,'resgate'],[7.25,'agente']],
 [[5.48,'resgate']],
 [[6.92,'festeiro']],
 [[.04,'agente'],[8.87,'resgate']],
 [[.04,'resgate'],[11.19,'festeiro']],
 [[.04,'agente'],[7.99,'resgate'],[22.08,'festeiro']]
]
function fila(level){
 return agenda[level].map(([time,kind])=>({time,kind}))
}
// O centro da van permanece dentro da tela. A folga extra fica à frente dela.
function camera(w,portrait,unit,boost,hearts,clock){
 const before=round(w*((portrait?.426:.346)+(boost?.082*sin((1-boost/2.94)*PI):0)))
 const vs=min(unit,before/159)
 const prior=vs*(103+(hearts-3)*4.7+(boost?10:0)+1.75*cos(clock*4.2))
 const px=before-prior
 return {vs,px,x:px+1.5*prior}
}
function duel(kind,level){
 const hard=level>=5,agent=kind==='agente',boss=level===7
 const hp=boss?9:hard?7:level>=2?6:4
 const name=(agent?['Seu Puçá','Capitão Rede','Chefe da Frota']:['Zé Rojão','Tião Foguete','Rei do Estouro'])[boss?2:hard?1:0]
 const duration=boss?25:21
 return {kind,level,agent,boss,name,hp,initial:hp,life:3,t:0,duration,left:duration,
   state:'guard',remaining:level<2?2.15:1.53,span:level<2?2.15:1.53,
   attackNo:0,flyCD:0,barkCD:0,pose:'idle',age:1,length:1,lag:0,impact:0,foeImpact:0,
   combo:0,best:0,streak:0,done:false,won:false,ending:0,flash:'',until:0}
}
function change(d,state,span){
 d.state=state;d.remaining=d.span=span
}
function pose(d,key,span){
 d.pose=key;d.length=span;d.age=0
}
function over(d,won,emit){
 d.won=won;d.ending=1.52;d.combo=0
 change(d,'end',1.52)
 if(!won||!moves[d.pose])pose(d,won?'win':'lose',1.52)
 emit(won?'win':'lost')
}
function wound(d,n,emit,tag){
 d.hp=max(0,d.hp-n);d.foeImpact=.25;d.combo++;d.streak=.95
 d.best=max(d.best,d.combo)
 emit('punch',{n,tag,height:moves[d.pose]?.[2]||40,points:70*n+min(4,d.combo-1)*20})
 if(d.hp<=0)over(d,true,emit)
}
// Duração, dano e altura de contato de cada golpe.
const moves={
 punch:[.32,1,39],bite:[.62,2,13],kick:[.47,2,28],fly:[.77,3,44]
}
function action(d,key,emit){
 if(d.done||d.ending||d.lag>0||d.impact>.06)return false
 if(key==='bark'){
  if(d.barkCD>0)return false
  d.barkCD=1.12;d.lag=.23
  pose(d,'bark',.4);emit('bark')
  if(d.state==='guard'||d.state==='windup'||d.state==='rocket'){
    const reflect=d.state==='rocket',parry=d.state!=='guard'
    if(reflect){d.reflectedAt=d.t;d.reflectStart=1-d.remaining/d.span}
    change(d,'open',d.boss?1.02:1.47)
    if(parry)wound(d,reflect?2:1,emit,reflect?'Devolveu!':'Contra-ataque!')
    else emit('open')
  }
  return true
 }
 const mv=moves[key]
 if(!mv||key==='fly'&&d.flyCD>0)return false
 if(key==='fly')d.flyCD=2.2
 pose(d,key,mv[0]);d.lag=mv[0]+.02
 d.strike=mv[0]*.47
 emit('swing')
 return true
}
function duelStep(d,dt,emit){
 if(d.done)return
 d.t+=dt;d.age+=dt
 for(const k of ['lag','flyCD','barkCD','impact','foeImpact','streak'])d[k]=max(0,d[k]-dt)
 if(!d.streak)d.combo=0
 if(d.ending){
  if(d.won&&moves[d.pose]&&d.age>=d.length)pose(d,'win',d.ending)
  d.ending=max(0,d.ending-dt)
  if(!d.ending){d.done=true;emit('end')}
  return
 }
 if(d.age>d.length)d.pose='idle'
 d.left=max(0,d.left-dt)
 if(d.strike>0){
   d.strike=max(0,d.strike-dt)
   if(!d.strike){
    const low=d.pose==='bite'&&d.state==='guard'
    const counter=d.pose==='kick'&&d.state==='windup'
    if(low||counter||d.state==='open'||d.state==='rest'){
     if(low||counter)change(d,'open',d.boss?.85:1.2)
     wound(d,low?1:moves[d.pose][1],emit,low?'Na canela!':counter?'Contra-ataque!':d.pose==='fly'?'VOADEIRA!':'')
     if(d.ending)return
     if(d.combo>=3&&d.state==='open'){
      if(!d.boss)change(d,'guard',.85)
      else if(d.agent){change(d,'windup',.92);emit('net')}
      else {change(d,'rocket',1.05);emit('launch')}
     }
    }else {emit('blocked');d.combo=0}
   }
 }
 if(d.left<=0){over(d,false,emit);return}
 d.remaining-=dt
 if(d.remaining>0)return
 switch(d.state){
 case 'open':change(d,'guard',d.boss?.59:.87);break
 case 'guard':
   d.attackNo++
   if(!d.agent&&d.attackNo%2===1){change(d,'rocket',d.level<3?1.37:1.0);emit('launch')}
   else {change(d,'windup',d.level<3?1.08:d.boss?.62:.84);emit(d.agent?'net':'swing')}
   break
 case 'rocket':
 case 'windup':change(d,'attack',.35);break
 case 'attack':change(d,'rest',d.boss?.45:.7);break
 case 'rest':change(d,'guard',d.boss?.61:.94);break
 }
}
function fightStep(d,dt,emit){
 const previous=d.state,old=d.remaining
 duelStep(d,dt,emit)
 if(!d.ending&&!d.done&&previous==='attack'&&old>.205&&d.remaining<=.205){
  d.life--;d.combo=0;d.impact=.31;d.strike=0;d.lag=.18;pose(d,'hurt',.34)
  emit('hurt')
  if(d.life<=0)over(d,false,emit)
 }
}
function coach(d){
 if(d.ending||d.done)return d.won?'Vitória!':'Fim do duelo!'
 if(d.state==='rocket')return 'LATIR devolve o foguete!'
 if(d.state==='windup')return d.agent?'Puçá! LATIR agora!':'LATIR para defender!'
 if(d.state==='attack')return 'Cuidado!'
 if(d.state==='open'||d.state==='rest')return d.flyCD?'Combine soco e chute!':'Guarda aberta! VOADEIRA!'
 if(d.barkCD>0)return 'Recupere o fôlego...'
 return 'Use MORDIDA ou LATIR!'
}
// Tabuleiro lógico. O toque define o destino. A rota evita cantos de obstáculos.
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
// Terreno, posições de cães e gato, obstáculos, chave e largada dos perseguidores.
const maps={
 0:[0,[[76,62],[244,80],[247,172]],[[88,116,113,17]],null,[[145,66]]],
 2:[1,[[253,54],[53,60],[258,152],[114,187]],[[85,92,90,19],[155,146,60,17]],[143,42],[[211,102]]],
 3:[2,[[48,51],[150,191],[245,98],[142,55]],[[73,95,83,19],[184,138,93,18]],[244,44],[[164,148]]],
 5:[0,[[244,54],[44,63],[155,119],[242,119]],[[53,153,93,18],[173,74,60,17]],[241,181],[[115,83],[195,183]]],
 6:[3,[[57,50],[247,67],[140,166],[250,178]],[[58,88,72,18],[161,110,101,17]],null,[[191,50],[95,133]]],
 7:[2,[[248,174],[50,49],[145,51],[247,59],[157,196]],[[70,92,161,15],[110,155,100,18]],[157,127],[[81,128],[270,108]]]
}
const pt=([x,y])=>({x,y})
const petNames=['Pingo','Mel','Salsicha','Café','Mimi']
function guard(p,i,gate=false){
 return {...p,i,gate,dir:-1,frozen:0,tell:0,plan:[],refresh:0}
}
function rescue(level){
 const [theme,places,blocks,key,guards]=maps[level]||maps[0]
 const duration=level===0?24:level===7?32:28
 let r={kind:'resgate',level,theme,t:0,duration,left:duration,home:{x:37,y:185},x:65,y:182,dir:1,
   pups:places.map((p,i)=>{
    const cat=i===places.length-1
    return {...pt(p),start:pt(p),cat,id:cat?4:(i+level)%4,locked:!!key&&!i,joined:null,rewarded:false,plan:[],refresh:0}
   }),
   blocks:blocks.map(([x,y,w,h])=>({x,y,w,h})),key:key&&pt(key),route:[],guards:guards.map((p,i)=>guard(pt(p),i)),
   followers:[],barkCD:0,wave:0,catches:0,blocked:false,gate:null,
   flash:'',until:0,moving:false,shield:0,bump:0,done:false,won:false,ending:0}
 r.boxes=regions(r)
 return r
}
const regions=r=>r.blocks.map(b=>({l:b.x-7,t:b.y-6,r:b.x+b.w+7,b:b.y+b.h+6}))
const inside=(p,b)=>p.x>b.l&&p.x<b.r&&p.y>b.t&&p.y<b.b
function visible(a,b,boxes){
 for(const o of boxes){
  let lo=0,hi=1
  for(const [axis,start,end] of [['x','l','r'],['y','t','b']]){
   const diff=b[axis]-a[axis]
   if(abs(diff)<.00001){
    if(a[axis]<=o[start]||a[axis]>=o[end]){hi=-1;break}
   }else{
    const f=(o[start]-a[axis])/diff,l=(o[end]-a[axis])/diff
    lo=max(lo,min(f,l));hi=min(hi,max(f,l))
   }
  }
  if(hi-lo>.00001)return false
 }
 return true
}

// Caminho mínimo no grafo de cantos visíveis compartilhado por todos os personagens.
function path(r,end,boxes){
 if(visible(r,end,boxes))return [end]
 const nodes=[r,end]
 for(const b of boxes)for(const x of [b.l-1,b.r+1])for(const y of [b.t-1,b.b+1])nodes.push({x,y})
 const cost=nodes.map(()=>Infinity),done=new Set(),prev=[]
 cost[0]=0
 for(let j=0;j<nodes.length;j++){
  let i=-1
  for(let k=0;k<nodes.length;k++)if(!done.has(k)&&(i===-1||cost[k]<cost[i]))i=k
  if(i===1||i<0)break
  done.add(i)
  for(let k=1;k<nodes.length;k++){
   const d=cost[i]+dist(nodes[i],nodes[k])
   if(d<cost[k]&&visible(nodes[i],nodes[k],boxes)){cost[k]=d;prev[k]=i}
  }
 }
 const plan=[]
 if(cost[1]<Infinity)for(let i=1;i;i=prev[i])plan.unshift(nodes[i])
 return plan
}
function route(r,x,y,snap=true){
 if(r.ending||r.done)return
 let end={x:clamp(x,12,288),y:clamp(y,24,202)}
 if(snap){
  const touch={x,y:y+12}
  // Preferir o mais próximo, mesmo que o dedo toque a borda de dois alvos.
  const near=[r.key,...r.pups.filter(q=>q.joined==null),r.home].filter(Boolean)
    .filter(q=>dist(q,touch)<25).sort((a,b)=>dist(a,touch)-dist(b,touch))[0]
  if(near)end={x:near.x,y:near.y}
 }
 const o=r.boxes.find(b=>inside(end,b))
 if(o){
  if(!snap){r.route=[];return}
  const edge=[{...end,y:o.t-1},{...end,y:o.b+1},{...end,x:o.l-1},{...end,x:o.r+1}]
    .filter(q=>q.x>=12&&q.x<=288&&q.y>=24&&q.y<=202).sort((a,b)=>dist(a,end)-dist(b,end))[0]
  if(!edge)return
  end=edge
 }
 r.route=path(r,end,r.boxes)
}
function advance(p,target,step){
 const m=dist(p,target)
 if(m<.0001)return true
 const f=min(1,step/m)
 if(abs(target.x-p.x)>.1)p.dir=Math.sign(target.x-p.x)
 p.x+=(target.x-p.x)*f;p.y+=(target.y-p.y)*f
 return m<=step
}
function movePlayer(r,dt,dx,dy){
 r.moving=false
 if(r.bump)return
 const before={x:r.x,y:r.y},step=dt*102
 if(dx||dy){
  r.route=[]
  const x=clamp(r.x+dx*step,12,288),y=clamp(r.y+dy*step,24,202)
  // Desliza ao longo das paredes em vez de prender nas diagonais.
  for(const p of [{x,y},{x,y:r.y},{x:r.x,y}]){
   if(dist(p,r)>.0001&&visible(r,p,r.boxes)){advance(r,p,step);break}
  }
 }else if(r.route.length&&advance(r,r.route[0],step))r.route.shift()
 r.moving=dist(before,r)>.0001
}
function pursue(r,p,goal,step,gap){
 const m=dist(p,goal)
 if(visible(p,goal,r.boxes)){
  p.plan=[]
  if(m>gap)advance(p,goal,min(step,m-gap))
  return
 }
 if(!p.plan.length||p.refresh<r.t){
  p.plan=path(p,{x:goal.x,y:goal.y},r.boxes)
  p.refresh=r.t+.14
 }
 if(p.plan.length&&advance(p,p.plan[0],step))p.plan.shift()
}
function rescueBark(r,emit){
 if(r.barkCD>0||r.ending||r.done)return
 r.barkCD=1.2;r.wave=.48;r.shield=max(r.shield,.69)
 for(const o of r.guards)if(dist(r,o)<88)o.frozen=o.gate?2.7:r.level===0?2.75:r.level<5?2.2:1.75
 if(r.gate?.frozen)r.blocked=false
 emit('bark')
}
function rescueGoal(r){
 if(r.ending||r.done)return r.won?'Todos no abrigo!':r.catches===3?'Puçá te pegou!':'Fim do tempo!'
 if(r.t<r.until&&r.bump)return r.flash
 const danger=r.guards.some(o=>!o.frozen&&dist(o,r)<64)
 if(r.blocked&&dist(r,r.gate)<88)return 'LATIR libera o abrigo!'
 if(danger&&!r.shield)return r.barkCD?'Fuja do puçá!':'Puçá! Use LATIR!'
 if(r.followers.length===r.pups.length)return r.blocked?'Vá ao abrigo e use LATIR!':'Entre no abrigo!'
 if(r.t<r.until)return r.flash
 if(r.key)return 'Pegue a chave da gaiola!'
 return 'Toque nos cães e gatos!'
}
function bump(r,emit){
 r.left=max(0,r.left-2);r.shield=1.64;r.bump=.22;r.catches++
 const last=r.followers.pop()
 if(last){
  // O bicho assustado volta ao esconderijo e pode ser recrutado outra vez.
  last.x=last.start.x;last.y=last.start.y;last.joined=null;last.plan=[];last.waitUntil=r.t+.7
 }
 if(r.gate){
  r.guards.pop();r.gate=null;r.blocked=false
 }
 if(r.catches===3)r.left=0
 emit('bump',last||null)
}
function rescueStep(r,dt,emit,dx=0,dy=0){
 if(r.done)return
 r.t+=dt
 if(r.ending){
   r.ending=max(0,r.ending-dt)
   if(!r.ending){r.done=true;emit('end')}
   return
 }
 r.left=max(0,r.left-dt)
 for(const k of ['barkCD','shield','wave','bump'])r[k]=max(0,r[k]-dt)
 movePlayer(r,dt,dx,dy)
 if(r.key&&dist(r,r.key)<17){r.key=null;emit('key')}
 for(const p of r.pups){
  if(p.joined!=null||p.waitUntil>r.t||p.locked&&r.key)continue
  if(dist(p,r)<(r.wave?47:22)&&visible(p,r,r.boxes)){
    p.joined=r.t;r.followers.push(p)
    if(!p.rewarded){emit('join',p);p.rewarded=true}
    else {r.flash=petNames[p.id]+' voltou!';r.until=r.t+.6}
  }
 }
 let leader=r
 for(const p of r.followers){
  pursue(r,p,leader,dt*115,leader===r?34:28)
  leader=p
 }
 // Ao juntar o grupo, um vigia surge na porta. Ele barra a saída até ser atordoado.
 if(r.followers.length===r.pups.length&&!r.gate){
  r.gate=guard({x:r.home.x+7,y:r.home.y+1},r.guards.length,true)
  r.gate.dir=1;r.guards.push(r.gate)
 }
 for(const o of r.guards){
  o.frozen=max(0,o.frozen-dt)
  if(o.frozen){o.tell=0;continue}
  if(o.gate){
    const n=dist(r,r.home)
    if(n>0)advance(o,{x:r.home.x+14*(r.x-r.home.x)/n,y:r.home.y+14*(r.y-r.home.y)/n},dt*53)
    o.dir=r.x>o.x?1:-1
  }else{
    // O segundo agente tenta interceptar o jogador adiante na trajetória.
    let target=r
    if(o.i&&r.route.length&&dist(r,o)>48){
     const f=min(1,42/(dist(r,r.route[0])||1))
     target={x:r.x+(r.route[0].x-r.x)*f,y:r.y+(r.route[0].y-r.y)*f}
    }
    const pace=r.level===0?35:r.level<5?50:r.level===7?69:60
    pursue(r,o,target,dt*(pace-o.i*3),0)
  }
  // A rede só cai depois do aviso. Dá tempo de desviar ou usar o latido.
  if(!r.shield&&dist(r,o)<23&&visible(r,o,r.boxes)){
   o.tell+=dt/(o.gate?.65:r.level===0?.47:.32)
   if(o.tell>=1){o.tell=0;bump(r,emit);break}
  }else o.tell=0
 }
 r.blocked=!!r.gate&&!r.gate.frozen
 r.won=r.left>0&&!!r.gate&&!r.blocked&&dist(r,r.home)<27
 if(r.won||!r.left){r.ending=1.42;r.route=[];emit(r.won?'win':'lost')}
}
return {maps,petNames,fila,camera,duel,action,fightStep,coach,rescue,route,rescueStep,rescueBark,rescueGoal}
})()
if(typeof module!=='undefined')module.exports=Aventura
