/* A travessia é medida em segundos de corrida, sem depender do tamanho da tela.
   O relógio continua durante as quedas e quando a comporta impede o avanço. */
const Esgoto=(()=>{
'use strict'
const {abs,sin,cos,PI,min,max,round,floor}=Math
const clamp=(x,l=0,h=1)=>max(l,min(h,x))
const end=12.62,gate=12,rail=11.46,wait=.53
function start(level=0){
 const hard=level>=4,big=level>=6
 const enemies=hard?[1.62,4.48,6.91,9.5,10.8]:[1.78,4.61,6.93,9.82]
 return {kind:'esgoto',level,hard,t:0,left:16,duration:16,x:0,z:91,v:0,jumps:0,turn:0,
   hp:3,hurt:0,fall:0,delay:0,opening:0,locks:big?3:2,climb:0,
   done:false,won:false,ending:0,flash:'',until:0,
   gaps:[{x:3.1,w:hard?.38:.33},{x:8.32,w:hard?.41:.36}],
   pipes:[{x:5.76,h:hard?30:23},...(big?[{x:10.19,h:21}]:[])],
   rats:enemies.map((x,i)=>({x,i})),prizes:[3.08,5.76,8.3].map(x=>({x,z:73})),shots:[],fx:[]}
}
function jump(d,emit){
 if(d.done||d.ending||d.climb||d.fall||d.t<wait||d.jumps>=2)return false
 d.v=d.jumps?216:275;d.jumps++
 if(d.jumps===2)d.turn=.51
 d.z=max(.1,d.z)
 emit('jump');return true
}
function fire(d,emit){
 if(d.done||d.ending||d.climb||d.fall||d.delay>0||d.t<.16)return false
 d.shots.push({x:d.x+.16,z:d.z+18,age:0})
 d.delay=.29;emit('launch');return true
}
const say=(d,word,time)=>{d.flash=word;d.until=d.t+time}
const spark=(d,x,z,color,firework=false)=>d.fx.push({x,z,color,age:0,firework})
const ratZ=(r,x)=>max(0,1-((r.x-x-.17)/.34)**2)*19
function finish(d,won,emit){
 d.won=won;d.ending=1.3;emit(won?'win':'lost')
}
function hit(d,fall,emit){
 if(d.hurt||d.ending)return
 d.hurt=1.06;d.hp--;emit('hit')
 if(fall){d.fall=.44;d.z=0;d.v=0;d.turn=0;d.jumps=0;spark(d,d.x,0,'#94ff65')}
 say(d,fall?'Caiu na água!':'Ai, caramelo!',.48)
 if(!d.hp)finish(d,false,emit)
}
function step(d,dt,emit){
 if(d.done)return
 d.t+=dt
 d.fx=d.fx.filter(f=>(f.age+=dt)<(f.firework?1.8:.46))
 if(d.ending){
  d.ending=max(0,d.ending-dt)
  if(!d.ending){d.done=true;emit('end')}
  return
 }
 d.left=max(0,d.left-dt)
 if(!d.left){finish(d,false,emit);return}
 if(d.climb){
  d.climb=min(1,d.climb+dt/.86)
  if(d.climb>=1)finish(d,true,emit)
  return
 }
 for(const k of ['delay','hurt','turn','fall'])d[k]=max(0,d[k]-dt)
 if(!d.locks)d.opening=min(1,d.opening+dt*3.2)
 if(d.t>wait)d.x=min(d.opening<.88?rail:end,d.x+dt)
 if(d.x>=end){
  d.climb=.001;d.z=d.turn=0
  d.shots=[];emit('collect');return
 }
 if(d.z>0){
  d.v-=610*dt
  d.z=clamp(d.z+d.v*dt,0,100)
  if(d.z>=100)d.v=0
  if(!d.z){d.v=0;d.jumps=0;d.turn=0}
 }
 const shots=[]
 for(const s of d.shots){
  s.age+=dt;s.x+=dt*3.4
  const r=d.rats.find(r=>!r.dead&&abs(s.x-r.x)<.13&&abs(s.z-ratZ(r,d.x)-12)<21)
  if(r){
   r.dead=true;spark(d,r.x,s.z,'#ffde47',true);emit('pop');continue
  }
  if(d.locks&&s.x>=gate-.06&&s.z<92){
   if(d.x>gate-1.68){
    d.locks--;spark(d,gate,s.z,'#71f7ff',true);emit('pop')
    if(!d.locks){say(d,'Comporta aberta!',.96);emit('collect')}
   }
   continue
  }
  if(s.age<.66)shots.push(s)
  else spark(d,s.x,s.z,'#ffde47',true)
 }
 d.shots=shots
 for(const p of d.prizes){
  if(!p.done&&abs(d.x-p.x)<.136&&abs(d.z+17-p.z)<24){
   p.done=true;spark(d,p.x,p.z,'#fff497');emit('collect')
  }
 }
 if(d.hurt)return
 for(const p of d.gaps){
  const dif=d.x-p.x
  if(abs(dif)<p.w&&d.z>7)p.jumped=true
  if(!p.done&&dif>=-p.w+.125){
   p.done=true
   if(!p.jumped){hit(d,true,emit);return}
  }
 }
 for(const p of d.pipes)if(!p.done&&abs(d.x-p.x)<.094&&d.z<p.h){
  p.done=true;hit(d,false,emit);return
 }
 for(const r of d.rats)if(!r.dead&&abs(r.x-d.x)<.125&&d.z<ratZ(r,d.x)+17){
  r.dead=true;hit(d,false,emit);return
 }
}
function hint(d){
 if(d.won)return 'De volta à rua!'
 if(d.ending||d.done)return d.left?'Sem fôlego!':'Tempo esgotado!'
 if(d.climb)return 'Subindo a escada!'
 if(d.until>d.t)return d.flash
 if(!d.locks)return 'Rumo à saída!'
 if(d.x>gate-1.68)return 'Atire na comporta! '+d.locks+'x'
 if(d.x<.71)return 'Escape do esgoto!'
 if(d.gaps.some(p=>p.x-d.x<1.05&&p.x-d.x>-.08))return 'Pule na plataforma!'
 if(d.pipes.some(p=>p.x-d.x<.94&&p.x-d.x>-.08))return 'Pule o cano!'
 if(d.rats.some(r=>!r.dead&&r.x>d.x&&r.x<d.x+1.09))return 'Rato! Atire ou pule!'
 return 'Dois toques dão mortal!'
}
const K='#130f2b',D='#302347',N='#074752',T='#128389',F='#70d8cd',W='#fffbe2',Y='#ffdc49',O='#e37a24',R='#f54d5d',B='#a74837',L='#a9ff68',J='#69eaff'
function draw(g,d,Wd,H,background){
 g.save()
 if(background)background()
 const wide=Wd>H,scale=min(H/271,Wd/277,1.55)
 const w=Wd/scale,h=H/scale,t=d.t,x=d.x,y=round(h*(wide?.729:.715))
 const speed=clamp(w*.405,141,228)
 const hero=w*(wide?.295:.261),loc=n=>round(hero+(n-x)*speed)
 const camera=round(x*speed),water=y+20
 g.scale(scale,scale);g.imageSmoothingEnabled=false;g.lineJoin='round'
 function bx(c,X,Y,w=1,h=1){
  g.fillStyle=c;g.fillRect(round(X),round(Y),round(w),round(h))
 }
 function cut(c,X,Y,w,h,r=2){
  bx(c,X+r,Y,w-r*2,h);bx(c,X,Y+r,w,h-r*2)
 }
 function text(s,X,Y,sz,c=W){
  g.font=sz+'px Virada, monospace'
  g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle=K;g.fillStyle=c
  g.strokeText(s,X,Y);g.fillText(s,X,Y)
 }
 function glow(X,Y,v,c){
  const a=g.createRadialGradient(X,Y,1,X,Y,v)
  a.addColorStop(0,c);a.addColorStop(1,'#14365100')
  bx(a,X-v,Y-v,v*2,v*2)
 }
 function bolt(X,Y){
  cut(K,X-2,Y-2,5,5,1);bx('#73809a',X-1,Y-1,3,3);bx(W,X-1,Y-1,2)
 }
 function star(X,Y,c){
  bx(c,X,Y-4,1,9);bx(c,X-4,Y,9);bx(W,X-1,Y-1,3,3)
 }
 function strip(X,Y,width){
  bx(K,X,Y,width,6)
  for(let i=0;i<width-5;i+=9)for(let j=0;j<4;j++)bx(Yc,X+1+i+j,Y+4-j,4)
 }
 const Yc=Y
 bx('#08253732',0,0,w,h)
 // Dutos suspensos, água escorrendo e arandelas.
 const ceiling=round(y-min(150,h*.524))
 for(let j=-1;j<(w/158)+2;j++){
  const a=round(j*158-camera*.45%158),b=ceiling
  bx(K,a,b,159,13);bx(N,a,b+1,159,10);bx(T,a,b+2,159,6);bx(F,a,b+2,159)
  cut(K,a+27,b-3,13,19);bx(T,a+29,b-1,9,14);bx(F,a+30,b,7,2);bolt(a+33,b+6)
  for(let l=0;l<3;l++){
   const o=((t*.95+j*.39+l*.31+2)%1)
   bx('#62eac8ad',a+29+l*4,b+15+o*o*136,1.4,1+o*4)
  }
  const cx=a+103
  bx(K,cx-2,b+12,4,13);cut(K,cx-10,b+21,21,7)
  cut(B,cx-8,b+22,17,4,1);bx(O,cx-6,b+22,12,1)
  cut(K,cx-6,b+27,13,11);bx(Y,cx-4,b+27,9,8);bx(W,cx-3,b+28,6,5)
  glow(cx,b+34,32+sin(7*t+j)*2,'#ffe17a85')
 }
 // Galeria inferior de água e resíduos.
 const pool=g.createLinearGradient(0,water,0,h)
 pool.addColorStop(0,'#4e9d55');pool.addColorStop(.38,'#236344');pool.addColorStop(1,'#082738')
 bx(pool,0,water,w,h-water+1)
 for(let n=0;n<w+12;n+=7){
  const rise=round(1.7*sin((n+camera)*.15+t*5)),Y0=water+rise
  bx('#427e3b',n,Y0,8,5);bx('#98e34e',n,Y0,8,2)
  if(n%4===0)bx('#d7ff93',n,Y0,6,1)
 }
 for(let n=0;n<80;n++){
  const a=((n*43-camera*.7+n*n*73)%(w+28)+w+28)%(w+28)-14
  const b=water+5+(n*29%(h-water-6))+sin(n+t*4)
  bx(n%3?'#97d95575':'#14343093',a,b,5+n%13,1+n%2)
  if(n%7===0){cut('#caff86ac',a,b,6,5,1);bx('#519855',a+1,b+1,3,3);bx(W,a+1,b+1)}
 }
 // Escada e poço de saída.
 const ladder=loc(end)
 if(ladder<w+53){
  const top=y-119
  bx('#74ffe32a',ladder-23,top,46,120);glow(ladder,top,59,'#96ffe79c')
  for(const e of [-17,14]){
   bx(K,ladder+e-2,top,7,121);bx(O,ladder+e,top,4,120);bx(Y,ladder+e,top,2,118)
  }
  for(let n=0;n<=9;n++){
   const r=y-9-n*11
   bx(K,ladder-14,r,28,5);bx(O,ladder-14,r+1,28,3);bx(Y,ladder-14,r+1,28)
  }
  cut(K,ladder-30,top-10,60,19);cut('#148773',ladder-28,top-8,56,15)
  text('SAÍDA',ladder,top,11,W)
 }
 function deck(a,b){
  if(a>w||b<0)return
  const from=max(-6,a),to=min(w+6,b),width=to-from
  bx(K,from,y,width,19);bx('#283150',from,y+2,width,15)
  bx('#889bb0',from,y+1,width,4);bx('#f4d6b6',from,y+1,width,1)
  bx('#59688a',from,y+6,width,2)
  for(let i=-(camera%29);i<w+30;i+=29){
   if(i<from||i+27>=to)continue
   bx(K,i,y+1,1,15);bx('#44577c',i+3,y+10,22,4)
   bolt(i+6,y+11);bolt(i+20,y+11)
   if(i%3===0){bx(K,i-1,y+17,13,7);bx('#666d83',i+1,y+17,9,6)}
  }
 }
 let startX=-12
 for(const p of d.gaps){
  const a=loc(p.x-p.w),b=loc(p.x+p.w)
  deck(startX,a);startX=b
  if(a>w+20||b<0)continue
  strip(a-28,y-3,28);strip(b,y-3,28)
  const at=loc(p.x+.055*sin(t*3)),by=y+round(7*sin(t*3+p.x)),size=round((b-a)*.63)
  bx(K,at-size*.5,by+3,size,11);bx(B,at-size*.5+2,by+5,size-4,7)
  bx(O,at-size*.5+1,by+5,size-2,3);bx(Y,at-size*.5+2,by+5,size-4)
  for(let k=-1;k<=1;k++)bolt(at+size*.31*k,by+9)
  cut(K,at-size*.5-3,by,size+6,6);bx('#a5ccc8',at-size*.5-1,by+1,size+2,3)
  for(let k=-1;k<=1;k++)bx(W,at+k*size*.33-4,by+1,10)
 }
 deck(startX,w+12)
 for(const p of d.pipes){
  const a=loc(p.x),b=y-p.h
  if(a<-23||a>w+23)continue
  cut(K,a-12,b,24,p.h+1);bx(B,a-10,b+3,20,p.h-4);bx(O,a-9,b+2,12,p.h-3);bx(Y,a-6,b+3,3,p.h-5)
  cut(K,a-16,b-2,32,11);cut('#b0442a',a-14,b,28,7)
  bx(O,a-12,b,24,2);bolt(a-10,b+3);bolt(a+10,b+3)
  text('!',a,b-12,15,Y)
 }
 const gx=loc(gate),gy=y-99*d.opening
 if(gx<w+40&&gx>-36){
  bx('#0823333a',gx-12,y-108,24,107);bx('#47a9a570',gx-10,y-104,2,102)
  for(let n=0;n<7;n++){
   const gy0=gy-n*13-13
   if(gy0<y-101)continue
   bx(K,gx-15,gy0,30,14);bx('#575772',gx-13,gy0+1,26,11);bx('#b5c0d1',gx-13,gy0+1,26,2)
   bolt(gx-8,gy0+6);bolt(gx+8,gy0+6)
  }
  if(d.locks){
   strip(gx-17,y-5,34);cut(K,gx-15,y-38,31,26)
   cut('#b62643',gx-13,y-36,27,22)
   text(String(d.locks),gx,y-25,17,W)
  }else bx('#55ffab',gx-10,y-97,20,4)
  cut(K,gx-20,y-110,41,13);strip(gx-17,y-106,34)
 }
 for(const p of d.prizes){
  const a=loc(p.x),b=y-p.z+sin(t*5)*3
  if(p.done||a< -22||a>w+22)continue
  glow(a,b,21,'#ffd04db5')
  cut(K,a-11,b-6,22,12,4);cut(O,a-9,b-4,18,8,2)
  for(const j of [-6,6]){
   cut(K,a+j-4,b-8,9,16);cut(Y,a+j-3,b-6,7,12);bx(W,a+j-1,b-5,2,4)
  }
  bx(Y,a-6,b-4,12,7);bx(W,a-5,b-4,10)
  if(sin(t*7)>0)star(a+9,b-8,W)
 }
 for(const r of d.rats){
   const a=loc(r.x),b=y-ratZ(r,x)
   if(r.dead||a<-45||a>w+28)continue
   bx('#11112579',a-13,y-1,28,3)
   g.save();g.translate(a,round(b));g.scale(1,1+.035*sin(t*22))
   for(let j=0;j<18;j++){
    const xx=9+j,yy=-6+3*sin(j*.28+t*6)-j*.4
    bx(K,xx,yy-1,2,4);bx('#fd929f',xx,yy,1,2)
   }
   cut(K,-14,-16,27,15,4);cut('#71557b',-12,-14,23,12,3)
   bx('#b2a0be',-8,-14,13,3)
   cut(K,-18,-14,18,12);cut('#8e7c9f',-16,-12,14,9);bx(K,-20,-9,8,6);bx('#ff7988',-19,-8,3,3)
   cut(K,-11,-23,11,11,3);cut('#af97c4',-9,-21,7,8);bx('#fea3ba',-8,-19,4,5)
   bx(K,-14,-12,7,6);bx(W,-13,-11,4,4);bx('#ed324d',-13,-10,2,3)
   bx(K,-17,-16,5,2);bx(K,-13,-17,4,2);bx(W,-16,-4,3,3)
   for(const f of [-6,7]){
    const k=round(f+3*sin(t*19+f))
    bx(K,k-4,-4,7,4);bx('#e9a7bd',k-3,-3,5,2)
   }
   g.restore()
 }
 for(const s of d.shots){
  const a=loc(s.x),b=y-s.z
  glow(a,b,18,'#ffee88ad')
  for(let j=1;j<6;j++)bx(j%2?Y:R,a-8-j*4,b+2*sin(j+t*20),5,2)
  cut(K,a-10,b-6,20,13,4);bx(R,a-8,b-4,13,9);bx(W,a-4,b-4,4,9);bx(Y,a+5,b-3,3,7)
 }
 const entry=clamp(1-t/wait)
 const fall=d.fall>0?27*sin(PI*d.fall/.44):0
 const pose=d.fall||d.hurt>.8?'hurt':d.z>0||d.climb?'jump':'run'
 let py=y-d.z+fall-d.climb*108
 if(!d.z&&!entry&&!d.climb){
  const pad=d.gaps.find(p=>p.jumped&&abs(x-p.x)<.21)
  if(pad)py+=round(7*sin(t*3+pad.x))
 }
 g.save()
 if(d.fall){g.beginPath();g.rect(0,0,w,water+3);g.clip()}
 if(!d.hurt||d.hurt>.66||floor(t*12)%2){
  g.translate(round(hero),round(py)-17)
  if(d.turn)g.rotate((1-d.turn/.51)*2*PI)
  if(d.climb)g.rotate(-.44+.19*sin(t*21))
  Pets.dog(g,0,17,1.03,t,pose)
 }
 g.restore()
 for(const f of d.fx){
  const a=loc(f.x),b=y-f.z
  if(f.firework){Fogos.draw(g,a,b,f.age,48,f.x,1);continue}
  for(let i=0;i<18;i++){
   const angle=i*2.4,l=f.age*(34+(i%5)*19),size=max(1,4-f.age*7)
   bx(i%3?f.color:W,a+cos(angle)*l,b+sin(angle)*l+f.age*f.age*74,size,size)
  }
 }
 const label=hint(d),sz=wide?12.7:14.2,mid=h*.211
 g.font=sz+'px Virada, monospace'
 const size=min(w-12,g.measureText(label).width+22)
 cut(K,w/2-size/2,mid-13,size,26,3)
 cut('#192f46',w/2-size/2+2,mid-11,size-4,22,2)
 text(label,w*.5,mid,sz,d.won?L:Y)
 // Marcas de fôlego e progresso até a saída.
 const center=w*.5,span=46
 cut(K,center-span-1,mid+17,span*2+2,7,2);bx('#3e4259',center-span+1,mid+19,span*2-2,3)
 bx(F,center-span+1,mid+19,round((span*2-2)*x/end),3)
 for(let i=0;i<3;i++){
  const a=center-span-42+i*13,b=mid+21
  cut(K,a-5,b-5,11,11);cut(i<d.hp?J:'#545672',a-3,b-3,7,7)
  if(i<d.hp)bx(W,a-2,b-2,3,2)
 }
 g.restore()
}
return {start,jump,fire,step,hint,draw}
})()
if(typeof module!=='undefined')module.exports=Esgoto
