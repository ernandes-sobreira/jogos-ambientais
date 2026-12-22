// Hand-drawn environments on a native pixel grid. The full ground is rebuilt
// only after a theme or size change. Moving lights and ripples are overlays.
const Praca=(()=>{
'use strict'
const {floor,ceil,round,sin,cos,min,max,abs,sqrt,PI}=Math
const ink='#22152e',chalk='#fff8dd',lemon='#ffeb7c',pink='#f14f64',shade='#25203748'
const edge=30,props=new Map()
let board=null,last=''
function make(w,h,p,theme,draw){
 const tile=document.createElement('canvas')
 tile.width=w+2*p;tile.height=h+2*p
 const g=tile.getContext('2d');g.translate(p,p)
 let seed=743*w+3449*h+1523*theme
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const n=k=>floor(rand()*k),pick=list=>list[n(list.length)]
 function px(c,x,y,a=1,b=1){g.fillStyle=c;g.fillRect(round(x),round(y),round(a),round(b))}
 function strip(c,x,y,u,v){
  const d=max(abs(u-x),abs(v-y),1)
  for(let i=0;i<=d;i++)px(c,x+(u-x)*i/d,y+(v-y)*i/d)
 }
 function oval(c,x,y,rx,ry=rx){
  rx=round(rx);ry=round(ry)
  for(let j=-ry;j<=ry;j++){
   const k=floor((rx+.25)*sqrt(1-(j/(ry+.25))**2))
   px(c,x-k,y+j,2*k+1)
  }
 }
 function cut(c,x,y,a,b,d=1){
  px(c,x,y+d,a,b-d*2)
  for(let i=0;i<d;i++){px(c,x+d-i,y+i,a-2*d+2*i);px(c,x+d-i,y+b-i-1,a-2*d+2*i)}
 }
 function flower(x,y){
  const c=pick(['#ff969f','#ffc54c','#fff5c6','#f8f5ff'])
  px('#198159',x-2,y+1,4,2);px('#1f9950',x+1,y+2,2)
  px(c,x-1,y,3);px(c,x,y-1,1,3);px('#ee7328',x,y)
 }
 function leaf(x,y,r){
  const k=round(r*.7)
  oval('#1a2f42',x,y,r,k);oval('#0d664d',x,y-1,r-1,k-1)
  oval('#15915b',x,y-2,r-2,k-2)
  oval('#46b657',x-1,y-3,r-3,max(1,k-3))
  oval('#7cd049',x-2,y-4,max(1,r*.46),max(1,k*.38))
  for(let i=0;i<r;i++){
   const ax=x+n(round(1.35*r))-round(r*.7),ay=y+n(k)-round(k*.62)
   px(i%2?'#09654c':'#228a4e',ax,ay,2)
   px(i%2?'#61c648':'#a6df57',ax+1,ay-1,2)
  }
  px('#b4f057',x-4,y-k+1,3)
 }
 function trunk(x,y){
  oval(shade,x,y,8,3)
  for(let j=0;j<11;j++){
   const k=round(1.4*cos(j*.46))
   px(ink,x+k-3,y-j,7);px('#844036',x+k-2,y-j,5);px('#ef9051',x+k-2,y-j,2)
  }
 }
 function post(x,y){
  cut(ink,x-4,y-9,9,12);px('#914734',x-3,y-6,7,8);px('#d87b40',x-2,y-6,3,7)
  cut('#522d38',x-4,y-8,9,6);cut('#efa961',x-3,y-9,7,5);px('#fbe7ad',x-2,y-9,4);px('#b85c34',x-1,y-7,3)
  px('#f3c985',x-3,y-3,7);px('#663b41',x-3,y-2,7)
 }
 function ring(x,y,r){
  oval(ink,x,y,r);oval('#bb363e',x,y,r-1);oval('#f9533d',x,y-1,r-2)
  for(let i of [-1,1]){
   px(chalk,x+i*(r-2)-1,y-1,3,3);px(chalk,x-1,y+i*(r-2)-1,3,3)
  }
  oval(ink,x,y,r-4);oval('#218caf',x,y,r-5);px('#67f6eb',x-1,y,3)
 }
 function fence(x,y,len){
  px(ink,x,y-8,len,4);px('#cf7842',x,y-7,len,2);px('#f6ba62',x,y-7,len,1)
  px(ink,x,y-3,len,4);px('#d79751',x,y-2,len,2)
  for(let i=0;i<len-4;i+=12){
   cut('#442139',x+i,y-11,6,14);px('#bd6239',x+i+1,y-10,4,12)
   px('#f9ae52',x+i+1,y-10,3,10);px('#ffdf9e',x+i+1,y-10,3)
   px('#67333e',x+i+2,y-7);px('#67333e',x+i+2,y-2)
  }
 }
 function lantern(x,y){
  oval(shade,x,y,8,3);cut(ink,x-4,y-3,9,5);px('#535581',x-3,y-2,7,2)
  px(ink,x-2,y-19,5,17);px('#716697',x-1,y-18,2,16)
  cut(ink,x-5,y-23,11,12,2);cut('#fea22d',x-4,y-21,9,8)
  px('#ffdb63',x-3,y-21,6,7);px(chalk,x-2,y-21,3,6)
  px(ink,x,y-21,1,8);px(ink,x-6,y-23,13,2);cut(ink,x-4,y-26,9,4)
  px('#735697',x-3,y-25,6);px('#ce85af',x-3,y-25,3);px(ink,x-1,y-27,3,2)
  const shine=g.createRadialGradient(x,y-17,1,x,y-17,22)
  shine.addColorStop(0,'#ffdc7180');shine.addColorStop(1,'#ff7f2200')
  px(shine,x-22,y-39,44,44)
 }
 draw({w,h,g,px,strip,oval,cut,rand,n,pick,leaf,flower,post,trunk,ring,fence,lantern},theme)
 return tile
}
function land({w,h,g,px,strip,oval,cut,n,pick,leaf,flower,post,trunk,ring,fence,lantern},theme){
 const density=w*h/100
 if(theme===0){
  px('#167952',-15,-12,w+30,h+26)
  for(let y=-11;y<h+12;y+=6)for(let x=-15;x<w+12;x+=8){
   oval(pick(['#1b8457','#299c54','#349a52']),x+n(7),y+n(4),6,4)
  }
  cut('#35653b',-2,-2,w+4,h+4,5);cut('#65bb54',0,0,w,h,4)
  for(let i=0;i<density*.48;i++)oval(pick(['#71c451','#5ab956','#77c950','#66c150']),n(w),n(h),3+n(10),1+n(4))
  // Winding park path in two directions with a soft earth border.
  for(let i=0;i<3;i++){
   const col=['#98cb55','#d7ac61','#edc87b'][i]
   for(let y=0;y<h;y+=2){
    const x=w*.47+sin(y/h*4.6+.4)*w*.115,k=24-i*4+n(3)
    px(col,x-k,y,2*k,2)
   }
   for(let x=0;x<w;x+=2){
    const y=h*.55+sin(x/w*6)*h*.084,k=18-i*3+n(3)
    px(col,x,y-k,2,k*2)
   }
  }
  for(let i=0;i<density*2;i++){
   const x=n(w),y=n(h)
   const dirt=abs(w*.47+sin(y/h*4.6+.4)*w*.115-x)<19||abs(h*.55+sin(x/w*6)*h*.084-y)<15
   if(dirt){px(pick(['#d3a85e','#f6d483','#f8dd9a']),x,y,1+n(4));if(i%6===0)px('#fff1ad',x+1,y-1,2)}
   else{
    px(pick(['#389c50','#9fda59','#80cf46','#53a94b']),x,y,n(3)+1)
    if(i%4===0){
     px('#388e48',x+1,y,2);px('#9dd932',x+2,y-2,1,2);px('#388e48',x,y-1);px('#b9e45d',x-1,y-2)
    }
    if(i%26===0)flower(x,y)
   }
  }
  for(let x=0;x<=w;x+=4)px('#226d41',x,-2,2,n(4)+2)
  for(let y=4;y<h;y+=13){
   leaf(-6,y,8);leaf(w+5,y,8)
   if(n(2))flower(0,y+1);if(n(2))flower(w-3,y-2)
  }
  for(let x=0;x<w-4;x+=13){
   leaf(x,-7,10);leaf(x,h+9,10)
  }
  fence(0,0,w);fence(0,h+9,w)
  for(let x of [6,w-7]){
   for(let y of [1,h+23]){
    trunk(x,y);leaf(x-6,y-12,11);leaf(x+6,y-12,11);leaf(x,y-19,13)
    if(y>h)flower(x-4,h-2)
   }
  }
 }else if(theme===1||theme===3){
  px(theme===1?'#1b6799':'#159dc2',-edge,-edge,w+2*edge,h+2*edge)
  for(let y=-edge;y<h+edge;y+=3)for(let x=-edge;x<w+edge;x+=6){
   if(x>0&&x<w-13&&y>0&&y<h-4)continue
   px(theme===1?pick(['#1e5990','#2279b6','#2486bd','#33aad0']):pick(['#04afcc','#15bcce','#51d8db','#1cadd4']),x+n(3),y+n(3),n(8)+1,n(2)+1)
  }
  if(theme===1){
   // A thick wooden dock with alternating plank seams and iron pins.
   cut('#0c3a62',-5,-3,w+10,h+13,4);cut(ink,-4,-2,w+8,h+9,3)
   px('#71323a',-2,0,w+4,h+5);px('#ac523d',-2,h+1,w+4,2)
   for(let y=0;y<h;y+=11){
    let ww,hh=min(10,h-y)
    for(let x=0;x<w;x+=ww){
     ww=min(w-x,47+n(45));if(w-x-ww<19)ww=w-x
     const light=pick(['#fcad62','#fdbe74','#f4ad6b'])
     px(pick(['#cd774c','#d17c4a','#e6955b','#e08950']),x,y,ww-1,hh)
     px(light,x,y,ww-1);px('#94443a',x,y+hh-1,ww-1)
     for(let i=0;i<7;i++){
      const x0=x+2+n(ww-14),y0=y+2+n(hh-3)
      px(i%2?'#ba6342':light,x0,y0,1+n(11))
      if(i===2){px('#aa583d',x0,y0+1,3);px(light,x0+1,y0+2,2)}
     }
     for(let xx of [x+3,x+ww-5]){px('#744041',xx,y+round(hh*.45),2,2);px('#f7c782',xx,y+round(hh*.45))}
    }
   }
   for(let y of [3,h+6]){
    const spans=max(1,ceil(w/55)),len=w/spans
    for(let i=0;i<spans;i++){
     const x=i*len
     for(let j=0;j<ceil(len);j++){
      const yy=y-6+4*sin(j/len*PI)
      px('#55313f',x+j,yy,1,3);px('#ffdc96',x+j,yy+1)
     }
    }
    for(let i=0;i<=spans;i++)post(round(i*len),y)
   }
   for(let y=42;y<h-20;y+=53){post(-1,y);post(w+1,y)}
   ring(-4,h*.5,8);ring(w+4,h*.32,8)
  }else{
   for(let j=0;j<4;j++){
    const col=['#6eebe3','#d5fff6','#dcad73','#ffe297'][j]
    for(let y=-15+4*j;y<h+15-j*4;y++){
     const k=16-4*j
     px(col,-k+3*sin(y*.09)+n(2),y,w+k*2+2*sin(y*.14))
    }
   }
   px('#ffe297',0,0,w,h)
   for(let i=0;i<density*1.8;i++){
    const x=n(w),y=n(h),col=pick(['#ffefb9','#f7c678','#f5d489','#f5be66'])
    px(col,x,y,1+n(4))
    if(n(5)===0)px(col,x+2,y-1,1+n(2))
    if(n(40)===0){
     const star=pick(['#ff7558','#ff977a','#ffe9c8'])
     px('#d38252',x-1,y+1,3);px(star,x-2,y,5);px(star,x,y-2,1,4);px(star,x-1,y+2);px(star,x+1,y+2);px(lemon,x,y)
    }
   }
   for(let x of [-3,w+2]){
    for(let y of [3,h+23]){
     trunk(x,y)
     for(let i=0;i<7;i++){
      const ang=i*PI*2/7,sx=cos(ang)*17,sy=sin(ang)*9
      for(let j=0;j<=14;j++){
       const k=j/14,yy=y-13+k*sy-4*sin(k*PI),xx=x+k*sx
       const r=round(3*sin(k*PI))
       oval('#0b4e47',xx,yy,r+1);oval(j%3===0?'#19a95a':'#47bb4a',xx,yy-1,r)
       px('#b4e35c',xx,yy-1)
      }
     }
     for(let j=0;j<2;j++){oval('#5e2f39',x+j*5-3,y-12+j*2,3);oval('#ca6232',x+j*5-4,y-13+j*2,1)}
    }
   }
  }
 }else{
  // Long-shadow pavers, lit by amber streetlamps.
  px('#2d294f',-16,-25,w+32,h+50)
  for(let y=-24;y<h+21;y+=10)for(let x=-19+((y+24)%20===0?8:0);x<w+15;x+=17){
   cut(pick(['#666092','#776799','#726496','#76699e','#7e75a7']),x,y,16,9)
   px('#9892bd',x+2,y,12);px('#4d446e',x+2,y+8,12);px('#5d5780',x+15,y+2,1,5)
   px('#8e81b3',x+2+n(8),y+2,3);px('#595885',x+4+n(8),y+6,2)
  }
  for(let i=0;i<density*.13;i++){
   const x=n(w),y=n(h)
   px(pick([lemon,pink,'#71e2c8','#e4bdd0']),x,y,2,1);px('#565480',x+1,y+2,2)
  }
  for(let x of [-6,w])for(let y=-4;y<h;y+=13){
   cut('#1a1938',x,y,7,14);px('#afa8cb',x+1,y+1,5,11);px('#736390',x+2,y+2,4,10)
  }
  for(let y of [-5,h-1])for(let x=0;x<w;x+=17){
   cut(ink,x,y,17,7);px('#afa4bc',x+1,y+1,15,5);px('#7d6b95',x+2,y+2,14,4)
  }
  for(let x of [w*.12,w*.88]){
   lantern(x,3);lantern(x,h+24)
  }
  for(let y of [h*.32,h*.78]){lantern(-2,y);lantern(w+2,y)}
 }
}
function obstacle({w,h,g,px,strip,oval,cut,rand,n,pick,leaf,flower,post,trunk,ring},theme){
 cut(shade,-1,3,w+2,h,3)
 if(theme===0){
  cut('#173642',0,1,w,h-1,4);cut('#0e7755',1,2,w-2,h-3,3)
  const len=max(1,round((w-14)/12))
  for(let i=0;i<=len;i++){
   const x=8+i*(w-16)/len
   leaf(x,h*.49,round(h*.46));leaf(x+3,h*.67,6)
   if(i%2===0)flower(x,h*.52)
   if(i%3===0)flower(x-3,h*.42)
  }
 }else if(theme===1){
  const len=max(1,round(w/21))
  for(let i=0;i<len;i++){
   const x=round(i*w/len),b=round((i+1)*w/len)-x
   cut(ink,x,0,b,h);px('#73312c',x+1,1,b-2,h-2)
   for(let j=0;j<b-6;j+=4)px(j%8?'#aa5536':'#cb7443',x+3+j,4,min(3,b-j-5),h-7)
   for(let u of [x+1,x+b-3])px('#f99741',u,2,2,h-4)
   px('#ffad52',x+1,1,b-2,2);px('#feec94',x+2,1,b-4);px('#e48335',x+1,h-4,b-2,2)
   for(let j=-1;j<=1;j++)strip(j===0?'#ffe68c':'#f9984e',x+3,5+j,x+b-4,h-6+j)
   for(let u of [x+2,x+b-3])for(let v of [3,h-4]){px(ink,u-1,v-1,2,2);px('#cdbfc3',u-1,v-1)}
  }
 }else if(theme===2){
  for(let x of [5,w-10]){
   px(ink,x,1,5,h-1);px('#617594',x+1,1,3,h-2);px('#a0b3cb',x+1,1,1,h-2)
   cut(ink,x-3,h-4,11,4);px('#95abbd',x-2,h-3,9)
   cut(ink,x-1,-3,7,7);cut('#ef5b23',x,-2,5,5);px(lemon,x+1,-1,3,2)
  }
  cut(ink,0,3,w,h-6);px('#b8412f',1,4,w-2,h-8);px('#ffe7b8',1,4,w-2,h-10)
  for(let j=0;j<h-10;j++)for(let i=1;i<w-1;i++){
   if((i+j)%12<6)px(j===0?'#ffc753':'#ff642c',i,4+j)
  }
  for(let x of [7,w-8]){oval(ink,x,h*.48,2);oval('#bce9e8',x,h*.48,1)}
 }else{
  const len=max(2,round(w/13))
  cut('#995136',0,5,w,h-5,3)
  for(let i=0;i<len;i++){
   const x=round((i+.5)*w/len)
   oval('#c07739',x,h-7,8,6);oval('#ffb849',x,h-8,7,5);oval('#ffda75',x,h-10,7,4)
   for(let j=0;j<5;j++)px('#e69a3d',x+n(8)-4,h-8+n(5),2)
   if(i%3===0){cut('#78413d',x-5,0,11,h-2,2);px('#da7733',x-4,1,9,h-6);px('#ffdc6e',x-4,1,9,h-9);px('#a74b32',x-1,4,2,4)}
  }
  ring(w*.5,h*.5,round(h*.5))
 }
}
function show(ctx,tile,x,y,w,h,s,p){
 const dw=round(w+2*p*s),dh=round(h+2*p*s)
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.drawImage(tile,round(x-p*s),round(y-p*s),dw,dh)
 ctx.restore()
}
function ground(ctx,x,y,w,h,s=1,t=0,theme=0){
 const a=max(1,round(w/s)),b=max(1,round(h/s)),key=a+'x'+b+':'+theme
 if(!board||key!==last){board=make(a,b,edge,theme,land);last=key}
 show(ctx,board,x,y,w,h,s,edge)
 ctx.save()
 for(let j=0;j<14;j++){
  const u=round((.13+j*.773)%1*a),v=round((.27+j*.419)%1*b)
  const phase=sin(t*3+j*11)
  if(phase<0)continue
  let xx,yy
  if(theme===0){
   xx=u+round(sin(t*.8+j)*4);yy=v+round(cos(t+j*1.8)*4)
   ctx.fillStyle=lemon
  }else if(theme===2){
   xx=round(j%2?a-2:2);yy=v;ctx.fillStyle='#ffe990'
  }else{
   xx=j%4===0?-10:j%4===1?a+10:u;yy=j%4<2?v:j%4===2?-10:b+10;ctx.fillStyle='#eaffff'
  }
  ctx.globalAlpha=phase*.88
  const cx=round(x+xx*s),cy=round(y+yy*s),size=max(1,round(s))
  ctx.fillRect(cx-size,cy,3*size,size)
  if(phase>.74)ctx.fillRect(cx,cy-size,size,3*size)
 }
 ctx.restore()
}
function block(ctx,x,y,w,h,s=1,t=0,theme=0){
 const a=max(8,round(w/s)),b=max(10,round(h/s)),key=a+'x'+b+':'+theme
 if(!props.has(key)){
  if(props.size>=12)props.clear()
  props.set(key,make(a,b,6,theme,obstacle))
 }
 show(ctx,props.get(key),x,y,w,h,s,6)
 if(theme===2){
  ctx.save();ctx.fillStyle=sin(t*8)>0?'#fff8b3':'#f2691a'
  for(let f of [7,a-8])ctx.fillRect(round(x+(f-1)*s),round(y-s),max(1,round(3*s)),max(1,round(s*2)))
  ctx.restore()
 }
}
return {ground,block}
})()
if(typeof module!=='undefined')module.exports=Praca
