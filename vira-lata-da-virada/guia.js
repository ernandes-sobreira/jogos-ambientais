/* Guia de habilidades em três quadros. O guia usa seu próprio relógio, sem avançar a partida. */
const Guia=(()=>{
'use strict'
const lessons=[
 ['mira','Mira na calçada','mirar','Na última fase, apague os fogos das três mesas.',[
  ['MIRAR','Setas','Toque e arraste a mira; mantenha pressionado para disparar sem parar.'],
  ['SOLTAR','F','Munição infinita. Só o balde marcado dá pontos e bônus de precisão.'],
  ['SEGUIR','F','A turma cai das cadeiras. Continue atirando ou toque SEGUIR; sem áudio.']]],
 ['pulo','Salto e mortal','jump','Na corrida, cumpra a missão da fase para ganhar uma estrela e 500 pontos.',[
  ['ATENÇÃO','','Use o direcional ou arraste na rua: desvie para cima, baixo, frente ou trás.'],
  ['PULAR','Espaço','Pule antes da borda. Toque de novo no ar para subir mais.'],
  ['MORTAL','R','Use o mortal para passar por cima de obstáculos altos.']]],
 ['tiro','Disparos na corrida','rocket','Você também pode tocar no alvo. Pegue foguetes para repor a munição.',[
  ['ATRÁS','A','Acerte o agente da van para deter a rede.'],
  ['FRENTE','D','Afaste o homem com o puçá antes que ele chegue.'],
  ['FRENTE','D','Intercepte o rojão antes que ele atinja o Caramelo.']]],
 ['latido','O poder do latido','paw','LATIR chuta bolas comuns. Bola vermelha com X tira uma vida! Pule ou desvie. No campinho, use CORRER e PULAR.',[
  ['RAIVA','','Se um rojão te atingir, a mira se inverte. Use LATIR para se acalmar.'],
  ['LATIR','F','Espere o gato chegar perto e dê um latido.'],
  ['RESGATE','','O gato corre para casa. O coração confirma o resgate.']]],
 ['moto','Perseguição de moto','moto','Escolha uma ação a cada moto. No treino, tente uma opção em cada encontro.',[
  ['APROXIMAR','','Espere a moto aparecer e escolha entre turbo e arrancada.'],
  ['LATIR','F','Use LATIR perto da moto para ganhar velocidade e proteção.'],
  ['DERRUBAR','M','Toque na moto ou em DERRUBAR MOTO para alcançá-la.']]],
 ['luta','Guarda e golpes','luva','Veja o adversário na rua e escolha LUTAR ou FUGIR. A luta acontece no mesmo local. Espere a voadeira recarregar para repetir.',[
  ['MORDIDA','R','Morda a canela para abrir a guarda do rival.'],
  ['CHUTE','A','Chute enquanto a guarda estiver aberta.'],
  ['VOADEIRA','D','Com a guarda aberta, salte e acerte um golpe forte.']]],
 ['defesa','Defesa e combo','escudo','O latido também bloqueia o puçá. A barra no botão mostra a recarga.',[
  ['LATIR','F','Use LATIR quando o foguete vier para devolvê-lo.'],
  ['SOCO','Espaço','Aproveite a abertura para acertar um soco.'],
  ['COMBO','','Emende outro soco ou chute antes que o rival se defenda.']]],
 ['resgate','Escolta até o abrigo','casinha','Encostou no agente, ele te pega! Use LATIR antes do contato. Três capturas encerram o resgate. Na campanha, resgate sem captura vale uma vida.',[
  ['BUSCAR','Espaço','Toque na chave ou use BUSCAR para abrir a gaiola.'],
  ['REUNIR','Setas','Toque em cada bicho ou use BUSCAR de novo. Siga a seta amarela.'],
  ['ABRIGO','Espaço','Com todos juntos, toque em ABRIGO. A zona da casinha é segura, sem agentes.']]],
 ['esgoto','Fuga do esgoto','bueiro','Caiu no bueiro? Encontre a escada em 16 segundos para voltar à rua sem perder vida.',[
  ['PULAR','Espaço','Salte sobre os buracos e os canos. Dois toques dão um mortal.'],
  ['ATIRAR','F','Dispare contra os ratos que vêm pelo túnel.'],
  ['ATIRAR','F','Ao chegar à comporta, atire até ela abrir. A subida é automática.']]]
]
const $=id=>document.getElementById(id)
let idx=0,lastPaint=-1,openedAt=0,config=null,slots=[],cards=[],paintAll=true,prior=-1
function badge(icon){
 if(!['escudo','bueiro','moto'].includes(icon)){
  const img=new Image();img.alt='';Icons.put(img,icon);return img
 }
 const cv=document.createElement('canvas');cv.width=64;cv.height=56
 const g=cv.getContext('2d');g.imageSmoothingEnabled=false
 if(icon==='moto')Vila.moto(g,32,51,1,.25)
 if(icon==='bueiro'){
  // Escada dourada e seta da saída, como no quadro da comporta.
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const ink='#180f3a'
  for(const y of [9,23,37]){
   box(14,y,36,11,ink);box(14,y+2,36,6,'#e78235');box(14,y+2,36,3,'#ffd257')
  }
  for(const x of [9,47]){
   box(x-3,1,14,54,ink);box(x,4,8,48,'#e77c20');box(x,4,4,48,'#ffdd63')
  }
  for(const edge of [true,false]){
   const d=edge?3:0,c=edge?ink:'#56ffdb'
   box(29-d,22-d,6+2*d,17+2*d,c)
   for(let i=0;i<4;i++)for(const side of [-1,1])box(29+3*i*side-d,16+3*i-d,6+2*d,6+2*d,c)
  }
 }
 if(icon==='escudo'){
  const rows=['...22222...','.221111122.','21222222212','21222322212','21223332212','21233333212','21223332212','.212232212.','.212222212.','..2111112..','...21112...','....222....']
  rows.forEach((row,y)=>[...row].forEach((n,x)=>{if(n!=='.'){g.fillStyle=['','#68feeb','#2463ba','#fff77b'][+n];g.fillRect(10+x*4,4+y*4,4,4)}}))
 }
 return cv
}
function init(c){
 config=c
 slots=lessons.map(([key,name,icon],i)=>{
  const b=document.createElement('button')
  b.title=name;b.setAttribute('aria-label',name);b.append(badge(icon))
  b.onclick=()=>{c.tap();select(i)}
  $('habilidades').append(b);return b
 })
 cards=[0,1,2].map(i=>{
  const item=document.createElement('div'),cv=document.createElement('canvas')
  cv.width=432;cv.height=244;cv.setAttribute('aria-hidden','true')
  const ctx=cv.getContext('2d');ctx.scale(2,2);ctx.imageSmoothingEnabled=false
  item.className='gFrame'
  item.innerHTML='<div class="gTexto"><div class="gLinha"><b>'+(i+1)+'</b><strong></strong><kbd></kbd></div><span></span></div>'
  item.prepend(cv);$('quadros').append(item)
  return {item,ctx,cmd:item.querySelector('strong'),kbd:item.querySelector('kbd'),text:item.querySelector('span')}
 })
 $('guiaPrev').onclick=()=>turn(-1);$('guiaNext').onclick=()=>turn(1)
 $('entendi').onclick=()=>config.play(lessons[idx][0])
}
function turn(n){config.tap();select(idx+n)}
function select(i){
 idx=(i+lessons.length)%lessons.length
 const [key,name,icon,hint,parts]=lessons[idx]
 $('guiaNumero').textContent=String(idx+1).padStart(2,'0')+' / '+String(lessons.length).padStart(2,'0')
 $('guiaNome').textContent=name
 $('guiaDica').textContent=hint
 slots.forEach((el,j)=>{el.setAttribute('aria-pressed',String(idx===j));el.tabIndex=j===idx?0:-1})
 const bar=$('habilidades'),el=slots[idx]
 bar.scrollLeft=el.offsetLeft-(bar.clientWidth-el.clientWidth)/2
 cards.forEach(({item,cmd,kbd,text},j)=>{
   const [action,hotkey,phrase]=parts[j]
   cmd.textContent=action;kbd.textContent=hotkey;kbd.hidden=!hotkey;text.textContent=phrase
   item.classList.remove('emFoco')
 })
 openedAt=performance.now();lastPaint=-1;paintAll=true;prior=-1;draw(openedAt)
}
function show(key,paused){
 $('entendi').textContent=paused?'CONTINUAR':'PRATICAR'
 select(Math.max(0,lessons.findIndex(l=>l[0]===key)))
}
function draw(now){
 if(!config)return
 const still=config.reduce.matches
 if(!paintAll&&(still||now-lastPaint<70))return
 lastPaint=now
 const phase=Math.max(0,now-openedAt)/1950,frame=still?-1:Math.floor(phase)%3
 const [key]=lessons[idx]
 for(const [i,{item,ctx}] of cards.entries()){
   if(paintAll||prior!==frame)item.classList.toggle('emFoco',frame===i)
   if(!paintAll&&i!==frame&&i!==prior)continue
   ctx.clearRect(0,0,216,122)
   CenasGuia.draw(ctx,key,i,i===frame?phase%1:.23,config.atlas)
 }
 prior=frame;paintAll=false
}
function keydown(e){
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
  e.preventDefault();turn(e.code==='ArrowRight'?1:-1)
  if(slots.includes(document.activeElement))slots[idx].focus({preventScroll:true})
 }
}
return {init,show,draw,keydown,refresh:()=>{paintAll=true}}
})()
