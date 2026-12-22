/* Hunting from above. Normalized paths retain their position through phone rotation. */
'use strict';
window.Alto=(()=>{
 const pi=Math.PI,TAU=2*pi;
 const fauna=[[4,12,606,282,366,162],[674,46,553,261,1007,150],
  [27,344,562,242,362,438],[629,367,617,242,1006,451],
  [33,659,530,255,330,784],[646,646,577,292,975,776],
  [13,947,628,298,372,1074],[663,954,536,282,961,1083]];
 let difficulty,limit,subjects=[],aim,scope,touch,track,dive,hit,fail,streak,moveT,world,resources,alerts;
 const duration=.265, diveSpeed=.49;
 function init(d=1,n=4){
  difficulty=clamp(Math.round(+d||1),1,3);limit=n;
  resources={field:img('aerea'),canopy:img('alto-copas'),sprites:img('alto-fauna')};
  aim={x:.5,y:.5};scope=touch=false;track=dive=hit=null;
  moveT=fail=streak=0;
  alerts=[0,0,0];subjects=[];
  for(let type of [1,2]){
   const count=type===1?2:3,dir=(Math.random()<.5?-1:1);
   for(let j=0;j<count;j++){
    const u=(j/count+(type===1?.21:.05)+Math.random()*.137)%1;
    subjects.push({type,u,dir,idx:j,running:true,phase:j*2.4+type+Math.random()*.83,epoch:0,veer:null});
   }
  }
  world=layout();
 }
 function layout(){
  const margin=Math.min(100,h*.29),floor=Math.min(68,h*.19);
  const depth=h-margin-floor,span=Math.min(w,Math.max(h*2.35,w*.67));
  const unit=clamp(Math.min(Math.max(78,span*.236),depth*.36),Math.min(73,span*.235),164);
  const edge=(w-span)*.5,branch=margin+depth*.24;
  const ground=margin+depth*.737,spread=Math.min(depth*.135,unit*.83);
  const crowns=[
   {x:edge+span*.01,y:branch,r:Math.min(.192*span,depth*.38),i:0},
   {x:edge+span*.99,y:branch,r:Math.min(.195*span,depth*.35),i:1},
   {x:edge+span*.02,y:ground+spread*.42,r:Math.min(.165*span,depth*.338),i:1},
   {x:edge+span*.98,y:ground-spread*.36,r:Math.min(.186*span,depth*.34),i:0}
  ];
  crowns.push({x:edge+span*.63,y:ground+spread*(difficulty===1?1.25:.76),r:Math.min((.075+difficulty*.016)*span,depth*.192),i:1});
  if(difficulty>1)crowns.push({x:edge+span*.30,y:branch-depth*(difficulty===2?.089:.04),r:Math.min(.099*span,depth*.144),i:0});
  return{w,h,margin,floor,depth,span,edge,unit,branch,ground,spread,crowns};
 }
 function refresh(){if(!world||world.w!==w||world.h!==h)world=layout()}
 function loaded(){return resources&&ready(resources.sprites)&&ready(resources.canopy)&&ready(resources.field)}
 const wanted=()=>difficulty===1?0:difficulty===2?1+done%2:[2,1,1,2,2,1][done%6];
 const name=type=>type===1?'Macaco-prego':'Quati';
 const eligible=a=>!wanted()||a.type===wanted();
 function covered(x,y){
  return world.crowns.some(c=>(x-c.x)**2+(y-c.y)**2<(.86*c.r)**2);
 }
 function pose(a){
  const {edge,span,ground,branch,spread,unit,depth}=world;
  const u=a.dir>0?a.u:1-a.u;
  let x=edge+u*span,y,bearing=0,lift=0,frame,s;
  if(a.type===1){
   const k=clamp((a.u-.375)/.25,0,1),inAir=k>0&&k<1;
   lift=Math.sin(pi*k);s=unit*1.16*(1+.12*lift);
   const hop=Math.abs(Math.sin((a.u*10+a.phase)*pi));
   y=branch-lift*Math.min(unit*.44,depth*.113)+Math.sin(u*pi*3)*unit*.026-(inAir?0:hop*unit*.058);
   frame=inAir?(k<.18?5:k<.82?6:7):[4,5,7,4][(Math.floor(a.u*39)+16)%4];
  }else{
   const t=u*TAU+a.phase;
   const bend=Math.sin(t)*spread*.46;
   y=ground+(a.idx-1)*spread*.77+bend;
   let slope=Math.cos(t)*spread*.46*TAU;
   // An alerted coati breaks sideways, then regains its path. The sprite turns
   // with the tangent and always stays in the ground layer.
   if(a.veer!==null){
    const v=clamp((a.u-a.veer)/.186,0,1);
    const shift=a.side*spread*(difficulty===2?.24:.4);
    y+=shift*Math.sin(v*pi)**2;
    slope+=a.dir*shift*pi*Math.sin(TAU*v)/.186;
   }
   bearing=Math.atan(slope/span);
   s=unit*.94;frame=(Math.floor(a.u*58+a.phase)+16)%4;
  }
  s*=.945-difficulty*.042;
  return {a,x,y,s,frame,bearing,lift,cover:covered(x,y)};
 }
 function population(){return subjects.filter(a=>a.running&&a.u>-.085&&a.u<1.085).map(pose)}
 const actual=p=>({x:p.x*w,y:p.y*h});
 const norm=p=>({x:clamp(p.x/w,0,1),y:clamp(p.y/h,0,1)});
 const dwell=()=>.48+.105*difficulty;
 const radius=()=>Math.max(22,world.unit*(.385-.02*difficulty),world.span*.034);
 const clear=z=>!z.cover&&z.x>14&&z.x<w-14;
 // The reticle belongs to the player. Never position it from a subject.
 function point(q,dragging=false){
  if(!loaded()||dive||hit||done>=limit)return;
  refresh();aim=norm(q);scope=true;touch=dragging;
 }
 function tap(q){point(q)}
 function drag(q){point(q,true)}
 function release(){
  if(touch&&scope&&!dive&&!hit&&cue()==='go')action('strike');
  touch=false;
 }
 function spot(q){
  const r=radius();
  if(covered(q.x,q.y))return null;
  let best=1,chosen=null;
  for(const z of population()){
   if(!clear(z))continue;
   const d=Math.hypot((z.x-q.x)/r,(z.y-q.y)/(.82*r));
   if(d<best){best=d;chosen=z}
  }
  return chosen;
 }
 function follow(dt){
  if(!scope)return;
  const q=actual(aim),z=spot(q);
  if(!z||!eligible(z.a)){
   if(track){
    track.gap+=dt;
    if(track.gap>.11||covered(q.x,q.y)||!clear(pose(track.a)))track=null;
   }
   return;
  }
  const a=z.a;
  if(!track||track.a!==a||track.epoch!==a.epoch){
   track={a,epoch:a.epoch,start:aim.x,elapsed:0,gap:0,moved:false};
  }
  track.gap=0;
  // Deliberate forward correction is required. A stationary sight never fills.
  if((aim.x-track.start)*a.dir*w>Math.max(6,world.span*.018))track.moved=true;
  track.elapsed=Math.min(dwell()*(track.moved?1:.62),track.elapsed+dt);
  if(difficulty>1&&track.moved&&track.elapsed>.20&&a.veer===null){
   a.veer=a.u;
   a.side=a.idx===1?(Math.random()<.5?-1:1):1-a.idx;
  }
 }
 const tracked=z=>!!(z&&scope&&track&&track.a===z.a&&track.epoch===z.a.epoch&&track.elapsed>=dwell()&&eligible(z.a));
 function pace(a){
  const jump=a.type===1&&a.u>.375&&a.u<.625;
  const variation=.96+(.087+.038*difficulty)*Math.sin(4*moveT+a.phase);
  const dash=a.type===1&&a.veer!==null&&a.u-a.veer<.14?1.22:1;
  return [0,.147,.178,.209][difficulty]*(alerts[a.type]>.15?1.43:1)*(jump?1.75:variation*dash)*(a.type===2?1.16:1);
 }
 function reaches(q,z){
  const rx=Math.max(23,z.s*.394,world.span*.052),ry=Math.max(19,z.s*.318,world.span*.021);
  return Math.hypot((q.x-z.x)/rx,(q.y-z.y)/ry)<=1;
 }
 // Predict only ring colour. Impact is always re-tested against the living scene.
 function cue(q=actual(aim)){
  const z=spot(q);
  if(!scope)return 'idle';
  if(covered(q.x,q.y))return 'cover';
  if(!z)return 'seek';
  if(!eligible(z.a))return 'wrong';
  if(!tracked(z))return 'follow';
  const predicted=pose({...z.a,u:z.a.u+pace(z.a)*duration*diveSpeed});
  if(!clear(predicted))return 'cover';
  return reaches(q,predicted)?'go':'lead';
 }
 function action(id){
  if(!loaded()||dive||hit||done>=limit)return;
  refresh();
  if(id==='focus'||id==='watch'){
   scope=!scope;touch=false;track=null;
   if(scope)sfx('focus');
  }
  if(id==='strike'){
   const q=actual(aim),z=spot(q),a=z?.a;
   dive={t:0,a,epoch:a?.epoch,duration,from:{x:.5,y:1.24},target:{...aim},
    blind:covered(q.x,q.y),wrong:!!a&&!eligible(a),tracked:tracked(z)};
   scope=false;track=null;sfx('dive');
  }
 }
 function resolve(){
  const r=dive,q=actual(r.target),a=r.a,z=a?pose(a):null;
  const blocked=r.blind||!!z?.cover;
  const success=r.tracked&&z&&a.running&&a.epoch===r.epoch&&!blocked&&clear(z)&&reaches(q,z);
  dive=null;
  hit={success:!!success,spot:r.target,origin:r.from,t:0};
  if(success){
   const pts=185+(dist(q,z)<radius()*.54?35:0)+(a.type===1&&z.lift>.55?65:0)+Math.min(streak,4)*25;
   a.running=false;alerts[a.type]=1.08;streak++;fail=0;
   score+=pts;energy=Math.min(100,energy+8);known.add(a.type);known.add(5);
   challenge.best=Math.max(challenge.best,streak);done++;flash(name(a.type)+'  +'+pts,1);sfx('grip');passCheck();
  }else{
   challenge.bad++;streak=0;fail++;energy=Math.max(0,energy-6);
   if(a)alerts[a.type]=1.3;
   flash(blocked?'A copa protegeu a presa':r.wrong?'Outro alvo · −6':!r.tracked?'Siga até ficar verde · −6':'Escapou · −6',.95);
   if(fail>=3){fail=0;hurt('Três mergulhos perdidos')}
  }
 }
 function step(dt){
  refresh();if(!loaded()||done>=limit)return;
  moveT+=dt;
  for(let t of [1,2])alerts[t]=Math.max(0,alerts[t]-dt);
  // Magnification never freezes motion. Prey still cross cover during the dive.
  const elapsed=dive?Math.min(dt,duration-dive.t)*diveSpeed:dt*(scope?.745:1);
  for(let a of subjects){
   a.u+=pace(a)*elapsed;
   if(a.u>1.16){
    a.u-=1.32;a.epoch++;a.running=true;a.veer=null;a.phase+=.63;
    if(difficulty>1&&Math.random()<.42)a.dir=-a.dir;
   }
  }
  if(dive){
   dive.t+=dt;
   if(dive.t>=duration)resolve();
   return;
  }
  if(hit){hit.t+=dt;if(hit.t>.38)hit=null;return}
  const v=moveVector();
  if(Math.hypot(v.x,v.y)>.1){
   const x=aim.x*w,y=aim.y*h;
   const speed=world.span*(scope?.455:.78);
   point({x:clamp(x+v.x*dt*speed,12,w-12),y:clamp(y+v.y*dt*speed,world.margin*.85,h-world.floor*.7)});
  }
  follow(dt);
 }
 function hint(){
  if(!loaded())return 'Abrindo a clareira…';
  if(dive)return 'Mergulho';
  if(hit)return hit.success?'Captura':'Fuga';
  const type=wanted(),prey=type===1?'o macaco-prego':type===2?'o quati':'a presa';
  switch(cue()){
   case 'cover':return 'Copa fechada · espere a saída';
   case 'wrong':return 'Procure '+prey;
   case 'follow':return touch?'Siga e solte no verde':'Acompanhe '+prey;
   case 'lead':return 'Mire um pouco à frente';
   case 'go':return touch?'Ataque agora · solte!':'Ataque agora!';
   default:return 'Arraste a mira sobre '+prey;
  }
 }
 function buttons(){return [scope?'focus:primary':'focus','strike:gold']}
 function background(){
  const m=resources.field;
  ctx.fillStyle='#314320';ctx.fillRect(0,0,w,h);
  if(!ready(m))return;
  // Crop only the dry bank. Rightmost 19% of the source is the creek.
  const sw=Math.min(.704,h>0?w/h*.775:.704),sh=sw*h/w;
  const sx=.454-sw*.5+Math.sin(moveT*.44)*.004,sy=.454-sh*.5+Math.cos(moveT*.6)*.004;
  ctx.drawImage(m,m.naturalWidth*sx,m.naturalHeight*sy,m.naturalWidth*sw,m.naturalHeight*sh,0,0,w,h);
  ctx.fillStyle='#14140717';ctx.fillRect(0,0,w,h);
 }
 function shadow(x,y,r,b,a){
  ctx.save();ctx.translate(x,y);ctx.scale(r,b);
  const grad=ctx.createRadialGradient(0,0,.28,0,0,1);
  grad.addColorStop(0,'rgba(6,14,4,'+a+')');grad.addColorStop(1,'rgba(6,14,4,0)');
  ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function creature(z){
  if(z.x< -z.s||z.x>w+z.s)return;
  const [ox,oy,tw,th,ax,ay]=fauna[z.frame];
  const y=z.y,s=z.s/(z.a.type===1?590:606);
  const delta=(z.a.type===1?.071:.06)+.33*z.lift;
  // Cue small, well-camouflaged bodies by leaves kicked backward from their feet.
  if(!z.cover){
   const running=z.a.type===2;
   const leaves=running?6:4;
   for(let i=0;i<leaves;i++){
    const k=((z.a.u+1)*(running?17:10)+i/leaves)%1;
    const dx=-(.205+k*.48)*z.s*z.a.dir;
    const dy=((i%2)-.5)*z.s*(.11+k*.19)-Math.sin(k*pi)*z.s*.092+Math.sin(i*3.6+k)*.062*z.s;
    ctx.save();ctx.translate(z.x+dx,z.y+dy+(running?0:z.lift*z.s*.27));
    ctx.rotate(k*3.8+i*2.7);ctx.fillStyle=running?(i%2?'#d6ac64':'#ffda9a'):(i%2?'#b0c154':'#8bae3c');
    ctx.globalAlpha=(1-k)*.95;ctx.beginPath();ctx.ellipse(0,0,Math.max(2.3,z.s*.034),Math.max(1,z.s*.014),0,0,TAU);ctx.fill();ctx.restore();
   }
  }
  shadow(z.x+z.s*delta*.7,z.y+z.s*delta,z.s*.39,z.s*.174,.78-.4*z.lift);
  ctx.save();ctx.translate(z.x,y);ctx.rotate(z.bearing);ctx.scale(s*z.a.dir,s);
  ctx.drawImage(resources.sprites,ox,oy,tw,th,ox-ax,oy-ay,tw,th);
  ctx.restore();
 }
 function canopy(c,i){
  const r=c.r*1.05;
  shadow(c.x+r*.13,c.y+r*.28,r*1.11,r*1.06,.71);
  ctx.save();ctx.translate(c.x,c.y);
  ctx.rotate(i*1.9+Math.sin(moveT*1.15+i)*.021);
  ctx.drawImage(resources.canopy,c.i*627,0,627,627,-r,-r,r*2,r*2);ctx.restore();
 }
 function limb(dir){
  const {span,branch,edge,unit}=world;
  const length=span*.457,start=edge+(dir>0?-.028:1.028)*span;
  shadow(start+dir*length*.51,branch+unit*.26,length*.54,unit*.255,.60);
  ctx.save();ctx.translate(start,branch);ctx.scale(dir,1);
  const tall=Math.min(unit*1.19,length*.64);
  ctx.drawImage(resources.canopy,0,761,626,326,0,-tall*.548,length,tall);
  ctx.restore();
 }
 function sideBranch(c,i){
  const parent=world.crowns[i===4?3:0];
  const len=dist(c,parent);
  ctx.save();ctx.translate(parent.x,parent.y);ctx.rotate(Math.atan2(c.y-parent.y,c.x-parent.x));
  ctx.drawImage(resources.canopy,0,761,626,326,0,-len*.128,len,len*.236);ctx.restore();
 }
 function ring(x,y,r,state,progress){
  const ink=state==='go'?'#b4ff75':state==='wrong'||state==='cover'?'#ff9269':state==='lead'||state==='follow'?'#ffdf77':'#fffae5';
  ctx.save();ctx.translate(x,y);
  ctx.lineWidth=1.85;ctx.shadowColor='#001b14';ctx.shadowBlur=4;
  ctx.strokeStyle=ctx.fillStyle=ink;
  for(let i=0;i<4;i++){
   ctx.beginPath();ctx.arc(0,0,r,.24,pi*.5-.24);ctx.stroke();
   ctx.beginPath();ctx.moveTo(r-5,0);ctx.lineTo(r+3,0);ctx.stroke();ctx.rotate(pi*.5);
  }
  if(progress>0){
   ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,0,r+6,-pi/2,TAU*progress*.99998-pi/2);ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,0,1.8,0,TAU);ctx.fill();ctx.restore();
 }
 function reticle(){
  const q=actual(aim),state=cue(q),progress=track?track.elapsed/dwell():0;
  const r=radius();
  // A second view stays away from the player's finger. Both use the very same poses.
  if(scope){
   const {margin,depth}=world,wide=w>h*1.15;
   const lens=wide?Math.min(w*.16,depth*.416,127):Math.min(w*.212,depth*.24,116);
   const x=wide?(q.x<w*.5?w-lens-14:lens+14):clamp(q.x,lens+8,w-lens-8);
   const y=wide?margin+depth*.5:margin+depth*(q.y<margin+depth*.5?.735:.265);
   const zoom=lens/(1.66*r);
   ctx.save();ctx.beginPath();ctx.arc(x,y,lens,0,TAU);
   ctx.strokeStyle='#10271bd9';ctx.lineWidth=9;ctx.stroke();ctx.clip();
   ctx.fillStyle='#10271b';ctx.fillRect(x-lens,y-lens,lens*2,lens*2);
   ctx.translate(x,y);ctx.scale(zoom,zoom);ctx.translate(-q.x,-q.y);
   scene(q,lens/zoom);ctx.restore();
   ctx.save();ctx.beginPath();ctx.arc(x,y,lens+1,0,TAU);
   ctx.strokeStyle='#fff5cf';ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
   ring(x,y,r*zoom,state,progress);
  }
  ring(q.x,q.y,r,state,progress);
 }
 function diving(){
  const target=actual(dive?dive.target:hit.spot),src=actual(dive?dive.from:hit.origin);
  const t=dive?clamp(dive.t/dive.duration,0,1):1;
  const up=hit?clamp(hit.t/.38,0,1):0;
  const k=t*t*(2-t);
  const x=mix(src.x,target.x,k)+(target.x-w*.5)*up*.25;
  const y=mix(src.y,target.y,k)-(target.y+world.unit*2)*up*up;
  const len=world.unit*(1.55+2.34*(1-t)+up*1.15);
  shadow(target.x+12,target.y+8,len*.55,len*.24,.37);
  ctx.save();ctx.translate(x,y);
  ctx.rotate(Math.atan2((target.x-src.x)*(1-up),src.y-target.y)*.85);
  ctx.drawImage(resources.canopy,628,756,626,376,-len*.5,-len*.205,len,len*.60);
  ctx.restore();
  if(hit){
   ctx.save();ctx.translate(target.x,target.y);ctx.globalAlpha=1-up;
   ctx.strokeStyle=hit.success?'#ffe393':'#ff865c';ctx.lineWidth=3*(1-up)+.4;
   ctx.beginPath();ctx.arc(0,0,world.unit*(.24+.68*up),0,TAU);ctx.stroke();
   ctx.restore();
  }
 }
 function scene(center=null,reach=0){
  background();
  const poses=population().filter(z=>!center||dist(z,center)<reach+z.s*1.1);
  for(const z of poses)if(z.a.type===2)creature(z);
  for(let i=4;i<world.crowns.length;i++)sideBranch(world.crowns[i],i);
  limb(1);limb(-1);
  for(const z of poses)if(z.a.type===1)creature(z);
  world.crowns.forEach((c,i)=>{if(!center||dist(c,center)<reach+c.r*1.75)canopy(c,i)});
 }
 function draw(){
  refresh();
  if(!loaded()){background();return}
  ctx.save();
  const target=dive?actual(dive.target):hit?actual(hit.spot):null;
  if(target){
   const t=dive?Math.min(1,dive.t/dive.duration):Math.max(0,1-hit.t/.38);
   const scale=1+.23*t*t*(3-2*t);
   ctx.translate(target.x,target.y);ctx.scale(scale,scale);ctx.translate(-target.x,-target.y);
  }
  scene();
  const gradient=ctx.createRadialGradient(w*.5,h*.51,Math.min(w,h)*.22,w*.5,h*.55,Math.hypot(w,h)*.56);
  gradient.addColorStop(0,'#14280700');gradient.addColorStop(1,'#0c1b0eaa');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  if(dive||hit)diving();else reticle();
  ctx.restore();
 }
 return {init,step,draw,tap,drag,release,action,hint,buttons};
})();
