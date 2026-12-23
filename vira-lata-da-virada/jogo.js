(() => {
'use strict'
const $=id=>document.getElementById(id), {min,max,round,sin,cos,PI,abs,ceil,floor,random}=Math
const draw=$('mundo'), g=draw.getContext('2d',{alpha:false}), dialog=$('janela')
const rua=new Image(), titulo=$('logo'), clock=$('relogio'), pts=$('pontos'), tip=$('aviso')
const ico=Icons.data, zoom=window.matchMedia('(prefers-reduced-motion:reduce)')
const dark='#190d36', gold='#ffdf3e', pink='#ff426d', mint='#7effc7', white='#fffee8'
const A=Aventura,C=Campanha,D=Desvio,stages=C.stages
const stateKey='virada.caramelo.v1'
const files=['rua.png','feira.webp','galeria.webp','parque.webp','palco.webp','calcada.webp']
const sheets=files.map((src,i)=>{const img=i?new Image():rua;img.src=src;return img})
let completed=[],badges=[],held=new Set(),pointer=null,practiceBest=0
let joy={id:null,x:0,y:0}
function resetJoy(){joy={id:null,x:0,y:0};const p=$('polegar');if(p)p.style.transform='translate(-50%,-50%)'}
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
let blood=read('virada.sangue',false)
function toggleBlood(change){
 if(change){tap();blood=!blood;write('virada.sangue',blood)}
 for(const b of document.querySelectorAll('.sangue')){
  b.setAttribute('aria-pressed',String(blood))
  txt(b,blood?'SANGUE LIGADO':'SANGUE DESLIGADO')
  b.onclick=()=>toggleBlood(true)
 }
}
let sound=read('virada.som',true),ranks=read(stateKey,[]),mode='inicio',panel='',game=null
let W,H,ratio,scale,Y,X,sidewalk,unit,last=0,pending=0,card,cardURL,portrait
if(!Array.isArray(ranks))ranks=[]
const best=()=>ranks.length?ranks[0].p:0
const format=p=>p.toLocaleString('pt-BR')
const visible=(id,v=true)=>{$(id).hidden=!v}
const txt=(el,v)=>{if(el.textContent!==String(v))el.textContent=v}
const tap=key=>{Som.unlock();Som.play(key||'click')}
const add=(n)=>game.score+=n
const clamp=(n,a,b)=>min(b,max(a,n))
const pad=n=>String(n).padStart(2,'0')
const active=()=>mode==='corrida'
function setSound(on){
 if(!on)silence()
 sound=on;write('virada.som',sound);Som.enable(sound)
 const btn=$('audio');btn.title=sound?'Desligar som':'Ligar som'
 btn.setAttribute('aria-label',btn.title);Icons.put(btn.firstElementChild,sound?'sound':'mute')
}
function shine(){
 const points=[[8,14],[23,11],[5,40],[92,36],[88,12],[73,18],[27,25],[17,22],[37,45],[95,7],[13,55],[96,47],[65,66],[35,72],[69,82],[31,85],[72,31],[53,4],[89,65],[28,54],[51,39],[81,23],[61,75]]
 points.forEach(([x,y],i)=>{
  const b=document.createElement('i')
  b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+(.6+(i%3)*.75)+'vmax;aspect-ratio:1;color:'+['#fff78f','#fffcf2','#ffc462','#b3ffff'][i%4]+';animation-duration:'+(2.2+.56*(i%5))+'s;animation-delay:'+(-i*.84)+'s'
  $('brilhos').append(b)
 })
}
function resize(){
 const width=draw.clientWidth||innerWidth,height=draw.clientHeight||innerHeight
 ratio=width/height;portrait=ratio<=1
 W=portrait?min(420,294+max(0,ratio-.5)*220):clamp(ratio*284,410,715)
 H=W/ratio;scale=width/W
 const dpr=min(2,window.devicePixelRatio||1,2050/width,2050/height)
 draw.width=round(width*dpr);draw.height=round(height*dpr)
 g.setTransform(draw.width/W,0,0,draw.height/H,0,0)
 unit=portrait?min(1.13,W/291):min(1.08,H/262)
 X=round(W*(portrait?.426:.346))
 Y=round(H*(portrait?(ratio>.73?.682:.702):height<510?.761:.791))
 sidewalk=Y-round(42*unit)
 if(game&&mode!=='inicio'){game.fx=[];game.labels=[];render()}
}
function openPanel(id,title){
 panel=id;txt($('titulo'),title)
 for(const k of ['instr','ranking','intervalo','final','mapa','modos'])visible(k,id===k)
 visible('fechar',id!=='intervalo')
 held.clear();pointer=null;if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 const initial=$(id).querySelector('button')
 if(initial)initial.focus({preventScroll:true})
}
function closePanel(){
 panel='';dialog.close()
 if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
}
function home(){
 silence()
 if(dialog.open)closePanel()
 Som.music(false);Som.quiet(false);mode='inicio';game=null;pending=0
 $('partida').classList.remove('aim','special','fight','rescue','bola','bola-intro','encontro','sewer','runner','escolha');resetJoy();visible('direcional',false);visible('escolhaLuta',false);visible('inicio');visible('partida',false);visible('ajuda');visible('pausa',false)
 txt($('melhor'),format(best()));txt(tip,'')
}
function closeDialog(){
 if(mode==='pausa')resume()
 else if(mode==='resultado')home()
 else closePanel()
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()})
function scores(){
 tap()
 const list=$('lista')
 list.replaceChildren()
 if(!ranks.length)list.innerHTML='<p>A primeira corrida é sua!<br>Chegue à meia-noite e marque pontos.</p>'
 ranks.forEach((r,i)=>{
  const row=document.createElement('div')
  row.className='placares'
  for(const s of ['#'+(i+1),r.pets+(r.pets===1?' bicho':' bichos'),format(r.p)+' pts']){let cell=document.createElement('span');cell.textContent=s;row.append(cell)}
  list.append(row)
 })
 if(practiceBest){const v=document.createElement('p');v.textContent='Recorde de mira · '+format(practiceBest)+' pts';list.append(v)}
 openPanel('ranking','PLACAR')
}
function pause(quiet=false){
 if(!active())return
 silence()
 $('lembrete').textContent=game.aim?'Toque ou arraste e solte em qualquer ponto para lançar fogos de luz. Acerte o balde marcado para ganhar pontos. Use as setas e F no teclado.':'ATRÁS (A) acerta o agente na van. FRENTE (D) acerta o perseguidor à frente ou intercepta o rojão. LATIR (F) acalma o gato e a raiva. MORTAL (R) salta alto. M derruba a moto. Se cair no bueiro, procure a escada.'
 if(game.aim)$('lembrete').textContent='Mantenha o dedo na tela ou em LANÇAR para disparar continuamente. A munição é infinita. Acerte o balde para pontuar; depois pode continuar disparando ou tocar em SEGUIR.'
 else if(game.encounter)$('lembrete').textContent='O adversário aparece na rua. Escolha FUGIR para continuar ou LUTAR para enfrentá-lo no mesmo local.'
 else if(!game.special)$('lembrete').textContent='Use o direcional para mover para cima, baixo, frente e trás; arraste no cenário para escolher um ponto da rua. PULAR, MORTAL, LATIR e ATIRAR continuam disponíveis.'
 if(game.special)$('lembrete').textContent=game.special.kind==='resgate'?
   'Toque em BUSCAR uma vez para seguir a chave e reunir os animais. Toque no mapa ou use as setas para assumir o controle. LATIR afasta os agentes. Com todos reunidos, toque em ABRIGO e espere a turma chegar. Evite a terceira captura.':
   'Use LATIR para abrir a guarda, deter o puçá ou devolver um foguete. A mordida na canela abre a guarda. Combine soco, chute e voadeira. Teclado · F late, espaço soca, R morde, A chuta e D dá voadeira.'
 if(game.special?.kind==='bola')txt($('lembrete'),'Alguém jogou a bola! Corra pelo campinho, pule os obstáculos e use CORRER (F) para alcançar a bola. Se não conseguir, você volta à rua sem perder vida.')
 if(game.special?.kind==='encontro')txt($('lembrete'),'O adversário ameaçou os animais e bloqueou a rua. Veja a cena antes de enfrentar a ameaça.')
 if(game.special?.kind==='esgoto')txt($('lembrete'),'Pule duas vezes para dar um mortal. Atire nos ratos e na comporta. Chegue à escada antes que a água suba. No teclado, use espaço e F.')
 txt($('reiniciar'),game.quick?'RECOMEÇAR':game.practice?'NOVO TREINO':'REINICIAR FASE')
 if(game.aim){game.aim.holding=false;game.aim.holdingButton=false}resetJoy();mode='pausa';Som.music(false);if(!quiet)tap()
 openPanel('intervalo','PAUSA')
}
function resume(){
 if(mode!=='pausa')return
 tap();closePanel();last=performance.now();mode='corrida';Som.music(true)
}
function label(word,x,y,color=gold,life=1.1){
 game.labels.push({word,x,y,color,life,start:game.age})
}
function dust(x,y){
 game.fx.push({x,y,vx:-23-random()*22,vy:-6-random()*24,life:.2+random()*.2,age:0,size:1.5+random()*3,c:'#ffd5a6',type:'dust'})
}
function burst(x,y,n){
 for(let j=0;j<n;j++){
 const angle=random()*6.283,r=20+random()*95
 game.fx.push({x,y,vx:cos(angle)*r,vy:sin(angle)*r-42,life:.38+random()*.8,age:0,type:j%7?'paper':'star',size:1.2+random()*2.8,c:[pink,gold,'#12faff','#fffbd2','#ec6dff','#ff8d23',mint][j%7]})
 }
}
function firework(x,y,radius=min(W,H)*.18,detail=1){
 if(game.fx.filter(f=>f.type==='firework').length>=9){const i=game.fx.findIndex(f=>f.type==='firework');game.fx.splice(i,1)}
 game.fx.push({type:'firework',x,y,radius,detail,seed:x*.031+y*.023+game.age,age:0,life:Fogos.duration})
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function cut(x,y,w,h,c,edge=2){
 rect(x+edge,y,w-2*edge,h,c);rect(x,y+edge,w,h-2*edge,c)
}
function shadow(x,y,w,h=3){g.fillStyle='#160d3987';g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
function icon(k,x,y,w,h=w){
 g.imageSmoothingEnabled=false
 g.drawImage(ico[k],round(x-w/2),round(y-h/2),w,h)
}
function lettering(str,x,y,size=13,c=white,stroke=3){
 g.font=size+'px Virada, monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 g.lineWidth=stroke;g.strokeStyle=dark;g.fillStyle=c
 if(stroke)g.strokeText(str,x,y)
 g.fillText(str,x,y)
}
function bubble(text,x,y,color=white,size=11){
 g.font=size+'px Virada, monospace'
 const width=g.measureText(text).width+size*1.2,h=size*1.55
 let pos=clamp(x,width/2+3,W-width/2-3)
 cut(pos-width/2-1,y-h/2-1,width+2,h+2,dark)
 cut(pos-width/2+1,y-h/2+1,width-2,h-2,color)
 rect(pos-3,y+h/2-1,6,4,dark);rect(pos-2,y+h/2-2,4,4,color)
 lettering(text,pos,y+1,size,dark,0)
}
function skyFire(x,y,age,radius,c){
 Fogos.draw(g,x,y,age,radius*1.48,(x+y)*.02,0)
}

function cardAndShare(a){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350
 const c=cv.getContext('2d')
 c.fillStyle='#251252';c.fillRect(0,0,1080,1350)
 if(rua.naturalWidth)c.drawImage(rua,0,0,1080,760)
 c.fillStyle='#23113aaa';c.fillRect(0,0,1080,760)
 c.imageSmoothingEnabled=false
 c.drawImage(titulo,48,58,984,328);Pets.dog(c,530,733,8,.044,'jump')
 Pets.pet(c,161,735,5,.5,'cat',true);Pets.pet(c,916,735,5,.5,'dog',true)
 c.fillStyle=gold;c.fillRect(0,754,1080,8);c.textAlign='center'
 const words=(s,y,size,col)=>{c.font=size+'px Virada, monospace';c.fillStyle=col;c.fillText(s,540,y,1004)}
 words(format(a.score)+' PONTOS',920,104,gold)
 words(a.count===1?'Acalmei 1 bicho!':'Acalmei '+a.count+' bichos!',1035,65,white)
 words('Consegue bater meu placar?',1130,55,mint)
 words('Mais luz, menos barulho!',1284,50,'#ffbe72')
 cv.toBlob(blob=>{
   if(game!==a||!blob)return
   card=blob;cardURL=URL.createObjectURL(blob)
 },'image/png')
}
async function share(){
 tap()
 const a=game,caption='Fiz '+format(a.score)+' pontos no Vira-Lata da Virada e acalmei '+a.count+(a.count===1?' bicho!':' bichos!')+' Consegue me superar? Mais luz, menos barulho!'
 const feedback=$('retorno')
 try{
  if(card&&navigator.share&&window.File){
   const file=new File([card],'vira-lata-da-virada.png',{type:'image/png'})
   if(navigator.canShare?.({files:[file]})){
    await navigator.share({title:'Vira-Lata da Virada',text:caption,files:[file]});return
   }
  }
  if(!cardURL&&navigator.share){await navigator.share({text:caption});return}
 }catch(error){if(error.name==='AbortError')return}
 if(cardURL){
   const link=document.createElement('a')
   link.href=cardURL;link.download='vira-lata-da-virada.png';link.textContent='Salvar meu placar em imagem'
   feedback.replaceChildren(link);link.click()
 }else{
   try{await navigator.clipboard.writeText(caption);txt(feedback,'Desafio copiado!')}
   catch{txt(feedback,caption)}
 }
}
function press(id,fn){
 const bt=$(id)
 bt.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();bt.classList.add('pressionado');fn()})
 for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])bt.addEventListener(name,()=>bt.classList.remove('pressionado'))
 bt.addEventListener('click',e=>{if(e.detail===0)fn()})
}

function atlas(scene){
 const img=sheets[scene.img]
 if(!img?.naturalWidth)return null
 const h=img.naturalHeight/(scene.img?2:1)
 return [img,0,scene.row*h+2,img.naturalWidth,h-4]
}
function mapa(){
 tap()
 const list=$('trilhas');list.replaceChildren()
 for(const s of stages){
  const bt=document.createElement('button'),cover=document.createElement('canvas')
  cover.width=440;cover.height=222
  const paint=()=>{const crop=atlas(s);if(crop)cover.getContext('2d').drawImage(...crop,0,0,440,222)}
  if(sheets[s.img].naturalWidth)paint()
  else sheets[s.img].addEventListener('load',paint,{once:true})
  let title=document.createElement('span'),n=document.createElement('b')
  title.textContent=s.name;n.textContent=pad(s.id+1)
  bt.append(cover,n,title)
  if(completed.includes(s.id)){const star=new Image();const bonus=badges.includes(s.id);Icons.put(star,bonus?'star':'paw');star.alt=bonus?'Missão cumprida':'Fase concluída';bt.append(star)}
  bt.onclick=()=>start(s.id)
  list.append(bt)
 }
 openPanel('mapa','ESCOLHA A FASE')
}
function say(text,duration=1.1){
 game.message=text;game.until=game.age+duration
}
function beginStage(id,check){
 const a=game
 a.stage=stages[id];a.run=C.stage(id);a.aim=null;a.transition=null;a.lose=0
 a.fx=[];a.labels=[];a.shake=0;a.hearts=3;a.message='';a.until=0;a.dust=0;a.ammo=max(3,a.ammo)
 Rua.init(a.run)
 if(a.road)a.run.events=a.run.events.filter(e=>!C.isBar(e))
 const encounters=a.road||a.practice||a.quick?[]:A.fila(id)
 a.special=null;a.encounter=null;a.agenda=encounters.filter(e=>e.kind==='resgate');a.encounters=D.plan(encounters);a.ballThrown=false;a.resumeDelay=0;a.lostFight=false;a.failedBar=false
 if(check){a.rescued=check.rescued;a.wins=check.wins;a.count=check.count;a.score=check.score;a.ammo=check.ammo;a.elapsed=check.elapsed;a.perfect=check.perfect;a.accuracy=check.accuracy;a.stars=check.stars}
 a.check={wins:a.wins,rescued:a.rescued,stars:a.stars,score:a.score,count:a.count,ammo:a.ammo,elapsed:a.elapsed,accuracy:a.accuracy,perfect:a.perfect}
 Som.theme(id);if(!a.quick&&!a.practice)Som.play(id===0?'siren':'level')
 say(a.stage.motto+' · Use o direcional',3.1)
 pointer=null;held.clear();resetJoy()
}
// Os treinos de rua isolam cada comando sem alterar recordes nem progresso da campanha.
function contextGuide(){
 if(game.tutor)return game.tutor
 if(game.aim)return 'mira'
 if(game.encounter)return game.encounter.foe==='agente'?'luta':'defesa'
 const d=game.special
 if(d)return d.kind==='bola'?'latido':d.kind==='encontro'?(d.foe==='agente'?'luta':'defesa'):d.kind==='agente'?'luta':d.kind==='festeiro'?'defesa':d.kind
 const r=game.run
 return r.rage?'latido':Rua.moto(r)?'moto':Rua.net(r)||Rua.target(r)?'tiro':C.near(r)?'latido':'pulo'
}
function showGuide(from='mira'){
 const paused=mode==='pausa'
 openPanel('instr','GUIA DE HABILIDADES')
 Guia.show(paused?contextGuide():from,paused)
}
function runGuide(key){
 if(mode==='pausa'){resume();return}
 const quick=({resgate:'resgate',esgoto:'esgoto',luta:'agente',defesa:'festeiro'})[key]
 start(quick==='festeiro'?1:0,key==='mira',null,quick||'',!quick&&key!=='mira',key)
}
function setDrill(a){
 const plans={
   pulo:['Salto e mortal','Pule os dois bueiros!',[[2.5,'bueiro'],[5.1,'bueiro']],[],2],
   tiro:['Disparos','Atire para trás na van!',[[2.55,'rede'],[5,'agente']],[7.45],3],
   latido:['Latido','Use LATIR para se acalmar!',[[3.7,'gato'],[6.25,'gato']],[1.6],2],
   moto:['Moto','Use LATIR ou DERRUBAR MOTO!',[[2.8,'moto'],[6.4,'moto']],[],2]
 }
 const [name,hint,events,shots,goal]=plans[a.tutor],r=a.run
 r.events=events.map(([time,type],id)=>({time,type,id,done:false}))
 r.rockets=shots.map(time=>({type:'foguete',time,z:18}))
 r.items=[];a.ammo=7
 const duration=max(events.at(-1)[0],shots.at(-1)||0)+1.5
 a.drill={name,goal,duration,n:0}
 a.stage={...a.stage,duration};say(hint,1.6)
}
function practiceResult(a){
 const d=a.drill,won=d.n===d.goal
 mode='resultado';Som.music(false);Som.play(won?'win':'lose');txt(tip,'');visible('zona',false)
 $('resumo').innerHTML=d.name+'<b>'+d.n+' / '+d.goal+'</b><span>'+(
  won?'Boa, Caramelo!':({pulo:'Salte um pouco antes da borda.',tiro:'Use ATRÁS na van e FRENTE nos outros dois alvos.',latido:'Use LATIR perto de cada gato.',moto:'Escolha uma ação quando cada moto se aproximar.'})[a.tutor])+'</span>'
 visible('desafiar',false);txt($('retorno'),'');txt($('repetir'),'PRATICAR DE NOVO')
 $('repetir').onclick=restart;openPanel('final',won?'TREINO CONCLUÍDO!':'TENTE DE NOVO!')
}

function start(id=0,training=false,check=null,quick='',road=false,tutor=''){
 Som.music(false);Som.quiet(training);silence();visible('desafiar');visible('reverGuia',!!tutor)
 if(dialog.open)closePanel()
 Som.unlock()
 if(cardURL){URL.revokeObjectURL(cardURL);cardURL=null}
 card=null
 game={road,tutor,age:0,rescued:0,wins:0,quick,stars:0,practice:training,score:0,count:0,perfect:0,accuracy:0,ammo:4,elapsed:0,dist:0,hearts:3,tag:'',fx:[],labels:[]}
 mode='corrida'
 visible('inicio',false);visible('partida');visible('ajuda',false);visible('pausa')
 beginStage(id,check)
 if(road&&tutor)setDrill(game)
 if(training)enterAim('treino')
 if(quick)enterSpecial(quick)
 Som.music(true)
 resize();hud();last=performance.now();pending=0;render()
}
function restart(){
 const a=game
 if(a.tutor){mode='inicio';runGuide(a.tutor);return}
 if(a.quick)start(a.stage.id,false,null,a.quick)
 else if(a.practice)start(0,true)
 else start(a.stage.id,false,a.check,'',a.road)
}
function enterAim(kind){
 const a=game
 pointer=null;held.clear();resetJoy()
 a.aim=Mira.reset(kind,a.stage.id)
 a.ammo=max(a.ammo,a.aim.tables.length)
 a.labels=[];a.fx=[];a.shake=0
 Som.quiet(true);Som.theme(8)
}
function complete(){
 const a=game,id=a.stage.id
 if(!a.road&&!completed.includes(id)){completed.push(id);write('virada.fases',completed)}
 if(a.run.progress>=C.missions[id].goal){
  a.stars++
  if(!a.road&&!badges.includes(id)){badges.push(id);write('virada.estrelas',badges)}
 }
 if(id===7)return finish(true)
 add(150*a.hearts)
 Som.play('level')
 a.transition=1.58
 for(let x=0;x<3;x++)burst(W*(x+1)/4,H*.39,zoom.matches?4:20)
}
function finish(win){
 if(!active())return
 const a=game
 mode='resultado';Som.music(false);txt(tip,'');visible('zona',false)
 if(win&&!a.practice)add(500+a.hearts*150)
 Som.play(win?'win':'lose')
 const record=a.score>(a.road?read('virada.pista',0):a.practice?practiceBest:best())
 if(a.road){
   if(record)write('virada.pista',a.score)
 }else if(a.practice){
   practiceBest=max(practiceBest,a.score);write('virada.mira',practiceBest)
 }else{
  ranks.push({p:a.score,pets:a.count})
  ranks.sort((x,y)=>y.p-x.p||y.pets-x.pets);ranks=ranks.slice(0,5);write(stateKey,ranks)
 }
 txt($('melhor'),format(best()))
 const title=a.road?win?'FUGA PERFEITA!':'FIM DA CORRIDA':a.practice?win?'MIRA DE OURO!':'FIM DO TREINO':win?'FELIZ AU NOVO!':a.lostFight?'REVANCHE?':a.failedBar?'ÚLTIMA MESA!':'TE PEGARAM!'
 const line=a.road?'Só corrida · Fase '+(a.stage.id+1)+' de 8':a.practice?a.aim.hits+' de '+a.aim.shots+' lançamentos no alvo':win?'Você salvou a festa!':a.lostFight?'Abra a guarda com o latido!':a.failedBar?'Acerte as três mesas na última fase.':'A carrocinha te pegou na fase '+(a.stage.id+1)+'!'
 const message=(a.stars?a.stars+(a.stars===1?' estrela · ':' estrelas · '):'')+(a.count===1?'1 bicho tranquilo':a.count+' bichos tranquilos')
 $('resumo').innerHTML=line+'<b>'+format(a.score)+' pts</b>'+(record?'<div class="novo">NOVO RECORDE!</div>':'')+'<span>'+message+' · '+(a.practice?30:floor(a.elapsed))+' s</span>'+(!a.practice&&!a.road?'<span>'+a.rescued+(a.rescued===1?' bicho salvo':' bichos salvos')+' · '+a.wins+(a.wins===1?' vitória':' vitórias')+'</span>':'')+(a.perfect?'<span class="bonus">Na mosca! +'+format(a.accuracy)+' pts de precisão</span>':'')
 txt($('retorno'),'');txt($('repetir'),a.practice?'TREINAR DE NOVO':win?'JOGAR DE NOVO':'REPETIR FASE')
 $('repetir').onclick=win&&!a.practice?()=>start(0,false,null,'',a.road):restart
 openPanel('final',title)
 cardAndShare(a)
}
function aimEvent(evt,data){
 const a=game,m=a.aim
 if(evt==='launch'||evt==='reload'||evt==='sorry')return
 if(evt==='back'){silence();a.labels=[];a.fx=[];return}
 if(evt==='strike'){
   const {q,value,bonus}=data
   firework(q.u*W,q.v*H,min(W,H)*.36,2);label('+'+value,q.u*W,clamp(q.v*H-18*unit,18*unit,H-30*unit),mint,1.15)
   a.count++;a.accuracy+=bonus
   if(bonus>=112)a.perfect++
   add(value);return
 }
 if(evt==='wide'){firework(data.u*W,data.v*H,min(W,H)*.27,1);if(m.t-(m.lastMissLabel??-2)>.6){m.lastMissLabel=m.t;label('+0',data.u*W,clamp(data.v*H-15*unit,18*unit,H-30*unit),gold,.65)}return}
 if(evt==='exit'){
   if(a.practice){finish(m.won);return}
   if(m.kind==='final'&&!m.won){a.failedBar=true;finish(false);return}
   if(m.won){say('Festa sem estouro!',1.03)}
   else {
    a.hearts--;a.shake=zoom.matches?0:.25
    if(a.hearts===0){a.run.ended=true;a.lose=1.07;Som.music(false)}
    else say('Tempo esgotado! -1 vida',1.06)
   }
   a.aim=null;a.fx=[];a.labels=[];pointer=null;held.clear();Som.theme(a.stage.id);Som.quiet(false);a.run.shout=.18
 }
}
function runEvent(evt,e){
 const a=game,r=a.run
 if(a.drill){
   if(a.tutor==='pulo'&&evt==='pass'||evt==='talk'&&['moto','latido'].includes(a.tutor))a.drill.n++
 }else if(C.credit(r,evt,e)){
   add(500);Som.play('level');burst(W*.5,H*.34,zoom.matches?8:32)
   label('MISSÃO! +500',W*.5,H*.39,gold,1.14)
 }
 switch(evt){
 case 'see':
   if(e.type==='moto')Som.play('moto')
   if(C.dogs.includes(e.type))Som.play('growl')
   if(e.type==='agente'||e.type==='rede')Som.play('net')
   if(!a.special&&!a.aim&&!a.lose&&!a.road&&!a.drill&&!r.drain&&!r.fall){
     const foe=D.encounter(a.encounters,e)
     if(foe){
       offerEncounter(foe,e);return true
     }
     if(e.type==='bola'&&!e.trap&&!a.ballThrown){
       a.ballThrown=true;e.done=true;e.chased=true
       enterStory(D.ball(r.id,e));return true
     }
   }
   break
 case 'enter':enterAim(e.type);break
 case 'complete':complete();break
 case 'collect':{
   let points=e.kind==='heart'?100:e.kind==='caixa'?60:25
   if(e.kind==='heart')a.hearts=min(3,a.hearts+1)
   else a.ammo=min(9,a.ammo+(e.kind==='caixa'?3:1))
   add(points);Som.play('collect')
   label('+'+points,X,Y-unit*(e.alt+22),e.kind==='heart'?pink:mint,.6)
   break
 }
 case 'bark':Som.play('bark');break
 case 'talk':{
   Som.play('bark')
   if(e.type==='bola')e.startX=world(e.time);
   if(e.type==='gato')e.homeFrom=clamp(world(e.time)/W,.17,.9)
   if(e.type==='moto'){say('Turbo! +150',.88);add(150)}
   else if(e.type==='bola'){say(e.chased?'Bola recuperada! +200':'GOOOL! +200',.96);Som.play('goal');add(200)}
   else {say(e.type==='gato'?'Gato a caminho de casa! +200':'Fizeram as pazes! +200',.86);a.count++;add(200);Som.play('pet')}
   burst(X+17*unit,Y-20*unit,12)
   break
 }
 case 'pass':
   add(50)
   if(e.shield){burst(X+16*unit,Y-8*unit,14);if(C.dogs.includes(e.type))a.count++}
   label('+50',X+20*unit,Y-30*unit,gold,.45);break
 case 'hit':{
   if(e.type==='bueiro'&&!a.drill){
    r.drain=true;Som.play('splash');say('Esgoto!',.65);break
   }
   a.hearts--;a.shake=zoom.matches?0:.25
   Som.play(r.fall?'splash':'hit')
   if(!a.hearts){r.ended=true;a.lose=1.07;Som.music(false);Som.play('siren')}
   else say(e.trap?'Bola com X! -1 vida':r.fall?'Caiu no bueiro!':e.type==='pipa'?'Passe por baixo!':C.dogs.includes(e.type)?'Use o latido!':'A carrocinha se aproximou!',.74)
   break
 }
 }
}
function jump(){
 if(active()&&game.encounter)return
 if(active()&&game.special){
   const d=game.special
   if(d.kind==='bola'){if(D.jump(d))Som.play('jump')}
   else if(d.kind==='encontro'){if(d.t>=1.8)d.t=d.duration}
   else if(d.kind==='esgoto')Esgoto.jump(d,specialEvent)
   else if(d.kind==='resgate')A.guide(d)
   else A.action(d,'punch',specialEvent)
   return
 }
 if(!active()||game.aim||!C.jump(game.run))return
 Som.play('jump')
 if(game.run.jumps===1)for(let i=0;i<6;i++)dust(X-12*unit,Y-2)
 else burst(X-12*unit,Y-unit*game.run.z,6)
}
function shoot(){
 if(!active())return
 const a=game
 if(a.encounter)return
 if(a.special){
  if(a.special.kind==='bola'){if(D.dash(a.special)){if(a.special.phase==='chase'&&a.special.t===0)Som.theme(4);Som.play('jump')}}
  else if(a.special.kind==='encontro'){if(a.special.t>=1.8)a.special.t=a.special.duration}
  else if(a.special.kind==='esgoto')Esgoto.fire(a.special,specialEvent)
  else if(a.special.kind==='resgate')A.rescueBark(a.special,specialEvent)
  else A.action(a.special,'bark',specialEvent)
  return
 }
 if(a.aim?.apology)Mira.advance(a.aim)
 else if(a.aim)Mira.fire(a.aim,W,H,a,aimEvent)
 else{
  if(a.run.rage){a.run.rage=0;say('Respira, Caramelo!',.69)}
  C.bark(a.run,runEvent)
 }
}
function hud(){
 const a=game,r=a.run,m=a.aim
 $('partida').classList.toggle('aim',!!m)
 txt(pts,format(a.score));txt($('carga'),a.ammo)
 const sp=a.special,part=$('partida').classList
 part.toggle('special',!!sp)
 const fight=!!sp&&['agente','festeiro'].includes(sp.kind),runner=!sp&&!m
 part.toggle('escolha',!!a.encounter);visible('escolhaLuta',!!a.encounter);visible('direcional',runner&&!a.encounter&&!a.lose&&!a.transition)
 part.toggle('bola',sp?.kind==='bola');part.toggle('bola-intro',sp?.kind==='bola'&&sp.phase!=='chase');part.toggle('encontro',sp?.kind==='encontro')
 part.toggle('fight',fight);part.toggle('rescue',sp?.kind==='resgate')
 part.toggle('sewer',sp?.kind==='esgoto');part.toggle('runner',runner);part.toggle('bravo',runner&&!!r.rage)
 visible('arrancada',runner&&!!Rua.moto(r)&&!r.ended)
 for(const [id,word,lit,cd] of [
   ['acrobacia',fight?'MORDIDA':'MORTAL',fight?sp.state==='guard':false,runner&&r.jumps>=2],
   ['tras',fight?'CHUTE':'ATRÁS',fight?sp.state==='windup':!!Rua.net(r),runner&&(!a.ammo||r.stun)],
   ['frente',fight?'VOADEIRA':'FRENTE',fight?sp.state==='open':!!Rua.target(r),fight?sp.flyCD>0:!a.ammo]
 ]){
  const bt=$(id),span=bt.querySelector('span')
  if(span.firstChild.data!==word)span.firstChild.data=word
  bt.classList.toggle('pronto',lit&&!cd);bt.classList.toggle('espera',!!cd)
 }
 visible('vidas',!a.practice&&!sp)
 txt($('salvos'),a.count)
 visible('zona',!m)
 const goal=C.missions[r.id],bonus=r.progress===goal.goal
 const z=$('zona')
 z.classList.toggle('feito',bonus)
 txt(z,r.t<1.52?a.stage.name:bonus?'Missão cumprida!':goal.text+' '+r.progress+'/'+goal.goal)
 txt(clock,m?(m.practice?'MIRA ':'')+Math.ceil(m.left)+' s':'FASE '+(a.stage.id+1)+'/8 · '+ceil(max(0,a.stage.duration-r.t))+' s')
 $('avanco').style.transform='scaleX('+min(1,m?m.left/m.duration:r.t/a.stage.duration)+')'
 if(a.hearts!==a.oldHearts){
   Array.from($('vidas').children).forEach((im,i)=>im.classList.toggle('perdido',i>=a.hearts))
   $('vidas').setAttribute('aria-label',a.hearts+(a.hearts===1?' vida':' vidas'));a.oldHearts=a.hearts
 }
 const d=a.drill
 if(d){txt(clock,'TREINO');txt(z,d.name+' '+d.n+'/'+d.goal);z.classList.toggle('feito',d.n===d.goal)}
 part.toggle('fala',!!m?.apology)
 visible('seguirCena',!!m?.complete&&!m.done);if(m?.complete){$('seguirCena').firstChild.data=m.practice?'PRÓXIMAS':'SEGUIR'}
 if(m?.apology){txt(tip,m.apology.speaking?m.apology.quote:'');return}
 if(a.encounter){txt(tip,a.encounter.foe==='agente'?'O agente está na rua! Lutar ou fugir?':'O festeiro se aproxima! Lutar ou fugir?');return}
 if(sp){if(sp.kind==='bola'||sp.kind==='encontro')storyHUD(a,sp);else miniHUD(a,sp);return}
 if(a.tag===''){
   const p=$('pulo')
   $('esquerda').firstChild.data='PULAR'
   p.title='Pular (espaço ou seta para cima)';p.setAttribute('aria-label','Pular')
   Icons.put(p.querySelector('img'),'jump')
   $('lance').classList.remove('espera')
 }
 const b=$('lance'),label=$('acao'),kind=m?'LANÇAR':'LATIR'
 if(label.firstChild.data!==kind||a.tag===''){
   label.firstChild.data=kind;b.title=m?'Disparar onde quiser (F)':'Latir (F)';b.setAttribute('aria-label',kind)
   Icons.put(b.querySelector('img'),m?'rocket':'paw')
   visible('estoque',!!m);a.tag=kind
 }
 txt($('estoque'),m?'∞':a.ammo)
 b.classList.toggle('pronto',!!(m?!m.delay:C.near(r)))
 let info='',warn=false
 if(m){
   info=m.complete?(m.practice?'Continue atirando ou toque PRÓXIMAS':'Todos os baldes! Atire à vontade ou SEGUIR'):m.t<m.flashUntil?m.flash:'Segure para atirar sem parar · balde vale pontos'
 }else if(a.transition)info=''
 else if(a.lose)info=a.lostFight?'Luta perdida!':'A carrocinha te pegou!'
 else{
   const d=r.events.find(o=>!o.done&&C.delta(r,o)>=-.18&&C.delta(r,o)<1.85&&C.sameLane(r,o,.69))
   if(d&&d.type!=='caixa'&&!C.isBar(d)){
    const k=d.type,dt=C.delta(r,d)
    if(d.trap){warn=true;info='Bola com X! Pule ou desvie!'}
    else if(C.talk.includes(k))info=k==='bola'?'Bola! Use LATIR!':k==='moto'?'Derrube ou use LATIR para turbo!':k==='gato'?'Gatinho! Use LATIR!':'Cão bravo! Use LATIR!'
    else if(!r.boost&&k==='pipa')info='Pipa! Fique no chão!'
    else if(!r.boost&&dt<1.05){
      warn=true
      if(!r.z)info=k==='agente'||k==='rede'?'Puçá! Desvie ou pule!':k==='bueiro'||k==='vapor'?'Bueiro! Desvie ou pule!':k==='jacare'?'Jacaré! Desvie ou pule!':'Pule agora!'
    }
   }
   const danger=Rua.target(r)
   if(danger&&danger.time-r.t<1.06&&!r.fall){
     info=danger.type==='agente'?'Puçá! Atire para FRENTE!':danger.dive?'Rojão descendo! FRENTE!':danger.z>50?'Rojão alto! Fique no chão!':'Rojão! FRENTE ou MORTAL!'
   }else if(Rua.net(r)&&!r.stun)info='Atire para TRÁS ou pule!'
   if(d?.type==='bueiro'&&d.time-r.t<1.02)info=a.drill?'PULAR ou MORTAL!':'Pule ou entre no esgoto!'
   if(r.rage)info='RAIVA! Mira invertida · Use LATIR!'
   if(!info&&a.age<a.until)info=a.message
   if(!info&&r.boost>0)info='Turbo · '+ceil(r.boost)+' s'
 }
 $('pulo').classList.toggle('pronto',warn)
 txt(tip,info)
}
function update(dt){
 const a=game,r=a.run,m=a.aim
 a.age+=dt;if(!m?.apology&&!(a.special?.kind==='resgate'&&!a.special.started))a.elapsed+=dt
 a.shake=max(0,a.shake-dt)
 if(a.special){
  if(a.special.kind==='bola')D.step(a.special,dt,ballEvent)
  else if(a.special.kind==='resgate'){
   const dx=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'))
   const dy=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'))
   A.rescueStep(a.special,dt,specialEvent,dx,dy)
  }else if(a.special.kind==='esgoto')Esgoto.step(a.special,dt,specialEvent)
  else A.fightStep(a.special,dt*.94,specialEvent)
 }else if(m){
  const dx=(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0)
  const dy=(held.has('ArrowDown')?1:0)-(held.has('ArrowUp')?1:0)
  if(dx||dy)Mira.point(m,m.u+dx*.65*dt,m.v+dy*.65*dt)
  if(m.holding||m.holdingButton||held.has('KeyF'))Mira.fire(m,W,H,a,aimEvent)
  Mira.step(m,dt,a,aimEvent)
 }else if(a.encounter){
  // O cenário permanece visível e espera a decisão explícita do jogador.
 }else if(a.lose){
  a.lose-=dt;if(a.lose<=0)finish(false)
 }else if(a.transition){
  a.transition-=dt
  if(a.transition<=0)beginStage(a.stage.id+1)
 }else if(a.resumeDelay>0){
  a.resumeDelay-=dt
 }else if(!r.drain&&a.agenda.length&&r.t>=a.agenda[0].time){
  enterSpecial(a.agenda.shift().kind)
 }else{
  const dx=(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0)+joy.x,dy=(held.has('ArrowDown')?1:0)-(held.has('ArrowUp')?1:0)+joy.y
  C.move(r,dt,dx,dy)
  a.dist+=dt*C.speed(r.id)*(1+(r.boost>0?.48:0))
  Rua.step(r,dt,a,roadEvent)
  C.step(r,dt,runEvent)
  if(r.drain&&r.fall<.22){
    r.drain=false;r.fall=0;r.hurt=.64
    enterSpecial('esgoto')
  }
  if(a.drill&&r.t>=a.drill.duration){practiceResult(a);return}
  if(!r.z&&!r.fall){a.dust-=dt;if(a.dust<=0){dust(X-18*unit,roadLaneY(r.lane)-1);a.dust=.065}}
 }
 a.fx=a.fx.filter(f=>{
  f.age+=dt;if(f.type==='firework')return f.age<f.life
  f.x+=f.vx*dt*unit;f.y+=f.vy*dt*unit
  f.vy+=dt*(f.type==='dust'?24:179);return f.age<f.life
 })
 a.labels=a.labels.filter(l=>a.age-l.start<l.life)
}
function street(){
 const a=game,s=a.stage,r=a.run,k=s.id,t=a.age
 const height=round((sidewalk-4*unit)/s.base)
 const tile=round(min(2.05*height,portrait?W*2.74:W*1.83))
 const cutY=round(height*s.base),scroll=a.dist*W,crop=atlas(s)||atlas(stages[0])
 const start=scroll*.42+tile*.12
 rect(-4,-4,W+8,H+8,'#281858')
 if(crop){
   g.imageSmoothingEnabled=true
   for(let p=floor(start/tile);p<=floor(start/tile)+ceil(W/tile)+1;p++){
    const dx=round(p*tile-start)
    if(dx>=W)break
    g.save()
    if(p%2){g.translate(dx+tile,0);g.scale(-1,1)}
    g.drawImage(...crop,p%2?0:dx,0,tile+1,height);g.restore()
   }
   g.imageSmoothingEnabled=false
 }
 rect(0,0,W,H,'#180d3e2b')
 const darken=g.createLinearGradient(0,cutY*.47,0,Y)
 darken.addColorStop(0,'#15093800');darken.addColorStop(1,'#1e0a3c73');rect(0,cutY*.47,W,Y-cutY*.47,darken)
 if(!zoom.matches&&k!==3){
   for(let i=0;i<4;i++){
     let f=t*.8+1.32*i,age=f%5.1
     const x=(.08+((floor(f/5.1)*.183+.28*i)%.84))*W
     skyFire(x,(i%2?.32:.445)*cutY,age,(18+i*3)*unit,[gold,'#fc56d1','#4afffb','#f49843'][i])
   }
 }
 const u=unit
 const pal=[
 ['#e68b98','#433061','#764673','#251441'],['#fcbb8e','#804865','#ae696c','#412244'],
 ['#ffcd77','#683449','#bf6747','#442553'],['#87c393','#123836','#35615c','#121a36'],
 ['#caff90','#176648','#48a448','#153942'],['#f3917f','#81264e','#bb3c56','#480e48'],
 ['#fdd69e','#bf8773','#ffbb79','#a25269'],['#adaaf7','#392362','#7746a1','#1d1747']
 ][k]
 const y=cutY+3*u
 const road=g.createLinearGradient(0,y,0,H)
 road.addColorStop(0,pal[1]);road.addColorStop(.28,pal[2]);road.addColorStop(1,pal[3])
 rect(0,cutY,W,6*u,pal[0]);rect(0,y,W,H-y,road)
 const gap=(k===2?26:k===4?55:34)*u
 for(let x=-(scroll%gap);x<W;x+=gap){
  if(k===2){
    rect(x,y,1.5*u,H-y,'#42193696');rect(x+2*u,y,1.5*u,H-y,'#ffc8758f')
    rect(x+6*u,y+6*u,2*u,2*u,'#5c2b39');rect(x+8*u,y+24*u,12*u,1,'#ffe7af68')
  }else if(k===4){if(((x+scroll)/gap+.1)%2>1)rect(x,y,gap,H-y,'#14371823')}
  else if(k!==6){
   rect(x,cutY,u,4*u,'#370f3f80')
   if(k!==0)for(let j=1;j<7;j++)rect(x+(j%2)*gap/2,y+(j-1)*16*u,u,16*u,'#3019332f')
  }
 }
 if(k===4){
   rect(0,Y+14*u,W,2*u,'#e4ffe4ba')
   const mid=W*1.2-(scroll%(1.5*W))
   rect(mid,y,2*u,H-y,'#efffdb88')
   g.strokeStyle='#efffdb88';g.lineWidth=2;g.beginPath();g.ellipse(mid,Y,43*u,23*u,0,0,2*PI);g.stroke()
 }else if(k===0){
   for(let x=-(scroll%(86*u));x<W;x+=86*u)rect(x,Y+14*u,41*u,2.6*u,'#ffddb580')
 }else if(k!==6)for(let j=1;j<8;j++)rect(0,y+j*16*u,W,1,'#19143e42')
 for(let i=0;i<55;i++){
   const x=(((i*73.127+i*i*2.318)%(W+20))-scroll%(W+20)+W+20)%(W+20)-10,yy=y+(H-y)*((i*.3633)%1)
   rect(round(x),round(yy),i%4===0?2*u:2+(i%7),i%4===0?1.5:1,i%4?i%3?'#2b1b4a42':'#ffe18b55':['#ff479a','#ffd45b','#93eeed'][i%3])
 }
}
function roadAnchor(){return vanPos().x}
function laneSpan(){return max(14*unit,min(38*unit,(H*.855-Y)*.88,(Y-sidewalk)-8*unit))}
function roadLaneY(lane=0){return Y+clamp(lane,-1,1)*laneSpan()}
function world(t){return roadAnchor()+(t-game.run.t)*C.speed(game.stage.id)*W}
function streetTarget(e){const b=draw.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;game.run.destination={x:clamp((x-roadAnchor())/W,-.22,.25),y:clamp((y-Y)/laneSpan(),-1,1)}}
function chase(){
 const a=game,r=a.run,clock=a.age,net=r.events.find(e=>!e.struck&&!r.stun&&e.type==='rede'&&abs(e.time-r.t)<1.28)
 const dist=net?abs(net.time-r.t):4
 const reach=a.lose?clamp((1.06-a.lose)*3.5,0,1):clamp((.58-dist)*2,0,1)
 const {vs,px}=vanPos()
 const py=Y-3*unit
 shadow(px,py,50*vs,4*vs)
 Captura.van(g,px,py,vs,clock,reach)
 if(r.stun&&!a.lose){
   for(let i=0;i<3;i++)icon('star',px+(40+16*cos(clock*7+i*2))*vs,py-(75+5*sin(clock*7+i*2))*vs,10*vs)
 }else if(r.t<2.15||dist<.98||a.lose){
   bubble(a.lose?'Pegamos!':dist<.98?'Lá vai a rede!':'Carrocinha!',px+13*vs,py-78*vs,dist<.98?'#ffd453':white,11.6*unit)
 }
}
function sceneObjects(){
 const a=game,r=a.run,u=unit,t=a.age
 for(const e of r.events){
   const k=e.type
   if(C.isBar(e)){
    const x=W*.54+(e.time-r.t)*C.speed(r.id)*W
    if(x>W+64*u||x< -80*u)continue
    shadow(x,sidewalk,42*u);Vila.bar(g,x,sidewalk,u,t,e.done?.77:-1,r.id%3===0?0:2)
    if(!e.done)bubble('BOTECO',x,sidewalk-61*u,gold,11*u)
    continue
   }
   if(k==='rede'||k==='caixa'||e.chased||e===a.special?.event&&a.special?.street)continue
   let x=world(e.time),y=roadLaneY(e.lane)
   const delta=e.time-r.t,calm=e.calm!=null,ago=r.t-e.calm
   if(k==='moto'){
    if(e.tumble!=null){
      const f=r.t-e.tumble
      if(f<1.35)Vila.tombo(g,impactX()-W*f*.24,Y-6*u,u,t,f)
      continue
    }
    if(delta>1.52||delta<-.94)continue
    const bx=bikeX(e),top=u*(6+clamp((delta-.37)*12,0,13)*(r.charge?max(0,1-(r.t-r.charge.start)/.27):1))
    shadow(bx,y-top,23*u);Vila.moto(g,bx,y-top,u,t)
    if(!e.done)bubble('VRUM!',bx,y-top-56*u,gold,11*u)
    continue
   }
   if(k==='agente'&&e.struck!=null){
    const f=(r.t-e.struck)/.88
    if(f<1){
     const xx=x+delta*W*.033+W*.38*f
     g.save();g.translate(xx,y-29*u*sin(f*PI));g.rotate(min(1,f*1.55)*1.25)
     Captura.agente(g,0,0,u,t,0);g.restore()
     icon('star',xx+4*u,y-62*u+sin(f*20)*6*u,14*u)
    }
    continue
   }
   if(k==='gato'&&calm){
    if(ago<1.55){
     const start=e.homeFrom*W,hx=W*(e.homeFrom>.66?.43:.85)-max(0,ago-.95)*.48*W
     const p=min(1,ago/.75),cx=start+(hx-start)*p,cy=Y-(Y-sidewalk)*p-abs(sin(12*p))*5*u
     Socorro.house(g,hx,sidewalk,u*.76,t)
     if(p<1){
      g.save();g.translate(cx,cy);if(hx>start)g.scale(-1,1)
      Pets.correrGato(g,0,0,u*(1.09-p*.4),t);g.restore()
     }else icon('heart',hx,sidewalk-(49+sin(ago*10)*3)*u,16*u)
    }
    continue
   }
   if(e.shield&&!calm)continue
   if(e.collided&&k!=='bueiro'&&k!=='vapor'&&k!=='agente')continue
   if((k==='bravo'||k==='cao'||k==='agente')&&!calm)x+=delta*W*.033
   if(k==='bola'&&calm){
     x=e.startX+ago*W*.97;y=roadLaneY(e.lane)-u*(11+sin(min(1,ago)*PI)*64)
   }
   if(x< -48*u||x>W+50*u)continue
   const hole=k==='bueiro'||k==='vapor'
   if(!hole)shadow(x,y,17*u)
   if(k==='gato'){
    Pets.pet(g,x,y,u*1.09,t,'cat',calm)
    if(!calm)bubble('Miau!',x,y-39*u,white,11*u)
   }else if(k==='agente'){
    Captura.agente(g,x,y,u,t,clamp(1.45-abs(delta)*2.1,0,1))
    if(delta>.28)lettering('!',x+13*u,y-55*u,15*u,gold)
   }else if(C.small.includes(k)){
    oldProp(k,x,u,y)
   }else{
    if(k==='pipa')y-=u*(42+sin(t*3)*2)
    if(k==='bola'&&!calm)y-=u*abs(sin(delta*7))*8
    const phase=hole?abs(delta)<.53?1:0:calm?1:0
    Perigos.draw(g,k,x,y,u,t,phase)
    if(e.trap){
      g.save();g.beginPath();g.arc(x,y-10*u,11*u,0,2*PI)
      g.fillStyle='#d20c38';g.fill();g.strokeStyle=white;g.lineWidth=1.5*u;g.stroke()
      lettering('X',x,y-10*u,14*u,white,2*u)
      g.restore()
    }
    if(C.dogs.includes(k)&&!calm&&delta>0)bubble('GRRR!',x,y-44*u,'#ffb392',10*u)
   }
   if(calm&&k!=='bola')icon('heart',x,roadLaneY(e.lane)-(42+sin(t*6)*2)*u,14*u,13*u)
 }
 for(const q of r.items){
  if(q.done)continue
  const x=world(q.time)
  if(x< -20||x>W+20)continue
  const cy=roadLaneY(q.lane)-((q.alt||15)+sin(t*6)*2)*u
  const halo=g.createRadialGradient(x,cy,2,x,cy,22*u)
  halo.addColorStop(0,'#ffe96cdc');halo.addColorStop(1,'#ffa01200')
  rect(x-22*u,cy-22*u,44*u,44*u,halo)
  if(q.kind==='caixa')Perigos.draw(g,'caixa',x,cy+10*u,u,t)
  else icon(q.kind,x,cy,19*u)
 }
}
function oldProp(k,x,u,y=Y){
 const o={type:C.small.indexOf(k)===0?0:k==='lixo'?1:2};
 g.save();g.translate(round(x),y);g.scale(u,u)
  if(o.type===0){
   cut(-14,-5,28,6,dark,1);rect(-12,-4,24,2,'#ff7624')
   for(let k=0;k<6;k++){
    let w=10-k*1.3
    rect(-w-1,-7-k*3,w*2+2,3.2,dark);rect(-w+1,-7-k*3,w*2-2,3.2,k%2?white:'#fb491c')
    rect(-w+1,-7-k*3,2.4,3.2,k%2?'#fffed3':'#ffb61c')
   }
   rect(-4,-24,8,2,dark)
  }else if(o.type===1){
   cut(-12,-25,24,26,dark);rect(-10,-23,20,21,'#00868b');rect(-8,-23,4,21,'#21cab3');rect(4,-23,4,21,'#075369')
   cut(-15,-27,30,7,dark);rect(-13,-25,26,3,'#58e4c3');rect(-7,-29,14,3,dark)
   rect(-10,-16,20,7,'#ffb928');rect(-3,-16,6,7,'#ffe863')
  }else{
   for(let k of [-11,7]){rect(k,-13,5,14,dark);rect(k+1,-13,3,12,'#ffd276')}
   cut(-17,-20,34,15,dark,2);rect(-15,-18,30,11,white)
   for(let j=0;j<3;j++)for(let i=0;i<5;i++)rect(-15+j*10+i,-8-2*i,5,2,'#fd4635')
   rect(-15,-18,30,2,'#ff9c3e')
  }
g.restore()
}
function particles(){ const a=game,t=a.age,u=unit;g.save()
 for(const f of a.fx){
  if(f.type==='firework'){Fogos.draw(g,f.x,f.y,f.age,f.radius,f.seed,zoom.matches?0:f.detail);continue}
  const p=f.age/f.life
  g.globalAlpha=min(1,(1-p)*2)
  if(f.type==='star')icon('star',f.x,f.y,7*u)
  else if(f.type==='dust'){g.globalAlpha=(1-p)*.69;cut(f.x,f.y,f.size*2*u,f.size*u,f.c,.65)}
  else rect(round(f.x),round(f.y),f.size*u,(1+abs(sin(f.age*14))*f.size)*u,f.c)
 }
 g.globalAlpha=1
 for(const l of a.labels){
  const f=(t-l.start)/l.life
  g.globalAlpha=min(1,(1-f)*3)
  lettering(l.word,clamp(l.x,32*u,W-36*u),l.y-f*23*u,14*u,l.color,3.7*u)
 }
 g.restore()
}
function reticle(x,y,r,hot){
 g.save();g.translate(x,y)
 const tint=hot?'#58ff99':white
 for(let stroke of [true,false]){
   g.strokeStyle=stroke?dark:tint;g.lineWidth=stroke?max(3.5,r*.31):max(1.65,r*.12)
   for(let i=0;i<4;i++){
    g.beginPath();g.arc(0,0,r,.2,PI/2-.2);g.stroke()
    g.beginPath();g.moveTo(r*.54,0);g.lineTo(r*1.4,0);g.stroke()
    g.rotate(PI/2)
   }
 }
 const m=max(1.5,r*.115)
 rect(-m-1,-m-1,2*m+2,2*m+2,dark);rect(-m,-m,m*2,m*2,tint)
 g.restore()
}
// Depois do acerto a câmera enquadra a mesa e o cachorro, sem consumir o tempo da mira.
function silence(){} // Os pedidos de desculpas são apenas escritos.
function renderApology(d,sc){
 const age=d.age,cy=H*(portrait?.663:.75),cx=W*.5
 const entry=zoom.matches?1:1-(1-clamp(age/.21,0,1))**3
 const b=sc.tables[d.i],scale=min(W/202,H*.52/134)
 const base=cy+(b.y+53*b.s-cy)*(1-entry),x=cx+(b.x-cx)*(1-entry)
 const s=scale+(b.s-scale)*(1-entry),u=min(W/286,H/278,1.42)
 rect(0,0,W,H,'rgba(20,8,50,'+(.27*entry)+')')
 shadow(x,base-2*s,76*s,6*s)
 Boteco.mesa(g,x,base,s,age,age,d.style)
 // As partículas nascem no ponto atingido, acompanhando a aproximação da câmera.
 Fogos.draw(g,x+(d.impact?.x||0)*s,base-53*s+(d.impact?.y||0)*s,age,min(W,H)*.41,d.i+d.style*.6,zoom.matches?0:2)

 particles()
 const dogScale=min(W/120,H/147),walk=zoom.matches?1:1-(1-clamp((age-.25)/.72,0,1))**2
 const dx=-30*dogScale+walk*(cx-4*dogScale),dy=base+min(47*dogScale,H*.16)
 shadow(dx,dy,dogScale*19,3*dogScale)
 Pets.dog(g,dx,dy,dogScale,walk<1?age*1.43:.04,'run')
 if(d.speaking)icon('heart',dx+24*dogScale,dy-(36+(zoom.matches?0:sin(age*5)*1.5))*dogScale,12*dogScale)
 if(!d.speaking){
  for(const sign of [-1,1])lettering('!',x+sign*s*44,base-137*s,18*u,gold,4*u)
 }else{
  const narrow=W/H<.83
  const lines=narrow?['Desculpa, Caramelo!','A gente não vai mais','soltar fogos!']:['Desculpa, Caramelo!','A gente não vai mais soltar fogos!']
  const size=min(narrow?W*.047:W*.033,H*.046,18.5)
  let w=0
  for(let i=0;i<lines.length;i++){
   g.font=(i?size:size*1.15)+'px Virada, monospace'
   w=max(w,g.measureText(lines[i]).width)
  }
  w=min(w+30*u,W-12*u)
  const h=(lines.length*1.28+.84)*size
  const bottom=min(base-96*s-10*u,max(.14*H+h,base-96*s-18*u))
  const left=cx-w/2,top=bottom-h
  cut(left-3*u,top-3*u,w+6*u,h+7*u,dark,6*u)
  cut(left-u,top-u,w+2*u,h+2*u,'#ffc94e',5*u)
  cut(left+u,top+u,w-2*u,h-2*u,'#fff9df',4*u)
  for(const sign of [-1,1]){
   const tail=cx+sign*min(43*s,w*.32)
   for(let i=0;i<4;i++){
    rect(tail-(9-i*2)*u,bottom+(i*2-1)*u,(18-4*i)*u,4*u,dark)
    rect(tail-(7-i*2)*u,bottom+(i*2-1.5)*u,(14-4*i)*u,2.6*u,'#fff9df')
   }
  }
  g.save();g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<lines.length;i++){
   g.font=(i?size:size*1.15)+'px Virada, monospace';g.fillStyle=i?dark:'#a32543'
   g.fillText(lines[i],cx,top+(1.105+i*1.28)*size,w-14*u)
  }
  g.restore()
 }
 lettering('+'+d.value,portrait?W*.16:W*.18,H*.86,16*u,gold,3.3*u)
}

function renderAim(){
 const a=game,m=a.aim,t=m.t,sc=Mira.layout(m,W,H)
 const pic=sheets[5],crop=pic.naturalWidth?[pic,0,0,pic.naturalWidth,pic.naturalHeight]:atlas(stages[0])
 rect(0,0,W,H,'#461739')
 if(crop){
   const width=max(W*1.1,H*1.27),h=H*.854
   const scroll=(.5-m.u)*min(width-W,W*.066)
   g.imageSmoothingEnabled=true
   const l=-W*.039+scroll,top=-H*.02+(.5-m.v)*H*.027
   const [bg,x,y,w,ht]=crop
   g.drawImage(bg,x,y,w,ht*.7,l,top,width,h*.7+1)
   g.drawImage(bg,x,y+ht*.7,w,ht*.3,l,top+h*.7,width,H-(top+h*.7))
 }
 rect(0,0,W,H,'#230b3022')
 g.imageSmoothingEnabled=false
 const ground=g.createLinearGradient(0,H*.45,0,H)
 ground.addColorStop(0,'#38102600');ground.addColorStop(.56,'#350e244b');ground.addColorStop(1,'#170a40be')
 rect(0,H*.45,W,H*.55,ground)
 if(m.apology){renderApology(m.apology,sc);return}
 for(const b of sc.tables){
   const {x,y,s,obj}=b,base=y+53*s,since=obj.fellAt===null?-1:t-obj.fellAt
   shadow(x,base-3*s,78*s,6*s)
   Boteco.mesa(g,x,base,s,t+.47*obj.i,since,obj.style,obj.hit!==null)
   if(obj.hit!==null&&t-obj.hit>1.1)bubble('Desculpa! Sem fogos!',x,max(H*.20,y-65*s),mint,min(11*unit,12))
   if(obj.hit===null){
    if(!zoom.matches&&!obj.locked){
     const phase=(t+obj.i*.84)%2.4,sign=obj.style===1?-1:1
     const height=min(51*s,max(13,y-20*s-H*.19))
     if(phase<.53){
       const f=phase/.53
       for(let j=1;j<7;j++){
        const step=max(0,f-j*.044)
        rect(round(x+sign*step*31*s),round(y-18*s-height*step),1.8*s,2.2*s,j%2?gold:white)
       }
       icon('rocket',x+sign*f*31*s,y-18*s-height*f,8*s)
     }else skyFire(x+sign*31*s,y-18*s-height,(phase-.53)*2.2,16*s,[gold,pink,mint][obj.style])
    }
    const r=17*s+1.8*sin(t*4)
    g.save();g.translate(x,y);g.lineWidth=clamp(s*1.25,1.5,3);g.strokeStyle=gold
    g.setLineDash([r*.47,r*.25]);g.lineDashOffset=t*9
    g.beginPath();g.arc(0,0,r,0,2*PI);g.stroke();g.restore()
   }
 }
 const waiting=m.tables.some(b=>b.hit===null)
 const petS=min(W/176,H/171),petX=portrait?W*.142:W*.096,petY=H*.858
 shadow(petX,petY,12*petS)
 Pets.pet(g,petX,petY,petS,t,m.wave%2?'cat':'dog',!waiting)
 if(waiting)lettering('?!',petX,petY-31*petS,13*petS,gold)
 else icon('heart',petX,petY-32*petS,14*petS)
 const latest=m.shot,partLast=latest?latest.age/latest.duration:1
 const recoil=latest?sin(partLast*PI):0
 Boteco.canhao(g,sc.floorW,sc.base,sc.sGun,t,sc.angle,recoil)
 for(const q of m.projectiles){
   const part=clamp(q.age/q.duration,0,1)
   const x=W*(q.x+(q.u-q.x)*part),y=H*(q.y+(q.v-q.y)*part)
   g.save();g.translate(x,y);g.rotate(q.angle-PI/4)
   icon('rocket',0,0,sc.sGun*(22-9*part))
   g.restore()
   for(let j=0;j<4;j++){
     const n=max(0,part-(j+1)*.055)
     rect((q.x+(q.u-q.x)*n)*W,(q.y+(q.v-q.y)*n)*H,3,3,j%2?white:gold)
   }
 }
 particles()
 if(!m.done)reticle(sc.aimX,sc.aimY,clamp(min(W,H)*.051,13,22),!!Mira.target(m,sc))
 if(m.start>.33)rect(0,0,W,H,'rgba(20,5,45,'+((m.start-.33)*2)+')')
}
function choose(mode){
 tap()
 const grid=$('atalhos'),fight=mode==='luta'
 grid.replaceChildren();grid.classList.toggle('duelos',fight);document.querySelector('#modos .sangue').hidden=!fight
 const options=fight?[[0,'agente','Carrocinha','Desarme o puçá'],[1,'festeiro','Turma dos fogos','Devolva o foguete'],[7,'agente','Chefe da Frota','Desafio difícil'],[7,'festeiro','Rei do Estouro','Desafio difícil']]:
   Object.keys(A.maps).map(n=>[+n,'resgate',['Pracinha','', 'Cais do Pantanal','Beco da Feira','','Parque','Praia','Praça da Virada'][+n],A.maps[n][1].length+' bichos'+(A.maps[n][3]?' e uma chave':'')])
 for(const [id,kind,name,detail] of options){
  const btn=document.createElement('button'),cv=document.createElement('canvas')
  cv.width=250;cv.height=142
  const c=cv.getContext('2d'),scene=stages[id]
  const paint=()=>{
   c.imageSmoothingEnabled=false
   const pic=atlas(scene)
   if(pic)c.drawImage(...pic,0,-9,289,164)
   c.fillStyle='#0d0a3560';c.fillRect(0,0,250,142)
   const s=1.53
   if(fight){
    c.fillStyle=id===7?'#ff5770':'#fada42';c.fillRect(0,123,250,3)
    c.fillStyle='#41205b';c.fillRect(0,126,250,16)
    Ringue.dog(c,64,126,s,.3,id===7?'bark':'punch',.48)
    Ringue.foe(c,183,126,s,.4,kind,id===7?'attack':'guard',.36,id===7?2:0)
   }else{
    Praca.ground(c,0,78,250,64,1.4,.3,A.maps[id][0])
    Socorro.house(c,73,126,1.86,.04)
    Socorro.pup(c,164,120,1.72,.2,id,'scared')
    Pets.pet(c,207,128,1.55,.1,'cat',false)
    c.drawImage(ico.heart,171,47,22,21)
   }
  }
  paint()
  if(!sheets[scene.img].naturalWidth)sheets[scene.img].addEventListener('load',paint,{once:true})
  const label=document.createElement('span'),sub=document.createElement('small')
  const bestScore=read(fight?'virada.luta.'+kind+'.'+id:'virada.resgate.'+id,0)
  label.textContent=name;sub.textContent=bestScore?'Recorde '+format(bestScore)+' pts':detail;label.append(sub)
  btn.append(cv,label);btn.onclick=()=>start(id,false,null,kind)
  grid.append(btn)
 }
 openPanel('modos',fight?'ESCOLHA A LUTA':'RESGATE')
}

function offerEncounter(foe,event){
 const a=game,r=a.run
 a.encounter={foe,event};r.destination=null;pointer=null;held.clear();resetJoy();r.z=r.v=r.jumps=0
 Som.play(foe==='agente'?'net':'growl')
}
function chooseEncounter(fight){
 if(!active()||!game.encounter)return
 const a=game,r=a.run,{foe,event}=a.encounter;a.encounter=null;pointer=null;held.clear();resetJoy()
 if(foe==='agente')event.done=true
 if(!fight){if(foe==='agente')runEvent('pass',event);r.destination={x:r.moveX||0,y:event.lane>=0?-1:1};r.boost=max(r.boost,1.25);say('Escapou! Continue pela rua.',2.3);return}
 enterSpecial(foe);const d=a.special;d.street=true;d.event=event;d.streetLane=C.laneOf(event);d.streetCenter=clamp((X+world(event.time))/2/W,.31,.69);r.lane=d.streetLane;r.destination=null
}
function renderEncounter(info){
 const e=info.event,u=unit,y=roadLaneY(e.lane),x=clamp(world(e.time),W*.20,W*.88)
 if(info.foe==='festeiro'){shadow(x,y,23*u,3*u);Ringue.foe(g,x,y,min(u,.95),game.age,'festeiro','windup',.5,0)}
 g.save();g.strokeStyle=gold;g.lineWidth=2.3*u;g.beginPath();g.ellipse(x,y,25*u,8*u,0,0,PI*2);g.stroke();g.restore()
 bubble(info.foe==='agente'?'QUER TE PEGAR!':'AMEAÇA COM FOGOS!',x,y-(info.foe==='agente'?70:97)*u,gold,10.5*u)
}
function enterStory(d){
 const a=game
 a.special=d;a.labels=[];a.fx=[];a.shake=0;a.tag='';pointer=null;held.clear()
 Som.play(d.kind==='bola'?'pet':d.foe==='agente'?'net':'growl')
}
function ballEvent(key){
 const a=game,d=a.special
 if(key==='go'){Som.theme(4);Som.play('jump')}
 if(key==='bump'){Som.play('hit');a.shake=zoom.matches?0:.10}
 if(key==='pass')Som.play('collect')
 if(key==='catch')Som.play('goal')
 if(key==='miss')Som.play('miss')
 if(key==='end'){
  const won=d.won,e=d.event
  a.special=null;a.tag='';a.labels=[];a.fx=[];pointer=null;held.clear()
  a.resumeDelay=.35;Som.theme(a.stage.id)
  if(won){e.calm=a.run.t;runEvent('talk',e)}
  else say('A bola escapou! Continue a fuga.',1.18)
 }
}
function storyHUD(a,d){
 const ball=d.kind==='bola',throwing=ball&&d.phase==='throw',chasing=ball&&d.phase==='chase'
 const left=ball?'PULAR':''
 const right=ball?(throwing?'BUSCAR':d.phase==='result'?'VOLTANDO':'CORRER'):'ENFRENTAR'
 const tag='story:'+left+right
 if(a.tag!==tag){
   a.tag=tag
   const p=$('pulo'),b=$('lance')
   $('esquerda').firstChild.data=left||'PULAR'
   $('acao').firstChild.data=right
   p.title='Pular obstáculos (espaço)';p.setAttribute('aria-label','Pular')
   b.title=ball?'Correr atrás da bola (F)':'Enfrentar a ameaça (F)'
   b.setAttribute('aria-label',right)
   Icons.put(p.querySelector('img'),'jump');Icons.put(b.querySelector('img'),ball?'paw':'luva')
   visible('estoque',false)
 }
 txt(clock,ball?(chasing?'BOLA '+ceil(d.left)+' s':'BOLA!'):'PERIGO!')
 const ready=ball?(throwing?d.t>=1.55:chasing&&d.cool<=0):d.t>=1.8
 $('lance').classList.toggle('pronto',ready)
 $('lance').classList.toggle('espera',!ready)
 $('lance').style.setProperty('--folego',(ball&&chasing?round(100*(1-d.cool/1.65)):ready?100:0)+'%')
 $('pulo').classList.toggle('pronto',chasing&&d.z===0&&d.obstacles.some(o=>!o.done&&o.x-d.x<68))
 txt(tip,ball?(throwing?'Alguém jogou uma bola!':chasing?'Pule os obstáculos e corra atrás da bola.':d.won?'Bola recuperada!':'A bola escapou!'):d.foe==='agente'?'O agente quer capturar os animais. Proteja a turma!':'O festeiro ameaçou os animais com fogos. Proteja a turma!')
}
function storyText(str,y,size,color=white){
 g.font=size+'px Virada, monospace'
 const f=min(1,(W*.90)/max(1,g.measureText(str).width))
 lettering(str,W*.5,y,size*f,color,3)
}
function storyGround(y,grass){
 const grad=g.createLinearGradient(0,y-15*unit,0,H)
 grad.addColorStop(0,grass?'#34683c':'#72517b');grad.addColorStop(1,grass?'#183f35':'#25183f')
 rect(0,y-14*unit,W,H-y+14*unit,grad)
 rect(0,y-14*unit,W,2*unit,grass?'#91d67a':'#c697b7')
}
function thrower(x,y,u,t){
 // Pessoa comum, sem elementos de combate; braços e cabeça acompanham o lançamento.
 const p=clamp((t-.55)/.73,0,1)
 g.save();g.translate(x,y);g.scale(u,u)
 cut(-10,-20,8,20,dark,1);cut(2,-20,8,20,dark,1)
 rect(-9,-20,6,17,'#264e78');rect(3,-20,6,17,'#264e78')
 cut(-13,-3,12,5,dark,1);cut(2,-3,13,5,dark,1)
 cut(-12,-46,24,27,dark,2);rect(-10,-44,20,23,'#40b8c1');rect(-10,-44,4,23,'#8febdc')
 cut(-9,-65,20,20,dark,2);rect(-7,-63,16,16,'#e9a775');rect(-8,-65,17,5,'#51334a');rect(5,-58,2,2,dark)
 g.strokeStyle=dark;g.lineWidth=8;g.lineCap='round'
 const elbow=[12+7*p,-34-14*p],hand=[18+14*p,-32-22*p]
 for(const [col,w] of [[dark,8],['#e9a775',5]]){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(9,-42);g.lineTo(...elbow);g.lineTo(...hand);g.stroke()
 }
 rect(-15,-42,6,18,'#e9a775')
 g.restore()
 return {x:x+(18+14*p)*u,y:y+(-32-22*p)*u}
}
function renderStory(d){
 const t=d.t,u=min(unit,W/316,H/260),gy=Y-5*u
 if(d.kind==='encontro'){
  sceneBack(d.level)
  storyGround(gy,false)
  const agent=d.foe==='agente',p=clamp(t/1.1,0,1),s=min(1.19*u,W/255,H*.38/110)
  const hx=W*(.23+.08*p),bx=W*(.88-.17*p),px=W*.48
  shadow(hx,gy,25*s,3*s);shadow(bx,gy,24*s,3*s)
  Ringue.dog(g,hx,gy,s,t,t<1.3?'idle':'bark',clamp((t-1.3)/.7,0,1))
  Ringue.foe(g,bx,gy,s,t,d.foe,'windup',p,d.level>=5?1:0)
  Socorro.pup(g,px,gy-3*s,s*.75,t,d.level,'scared')
  if(agent)Socorro.crate(g,px,gy,s*.74,t,0)
  if(!agent){
    const k=clamp((t-.7)/.8,0,1)
    icon('rocket',bx-18*s,gy-77*s-8*s*k,15*s)
    if(t>.7&&t<2.5){const x=bx-23*s-50*s*k,y=gy-71*s-10*s*sin(k*PI);skyFire(x,y,(t-.7)%1.8,14*s,gold)}
  }
  storyText(agent?'A CARROCINHA BLOQUEOU A RUA!':'O FESTEIRO AMEAÇA OS ANIMAIS!',H*.235,18*u,gold)
  storyText(agent?'O agente prendeu um filhote.':'Ele acende fogos perto de um filhote.',H*.31,13*u)
  storyText('Caramelo decide proteger a turma.',H*.365,13*u,mint)
  const who=agent?'Vou pegar vocês!':'Vou soltar mais!'
  bubble(who,bx,gy-110*s,white,10*u)
  if(t>1.1)lettering('AU!',hx,gy-78*s,16*u,gold,3)
  return
 }
 if(d.phase==='throw'){
  sceneBack(d.level)
  storyGround(gy,false)
  const s=min(1.35*u,W/206,H*.0048),p=clamp((t-.96)/1.15,0,1)
  const tx=W*.63,hand=thrower(tx,gy,s,t)
  const xx=hand.x+(W*.995-hand.x)*p,yy=hand.y-49*s*sin(p*PI)
  const hx=W*(.23+.16*clamp((t-1.05)/1.35,0,1))
  shadow(hx,gy,19*s,3*s);Pets.dog(g,hx,gy,s,t>1.05?t*1.5:0,'run')
  if(p<1)Perigos.draw(g,'bola',xx,yy+8*s,s,t,0)
  storyText('OLHA A BOLA!',H*.235,23*u,gold)
  storyText('O Caramelo esqueceu a fuga...',H*.31,13*u)
  if(t>.65)bubble('Vai buscar!',tx,gy-94*s,mint,12*u)
  if(t<1.8)lettering('!',hx+20*s,gy-56*s,20*u,gold,3)
  return
 }
 // A rua fica para trás; a câmera acompanha o cão em um campinho separado.
 sceneBack(4,.09*sin(d.x/400))
 storyGround(gy,true)
 const scale=W/410, dogX=W*.24, ballX=dogX+(d.ball-d.x)*scale
 const jumping=d.phase==='chase'?d.z*u:0
 for(let i=0;i<12;i++){
  const x=((i*47-d.x*.6)% (W+60)+W+60)%(W+60)-20
  rect(x,gy+10*u+(i%3)*12*u,15*u,2*u,'#9ad76860')
  rect(x+12*u,gy-7*u,4*u,2*u,'#c2f19188')
 }
 const barW=min(W*.66,275*u),barY=H*.29
 cut((W-barW)/2,barY,barW,9*u,dark,1)
 rect((W-barW)/2+2*u,barY+2*u,(barW-4*u)*clamp(d.left/d.duration,0,1),5*u,gold)
 storyText('BUSQUE A BOLA!',H*.22,20*u,gold)
 for(const o of d.obstacles){
  const x=dogX+(o.x-d.x)*scale
  if(x>W+35*u||x< -35*u)continue
  shadow(x,gy,16*u,3*u)
  if(C.small.includes(o.type)){g.save();g.translate(0,gy-Y);oldProp(o.type,x,u);g.restore()}
  else Perigos.draw(g,o.type,x,gy,u,t,0)
 }
 const ballY=gy-abs(sin(d.x*.028))*6*u
 if(d.phase==='result'&&d.won){/* A bola será desenhada na boca do cão. */}
 else if(ballX<W+10*u){
  shadow(ballX,gy,12*u,2*u)
  Perigos.draw(g,'bola',max(5,ballX),ballY,u,t,0)
 }else{
  lettering('»',W-20*u,gy-34*u,24*u,gold,3)
  storyText('A bola está à frente!',H*.365,13*u)
 }
 shadow(dogX,gy,20*u,3*u)
 Pets.dog(g,dogX,gy-jumping,u*1.3,d.phase==='result'?0:t*(d.boost?2.2:1.2),d.slow&&!d.won?'hurt':jumping?'jump':'run')
 if(d.phase==='result'&&d.won)Perigos.draw(g,'bola',dogX+23*u,gy-16*u,u*.74,0,0)
 if(d.boost&&d.phase==='chase')for(let i=0;i<3;i++)rect(dogX-(27+i*8)*u,gy-jumping-(10+i*8)*u,12*u,2*u,gold)
 if(d.phase==='result'){
  rect(0,0,W,H,'#190d3677')
  storyText(d.won?'PEGOU A BOLA!':'A BOLA ESCAPOU!',H*.37,23*u,d.won?mint:gold)
  storyText(d.won?'+200 PONTOS':'Sem perder vida',H*.45,15*u)
  storyText('De volta à rua...',H*.51,13*u)
 }else if(d.slow)storyText('Ops! CORRER recupera velocidade.',H*.365,13*u,gold)
 else if(ballX<W+10*u)storyText('PULAR obstáculos · CORRER até a bola',H*.365,13*u)
}
function enterSpecial(kind){
 const a=game
 a.special=kind==='esgoto'?Esgoto.start(a.stage.id):kind==='resgate'?A.rescue(a.stage.id):A.duel(kind,a.stage.id)
 a.labels=[];a.fx=[];a.shake=0;pointer=null;held.clear();resetJoy()
 a.tag=''
 Som.theme(kind==='esgoto'?3:kind==='resgate'?2:7)
 Som.play(kind==='esgoto'?'splash':kind==='resgate'?'whine':'gong')
}
function miniResults(){
 const a=game,d=a.special,save=d.kind==='resgate',drain=d.kind==='esgoto'
 mode='resultado';Som.music(false);txt(tip,'')
 const key=drain?'virada.esgoto':save?'virada.resgate.'+d.level:'virada.luta.'+d.kind+'.'+d.level
 const record=read(key,0),won=d.won
 if(won&&a.score>record)write(key,a.score)
 const title=drain?won?'DE VOLTA À RUA!':'ESGOTO!':save?won?'TODOS A SALVO!':d.catches===3?'TE PEGARAM!':'FIM DO TEMPO!':won?'VITÓRIA!':'REVANCHE?'
 const result=drain?(won?'Você abriu a comporta!':'Pule os buracos e atire nos ratos.'):save?(won?d.pups.length+' bichos no abrigo!':'Reúna cães e gatos e volte ao abrigo.'):
   (won?d.name+' se rendeu!':'Use a mordida para abrir a guarda.')
 const goal=drain?'Travessia em '+floor(d.duration-d.left)+' s':save?'Resgate em '+floor(d.duration-d.left)+' s':'Sequência máxima de '+d.best+(d.best===1?' golpe':' golpes')
 $('resumo').innerHTML=result+'<b>'+format(a.score)+' pts</b>'+(won&&a.score>record?'<div class="novo">NOVO RECORDE!</div>':'')+'<span>'+(won?goal:drain?'Atire na comporta para subir.':save?d.catches>=3?'Use LATIR quando o agente chegar perto.':'Use BUSCAR até aparecer ABRIGO.':'Espere a guarda abrir.')+'</span>'
 txt($('retorno'),'')
 txt($('repetir'),drain?'TENTAR DE NOVO':won?save?'OUTRO RESGATE':'OUTRA LUTA':'TENTAR DE NOVO')
 $('repetir').onclick=won&&!drain?()=>{home();choose(save?'resgate':'luta')}:restart
 openPanel('final',title);cardAndShare(a)
}
function specialEvent(key,obj){
 const a=game,d=a.special,save=d.kind==='resgate',drain=d.kind==='esgoto'
 const flash=(s,n=.86)=>{d.flash=s;d.until=d.t+n}
 const point=(u,v,color=gold)=>{burst(W*u,H*v,zoom.matches?8:22)}
 switch(key){
 case 'collect':add(50);Som.play('collect');break
 case 'hit':Som.play('hit');a.shake=zoom.matches?0:.15;break
 case 'pop':add(60);Som.play('pop');break
 case 'jump':case 'bark':case 'swing':case 'net':case 'launch':Som.play(key);break
 case 'open':Som.play('block');break
 case 'blocked':Som.play('block');flash('Bloqueou!',.42);break
 case 'punch':
   Som.play('punch');add(obj.points)
   a.shake=zoom.matches?0:.095
   d.contact={t:d.t,height:obj.height,dir:1};flash(obj.tag||['PÁ!','POW!','PUM!'][min(d.combo,3)-1],.28)
   break
 case 'hurt':
   Som.play('hit');a.shake=zoom.matches?0:.24;d.contact={t:d.t,height:36,dir:-1};flash('Ai!',.34);break
 case 'key':Som.play('reload');flash('Gaiola aberta!');d.keyAt=d.t;add(75);break
 case 'join':{
   Som.play('pet');flash(A.petNames[obj.id]+' te seguiu!',.6)
   const b=board()
   burst(b.x+obj.x*b.sx,b.y+obj.y*b.sy,14)
   add(100);break
 }
 case 'bump':
   Som.play('hit');flash('Pegou! '+d.catches+'/3 · Fuja!',1.12);a.shake=zoom.matches?0:.16;break
 case 'win':{
   if(drain){add(350+floor(d.left)*10);Som.play('win');break}
   const n=save?d.pups.length:1
   a.count+=n;a.rescued+=n
   if(!save)a.wins++
   add(250*n+floor(d.left)*10)
   Som.play('win');point(.26,.54);point(.72,.44);point(.53,.36)
   break
 }
 case 'lost':Som.play('lose');break
 case 'end':
   if(a.quick){miniResults();return}
   if(d.won){
    if(d.event&&d.kind==='agente')runEvent('pass',d.event)
    if(!drain&&(!save||!d.catches))a.hearts=min(3,a.hearts+1)
    say(drain?'Escapou do esgoto! +350':save?'Bichos a salvo!':'Vitória do Caramelo!',.72)
   }else{
    a.hearts--;say(drain?'Esgoto! -1 vida':save?'Resgate falhou! -1 vida':'Perdeu a luta! -1 vida',.83)
    if(a.hearts<=0||d.boss&&d.kind==='festeiro'){a.lose=1.1;a.run.ended=true;a.lostFight=!save&&!drain}
   }
   a.special=null;a.tag='';a.labels=[];a.fx=[];pointer=null;held.clear()
   a.resumeDelay=.58
   Som.theme(a.stage.id)
   break
 }
}
function miniHUD(a,d){
 const save=d.kind==='resgate',hot=d.state==='open'||d.state==='rest'
 if(d.kind==='esgoto'){
   txt(clock,'ESGOTO '+ceil(d.left)+' s')
   if(a.tag!=='ESGOTO'){
     a.tag='ESGOTO';$('esquerda').firstChild.data='PULAR';$('acao').firstChild.data='ATIRAR'
     Icons.put($('pulo').querySelector('img'),'jump');Icons.put($('lance').querySelector('img'),'rocket')
     $('pulo').title='Pular (espaço)';$('pulo').setAttribute('aria-label','Pular');$('lance').title='Atirar (F)'
     visible('estoque',false);$('pulo').classList.remove('pronto');$('lance').classList.remove('espera')
   }
   $('lance').classList.toggle('pronto',d.delay<=0);return
 }
 const ready=save&&d.followers.length===d.pups.length
 const left=save?(ready?'ABRIGO':'BUSCAR'):'SOCO'
 txt(clock,(save?'RESGATE ':portrait?'LUTA ':'')+ceil(d.left)+' s')
 if(a.tag!==left){
   const p=$('pulo'),b=$('lance')
   $('esquerda').firstChild.data=left
   Icons.put(p.querySelector('img'),save?(ready?'casinha':'heart'):'luva')
   p.title=save?(ready?'Voltar ao abrigo (espaço)':'Reunir os animais com busca assistida (espaço)'):'Soco (espaço)'
   p.setAttribute('aria-label',save?(ready?'Abrigo':'Buscar'):'Soco')
   b.title='Latir (F)';b.setAttribute('aria-label','Latir');Icons.put(b.querySelector('img'),'paw')
   $('acao').firstChild.data='LATIR';visible('estoque',false)
   a.tag=left
 }
 $('pulo').classList.toggle('pronto',!!(save?ready||!d.route.length:hot))
 $('lance').classList.toggle('pronto',!d.barkCD&&(save?A.danger(d):!hot))
 $('lance').classList.toggle('espera',d.barkCD>0)
 $('lance').style.setProperty('--folego',round(100*(1-d.barkCD/(save?2.25:1.2)))+'%')
 const help=save?A.rescueGoal(d):A.coach(d)
 txt(tip,help)
}
function ribbon(word,x,y,sz,tint=gold){
 g.font=sz+'px Virada, monospace'
 let actual=min(sz,sz*(W-26)/max(1,g.measureText(word).width))
 g.font=actual+'px Virada, monospace'
 const w=ceil(g.measureText(word).width)+actual*1.51,h=actual*1.8
 cut(x-w*.5-1,y-h*.5,w+2,h+2,dark,3)
 cut(x-w*.5,y-h*.5,w,h,'#261651',3)
 lettering(word,x,y+.5,actual,tint,0)
}
function sceneBack(id,offset=0){
 const crop=atlas(stages[id])||atlas(stages[0])
 rect(0,0,W,H,'#241147')
 if(crop){
   const w=max(W*1.07,H*1.82)
   g.imageSmoothingEnabled=true
   g.drawImage(...crop,-(w-W)*(.49+offset),0,w,H*1.03)
   g.imageSmoothingEnabled=false
 }
 rect(0,0,W,H,'#1a073b55')
}
function meters(d){
 const vertical=portrait,hx=W*.5,sz=vertical?min(13.3,H*.027):min(12,H*.044),u=vertical?min(1,H/440):min(1,H/282)
 const w=min((vertical?.444:.273)*W,164*u),y=H*(vertical?.151:.062),gap=13*u
 for(const right of [false,true]){
  const x=right?hx+gap:hx-gap-w
  const n=right?d.hp:d.life,r=right?d.initial:3
  lettering(right?d.name:'Caramelo',x+w*.5,y,sz,right?'#ffc0a4':'#9effcf',sz*.27)
  cut(x,y+sz*.72,w,11.3*u,dark,1.7*u)
  for(let k=0;k<r;k++){
    const step=(w-4*u)/r
    const dx=x+2*u+step*(right?r-k-1:k)
    rect(dx,y+sz*.72+2*u,step-u,7*u,k<n?right?'#ff414f':'#22df98':'#49396c')
    if(k<n)rect(dx,y+sz*.72+2*u,step-u,2*u,right?'#ffb873':'#b4ffda')
  }
 }
 lettering('VS',hx,y+sz*(portrait?.63:1.22),sz*1.07,gold,3)
}
function renderFight(d){
 const t=d.t,sy=min(H/258,1.38),s=d.street?min(W/216,H*.0039,unit*1.16):min(W/169,H*.00478),floorY=d.street?roadLaneY(d.streetLane):H*(portrait?(ratio>.73?.697:.727):.758)
 const foot=floorY+sin(t*4)*.3,fx=d.street?clamp(W*d.streetCenter,90*s,W-90*s):W*.5
 const high=portrait?min(H*.256,H*.154+49):H*.202
 if(d.street){street();sceneObjects();chase()}
 else{sceneBack(d.level,.016*sin(t*.72))
 if(!zoom.matches){
   for(let k=0;k<4;k++)skyFire(W*(.08+k*.29),H*(.2+(k%2)*.12),(t*.86+k*.95)%4,24*sy,k%2?gold:mint)
 }
 const gradient=g.createLinearGradient(0,floorY-19*s,0,H)
 gradient.addColorStop(0,d.agent?'#357c9e':'#d05265');gradient.addColorStop(1,'#1c113a')
 for(let i=0;i<2;i++){
  let x=i?W-8*s:8*s
  cut(x-5*s,floorY-64*s,10*s,86*s,dark,2)
  rect(x-3*s,floorY-62*s,6*s,80*s,i?'#d11b52':'#226496')
  rect(x-2*s,floorY-60*s,1.8*s,78*s,i?'#ff9897':'#76e4f8')
 }
 for(let i=0;i<3;i++){
  const y=floorY-(56-i*16)*s
  rect(0,y-1*s,W,4*s,dark)
  rect(0,y,W,2*s,[pink,white,'#3ccbea'][i])
 }
 rect(0,floorY-19*s,W,H,gradient)
 rect(0,floorY-19*s,W,2*s,white)
 for(let i=0;i<6;i++)rect(i*W/6,floorY-13*s,W/11,1*s,'#fae19864')
 rect(0,floorY+15*s,W,4*s,dark);rect(0,floorY+15*s,W,1*s,gold)}
 const q=clamp(1-d.remaining/d.span,0,1),p=clamp(d.age/d.length,0,1)
 const phase=d.ending||d.done?d.won?'lose':'win':d.foeImpact>0?'hurt':
    ({guard:'guard',open:'idle',rocket:'windup',attack:'attack',rest:'idle',windup:'windup'})[d.state]||'idle'
 const approach={punch:30,bite:29,kick:38,fly:37}[d.pose]||0
 const dx=approach?approach*sin(min(1,p/.94)*PI):d.impact?-6:0
 const ex=d.state==='attack'?-20*sin(q*PI):d.foeImpact?4:0
 const hx=fx-(43-dx)*s,bx=fx+(43+ex)*s
 const gap=fx-85*s
 if(!d.street&&portrait&&floorY-85*s-high>78*unit){
   const z=min(1.19*unit,(floorY-85*s-high)/91)
   const xx=fx,yy=high+69*z
   cut(xx-40*z,yy-7*z,80*z,11*z,dark,2)
   rect(xx-38*z,yy-5*z,76*z,3*z,'#bf754c')
   Socorro.pup(g,xx,yy-6*z,z,t,d.level,d.won?'safe':'scared')
   if(d.agent&&(!d.won||d.ending>.91))Socorro.crate(g,xx,yy-3*z,z,t,d.won?min(1,(1.52-d.ending)*2.1):0)
   if(d.won)icon('heart',xx,yy-42*z,12*z)
   if(!d.agent&&!d.won)lettering('?!',xx+20*z,yy-36*z,13*z,gold)
 }
 if(!d.street&&gap>27*s){
  for(let i=0;i<2;i++){
    const x=i?W-gap*.51:gap*.51
    const afraid=i!==0&&!d.won
    Socorro.pup(g,x,foot-19*s,s*.78,t,i+d.level,afraid?'scared':'safe')
    if(afraid&&d.agent)Socorro.crate(g,x,foot-17*s,s*.82,t,0)
    else if(d.won)icon('heart',x,foot-49*s,11*s)
  }
 }
 if(d.street&&d.agent){const pupX=clamp(bx+32*s,18*s,W-18*s);Socorro.pup(g,pupX,foot-3*s,.7*s,t,d.level,d.won?'safe':'scared');if(!d.won)Socorro.crate(g,pupX,foot,.7*s,t,0)}
 shadow(hx,foot,25*s,3*s);shadow(bx,foot,23*s,3*s)
 if(d.state==='rocket'){
  const x=bx-s*(11+q*60),y=foot-s*(42+sin(PI*q)*16)
  g.save();g.translate(x,y);g.rotate(-2.24)
  icon('rocket',0,0,16*s);g.restore()
 }
 if(d.reflectedAt!=null&&t-d.reflectedAt<.38){
  const f=(t-d.reflectedAt)/.38
  const xx=fx+s*((1-f)*(32-d.reflectStart*60)+f*58)
  g.save();g.translate(xx,foot-s*(46+45*f));g.rotate(-.21)
  icon('rocket',0,0,16*s);g.restore()
 }
 Ringue.foe(g,bx,foot,s,t,d.kind,phase,d.foeImpact&&!d.ending?1-d.foeImpact/.25:q,d.boss?2:d.level>1?1:0)
 Ringue.dog(g,hx,foot,s,t,d.pose,p)
 if(d.reflectedAt!=null&&t-d.reflectedAt>=.38)Fogos.draw(g,fx+58*s,foot-91*s,t-d.reflectedAt-.38,65*s,2.6,zoom.matches?0:2)
 if(d.rocketBurstAt!=null)Fogos.draw(g,fx-28*s,foot-42*s,t-d.rocketBurstAt,58*s,3.9,zoom.matches?0:1)
 if(d.contact&&t-d.contact.t<.44){
  const {dir,height}=d.contact,age=t-d.contact.t
  const cx=fx+dir*30*s,cy=foot-height*s,k=max(0,1-age/.25)
  if(blood){
    for(let i=0;i<11;i++){
     const dz=(i%4)*15+32,ix=dir*(age*(28+i*6)+3*sin(i*13))
     const iy=age*(182*age-dz)
     if(iy<height&&age<.41-(i%3)*.056){
      rect(round(cx+ix*s),round(cy+iy*s),s*(i%3+1),s*(1+i%2),i%2?'#dc052e':'#8a063a')
     }
    }
  }
  if(k>0)
  for(let i=0;i<9;i++){
   const a=i*PI*2/9,r=(8+9*(1-k))*s
   g.save();g.translate(cx,cy);g.rotate(a)
   rect(r,-1.2*s,s*(5+7*k),2.4*s,i%2?white:gold);g.restore()
  }
 }
 if(d.pose==='bark'){
  g.save();g.lineWidth=1.7*s
  for(let i=0;i<3;i++){
   g.strokeStyle=[mint,gold,white][i]
   g.beginPath();g.arc(hx+19*s,foot-39*s,(4+p*39+i*5)*s,-.63,.63);g.stroke()
  }
  g.restore()
 }
 if(!d.ending&&!d.done){
   const yy=min(foot-75*s,max(high+27*unit,foot-91*s))
   if(d.state==='windup'||d.state==='rocket')bubble('!',bx,yy,'#ff926d',17*unit)
   else if(t<d.until&&d.flash)bubble(d.flash,d.impact?hx:bx,yy,d.impact?'#ff926d':gold,13*unit)
   if(d.pose==='bark')bubble('AU!',hx,yy,mint,13*unit)
   if(d.combo>1)lettering('x'+d.combo,fx,foot+5*s,14*unit,gold,3.2)
 }
 particles();meters(d)
 ribbon(A.coach(d),fx,high,portrait?13.35:13*unit,d.state==='open'||d.won?mint:gold)
 if(d.ending||d.done){
   const word=d.won?d.agent?'Soltei o filhote!':'Só luz, sem barulho!':'Vamos de novo?'
   bubble(word,fx,portrait&&floorY-high>245*unit?floorY+11*unit:high+27*unit,d.won?mint:white,12*unit)
 }
}
function board(){
 const w=min(W*.934,H*1.32),h=min(H*(portrait?.496:.573),w*1.29)
 const sx=w/300,sy=h/216
 return {x:(W-w)*.5,y:(H-h)*.5+H*(portrait?.033:.015),sx,sy,s:min(sx,sy*1.4),w,h}
}
function rescueMarker(r,b){
 const goal=A.objective(r),s=b.s
 const lift=goal===r.home?59:goal===r.key?37:36
 return {goal,gx:b.x+goal.x*b.sx,gy:max(b.y+5*s,b.y+goal.y*b.sy-lift*s-(zoom.matches?0:sin(r.t*5)*2*s))}
}
function renderRescue(r){
 const b=board(),{x,y,w,h,sx,sy,s}=b,t=r.t
 const px=n=>x+n*sx,py=n=>y+n*sy
 const dot=(p,c,m=18)=>{
  g.lineWidth=1.58*s;g.strokeStyle=c
  g.beginPath();g.ellipse(px(p.x),py(p.y),m*s,m*.53*s,0,0,PI*2);g.stroke()
 }
 sceneBack(r.level);rect(0,0,W,H,'#150c3094')
 Praca.ground(g,x,y,w,h,s,t,r.theme)
 if(r.route.length){
  g.save();g.strokeStyle='#fffadcdb';g.lineWidth=2*s;g.setLineDash([3*s,4*s]);g.lineDashOffset=-14*t*s
  g.beginPath();g.moveTo(px(r.x),py(r.y))
  for(const p of r.route)g.lineTo(px(p.x),py(p.y))
  g.stroke();g.restore();dot(r.route.at(-1),gold,9)
 }
 let sprites=[]
 function layer(z,fn){sprites.push({z,fn})}
 for(const b of r.blocks)layer(b.y+b.h,()=>Praca.block(g,px(b.x),py(b.y),b.w*sx,b.h*sy,s,t,r.theme))
 const ready=r.followers.length===r.pups.length
 const {goal,gx,gy}=rescueMarker(r,b)
 // A marca verde mostra o espaço protegido, sem agentes.
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#55ffa717';g.strokeStyle='#b2ffd27f';g.lineWidth=1.6*s;g.beginPath();g.ellipse(px(r.home.x),py(r.home.y),58*sx,58*sy,0,0,PI*2);g.fill();g.stroke();g.restore()
 if(ready)dot(r.home,mint,30+sin(t*6)*3)
 layer(r.home.y-3,()=>Socorro.house(g,px(r.home.x),py(r.home.y),s*.88,t))
 if(r.key){
  const k=r.key
  shadow(px(k.x),py(k.y),12*s,3*s)
  const target=py(k.y)-s*(12+sin(t*5)*3)
  icon('chave',px(k.x),target,31*s,20*s)
  icon('star',px(k.x)+s*15,target-8*s,8*s)
 }
 if(!r.key&&r.keyAt&&t-r.keyAt<.87){
   const [cx,cy]=A.maps[r.level][1][0]
   Socorro.crate(g,px(cx),py(cy),s*.92,t,min(1,(t-r.keyAt)*2.4))
 }
 for(const p of r.pups){
   const here=p.joined!==null,xx=px(p.x),yy=py(p.y)
   if(!here&&(!p.locked||!r.key))dot(p,gold,17+2*sin(t*5))
   layer(p.y,()=>{
    const caged=p.locked&&!!r.key
    shadow(xx,yy,15*s,3*s)
    g.save();g.translate(xx,yy)
    if(here&&r.dir>0)g.scale(-1,1)
    if(p.cat&&here&&r.moving)Pets.correrGato(g,0,0,.86*s,t)
    else if(p.cat)Pets.pet(g,0,0,here?.86*s:s,t,'cat',here)
    else Socorro.pup(g,0,caged?-3*s:0,here?.78*s:s,t,p.id,here?r.moving?'run':'safe':caged?'scared':Math.hypot(r.x-p.x,r.y-p.y)<62?'curious':'scared')
    g.restore()
    if(caged)Socorro.crate(g,xx,yy,.92*s,t,0)
    else if(here)icon('heart',xx,yy-28*s,8*s)
    else if(p!==goal)lettering('!',xx,yy-(33+sin(t*5)*2)*s,14*s,gold,3*s)
   })
 }
 for(const o of r.guards)layer(o.y,()=>{
   const xx=px(o.x),yy=py(o.y)
   dot(o,o.frozen?mint:'#ff3961',19)
   if(o.tell>0&&!o.frozen)dot(o,gold,35-16*min(1,o.tell))
   g.save();g.translate(xx,yy);if(o.dir>0)g.scale(-1,1)
   Captura.agente(g,0,0,s*.83,o.frozen?0:t,o.frozen?0:.13+o.tell*.87);g.restore()
   if(o.tell>0&&!o.frozen)lettering('!',xx,yy-44*s,14*s,pink)
   if(o.frozen)icon('star',xx,yy-41*s,12*s)
 })
 if(r.wave){
   g.save();g.globalAlpha=min(1,r.wave*3)
   dot(r,mint,12+(.48-r.wave)*148);dot(r,'#fffcdc',9+(.48-r.wave)*130);g.restore()
 }
 layer(r.y+.1,()=>{
  const xx=px(r.x),yy=py(r.y)
  shadow(xx,yy,19*s,3*s)
  g.save();g.translate(xx,yy);g.scale(r.dir,1)
  Pets.dog(g,0,0,.87*s,r.moving?t:.04,r.bump?'hurt':'run')
  g.restore()
  if(r.shield>.05)dot(r,mint,22)
  if(r.wave)bubble(r.chorus?'AU AU!':'AU!',xx,yy-48*s,mint,10*s)
 })
 sprites.sort((a,b)=>a.z-b.z).forEach(v=>v.fn())
 if(!r.ending&&!r.done){
  // Marca o destino do botão sem esconder a próxima escolha no celular.
  for(let i=0;i<4;i++){
   const n=(8-2*i)*s
   rect(gx-n-1.5*s,gy+(i*2-1.5)*s,2*n+3*s,5*s,dark)
  }
  for(let i=0;i<4;i++)rect(gx-(8-2*i)*s,gy+2*i*s,(16-4*i)*s,2.1*s,ready?mint:gold)
 }
 particles()
 const audience=portrait?H*.128:H*.066
 const helper=portrait?min(y-23*s,H*.205):H*.153
 const count=r.followers.length+'/'+r.pups.length
 lettering(count+' bichos',portrait?W*.3:W*.278,audience,portrait?12:10*unit,mint,3)
 lettering('Puçá '+r.catches+'/3',portrait?W*.7:W*.695,audience,portrait?12:10*unit,r.catches>1?pink:gold,3)
 ribbon(A.rescueGoal(r),W*.5,helper,portrait?12.8:11.8*unit,ready?mint:gold)
 if(r.chorus>.5&&(!r.ending||r.ending>1.42)){
  for(const p of r.followers)if(!p.cat)bubble('AU!',px(p.x),py(p.y)-38*s,mint,9*s)
 }
 if(r.done||r.ending>0&&r.ending<=1.42){
  const n=r.pups.length
  g.fillStyle='#12072899';g.fillRect(x,y,w,h)
  for(let i=0;i<n;i++){
   const xx=W*.5+(i-(n-1)/2)*51*s
   if(r.pups[i].cat)Pets.pet(g,xx,H*.54,s*1.27,t,'cat',r.won)
   else Socorro.pup(g,xx,H*.54,s*1.25,t,r.pups[i].id,r.won?'safe':'scared')
   if(r.won)icon('heart',xx,H*.54-43*s,13*s)
  }
  lettering(r.won?'TODOS A SALVO!':'Quase lá!',W*.5,H*.54+20*s,16*s,r.won?mint:gold,4)
 }
}
function pickDestination(e){
 const box=draw.getBoundingClientRect(),b=board()
 const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height
 const {gx,gy}=rescueMarker(game.special,b)
 if(Math.hypot(x-gx,y-gy-4*b.s)<18*b.s)A.guide(game.special)
 else A.route(game.special,(x-b.x)/b.sx,(y-b.y)/b.sy)
}

function extra(dir,choice){
 if(!active()||game.aim||game.encounter||game.lose||game.transition)return
 const a=game,r=a.run,d=a.special
 if(d){
  if(d.kind==='esgoto'){if(dir===0)jump();else shoot()}
  else if(d.kind==='bola'||d.kind==='encontro'){if(dir===0)jump();else shoot()}
  else if(d.kind!=='resgate')A.action(d,['kick','bite','fly'][dir+1],specialEvent)
  return
 }
 if(!dir)Rua.flip(r,C.jump,roadEvent)
 else if(!Rua.fire(r,a,dir,roadEvent,choice)&&!a.ammo)say('Recarregando...',.55)
}
function tackle(){
 if(active()&&!game.aim&&!game.special&&!game.encounter)Rua.rush(game.run,roadEvent)
}
function vanPos(){
 const a=game,r=a.run,p=A.camera(W,portrait,unit,r.boost,a.hearts,a.age)
 p.px-=min(1,r.stun*1.4,(2.85-r.stun)*6)*32*p.vs
 return p
}
function impactX(){return W*(portrait?.755:.708)}
function bikeX(e){
 const r=game.run,delta=e.time-r.t
 const free=d=>roadAnchor()+d*C.speed(r.id)*W
 if(r.charge?.e===e){
  const f=clamp((r.t-r.charge.start)/.27,0,1)
  return free(e.time-r.charge.start)*(1-f)+impactX()*f
 }
 return free(delta)
}
function roadEvent(key,o){
 const a=game,r=a.run
 if(a.drill&&(key==='crash'||['guard','stop','escape'].includes(key)))a.drill.n++
 const impact=(n,text)=>{
   const {x,y}=fireDest(o.enemy)
   firework(x,y,min(W,H)*.20,2);Som.play('pop')
   if(n){add(n);label(text,x,y-18*unit,gold,.73)}
 }
 switch(key){
  case 'launch':case 'reload':Som.play(key);break
  case 'run':Som.play('growl');break
  case 'spin':Som.play('jump');Som.play('swing');burst(X,Y-r.z*unit,6);break
  case 'van':impact(125,'+125');break
  case 'spark':impact(0);break
  case 'guard':runEvent('pass',o.enemy);impact(100,'PUÇÁ! +100');break
  case 'escape':runEvent('pass',o);break
  case 'stop':impact(125,'+125');break
  case 'wideShot':{
   const p=o.enemy?fireDest(o.enemy):{x:W-8*unit,y:Y-(o.z+18)*unit}
   firework(clamp(p.x,4*unit,W-4*unit),p.y,min(W,H)*.17,1);break
  }
  case 'dodge':{const p=fireDest(o);firework(p.x,p.y,min(W,H)*.17,1);if(!r.hurt&&!r.fall){add(75);label('+75',X,Y-(r.z+34)*unit,mint,.55)}break}
  case 'crash':
   add(275);label('+275',impactX(),Y-47*unit,gold,.86)
   Som.play('hit');burst(impactX(),Y-14*unit,15);a.shake=zoom.matches?0:.13;break
  case 'incoming':Som.play('launch');break
  case 'rage':{const p=fireDest(o);firework(p.x,p.y,min(W,H)*.20,2);Som.play('growl');a.shake=zoom.matches?0:.35;break}
 }
}
function fireDest(e){
 if(!e){
  const {vs,px}=vanPos()
  return {x:px+41*vs,y:Y-55*vs}
 }
 const dt=e.time-game.run.t
 if(e.type==='foguete'){
  const f=clamp(dt/2.0,0,1),base=roadAnchor()
  return {x:base+f*(W-base+18*unit)*(e.dive?.67:1),y:roadLaneY(e.lane)-(e.z+(e.dive?sin(PI*f*.56)*99:0))*unit}
 }
 return {x:world(e.time)+dt*.033*W,y:roadLaneY(e.lane)-34*unit}
}
function drawFire(r,py){
 const u=unit,t=game.age
 for(const e of r.rockets){
   if(e.done||e.time-r.t>2.08)continue
   const {x,y}=fireDest(e)
   if(e.dive){
    shadow(x,Y,11*u,3*u)
    for(let j=0;j<3;j++)rect(x+(j*4-6)*u,Y-2*u,2*u,2*u,pink)
   }
   g.save();g.translate(x,y)
   if(e.dive)g.rotate(-Math.atan2(174*u*cos(PI*.56*(e.time-r.t)/1.12),(W-X+18*u)*.67))
   for(let i=0;i<7;i++){
    rect((8+i*4)*u,(-2+sin(i*3+t*23)*2)*u,(6-i*.5)*u,(5-i*.52)*u,i%2?gold:pink)
   }
   g.rotate(-2.36);icon('rocket',0,0,21*u);g.restore()
   lettering('!',min(W-12*u,x),y-17*u,16*u,pink)
 }
 for(const q of r.shots){
   const f=clamp((r.t-q.start)/q.duration,0,1)
   const end=q.dir<0||q.enemy?fireDest(q.enemy):{x:W-8*u,y:roadLaneY(r.lane)-(q.z+18)*u}
   const pt=p=>({x:X+(end.x-X)*p+15*q.dir*u*(1-p),y:(roadLaneY(r.lane)-q.z*u)*(1-p)+end.y*p-u*15*sin(p*PI)})
   const curr=pt(f),past=pt(f-.05)
   for(let i=1;i<=6;i++){
    const v=pt(max(0,f-i*.043)),size=(5-i*.5)*u
    rect(v.x,v.y,size,size,i%2?white:mint)
   }
   g.save();g.translate(curr.x,curr.y);g.rotate(Math.atan2(curr.y-past.y,curr.x-past.x)+PI/4)
   icon('rocket',0,0,19*u);g.restore()
 }
 if(r.rage){
   const alpha=.1+(zoom.matches?0:.035*sin(t*9))
   rect(0,0,W,H,'rgba(216,10,32,'+alpha+')')
   cut(X-25*u,py-49*u,50*u,7*u,dark,1)
   rect(X-23*u,py-47*u,46*u*r.rage/2.55,3*u,pink)
   for(let i=0;i<3;i++)icon('star',X+18*u*cos(i*2.1+t*8),py-(55+4*sin(i*2.1+t*8))*u,9*u)
 }
}

function render(){
 const a=game,r=a.run,t=a.age,u=unit
 g.save()
 if(a.aim){renderAim();g.restore();return}
 if(a.shake>0)g.translate(round(sin(t*58)*a.shake*7),0)
 if(a.special){
  if(a.special.kind==='bola'||a.special.kind==='encontro')renderStory(a.special)
  else if(a.special.kind==='esgoto')Esgoto.draw(g,a.special,W,H,()=>sceneBack(3))
  else if(a.special.kind==='resgate')renderRescue(a.special)
  else renderFight(a.special)
  g.restore();return
 }
 X=clamp(roadAnchor()+W*((r.moveX||0)+Rua.drift(r)),W*.10,W*.88)
 if(r.charge){
   const q=r.t-r.charge.start
   X+=(impactX()-X-22*u)*(q<.27?q/.27:1-(q-.27)/.43)
 }
 street();sceneObjects()
 const dogFloor=roadLaneY(r.lane)
 shadow(X,dogFloor,21*u*(1-r.z/145),3*u)
 let py=dogFloor-r.z*u
 if(r.boost>0){
  for(let i=1;i<5;i++)rect(X-(27+sin(t*24+i)*6+i*5)*u,py-(4+i*6)*u,(8+i*2)*u,2*u,i%2?gold:mint)
  icon('star',X+26*u,py-36*u,12*u)
 }
 if(r.fall){
   const depth=sin(r.fall/.47*PI)
   py+=33*u*depth
   g.save();g.beginPath();g.rect(X-40*u,0,80*u,dogFloor+u);g.clip()
 }
 const hasNet=!r.stun&&r.events.some(e=>!e.struck&&e.type==='rede'&&abs(e.time-r.t)<.4)
 const dog=()=>{
  if(!r.hurt||r.hurt>.62||floor(t*12)%2===0||r.fall||a.lose){
   g.save();g.translate(X,py-17*u)
   if(r.spin)g.rotate((1-r.spin/r.spinTime)*PI*2)
   if(r.back||r.face===-1||r.rage&&sin(r.rage*13)<0)g.scale(-1,1)
   Pets.dog(g,0,17*u,u,t*(r.charge?2.2:r.boost?1.42:1+r.id*.03),r.hurt>.54||a.lose?'hurt':r.z>0?'jump':'run')
   g.restore()
  }
 }
 if(!a.lose&&!hasNet&&!r.fall){chase();dog()}
 else {dog();if(r.fall)g.restore();chase()}
 drawFire(r,py)
 if(r.shout>0)bubble('AU AU!',X+17*u,py-53*u,mint,11*u)
 if(a.encounter)renderEncounter(a.encounter)
 particles()
 if(a.transition){
   rect(0,0,W,H,'#1008329f')
   lettering('FASE CONCLUÍDA!',W*.5,H*.41,24*u,gold,5)
   if(r.progress>=C.missions[r.id].goal)icon('star',W*.5,H*.275,32*u)
   lettering('A seguir',W*.5,H*.52,13*u,white,3)
   lettering(stages[a.stage.id+1].name,W*.5,H*.59,18*u,mint,4)
 }
 g.restore()
}
$('audio').onclick=()=>{Som.unlock();setSound(!sound);Som.play('click')}
$('ajuda').onclick=$('guiaPausa').onclick=()=>{tap();showGuide()}
$('seguirCena').onclick=()=>{if(active())Mira.advance(game.aim)}
$('aceitarLuta').onclick=()=>chooseEncounter(true);$('fugirLuta').onclick=()=>chooseEncounter(false)
$('reverGuia').onclick=()=>{const key=game.tutor;home();showGuide(key)}
$('recorde').onclick=scores
$('fases').onclick=mapa
$('tuneis').onclick=()=>start(0,false,null,'esgoto')
$('pista').onclick=()=>start(0,false,null,'',true)
$('lutar').onclick=()=>choose('luta')
$('resgatar').onclick=()=>choose('resgate')
$('treino').onclick=()=>start(0,true)
for(const key of ['jogar','valendo'])$(key).onclick=()=>start()
$('reiniciar').onclick=restart
$('pausa').onclick=()=>pause();$('continuar').onclick=resume;$('fechar').onclick=closeDialog
$('desafiar').onclick=share
document.querySelectorAll('.casa').forEach(btn=>btn.onclick=()=>{tap();home()})
press('pulo',jump);press('lance',shoot)
const aimButton=$('lance')
aimButton.addEventListener('pointerdown',e=>{if(active()&&game.aim){game.aim.holdingButton=true;try{aimButton.setPointerCapture(e.pointerId)}catch{}}})
for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])aimButton.addEventListener(name,()=>{if(game?.aim)game.aim.holdingButton=false})
const joystick=$('direcional')
function joyPoint(e){const b=joystick.getBoundingClientRect(),radius=b.width*.5,rawX=(e.clientX-b.left-radius)/radius,rawY=(e.clientY-b.top-radius)/radius,n=Math.hypot(rawX,rawY),f=n<.17?0:1/max(1,n);joy.x=rawX*f;joy.y=rawY*f;$('polegar').style.transform='translate(calc(-50% + '+(joy.x*radius*.55)+'px),calc(-50% + '+(joy.y*radius*.55)+'px))'}
joystick.addEventListener('pointerdown',e=>{if(!active()||game.aim||game.special||game.encounter||joy.id!==null)return;e.preventDefault();joy.id=e.pointerId;joystick.setPointerCapture(e.pointerId);joyPoint(e)})
joystick.addEventListener('pointermove',e=>{if(joy.id===e.pointerId)joyPoint(e)})
for(const event of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(event,e=>{if(joy.id===e.pointerId)resetJoy()})
press('arrancada',tackle)
for(const [i,id] of ['tras','acrobacia','frente'].entries())press(id,()=>extra(i-1))
function look(e){
 const box=draw.getBoundingClientRect()
 Mira.point(game.aim,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
}
draw.addEventListener('pointerdown',e=>{
 if(!active()||e.button!==0)return
 const a=game
 if(a.encounter)return
 if(a.special){
  if(a.special.kind==='resgate'){
    if(pointer!==null)return
    pointer=e.pointerId;draw.setPointerCapture(e.pointerId);pickDestination(e)
  }else if(e.offsetX/scale<W/2)jump()
  else shoot()
 }else if(a.aim){
  if(a.aim.apology){Mira.advance(a.aim);return}
  if(pointer!==null)return
  pointer=e.pointerId;draw.setPointerCapture(e.pointerId);look(e);a.aim.holding=true;shoot()
 }else{
  const x=e.offsetX/scale,y=e.offsetY/scale,r=a.run,bike=Rua.moto(r)
  const {px,vs}=vanPos()
  if(bike&&abs(x-bikeX(bike))<38*unit&&abs(y-Y+32*unit)<34*unit){tackle();return}
  if(abs(x-px-17*vs)<78*vs&&y>Y-103*vs&&y<Y+14*unit){extra(-1);return}
  for(const e of [Rua.rocket(r),Rua.guard(r)]){
    if(!e)continue
    const dest=fireDest(e)
    if(abs(x-dest.x)<35*unit&&abs(y-dest.y)<40*unit){extra(1,e);return}
  }
  if(C.near(r)&&Math.abs(y-roadLaneY(r.lane))<45*unit&&x>X){shoot();return}
  if(pointer===null){pointer=e.pointerId;draw.setPointerCapture(e.pointerId);streetTarget(e)}
 }
})
draw.addEventListener('pointermove',e=>{
 if(active()&&game.special?.kind==='resgate'&&e.pointerId===pointer)pickDestination(e)
 if(active()&&game.aim&&(e.pointerId===pointer||e.pointerType==='mouse'&&pointer===null))look(e)
 if(active()&&!game.aim&&!game.special&&!game.encounter&&e.pointerId===pointer)streetTarget(e)
})
draw.addEventListener('pointerup',e=>{
 if(pointer!==e.pointerId)return
 pointer=null
 if(active()&&game.aim){look(e);game.aim.holding=false}
})
for(const event of ['pointercancel','lostpointercapture'])draw.addEventListener(event,e=>{if(pointer===e.pointerId){pointer=null;if(game?.aim)game.aim.holding=false}})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(dialog.open){
   if(panel==='instr')Guia.keydown(e)
   if(mode==='pausa'&&e.code==='KeyP'&&!e.repeat){e.preventDefault();resume()}
   return
 }
 if((e.code==='KeyH'||e.key==='?')&&!e.repeat){
   if(active())pause(true)
   if(mode==='inicio'||mode==='pausa'){e.preventDefault();showGuide()}
   return
 }
 if(active()){
  if((game.aim||game.special?.kind==='resgate'||!game.special&&!game.encounter)&&e.code.startsWith('Arrow')){e.preventDefault();held.add(e.code);return}
  if(game.encounter&&['KeyL','Enter','Space','KeyF','Escape'].includes(e.code)){if(e.code!=='Escape'){e.preventDefault();if(!e.repeat)chooseEncounter(e.code!=='KeyF');return}}
  if(game.aim&&e.code==='KeyF'){e.preventDefault();held.add('KeyF');if(!e.repeat)shoot();return}
  if(e.repeat)return
  if(['KeyA','KeyD','KeyR','KeyM'].includes(e.code)){
    e.preventDefault()
    if(e.code==='KeyM')tackle()
    else extra(({KeyA:-1,KeyD:1,KeyR:0})[e.code])
    return
  }
  if(['KeyP','Escape'].includes(e.code)){e.preventDefault();pause();return}
  if(['Space','KeyW','KeyZ'].includes(e.code)){e.preventDefault();game.aim?shoot():jump();return}
  if(['KeyF','KeyX','ArrowRight','Enter'].includes(e.code)){e.preventDefault();shoot()}
 }else if(mode==='inicio'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'&&['Enter','Space'].includes(e.code)){
  e.preventDefault();start()
 }
})
document.addEventListener('keyup',e=>held.delete(e.code))
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})
window.addEventListener('blur',()=>pause(true));window.addEventListener('resize',resize)
function animate(now){
 if(panel==='instr')Guia.draw(now)
 if(active()){
   pending+=min(.12,max(0,(now-last)/1000))
   while(pending>=1/120&&active()){update(1/120);pending-=1/120}
   if(active())hud()
   render()
 }
 last=now;requestAnimationFrame(animate)
}
completed=read('virada.fases',[]);if(!Array.isArray(completed))completed=[]
badges=read('virada.estrelas',[]);if(!Array.isArray(badges))badges=[]
practiceBest=read('virada.mira',0)
Icons.init();
Guia.init({tap,reduce:zoom,play:runGuide,atlas:id=>{
 const img=sheets[5]
 return id===8&&img.naturalWidth?[img,0,0,img.naturalWidth,img.naturalHeight]:atlas(stages[id]||stages[0])
}})
sheets.forEach(img=>img.addEventListener('load',Guia.refresh))
toggleBlood(false);marquee(titulo);setSound(sound);shine();home()
requestAnimationFrame(animate)
})()
