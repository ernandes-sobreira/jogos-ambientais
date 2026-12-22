"use strict";
const cv=$('game'),ctx=cv.getContext('2d',{alpha:false}),app=$('app');
const clamp=(z,l,h)=>Math.max(l,Math.min(h,z)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),ease=t=>t*t*(3-2*t);
const H=845, GROUND=761, GAP=792, TREE_W=798,TREE_H=870,TOP=-11, W=GAP*7;
let last=performance.now(),w=0,h=0,ratio=1,mode='home',active=false,finished=false,level=0,firstStage=0,score=0,elapsed=0,stageTime=0,clock=0,energy=100,known=new Set(),stats={};
let p,animals=[],trees=[],perches=[],nest,marks=[],visited=new Set(),done=0,flashT=0,cut=null,eye=null,route=null,point=null,focus=null,carry=null,chosen=null,pass=0,combo=0,previousCatch=-30;
const cam={x:0,y:0,s:1},stick={x:0,y:0,id:null},keys=new Set(),contacts=new Map();

const images=new Map();
function img(name){
 if(!images.has(name)){const im=new Image();im.src=name+'.webp';images.set(name,im)}
 return images.get(name);
}
const ready=im=>im?.complete&&im.naturalWidth>0;
const preload=names=>names.forEach(img);
preload(['visao-harpia','arvore-a','arvore-b','harpia-asas','harpia-poleiro','mamiferos','visao-solo','olho-0']);
const sfx=name=>window.ForestAudio?.play(name);
const setText=(id,txt)=>{if($(id).textContent!==String(txt))$(id).textContent=txt};
function flash(txt,life=1.25){setText('flash',txt);flashT=life}
function clearInput(){keys.clear();contacts.clear();point=null;stick.id=null;stick.x=stick.y=0;$('knob').style.transform=''}
function resize(){
 if(!active)return;
 w=cv.clientWidth;h=cv.clientHeight;ratio=Math.min(mode==='eye'||mode==='film'?2:1.65,devicePixelRatio||1);
 if(w<2||h<2)return;
 cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';if(p)camera(1,true);
}
new ResizeObserver(resize).observe($('field'));
window.addEventListener('resize',resize);
function view(name){
 mode=name;app.dataset.mode=name;
 $('home').hidden=name!=='home';$('field').hidden=name==='home';
 $('controls').hidden=!['fly','eye'].includes(name);
 $('hud').hidden=!['fly','eye'].includes(name);
 $('zoomTools').hidden=name!=='eye';$('film').hidden=name!=='film';$('phaseWin').hidden=name!=='pass';
 $('hint').hidden=$('hud').hidden;
 clearInput();flash('');resize();actionKey='';if(active)hud();
}
function toHome(){active=false;finished=false;closePanel();view('home');window.ForestAudio?.pause(true)}
function startGame(i=0){
 active=true;finished=false;closePanel();firstStage=i;elapsed=score=clock=0;known=new Set();stats={attempts:0,hunt:0,hits:0};ui.rankSaved=false;
 window.ForestAudio?.pause(false);initStage(i);
}
// Anchors correspond to actual upper and lower limb surfaces on each transparent tree.
const seats=[
 [[.23,.1514,.2344],[.74,.2764,.3477],[.23,.5996,.6787],[.77,.7158,.7881]],
 [[.23,.1611,.2256],[.74,.2939,.3633],[.23,.6270,.7051],[.77,.7178,.7910]]
];
function makeWorld(){
 trees=[];animals=[];perches=[];marks=[];
 for(let i=0;i<7;i++){
  let kind=(i+level)%2,flip=(i+level)%3===2,tx=GAP*(i+.5),tree={x:tx,flip,kind};
  trees.push(tree);
  tree.limbs=seats[kind].map(([u,v,b],j)=>{
   let s={x:tx+((flip?1-u:u)-.5)*TREE_W,y:TOP+(v+.005)*TREE_H,bottom:TOP+(b-.006)*TREE_H,tree,j};
   perches.push(s);return s;
  });
 }

 if(mission.cut)for(let i of (isRace()?[2,4]:[1,4,5]))trees[i].removed=true;
 perches=perches.filter(b=>!b.tree.removed);

 nest=trees[3].limbs[0];nest.nest=kind==='nest';
 if(kind==='perch'){
  const seq=(mission.cut?[[0,3],[2,1],[3,2],[6,0]]:[[0,3],[1,0],[2,1],[4,3],[5,0]]);
  marks=seq.slice(0,mission.n).map(([i,j])=>trees[i].limbs[j]);
 }
 populate();
}
function initStage(i){
 level=i;mission=missions[i];kind=mission.kind;
 record={score,elapsed,stats:{...stats},known:new Set(known)};
 stageTime=0;energy=mission.start||100;done=pass=combo=0;previousCatch=-30;visited=new Set();
 carry=focus=chosen=route=eye=cut=null;
 makeWorld();
 const x=kind==='nest'?nest.x-94:328,y=kind==='nest'?nest.y+80:291;
 p={x,y,wet:0,vx:145,vy:0,dir:1,pitch:0,perch:null,rest:0,beat:0,hidden:false,grace:0,wing:0};
 preload(['ninho','transporte','fauna-monkey','fauna-coati','risco','olho-1']);
 if(mission.mob)img('fauna-bird');
 if(mission.cut)img('corte');
 if(mission.fire)img('fogo');
 if(['storm','rain'].includes(mission.sky))img('chuva');
 if(kind==='boa'){preload(['boa-voo','boa-olho','boa-galho']);preloadMeal(8)}
 else if(!['eye','perch','race','high'].includes(kind))preloadMeal(kind==='monkey'?1:0);
 setupChallenge();view('fly');camera(1,true);if(kind==='eye'){
  const roost=closest(perches.filter(legalBranch));
  p.perch=roost;p.rest=1;p.hidden=true;p.x=roost.x;p.y=roost.y-24;
  observe();eye.x=eye.tx=377;eye.y=eye.ty=365
 }else flash(mission.name,1.15);hud();
}
function retryStage(){
 if(!record)return;
 score=record.score;elapsed=record.elapsed;stats={...record.stats};known=new Set(record.known);
 finished=false;active=true;closePanel();initStage(level);
}
function goal(){return kind==='perch'?visited.size:kind==='fuel'?Math.floor(energy):done}
function passCheck(){
 if(finished||pass||goal()<mission.n)return;
 const extra=bonusTask().ok,bonus=(extra?350:0)+Math.max(0,Math.round((mission.limit-stageTime)*6));
 let stars=1+Number(lives===3)+Number(extra);
 remember(level,stars);score+=400+bonus;pass=2.75;view('pass');sfx('pass');
 setText('phaseText',level===missions.length-1?'Travessia completa':'Fase '+(level+1)+' concluída');
 setText('phaseTip',[
  'A pelagem da preguiça ajuda a escondê-la nas folhas.',
  'Pousar poupa energia. Comer repõe a reserva.',
  'Um galho quebrado pode fechar a rota de voo.',
  'O quati procura comida no chão e também sabe subir.',
  'Um bando pode afugentar uma ave de rapina.',
  'O filhote recebe o alimento que os pais trazem ao ninho.',
  'Nesta missão, pousar reduz a exposição à chuva.',
  'Rajadas fortes deslocam a harpia durante o voo.',
  'A sombra em movimento pode alertar a presa.',
  'Várias aves defendem juntas o território.',
  'A disputa com a cobra é uma cena de ficção.',
  'Entre as folhas, a presa pode sumir de vista.',
  'O fogo reduz os locais de pouso seguro.',
  'Restaram 4 das 7 árvores da rota.',
  'Com menos poleiros, a busca por alimento ficou mais cara.',
  'As rajadas mudam a direção do voo.',
  'As presas mais comuns da harpia são mamíferos arborícolas.',
  'Pousar entre as investidas do bando poupou energia.',
  'Quando a harpia fica imóvel, as presas se agitam menos.',
  'Com menos mata, pode chegar menos comida ao ninho.',
  'Quatis e macacos usam alturas diferentes da floresta.',
  'Você atravessou a chuva e as rajadas.',
  'Gastar energia demais pode impedir a chegada ao ninho.',
  'Uma floresta conectada ajuda a sustentar o ninho.'
 ][level]);
 setText('phaseSub','★'.repeat(stars)+'   +'+pts(400+bonus)+' pts'+(level===missions.length-1?'':'  ·  '+missions[level+1].name));
}
function endGame(){finished=true;clearInput();showPanel('finish')}
function huntable(a){
 if(!a?.alive||kind==='eye'||kind==='perch')return false;
 if(kind==='boa')return a.type===8;
 if(kind==='monkey')return a.type===1;
 return a.type<2&&(kind!=='eat'||a.type!==lastFood);
}

function closest(list,origin=p){return list.reduce((best,z)=>!best||dist(origin,z)<dist(origin,best)?z:best,null)}

function nextMark(){return closest(marks.filter(z=>!visited.has(z)))}
function legalBranch(b){return !b.nest&&!b.animal?.alive&&(!carry||(b!==carry.b&&dist(b,carry.b)>295))}
function bestBranch(){
 if(kind==='nest'&&carry)return nest;
 if(kind==='perch'&&nextMark())return nextMark();
 if(chosen)return chosen;
 const list=perches.filter(legalBranch);
 return closest(list)||closest(perches);
}
function getTarget(){
 if(carry)return bestBranch();
 if(kind==='perch')return nextMark();
 if(kind==='ambush'&&!p.perch&&!p.grace)return bestBranch();
 return null;
}
function perchRelease(){
 if(p.perch&&p.rest>=.6)p.grace=5;
 p.perch=null;p.rest=0;p.hidden=false;
}
function steerTo(x,y){if(mode!=='fly'||route?.locked)return;perchRelease();route=null;point={x:clamp(x,45,W-45),y:clamp(y,64,GROUND-54)}}
function routeTo(kind,subject,extra={}){
 let from={x:p.x,y:p.y},to={x:subject.x,y:subject.y},d=dist(from,subject),dir=to.x>=from.x?1:-1;
 const wasHidden=p.rest>=.6||p.grace>0;
 if(kind==='land'){to.y-=24;}

 if(kind==='strike'){to.x-=dir*29;to.y-=33;if(extra.dir)dir=extra.dir;}

 if(kind==='lift'){to.x=clamp(p.x+p.dir*118,40,W-40);to.y=clamp(p.y-83,64,GROUND-64);}
 if(kind==='lift'){
  const obstruction=snags.find(b=>(to.x-b.tx)*b.dir>=-7&&(to.x-b.tx)*b.dir<=357&&Math.abs(to.y-b.by)<100);
  if(obstruction)to.y=obstruction.by-98;
 }
 let arc=clamp(d*.21,22,138);if(kind==='strike')arc=clamp(d*.16,18,72);
 if(kind==='land'&&carry)arc=clamp(d*.28,35,145);
 let duration=clamp(dist(from,to)/((kind==='strike'?830:kind==='lift'?360:carry?445:525)*(energy<20?.78:1))+.24,.36,7);
 if(kind==='strike')duration=clamp(duration,.45,.93);
 route={kind,subject,from,to,dir,arc,duration,t:0,stealth:wasHidden,locked:kind==='strike'||kind==='lift'||kind==='land',...extra};
 point=null;perchRelease();p.dir=dir;p.beat=0;
 if(kind==='strike'){sfx('dive');stats.attempts++;}
}
function onArrival(r){
 const a=r.subject;
 route=null;p.vx=p.vy=p.pitch=0;
 if(r.kind==='lift')p.clearUntil=clock+.85;
 if(r.kind==='strike'){
  p.foliage={x:a.x,y:a.y,t:clock};
  if(!huntable(a))return;
  if(!r.valid||Math.hypot(a.x-(p.x+r.dir*29),a.y-(p.y+33))>69){missedDive(a,r);return}
  if(Math.abs(r.when-r.center)<=r.width*.4)challenge.perfect++;
  carry=a;a.alive=false;carry.stealth=r.stealth;stats.hunt++;p.grace=0;focus=chosen=null;
  energy=Math.max(0,energy-5);if(energy<=0){lose('Sem energia');return}sfx('grip');known.add(a.type);preloadMeal(a.type);
  if(carry.type===8){beginBoa();return}
  flash(kind==='nest'?'Leve ao ninho':'Presa nas garras',.95);
  routeTo('lift',{x:p.x+p.dir*100,y:p.y-50});
 }else if(r.kind==='land'){
  p.perch=a;p.x=a.x;p.y=a.y-24;p.rest=0;chosen=null;known.add(4);sfx('land');
  if(carry){drops=[];startMeal();return;}
  if(kind==='perch')flash('Fique no abrigo',.68);
  else if(kind==='ambush')flash('Em silêncio…',.55);
 }
}

function glidePath(dt){
 let r=route;r.t+=dt;let u=clamp(r.t/r.duration,0,1);
 let k=r.kind==='strike'?u*(.58+.42*u):r.kind==='lift'?1-(1-u)**2:.5*u+.5*ease(u);

 const xx=mix(r.from.x,r.to.x,k),yy=mix(r.from.y,r.to.y,k)-Math.sin(Math.PI*k)*Math.min(r.arc,Math.min(r.from.y,r.to.y)-45);
 p.vx=(xx-p.x)/dt;p.vy=(yy-p.y)/dt;p.x=xx;p.y=yy;
 if(u>=1)onArrival(r);
}
function land(b=null){
 if(!active||finished||panel.open||mode!=='fly'||route?.locked)return;
 if(kind==='perch'&&p.perch===nextMark()&&p.rest<mission.need)return;
 if(p.perch&&!b&&kind!=='perch'){perchRelease();p.vx=p.dir*280;p.vy=-145;return}
 if(kind==='nest'&&carry)b=nest;
 if(kind==='perch')b=nextMark();
 b=b||bestBranch();if(!b)return;
 if(b===p.perch||!legalBranch(b)&&!(b.nest&&carry&&kind==='nest'))return;
 if(!closeToLand(b)){flash(kind==='nest'?'Voe até o ninho':'Chegue mais perto do galho',.85);return}
 routeTo('land',b);
}

function moveVector(){
 let x=stick.x+ +keys.has('right')- +keys.has('left'),y=stick.y+ +keys.has('down')- +keys.has('up');
 const d=Math.max(1,Math.hypot(x,y));return {x:x/d,y:y/d};
}
function flight(dt){
 let v=moveVector();let steering=Math.hypot(v.x,v.y)>.08;
 if(steering&&!route?.locked){perchRelease();route=point=focus=null;if(!carry)chosen=null;}
 if(p.perch){p.rest+=dt;p.hidden=p.rest>.6;if(kind==='perch'&&p.perch===nextMark()&&p.rest>=mission.need){
   visited.add(p.perch);known.add(6);score+=200;flash('Abrigo seguro  +200',.95);sfx('mark');passCheck();return
  }if(kind==='ambush'&&p.rest>=.6&&p.rest-dt<.6)flash('Emboscada pronta',.8)}
 else if(route)glidePath(dt);
 else{
  if(point){let d=dist(p,point);if(d<20){point=null}else{v.x=(point.x-p.x)/d;v.y=(point.y-p.y)/d;steering=true}}
  if(Math.abs(v.x)>.12)p.dir=Math.sign(v.x);
  if(!steering){if(p.x<72)p.dir=1;if(p.x>W-72)p.dir=-1}
  let speed=(carry?355:470)*(energy<20?.78:1);
  const vx=(steering?v.x*speed:p.dir*(carry?81:104))+wind*134,
  vy=(steering?v.y*speed*.86:Math.cos(clock*2.4)*22+clamp((320-p.y)*.12,-38,27))+wind*92+(['rain','storm'].includes(mission.sky)?32:0);
  p.vx=mix(p.vx,vx,1-Math.exp(-dt*10));p.vy=mix(p.vy,vy,1-Math.exp(-dt*10));
  p.x=clamp(p.x+p.vx*dt,25,W-25);p.y=clamp(p.y+p.vy*dt,62,GROUND-53);
  if(steering&&Math.abs(v.x)<.1&&Math.abs(v.y)>.1)p.x=clamp(p.x+p.dir*80*dt,25,W-25);
 }
 if(!p.perch){
  p.pitch=mix(p.pitch,clamp(Math.atan2(p.vy,Math.max(190,Math.abs(p.vx))),-.20,.51),1-Math.exp(-dt*8));

  p.grace=Math.max(0,p.grace-dt);
  p.beat+=dt*(p.vy< -40?1.3:1);let flap=carry?.57:.52;
  let f=Math.floor(p.beat/flap);if(f!==p.wing&&(carry||f%4<2))sfx('wing');p.wing=f;
 }

}

function step(dt){
 clock+=dt;
 if(flashT>0&&(flashT-=dt)<=0)flash('');
 if(mode==='pass'){pass-=dt;if(pass<=0){if(level===missions.length-1)endGame();else initStage(level+1)}return}
 if(mode==='film'){filmStep(dt);return}
 if(!p||finished)return;
 if(hitStop>0){hitStop-=dt;return}
 safety=Math.max(0,safety-dt);damage=Math.max(0,damage-dt);
 slow=Math.max(0,slow-dt);boost=Math.max(0,boost-dt);roll=Math.max(0,roll-dt);restRoll=Math.max(0,restRoll-dt);
 if(['eye','fly'].includes(mode)&&!isRace()&&!high()&&!wildArt.every(n=>ready(img(n))))return;
 if(mode==='fly'&&(isRace()&&!ready(img('risco'))||high()&&!['alto-fauna','alto-copas','aerea'].every(n=>ready(img(n)))))return;
 elapsed+=dt;stageTime+=dt;
 wind=(mission.wind||0)*(.67*Math.sin(1.8*clock)+.33*Math.cos(clock*3));
 const drain=mode==='eye'?(p.perch?.10:kind==='eye'?.19:.32):p.perch?.11:kind==='eye'?.32:high()?.46:isRace()?1.25:
  (carry?1.27:1)*(mission.cut?.92:.69)*(mission.sky==='storm'?1.17:1);
 energy=Math.max(0,energy-dt*drain);
 if(energy<19&&!warning){warning=true;sfx('low');flash(['fuel','eat','ambush','monkey','boa'].includes(kind)?'Pouca energia! Cace e coma':'Pouca energia!',1.4)}
 if(energy>35)warning=false;
 if(energy<=0){lose('Sem energia');return}
 if(stageTime>=mission.limit){lose('O tempo acabou');return}
 if(mode==='eye'){animalsStep(dt);updateEye(dt);return}
 if(mode!=='fly')return;
 if(high()){Alto.step(dt);return}
 if(kind==='perch'&&['rain','storm'].includes(mission.sky)){
  p.wet=clamp(p.wet+(p.perch?-dt:dt/(mission.sky==='storm'?10:13)),0,1);
  challenge.wet=Math.max(challenge.wet,p.wet);
  if(p.wet>=1){p.wet=.12;hurt('Tempo demais na chuva',12);if(finished)return}
 }
 animalsStep(dt);
 if(brace)fight(dt);else if(isRace())raceFlight(dt);else flight(dt);
 if(mode==='fly'&&!finished){hitLimb();bloodStep(dt);if(!finished)chase(dt)}
 camera(dt);
}


// A single composed image at each key pose keeps the feet, prey, bill and branch aligned.
function preloadMeal(t){
 if(t===8){preload(ui.detailed?['boa-natural','boa-inter']:['boa-escola']);return}
 if(kind==='nest'){img('filhote');return}
 preload(ui.detailed?['natural-'+t,'inter-'+t]:['escola-'+t]);
}
function startMeal(){
 const detailed=ui.detailed&&kind!=='nest';
 const primary=img(carry.type===8?(detailed?'boa-natural':'boa-escola'):kind==='nest'?'filhote':(detailed?'natural-':'escola-')+carry.type);
 const extra=detailed?img(carry.type===8?'boa-inter':'inter-'+carry.type):null;
 cut={t:0,waiting:0,detailed,primary,extra,duration:detailed?5.75:4.55,sounded:false};
 view('film');setText('sceneName',kind==='nest'?'Alimentando o filhote':animalNames[carry.type]+'  ·  '+(detailed?'Anatômica':'Escolar'));
 syncTimeline();pauseScene(false);$('skip').disabled=true;
}
function pauseScene(value){
 if(!cut)return;
 cut.paused=value;
 $('filmPause').innerHTML=icon(value?'play':'pause');
 $('filmPause').setAttribute('aria-label',value?'Retomar cena':'Pausar cena');
}
function syncTimeline(){
 const fraction=Math.min(1,cut.t/cut.duration);
 $('timeline').value=Math.round(1000*fraction);
 $('timeline').style.backgroundSize=fraction*100+'% 4px,100% 4px';
}
$('filmPause').onclick=()=>{if(cut)pauseScene(!cut.paused)};
$('timeline').oninput=e=>{
 if(!cut||!ready(cut.primary))return;
 pauseScene(true);cut.t=+e.target.value*cut.duration/1000;
 $('skip').disabled=false;
 syncTimeline();render();
};
function filmStep(dt){
 let f=cut;
 if(!ready(f.primary)||f.extra&&!ready(f.extra)&&f.waiting<3){
  f.waiting+=dt;
  if(f.waiting>4){$('skip').disabled=false;setText('sceneName','Imagem indisponível · toque em rever');}
  return;
 }
 if(f.paused)return;
 f.t+=dt;
 if(f.t>=.55)$('skip').disabled=false;
 if(f.t>1.8&&!f.sounded){f.sounded=true;sfx('pull')}
 syncTimeline();
 if(f.t>=f.duration)finishMeal();
}
function finishMeal(){
 if(mode!=='film'||!cut)return;
 const earned=carry;lastFood=earned.type;
 if(kind==='nest')known.add(7);
 if(earned.stealth)challenge.stealth++;
 if(kind!=='ambush'||earned.stealth)done++;
 combo=elapsed-previousCatch<14?Math.min(4,combo+1):1;previousCatch=elapsed;
 const value=250+(earned.stealth?110:0)+(kind==='nest'?190:0)+50*(combo-1);
 score+=value;energy=Math.min(100,energy+(kind==='nest'?8:earned.type===8?36:earned.type===1?39:46));
 cut=null;carry=null;focus=null;chosen=null;
 view('fly');flash((kind==='nest'?'Filhote alimentado':'Energia recuperada')+'  +'+value,1.2);sfx('mark');passCheck();
}
$('skip').onclick=finishMeal;$('replay').onclick=()=>{if(cut)startMeal()};
function movieFrame(photo,n,box,alpha=1){
 if(!ready(photo))return;let sw=photo.naturalWidth*.5,sh=photo.naturalHeight*.5;
 const pad=2;
 ctx.globalAlpha=alpha;
 ctx.drawImage(photo,n%2*sw+pad,Math.floor(n/2)*sh+pad,sw-pad*2,sh-pad*2,box.x,box.y,box.s,box.s);
 ctx.globalAlpha=1;
}
function newLayer(width,height){
 const surface=document.createElement('canvas');
 surface.width=width;surface.height=height;
 return surface;
}
function backdrop(f){
 if(f.background)return f.background;
 const surface=newLayer(128,128),g=surface.getContext('2d');
 g.fillStyle='#14231b';g.fillRect(0,0,128,128);
 g.filter='blur(5px)';g.drawImage(f.primary,2,2,f.primary.naturalWidth/2-4,f.primary.naturalHeight/2-4,-10,-10,148,148);
 g.filter='none';g.fillStyle='#07161189';g.fillRect(0,0,128,128);
 return f.background=surface;
}
function renderMeal(){
 const f=cut;
 if(!ready(f.primary)){paintFlight();return}
 const rich=f.detailed&&ready(f.extra);
 let seq=rich?[[0,0,0],[.85,1,0],[1.36,0,1],[1.94,1,1],[2.48,0,2],[3.45,1,2],[4.15,0,3],[5.05,1,3]]:[[0,0,0],[.97,0,1],[2.03,0,2],[3.42,0,3]];
 let j=0;while(j+1<seq.length&&seq[j+1][0]<=f.t)j++;
 let now=seq[j],before=seq[j-1],t=f.t/f.duration;
 const pic=frame=>frame[1]?f.extra:f.primary;
 // Keep the entire feeding action in frame at both orientations. Out-of-focus canopy fills the sides.
 const bleed=Math.max(w,h)*1.06;
 ctx.drawImage(backdrop(f),(w-bleed)*.5,(h-bleed)*.5,bleed,bleed);
 const size=Math.min(w,h)*(.98+.06*Math.sin(t*Math.PI));
 let box={s:size,x:(w-size)*.5,y:(h-size)*.5};
 let a=before&&!cut.paused?ease(clamp((f.t-now[0])/.125,0,1)):1;
 if(a<1)movieFrame(pic(before),before[2],box);
 movieFrame(pic(now),now[2],box,a);
 if(rich&&f.t>1.18){

  const x=carry.type===0?.49:carry.type===8?.51:.535,by=carry.type===0?.842:carry.type===8?.875:.83;
  ctx.save();ctx.translate(box.x,box.y);ctx.scale(size,size);ctx.lineCap='round';
  let u=f.t-1.18;
  for(let i=0;i<6;i++){
   let tau=u-i*.17;if(tau<0)continue;
   const sx=x+[0,.022,-.012,.034,-.024,.047][i];
   let q=(tau*(1.43+.092*i))%1;
   const reach=Math.min(.101,.033+tau*.034)*(1-i*.06),root=by-.075;
   const endY=root+Math.min(.08+reach,tau*.30);
   let gradient=ctx.createLinearGradient(sx,root,sx,endY);
   gradient.addColorStop(0,'#64111a05');gradient.addColorStop(.50,'#74070aaf');gradient.addColorStop(1,'#9d1518eb');
   ctx.strokeStyle=gradient;ctx.lineWidth=.0062-i*.00062;
   ctx.beginPath();ctx.moveTo(sx+.003,root);ctx.bezierCurveTo(sx-.007,root+.024,sx+.009,endY-.03,sx,endY);ctx.stroke();
   if(tau<.45)continue;
   const ey=endY+Math.max(0,q-.29)**2*.41;
   if(ey>.998)continue;
   ctx.fillStyle='#88131add';ctx.beginPath();ctx.ellipse(sx,ey,.0048-i*.00044,.005+q*.008,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f67159aa';ctx.beginPath();ctx.arc(sx-.001,ey-.002,.0013,0,6.29);ctx.fill();
  }ctx.restore();
 }
}

function camera(dt,instant=false){
 if(!p||w<=0||h<=0)return;
 const diving=route?.kind==='strike';
 const boostZoom=diving?ease(clamp((route.t/route.duration-.19)/.8,0,1)):0;
 p.close=diving?boostZoom:Math.max(0,(p.close||0)-dt*1.85);
 const s=isRace()?Math.max(h/H,w/2150,.44):Math.max(h/H,w/1370,.61)*(1+.54*p.close);
 if(isRace()){
  cam.s=s;cam.x=clamp(p.x-w*.22/s,0,W-w/s);
  const f=p.y*.50+(gates[done]?.y??p.y)*.50;
  let cy=clamp(f-h*.54/s,0,H-h/s);
  cam.y=instant?cy:mix(cam.y,cy,1-Math.exp(-dt*7));return;
 }
 const lead=clamp(p.vx*.22,-w/s*.18,w/s*.18);
 let tx=clamp(p.x-w*.48/s+lead,0,W-w/s),ty=clamp(p.y-h*.5/s,0,H-h/s);
 let k=instant?1:1-Math.exp(-dt*(p.close?19:7.8));
 cam.s=s;cam.x=clamp(mix(cam.x,tx,k),p.x-.81*w/s,p.x-.19*w/s);
 cam.x=clamp(cam.x,0,W-w/s);cam.y=clamp(mix(cam.y,ty,k),0,H-h/s);
}
function cover(im,x,y,a,b,fx=.5,fy=.5){
 if(!ready(im))return;
 let scale=Math.max(a/im.naturalWidth,b/im.naturalHeight),sw=a/scale,sh=b/scale;
 ctx.drawImage(im,(im.naturalWidth-sw)*fx,(im.naturalHeight-sh)*fy,sw,sh,x,y,a,b);
}
let lowerForest=null;
function groundLayer(im,screenAspect){
 // Rebuild the alpha gradient only if the visible crop changes on resize.
 const width=im.naturalWidth,height=Math.min(im.naturalHeight,64*Math.ceil(width/screenAspect/64));
 if(lowerForest?.height===height)return lowerForest;
 const surface=newLayer(width,height),g=surface.getContext('2d');
 g.drawImage(im,0,im.naturalHeight-height,width,height,0,0,width,height);
 const gradient=g.createLinearGradient(0,0,0,height*.6);
 for(let i=0;i<=8;i++)gradient.addColorStop(i/8,'rgba(0,0,0,'+ease(i/8)+')');
 g.globalCompositeOperation='destination-in';
 g.fillStyle=gradient;g.fillRect(0,0,width,height);
 return lowerForest=surface;
}
function paintForest(cache=false){
 const fraction=cam.x/(W-w/cam.s);
 let sky=img(mission.fire?'fogo':mission.cut?'corte':['rain','storm'].includes(mission.sky)?'chuva':'visao-harpia'),floor=img('visao-solo');
 if(!ready(sky))sky=img('visao-harpia');
 ctx.fillStyle='#536f42';ctx.fillRect(0,0,w,h);
 const dh=H*cam.s,dy=-cam.y*cam.s;
 cover(sky,0,dy,w,dh,.04+.92*fraction,.5);
 // Low understory blends into the feet of the trunks, below the canopy layer.
 let horizon=(GROUND-306-cam.y)*cam.s,groundH=390*cam.s;
 if(!mission.cut&&!mission.fire&&ready(floor)&&horizon<h){
  const ground=groundLayer(floor,w/groundH),crop=Math.min(ground.width,w*ground.height/groundH);
  ctx.drawImage(ground,(ground.width-crop)*fraction,0,crop,ground.height,0,horizon,w,groundH);
 }
 let fog=ctx.createLinearGradient(0,0,0,h);fog.addColorStop(0,'#172f2125');fog.addColorStop(.45,'#eeffd22c');fog.addColorStop(1,'#11271c45');ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
 Clima.back(mission.sky,.93,wind);
 ctx.save();ctx.scale(cam.s,cam.s);ctx.translate(-cam.x,-cam.y);
 for(let t of trees){
  if(t.removed)continue;
  if(Math.abs(t.x-cam.x-w/cam.s*.5)>w/cam.s*.5+TREE_W*.5)continue;
  let tex=img(t.kind?'arvore-b':'arvore-a');if(!ready(tex))continue;
  ctx.save();ctx.translate(t.x,TOP);if(t.flip)ctx.scale(-1,1);ctx.drawImage(tex,-TREE_W/2,0,TREE_W,TREE_H);ctx.restore();
 }
 if(kind==='nest'&&ready(img('ninho')))ctx.drawImage(img('ninho'),nest.x-82,nest.y-74,164,82);
 if(p&&!p.perch){
  let project=b=>Math.abs(b.x-(p.x+(b.y-p.y)*.19))<88;
  let b=perches.filter(z=>z.y>p.y+30&&project(z)).sort((a,b)=>a.y-b.y)[0];
  let y=b?b.y-2:GROUND,x=clamp(p.x+(y-p.y)*.19,0,W);
  ctx.save();ctx.translate(x,y);ctx.scale(1,.19);let r=50+(y-p.y)*.04,g=ctx.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#08170ebb');g.addColorStop(.7,'#06120c59');g.addColorStop(1,'#06120c00');
  ctx.globalAlpha=clamp(1-(y-p.y)/1000,.3,.9);ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
 }
 forestGrowth();
 if(!cache)paintWildlife();
 ctx.restore();
}
function bird(){
 let x=(p.x-cam.x)*cam.s,y=(p.y-cam.y)*cam.s;
 ctx.save();ctx.translate(x,y);
 const s=clamp(cam.s,.73,1.45);ctx.scale(s*p.dir,s);
 if(roll>0){ctx.translate(0,(p.y>290?-80:72)*Math.sin(roll/1.19*Math.PI));ctx.rotate(.29*Math.sin(roll*6));ctx.globalAlpha=.79}
 if(safety>.2&&Math.sin(clock*22)>.58)ctx.globalAlpha=.6;
 if(carry?.type===8){Boa.carry(ctx,clock,.18);ctx.restore();return}
 if(p.perch){
  let im=img('harpia-poleiro');let seat=24*cam.s/s;
  if(ready(im))ctx.drawImage(im,-91,seat-101,155,104);
 }else{
  const attacking=route?.kind==='strike'&&route.t/route.duration>.38;
  const landing=route?.kind==='land'&&route.t/route.duration>.80;
  let tilt=attacking?Math.min(.12,p.pitch):landing?0:p.pitch;
  ctx.rotate(tilt);
  if(carry){
   let im=img('transporte'),col=p.beat%.57>.30?1:0,row=carry.type;
   if(ready(im)){let sw=im.naturalWidth/2,sh=im.naturalHeight/2;
    ctx.drawImage(im,col*sw+1,row*sh+2,sw-2,sh-4,-78,-68,156,143);
   }
  }else{
   let cycle=p.beat/.52,frame=(attacking||landing)?3:
    ((Math.floor(cycle)%4>=2&&p.vy>-35)?1:[0,1,2,1][Math.floor(cycle*4)%4]);
   const a=img('harpia-asas');
   // Align shoulder and eye separately for every posture.
   const ax=[373,356,345,418][frame],ay=[355,349,180,273][frame],scale=[.268,.248,.247,.248][frame];
   if(ready(a))ctx.drawImage(a,frame%2*768+1,Math.floor(frame/2)*512+2,766,508,-ax*scale,-ay*scale,768*scale,512*scale);
  }
 }
 ctx.restore();
}
function beacon(o,label,color='#ffdf7f'){
 if(!o)return;
 let x=(o.x-cam.x)*cam.s,y=(o.y-cam.y)*cam.s;
 let near=x>=31&&x<=w-31&&y>=85&&y<h-47;
 const xx=clamp(x,38,w-38),yy=clamp(y,94,h-57);
 if(near){
   let ring=20+2*Math.sin(clock*4);ctx.save();ctx.translate(x,y-13);
   ctx.fillStyle='#102b20c9';ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,ring,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.beginPath();ctx.moveTo(-8,-3);ctx.lineTo(0,4);ctx.lineTo(8,-3);ctx.stroke();ctx.restore();
 }else{
  ctx.save();ctx.translate(xx,yy);ctx.rotate(Math.atan2(y-yy,x-xx));ctx.fillStyle='#0a281fd9';ctx.strokeStyle=color;ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-7);ctx.lineTo(-2,0);ctx.lineTo(-5,7);ctx.fill();ctx.restore();
 }
 if(near&&label){
  ctx.save();ctx.font='650 13px system-ui';let tw=ctx.measureText(label).width+16;
  let lx=clamp(x,tw/2+6,w-6-tw/2),ly=y<153?y+41:y-60;
  ctx.fillStyle='#10291fea';ctx.beginPath();ctx.roundRect(lx-tw/2,ly,tw,24,12);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,lx,ly+16);ctx.restore();
 }
 return {x:xx,y:yy-(near?13:0)};
}
let signal=null;
function paintFlight(){
 paintForest();
 signal=null;
 if(!isRace()&&snags.length)drawRoute(snags);
 if(isRace())drawRoute();
 else if(!route&&!brace){
  let o=getTarget();
  if(o){
   const label=carry?(kind==='nest'?'Ninho':'Pouso'):kind==='perch'?'Abrigo':'Poleiro';
   signal={...beacon(o,label),o};
  }
 }
 if(point&&!isRace()){
  ctx.beginPath();ctx.arc((point.x-cam.x)*cam.s,(point.y-cam.y)*cam.s,9,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle='#fffbcf';ctx.stroke();
 }
 drawDrops();
 if(brace)snakeClose();else bird();
 paintWake();
 drawFlock();Clima.front(mission.sky,.87,wind);gripDisplay();diveTiming();
 if(damage>0)Clima.impact(damage/.65);
}
function render(){
 if(!active||!w||!h)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(mode==='film')renderMeal();else if(mode==='eye')renderEye();else if(high()){Alto.draw();Clima.front(mission.sky,.64,wind);if(damage>0)Clima.impact(damage/.65)}else paintFlight();
}


let actionKey='',lastHUD=0;
const actions={
 brake:['pause','Frear','C'],speed:['fly','Acelerar','Espaço'],dodge:['again','Esquivar','F'],grip:['focus','Firmar','Espaço'],
 land:['land','Pousar','C'],fly:['fly','Decolar','C'],watch:['eye','Observar','V'],strike:['aim','Atacar','Espaço'],
 back:['back','Voltar','V'],focus:['focus','Focar','F'],wide:['minus','Afastar','F'],dive:['aim','Mergulhar','Espaço'],record:['focus','Registrar','Espaço'],talons:['aim','Garras','Espaço'],nest:['land','Ninho','C'],switch:['again','Outro galho','F']
};
function setActions(list){
 let id=list.join(' ');
 if(id===actionKey)return;actionKey=id;
 $('actions').innerHTML=list.map(z=>{
  let [a,cls]=z.split(':'),[ic,name,key]=actions[a];
  return '<button data-do="'+a+'" class="'+(cls||'')+'">'+icon(ic)+name+'<kbd>'+key+'</kbd></button>';
 }).join('');
}
function hud(){
 if(!active||!p||mode==='film'||mode==='pass')return;
 $('stick').hidden=!!brace;

 const m=mission,value=goal();
 setText('biome','Fase '+(level+1)+'/'+missions.length+' · '+(w<540?['Copas','Clima','Risco','Refúgio'][m.chapter]:m.name));
 setText('objective',huntTitle());setText('goal',value+'/'+m.n+(kind==='fuel'?'%':''));
 const task=bonusTask();setText('bonus',(task.failed?'× ':task.ok?'✓ ':'★ ')+task.text);$('bonus').dataset.state=task.failed?'fail':task.ok?'ok':'open';
 setText('score',pts(score)+' pts');
 const left=Math.max(0,Math.ceil(m.limit-stageTime));
 setText('time',sec(left));$('time').style.color=left<=12?'#ff9a83':'#f7f5d8';
 setText('charge',Math.ceil(energy)+'%');$('energy').style.width=energy+'%';$('energy').style.background=energy<25?'#ff8062':'#b9e78a';
 if($('hearts').dataset.count!==String(lives)){
 $('hearts').dataset.count=String(lives);
 $('hearts').innerHTML=icon('heart').repeat(Math.max(0,lives))+'<span>'+icon('heart').repeat(3-Math.max(0,lives))+'</span>';
 $('hearts').setAttribute('aria-label',lives+' vidas');}
 $('progress').style.width=Math.min(100,100*value/m.n)+'%';
 let hint='',list=[];let atPerch=p.perch?'fly':'land';
 if(high()){
  hint=Alto.hint();list=Alto.buttons();
 }else if(isRace()){
  list=['brake'+(slow>0?':primary':''),mission.mob?'dodge:primary':'speed:gold'];
  hint=flock?.stage==='aim'?'Mude de altura ou esquive':m.fire?'Passe pelos aros sobre o fogo':
   m.wind?'Compense o vento nos aros':'Toque na altura do aro';
  if(slow>0)hint='Freando · escolha a altura';
  hint=routeTip()||hint;
 }else if(brace){
  list=['grip:gold'];hint='Toque na faixa verde';
 }else if(mode==='eye'){
  list=eyeActions();hint=eyeHint();
 }else if(route?.kind==='strike'){
  list=['talons:gold'];hint=route.pressed?(route.valid?'Garras firmes':'A presa escapou'):'Toque em Garras na faixa verde';
 }else if(carry){
  list=kind==='nest'?['nest:gold']:['switch','land:gold'];hint=landingHint();
 }else if(kind==='eye'){
  list=['watch:gold',atPerch];hint='Observe e siga os movimentos';
 }else if(kind==='perch'){
  list=['land:gold'];
  hint=p.perch===nextMark()?'Fique imóvel · '+Math.ceil(m.need-p.rest)+' s':p.wet>.52?'Chuva · '+Math.round(100*p.wet)+'%':closeToLand()?'Pouse no abrigo':'Voe até o abrigo';
 }else{
  const wait=kind==='ambush'&&p.rest<.6&&!p.grace;
  list=[atPerch+(wait?':gold':''),'watch'+(!wait?':gold':'')];hint=huntingHint();
 }
 if(mode==='fly'&&carry&&!route) setText('objective',kind==='nest'?'Alimente o filhote':'Pouse para comer');
 if(route&&route.kind!=='strike'&&mode==='fly')hint=route.kind==='land'?'Pousando':'Presa nas garras';
 if(p.wet>.62&&!p.perch&&kind==='perch'&&mode==='fly')hint='Chuva · '+Math.round(p.wet*100)+'% · Busque abrigo';
 if(!isRace()&&mode==='fly'&&flock&&flock.stage!=='wait'&&!route?.locked&&!p.hidden){
  if(list.length===3)list=list.filter(id=>!id.startsWith('watch'));
  list.push('dodge:primary');hint='Mude de altura ou esquive';
 }
 setActions(list);setText('hint',hint);
 for(const b of $('actions').querySelectorAll('button')){
  const id=b.dataset.do;
  b.disabled=(!!route?.locked&&id!=='talons')||(id==='talons'&&!!route?.pressed)||
   id==='dive'&&!readyStrike()||id==='record'&&(!eye?.registered||census.has(eye.animal?.type)||!alignedAnimal(eye))||
   id==='land'&&kind==='perch'&&p.perch===nextMark()||id==='dodge'&&restRoll>0||id==='speed'&&(boost>0||energy<=6);
 }
}

function doIt(a){
 if(!active||finished||panel.open||mode==='pass'||mode==='film')return;
 if(route?.locked){if(route.kind==='strike'&&(a==='strike'||a==='talons'))closeTalons();return}
 if(a==='dodge'&&mission.mob&&mode==='fly'){ability('dodge');return}
 if(high()){Alto.action(a==='watch'?'focus':a);return}
 if(isRace()){ability(a==='land'?'brake':a==='strike'?(mission.mob?'dodge':'speed'):a);return}
 if(brace){if(a==='grip'||a==='strike')grip();return}
 switch(a){
  case 'watch':if(mode==='eye')leaveEye();else observe();break;
  case 'fly':case 'land':case 'nest':if(mode==='eye')leaveEye();land();break;
  case 'dive':case 'strike':if(mode==='eye'&&kind==='eye')recordSighting();else hunt();break;
  case 'record':if(mode==='eye'&&kind==='eye')recordSighting();break;
  case 'back':leaveEye();break;
  case 'wide':case 'focus':centerEye();break;

  case 'switch':{
   let cur=bestBranch(),bs=perches.filter(legalBranch).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,4);
   chosen=bs[(bs.indexOf(cur)+1)%bs.length];break;
  }
 }hud();
}
$('actions').addEventListener('click',e=>{let b=e.target.closest('button');if(b&&!b.disabled)doIt(b.dataset.do)});
$('plus').onclick=()=>zoomEye(eye.tz+.5);
$('minus').onclick=()=>zoomEye(eye.tz-.5);
function tapAt(q){
 if(mode==='eye'){eyeTap(q);return}
 if(mode!=='fly')return;
 if(route?.kind==='strike'){closeTalons();return}
 if(route?.locked)return;
 if(high()||isRace()||brace){trialTouch(q);return}
 if(signal&&dist(q,signal)<35){land(signal.o);return}
 let world={x:cam.x+q.x/cam.s,y:cam.y+q.y/cam.s};
 if(!carry&&kind!=='perch'&&animals.some(a=>a.alive&&!a.hide&&a.cover<.8&&dist(a,world)<35)){observe(world);return}
 let b=closest(perches.filter(legalBranch),world);
 if(b&&dist(b,world)<Math.max(42,25/cam.s)&&kind!=='perch'&&closeToLand(b)){land(b);return}
 steerTo(world.x,world.y);
}
const pointer=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
function grab(e){
 if(!active||panel.open||finished||!['fly','eye'].includes(mode))return;
 let q=pointer(e);contacts.set(e.pointerId,{...q,first:q,drag:false});cv.setPointerCapture(e.pointerId);
 if(contacts.size>1)for(const o of contacts.values())o.drag=true;
}
function drag(e){
 const a=contacts.get(e.pointerId);if(!a)return;
 const q=pointer(e),dx=q.x-a.x,dy=q.y-a.y;
 if(dist(q,a.first)>7)a.drag=true;
 if(a.drag&&!panel.open){
  if(high()){Alto.drag(q)}else if(isRace()){trialTouch(q)}else if(brace){return}else if(eye){

   if(contacts.size>1){
    let b=[...contacts.values()].find(o=>o!==a);let k=dist(q,b)/Math.max(1,dist(a,b));
    zoomEye(eye.tz*k,{x:(q.x+b.x)/2,y:(q.y+b.y)/2});
   }else{
    panEye(dx,dy);
   }
  }else steerTo(cam.x+q.x/cam.s,cam.y+q.y/cam.s);
 }
 Object.assign(a,q);
}
cv.addEventListener('pointerdown',grab);cv.addEventListener('pointermove',drag);
cv.addEventListener('pointerup',e=>{
 const a=contacts.get(e.pointerId);contacts.delete(e.pointerId);
 if(!a||!active||panel.open||finished)return;
 if(a.drag&&high()&&mode==='fly')Alto.release();
 else if(!a.drag&&dist(pointer(e),a.first)<15)tapAt(pointer(e));
});
for(const type of ['pointercancel','lostpointercapture'])cv.addEventListener(type,e=>contacts.delete(e.pointerId));
cv.addEventListener('wheel',e=>{if(mode==='eye'){e.preventDefault();zoomEye(eye.tz-Math.sign(e.deltaY)*.26,pointer(e))}},{passive:false});
function stickMove(e){
 if(stick.id!==e.pointerId)return;
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(Math.hypot(x,y),r.width*.32);
 stick.x=x/d;stick.y=y/d;$('knob').style.transform='translate('+stick.x*17+'px,'+stick.y*17+'px)';
}
$('stick').addEventListener('pointerdown',e=>{stick.id=e.pointerId;$('stick').setPointerCapture(stick.id);stickMove(e)});
$('stick').addEventListener('pointermove',stickMove);
for(let t of ['pointerup','lostpointercapture','pointercancel'])$('stick').addEventListener(t,e=>{if(stick.id===e.pointerId){stick.id=null;stick.x=stick.y=0;$('knob').style.transform=''}});
const dirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
window.addEventListener('keydown',e=>{
 if(!active||panel.open||finished||e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.key.length===1?e.key.toLowerCase():e.key;
 if(mode==='film'&&e.target===$('timeline')&&k!=='Escape'&&k!==' ')return;
 if(dirs[k]){keys.add(dirs[k]);e.preventDefault();return}
 if(k===' ')e.preventDefault();
 if(e.repeat)return;
 if(mode==='film'&&k===' '){if(cut)pauseScene(!cut.paused);return}
 if(k==='Escape'){e.preventDefault();if(mode==='eye')leaveEye();else showPanel('pause');return}
 if(k==='v')doIt('watch');if(k==='c')doIt('land');if(k===' ')doIt('strike');
 if(k==='f'&&mode==='fly'&&mission.mob&&(isRace()||flock?.stage!=='wait')){doIt('dodge');return}
 if(k==='f'){let b=$('actions').querySelector('button[data-do=wide],button[data-do=focus],button[data-do=switch],button[data-do=mark]');if(b&&!b.disabled)doIt(b.dataset.do)}
 if(mode==='eye'&&['+','=','-'].includes(k))zoomEye(eye.tz+(k==='-'?-.45:.45));
});
window.addEventListener('keyup',e=>keys.delete(dirs[e.key.length===1?e.key.toLowerCase():e.key]));
document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden&&active&&!finished&&!panel.open)showPanel('pause');window.ForestAudio?.pause(document.hidden||panel.open)});
window.addEventListener('blur',clearInput);
function frame(t){
 let dt=Math.max(0,Math.min(.14,(t-last)*.001));last=t;
 if(active&&!panel.open&&!finished&&!document.hidden){
  while(dt>1e-6&&!finished){let delta=Math.min(dt,1/75);step(delta);dt-=delta}
  if(t-lastHUD>85){hud();lastHUD=t}
  render();
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
