/* Quadros do caderno de habilidades. Reutilizam os sprites e os cenários da partida.
   O tempo é uma fração de ciclo. Nenhum quadro lê ou altera a sessão do jogador. */
const CenasGuia=(()=>{
'use strict'
const {round,sin,cos,PI,atan2}=Math
const ink='#190e33',white='#fffce3',gold='#ffe337',mint='#79ffd7',pink='#ff4261'
const places={mira:8,pulo:0,tiro:1,latido:0,moto:5,luta:0,defesa:7,resgate:4,esgoto:3}
function draw(g,key,frame,t=0,atlas){
 const k=frame,cycle=t*2*PI,pulse=sin(cycle),time=t*8/9+.062,hop=round(2*pulse),id=places[key]??0
 const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 const shadow=(x,y,w,h=4)=>{g.fillStyle='#1306268c';g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()}
 const icon=(type,x,y,w,h=w)=>g.drawImage(Icons.data[type],round(x-w/2),round(y-h/2),w,h)
 function line(color,pts,w=3,dots=[]){
   g.beginPath();g.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)g.lineTo(...pts[i])
   g.setLineDash(dots)
   for(const [c,width] of [[ink,w+3],[color,w]]){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
   g.setLineDash([])
 }
 function arc(cx,cy,r,begin,end,c=mint,width=3){
   g.beginPath();g.arc(cx,cy,r,begin,end)
   for(const [color,size] of [[ink,width+2],[c,width]]){g.strokeStyle=color;g.lineWidth=size;g.stroke()}
 }
 function tip(x,y,a,c){
   g.save();g.translate(x,y);g.rotate(a)
   line(c,[[-7,-7],[0,0],[-7,7]],4);g.restore()
 }
 function arrow(x,y,b,h,c=mint){
   line(c,[[x,y],[b,h]],3,[4,6])
   tip(b,h,atan2(h-y,b-x),c)
 }
 function voice(x,y){
   for(let j=0;j<3;j++)arc(x,y,9+j*9+hop,-.7,.7,j===1?white:mint,3)
 }
 function target(x,y,r,c){
   for(let i=0;i<4;i++){
     const a=i*PI*.5
     arc(x,y,r,a+.22,a+PI/2-.22,c,2)
     line(c,[[x+(r-3)*cos(a),y+(r-3)*sin(a)],[x+(r+5)*cos(a),y+(r+5)*sin(a)]],2)
   }
   block(x-3,y-3,6,6,ink);block(x-1,y-1,3,3,c)
 }
 function burst(x,y,r=15){
   g.save();g.translate(x,y)
   for(let i=0;i<10;i++){
     g.rotate(.2*PI)
     block(5,-2,r-4+(i%2?hop:-hop),4,ink)
     block(5,-1,r-5+(i%2?hop:-hop),2,i%2?gold:white)
   }
   g.restore();icon('star',x,y,15)
 }
 function shot(x,y,a=0,c=mint,s=23){
   g.save();g.translate(x,y);g.rotate(a)
   for(let i=0;i<6;i++)block(-11-5*i,-2+round(sin(i*2+cycle)),6,4-i*.4,i%2?white:c)
   g.rotate(PI/4);icon('rocket',0,0,s);g.restore()
 }
 function dog(x,y,s=1.45,pose='run',rev=false){
   g.save();g.translate(x,y);if(rev)g.scale(-1,1)
   Pets.dog(g,0,0,s,time,pose);g.restore()
 }
 function pavement(){
   block(0,76,216,5,ink);block(0,76,216,2,'#ebaf91');block(0,81,216,41,'#594074')
   block(0,99,216,23,'#453261')
   for(let j=0;j<5;j++){block(48*j-9,113,25,3,'#bea7ad');block(48*j,80,2,4,'#483565')}
 }
 g.save();g.beginPath();g.rect(0,0,216,122);g.clip()
 g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=false
 block(0,0,216,122,'#382461')
 const scene=atlas?.(id)
 if(scene)g.drawImage(...scene,0,0,216,122)
 block(0,0,216,122,id===8?'#29072d49':'#150b38a0')
 if(['pulo','tiro','latido','moto'].includes(key))pavement()
 switch(key){
 case 'mira':{
   const x=k===2?131:114,y=106,s=k===2?.72:.89
   shadow(x,y,71)
   Boteco.mesa(g,x,y,s,time,k===2?.39+.022*pulse:-1,0)
   if(k===2){
     shadow(38,113,26);dog(38,113,1.25)
     icon('heart',37,46+hop,22)
     for(const side of [-1,1])arrow(x+side*48,79,x+side*48,61+hop,gold)
   }else{
     if(k===1)Boteco.canhao(g,58,125,.53,time,.68,.93)
     if(!k){
       arrow(13,100,85,68)
       target(x,59,17+hop,gold)
     }else{
       shot(94+hop,79-hop,-.91,mint,21);burst(x,58,21)
     }
   }
   break
 }
 case 'pulo':{
   Perigos.draw(g,'bueiro',k===2?104:153,101,1.94,time,1)
   if(!k){
     shadow(55,102,33);dog(55,101,1.66);arrow(151,40,151,69+hop,gold)
   }else if(k===1){
     shadow(91,103,17);dog(88,66+hop,1.43,'jump')
     arrow(48,99,68,69+hop);arrow(129,53,168,28+hop)
   }else{
     g.save();g.translate(105,45);g.rotate(PI+.36+.26*pulse);dog(0,21,1.32,'jump');g.restore()
     const end=PI*.8
     arc(105,46,40,PI*1.13,end,mint,3);tip(105+40*cos(end),46+40*sin(end),end+PI*.5,mint)
     arrow(164,44,191,75,gold)
   }
   break
 }
 case 'tiro':{
   if(!k){
     shadow(52,103,46);Captura.van(g,51,104,.91,time,0)
     shadow(179,104,28);dog(179,104,1.19,'run',true)
     shot(131-hop,61,-2.55)
     arrow(147,27,106,27,gold)
   }else{
     shadow(47,103,31);dog(47,102,1.45)
     if(k===1){
       shadow(165,103,30);Captura.agente(g,157,103,1.64,time,.08)
       shot(109+hop,65,-.25);arrow(68,26,120,26)
     }else{
       shot(116+hop,70);shot(167-hop,70,PI,pink);burst(142,70,20)
       arrow(98,31,124,31);arrow(184,31,158,31,gold)
     }
   }
   break
 }
 case 'latido':{
   if(!k){
     block(0,0,216,122,'#db123347')
     shadow(108,104,37);dog(108+hop,103,1.68,'hurt',true)
     for(let i=0;i<3;i++)icon('star',108+36*cos(cycle+i*2.094),23+9*sin(cycle+i*2.094),16)
     arrow(67,60,24,60,pink);arrow(151,60,194,60,pink)
   }else if(k===1){
     shadow(48,104,31);dog(48,103,1.54);voice(85,68)
     shadow(162,105,24);Pets.pet(g,162,104,1.88,time,'cat',false)
     icon('heart',162,38+hop,18)
   }else{
     Socorro.house(g,159,101,1.54,time)
     shadow(68,104,27)
     g.save();g.translate(67+hop,104);g.scale(-1,1);Pets.correrGato(g,0,0,1.69,time);g.restore()
     arrow(47,43,99,43);icon('heart',159,53+hop,16)
   }
   break
 }
 case 'moto':{
   shadow(51,104,30)
   if(k<2){
     shadow(161,99,39);Vila.moto(g,161,98,1.57,time)
     if(k===1){
       for(let i=0;i<4;i++)block(3,67+i*7,34+hop+i,3,i%2?mint:gold)
       voice(86,62);icon('star',46,29+hop,18)
     }else arrow(70,40,105,40,gold)
     dog(51,103,1.44)
   }else{
     dog(55,103,1.45);Vila.tombo(g,116,102,1.23,time,.475+.046*pulse)
     burst(92,83,15)
   }
   break
 }
 case 'luta':case 'defesa':{
   const defend=key==='defesa',pose=(defend?['bark','punch','fly']:['bite','kick','fly'])[k]
   const sc=pose==='bark'?1.12:1.24,y=108
   const gap=({bite:57,kick:48,fly:49,bark:113,punch:56})[pose]
   const sx=108-.5*gap*sc,ox=108+.5*gap*sc
   for(let i=0;i<3;i++){
    block(0,24+i*19,216,6,ink);block(0,25+i*19,216,3,[pink,white,'#44caf8'][i])
   }
   block(0,86,216,36,defend?'#9e3555':'#266888');block(0,87,216,2,white)
   block(0,116,216,6,'#221443');block(0,116,216,2,gold)
   shadow(sx,y,28);shadow(ox,y,28)
   Ringue.foe(g,ox,y,sc,time,defend?'festeiro':'agente',pose==='bark'?'windup':'hurt',.07,0)
   Ringue.dog(g,sx,y,sc,time,pose,.47+.025*pulse)
   if(pose==='bark'){
    voice(sx+19*sc,65);shot(123+hop,53,-.45,gold,20)
   }else{
    const y0=y-sc*({bite:13,kick:28,fly:44,punch:39})[pose]
    burst(ox-11*sc,y0,14)
    if(defend&&k===2)for(let j=0;j<3;j++)icon('star',76+j*23,16+hop-(j%2)*5,15)
   }
   break
 }
 case 'resgate':{
   Praca.ground(g,0,1,216,121,1,time,0)
   block(0,0,216,122,'#34113936')
   if(!k){
     shadow(46,91,30);dog(45,91,1.29)
     icon('chave',104,61+hop,42,27);arrow(104,18,104,36+hop,gold)
     Socorro.pup(g,165,90,1.23,time,1,'scared');Socorro.crate(g,165,94,1.34,time,0)
   }else if(k===1){
     g.save();g.translate(37,91);g.scale(-1,1);Pets.correrGato(g,0,0,1.27,time)
     Socorro.pup(g,-56,1,1.34,time,0,'run');g.restore()
     shadow(164,93,30);dog(164,93,1.42)
     icon('heart',39,44+hop,16);icon('heart',96,37-hop,16)
   }else{
     Socorro.house(g,168,88,1.26,time)
     shadow(135,99,17);Captura.agente(g,120,100,1.2,time,.05)
     shadow(47,100,28);dog(45,100,1.3);voice(78,68)
     icon('star',136,30+hop,16);icon('heart',172,49-hop,13)
   }
   break
 }
 case 'esgoto':{
   // Recorte do cenário original abaixo do painel de instruções.
   const d=Esgoto.start(0)
   d.t=2+time;d.z=0;d.pipes=[];d.rats=[];d.gaps=[];d.prizes=[]
   if(k===0){
     d.x=2.82;d.gaps=[{x:3.1,w:.33}];d.z=46+hop
   }else if(k===1){
     d.x=1;d.rats=[{x:1.79}];d.shots=[{x:1.43+hop/110,z:16}]
   }else{
     d.x=11.61;d.opening=.52+.05*pulse;d.locks=0
   }
   g.save();g.translate(k?-55:-25,-104)
   Esgoto.draw(g,d,340,271);g.restore()
   if(!k)arrow(118,36,161,64)
   else if(k===1)arrow(157,29,157,53+hop,gold)
   else arrow(187,66,187,26+hop)
   break
 }
 }
 g.restore()
}
return {draw}
})()
