// Original rescue sprites, painted once at the pixel grid for each animation frame.
const Socorro=(()=>{
'use strict'
const cache=new Map(), {round,floor,sin,cos,PI,min,max,abs}=Math
const dark='#21122e',white='#fffefa',red='#ec2352',rose='#ff8e9d',pink='#ff5f85',gold='#ffc233',lemon='#fff393',deep='#38214d',ocean='#1454a2',blue='#168dd9',mint='#68ffed'
function frame(ctx,x,y,s,key,w,h,paint){
 let tile=cache.get(key)
 if(!tile){
  tile=document.createElement('canvas');tile.width=w;tile.height=h
  const g=tile.getContext('2d')
  function px(col,x,y,w=1,h=1){g.fillStyle=col;g.fillRect(round(x),round(y),w,h)}
  function oval(col,x,y,rx,ry=rx){
   for(let j=-ry;j<=ry;j++){
    const k=floor((rx+.35)*Math.sqrt(1-(j/(ry+.41))**2))
    px(col,x-k,y+j,k*2+1)
   }
  }
  function line(col,d,points){
   let [x,y]=points[0]
   for(let k=1;k<points.length;k++){
    let [u,v]=points[k],n=max(abs(u-x),abs(v-y),1)
    for(let i=0;i<=n;i++)oval(col,x+(u-x)*i/n,y+(v-y)*i/n,d)
    x=u;y=v
   }
  }
  function by(col,x,y,w,h,d=1){
   for(let j=0;j<h;j++){let i=max(0,d-min(j,h-j-1));px(col,x+i,j+y,w-2*i)}
  }
  function art(x,y,rows,palette){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(palette[row[i]])px(palette[row[i]],x+i,y+j)})
  }
  paint(px,oval,line,by,art)
  if(cache.size>470)cache.clear()
  cache.set(key,tile)
 }
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.drawImage(tile,round(x-w*s*.5),round(y-h*s),round(w*s),round(h*s))
 ctx.restore()
}
// Each puppy has its own coat, ears, chest and collar.
const fur=[
 ['#fffdfa','#fffefa','#d6d8e6','#a090af','#56618a','#342945','#f0f0ff','#ef2d52','#bbf4ef'],
 ['#ffaf40','#ffe58b','#eb7926','#b54835','#bf4e36','#6d2b38','#ffe39c','#067cef','#81f8ff'],
 ['#b44627','#ff8a3a','#943224','#681f26','#913325','#552132','#f99a49','#e81167','#ff9fba'],
 ['#413652','#716182','#302542','#25172f','#494062','#2e203e','#ffb65c','#16a95d','#beff65']
]
function pup(ctx,x,y,s=1,t=0,variant=0,pose='scared'){
 const v=(variant|0)&3,afraid=pose==='scared',run=pose==='run',happy=pose==='safe'
 const ph=floor(max(t,0)*(run?16:afraid?18:happy?12:7))%12
 frame(ctx,x,y,s,'p'+v+pose+ph,38,30,(px,o,line,by,art)=>{
  const [c,light,low,shade,ear,earLow,chest,collar,shine]=fur[v]
  const phase=ph*PI/6,long=v===2,point=v===1||v===3,dx=afraid?[0,-1,0,1,0,-1][ph%6]:0
  const bounce=run?round(2*abs(sin(phase))):happy?round(1.5*abs(sin(phase))):0
  const by0=(afraid?22:run?18:long?21:19)-bounce
  const tailX=long?29:27,tw=afraid?0:round(sin(phase)*(happy?5:run?3:2))
  const tipX=afraid?33:35-round(abs(tw)*.45),tipY=afraid?26:by0-7+tw
  const tail=afraid?[[tailX,by0],[33,by0+1],[34,25],[32,27],[29,27]]:
     [[tailX,by0],[32,by0-1],[35,by0-4+round(tw/2)],[tipX,tipY]]
  line(dark,2,tail);line(low,1,tail);line(c,0,tail)
  if(!afraid){o(v===0?ear:chest,tipX,tipY,1);px(v===0?earLow:white,tipX,tipY-1)}
  function paw(back,far){
   const x0=(back?tailX-2:17)+(far?-4:0)
   const cycle=phase+(back?1.87:0)+(far?PI:0)
   const x1=run?x0+round(5*sin(cycle)):x0-(back?1:afraid?5:1)
   const y1=run?27-round(4*max(0,cos(cycle))):27
   const joint=[x0+(back?2:-1),by0+3]
   const stem=[[x0,by0],joint,[x1,y1-1]]
   line(dark,3,stem);line(far?shade:low,2,stem)
   if(!far)line(c,1,[[x0,by0],[joint[0]-1,joint[1]],[x1-1,y1-1]])
   by(dark,x1-4,y1-2,7,5,2);by(far?low:chest,x1-3,y1-1,5,3)
   px(far?shade:low,x1-2,y1+1);px(far?shade:low,x1,y1+1)
  }
  paw(true,true);paw(false,true)
  o(dark,21,by0,long?12:10,afraid?5:6);o(low,21,by0,long?11:9,afraid?4:5)
  o(c,22,by0-1,long?10:8,afraid?3:4)
  o(light,24,by0-3,4,1);o(chest,16,by0+1,5,4)
  paw(true,false);paw(false,false)
  o(c,25,by0+1,4,3)
  if(v===0){o(earLow,26,by0-2,2);o(ear,22,by0+1,1);o(earLow,28,by0+2,1)}
  if(v===3)o(chest,24,by0+2,2,1)
  const hx=dx+(long?11:12)+(afraid&&!long?-1:0),hy=(afraid?18:run?12:long?14:12)-bounce+(afraid?ph%2:ph===3||ph===4?1:0)
  function stamp(x,y,rows){art(hx+x,hy+y,rows,{'#':dark,k:deep,c, l:light,d:low,m:chest,e:ear,q:earLow,s:shade,p:pink,r:red,b:blue,a:mint,w:white,y:gold})}
  // Visible name-tag and bright collar.
  line(dark,2,[[hx-1,hy+6],[hx+5,hy+6],[hx+9,hy+3]])
  line(collar,1,[[hx-1,hy+6],[hx+5,hy+6],[hx+9,hy+3]])
  px(shine,hx+3,hy+6,4);o(dark,hx+1,hy+8,2);o(gold,hx+1,hy+8,1);px(lemon,hx+1,hy+7)
  if(point&&!afraid){
   stamp(-8,-10,['.##','.#e##','#eqqe##','#eppqe#','#eqppq#','#qppqq#','#qqqqq#'])
  }else{
   o(dark,hx-7,hy-2,3,5);o(earLow,hx-7,hy-2,2,4)
  }
  o(dark,hx,hy,9,8);o(low,hx,hy,8,7);o(c,hx,hy-1,8,6)
  o(light,hx-2,hy-5,4,1)
  if(v===1)stamp(-3,-7,['..##..','##ll###','#lcllcc','#lccc'])
  if(v===0){o(ear,hx+3,hy-2,4,4);o(earLow,hx+3,hy-1,3,4);o(ear,hx-5,hy-5,1)}
  if(v===1||v===3)o(chest,hx-2,hy+2,5,3)
  if(v===2){o(chest,hx-4,hy+2,5,3);o(chest,hx+3,hy+2,3,2)}
  if(point&&!afraid){
   const flick=(happy||run)&&ph%6<3?1:0
   stamp(4,-10+flick,['......##','....##e#','...#ele#','..#eppe#','.#epppeq','#epppqeq','ceppqqe#','ceqqqqe#','cceqqe#','dccde#'])
  }else{
   const wave=run?round(2*sin(phase)):afraid?1:0
   let path=[[hx+7,hy-5],[hx+10,hy-3+wave],[hx+(run?14:11),hy+(long?4:2)+wave]]
   line(dark,3,path);line(earLow,2,path);line(ear,1,path.map(([x,y])=>[x,y-1]))
   px(v===0?'#75799f':light,hx+7,hy-6,2)
   if(long){o(dark,hx+(run?13:10),hy+6+wave,4,3);o(earLow,hx+(run?13:10),hy+6+wave,3,2);o(ear,hx+(run?13:10),hy+5+wave,2,1)}
  }
  const brow=(v===3||v===2)?chest:earLow
  for(let side=0;side<2;side++){
   const xx=hx+(side?2:-6)
   if(happy){
    art(xx-1,hy-2,['.##.','#..#'],{'#':dark})
   }else{
    if(afraid){px(brow,xx+(side?-1:1),hy-5,2);px(brow,xx+(side?1:-1),hy-4,2)}
    else {px(brow,xx-1,hy-4,3);px(brow,xx,hy-5)}
    if(ph===9&&!run&&!afraid)px(dark,xx-2,hy,4)
    else art(xx-2,hy-3,['.###.','#woo#','#ook#','#zzw#','.###.'],{'#':dark,w:white,o:'#23142f',k:'#473558',z:'#68435b'})
   }
  }
  o(chest,hx-3,hy+3,5,2)
  if(long){o(dark,hx-6,hy+3,4,3);o(chest,hx-6,hy+3,3,2)}
  const nose=long?-8:-5
  stamp(nose-2,0,['.###.','#wkk#','.###.','..#..'])
  if(afraid){
   stamp(nose,3,['.###.','#mmm#'])
   const drop=ph%6
   for(let i=0;i<2;i++){
    let tx=hx+(i?4:-8),ty=hy+2
    px(blue,tx,ty,2,2);px(mint,tx,ty,2)
    if((ph<6)===!!i){let yy=ty+drop;px(blue,tx,yy,2,2);px(mint,tx,yy);px(white,tx+1,yy)}
   }
  }else{
   stamp(nose,3,['#...#','.###.'])
   if(happy||run)stamp(nose+1,4,['####','#pp#','#rp#','.##.'])
   if(happy)px(rose,hx+4,hy+2,2)
  }
 })
}
function house(ctx,x,y,s=1,t=0){
 const ph=floor(t*7)%8
 frame(ctx,x,y,s,'h'+ph,66,55,(px,o,line,by,art)=>{
  const wood='#c36136',oak='#843b3c',honey='#ffbd56',plank='#ff9951',pinkred='#ff4842',wine='#981842',cran='#cf1d44'
  by(dark,6,18,53,35,2);px(oak,8,20,49,31)
  for(let j=0;j<5;j++){
   const y=20+6*j
   px(wood,9,y,47,5);px(plank,10,y,44,4);px(honey,11,y,42);px('#dd663f',9,y+3,3);px('#dd663f',52,y+2,4)
  }
  for(let x of [9,51]){px(oak,x,23,5,27);px(honey,x+1,24,3,25);px(plank,x+2,24,2,25);px(wood,x+2,33);px(wood,x+2,47)}
  for(let j=0;j<19;j++){
   let h=round(j*1.45);px(oak,32-h,6+j,h*2+1)
   if(h>4)px(j%4===3?wood:plank,36-h,6+j,h*2-7)
  }
  // The inner arch is edged with an enamelled brass rim.
  for(let [r,k] of [[15,dark],[14,honey],[12,wood],[11,dark],[9,deep]]){
   o(k,32,37,r);px(k,32-r,37,r*2+1,14)
  }
  for(let j=0;j<3;j++){
   let a=3+j*8,b=32
   px(oak,a+12,48,36-j*7,2)
  }
  for(let [width,col,off] of [[4,dark,3],[3,wine,3],[3,cran,0],[2,pinkred,0],[0,'#ffb264',-1]]){
   line(col,width,[[4,22+off],[32,4+off],[60,22+off]])
  }
  for(let side of [-1,1]){
   for(let j=0;j<4;j++){
    const x=32+side*(6+j*7),y=6+j*4
    line(wine,0,[[x+side*2,y],[x-side,y+4]]);px('#ff8770',x+side*2,y+1)
   }
  }
  // Heart crest, with a small moving highlight.
  o(dark,32,17,7);o(gold,32,17,6);o(lemon,32,16,5)
  art(28,13,['.rr...rr.','rppp.rppr','rpwwppppr','rpppppppr','.rpppppr.','..rpppr..','...rpr...','....r....'],{r:wine,p:red,w:rose})
  if(ph<3){px(white,30+ph,15);px(lemon,31+ph,16)}
  // Plaid blanket.
  by(dark,14,47,36,8,2);by('#005083',15,48,34,6)
  by('#18bbbe',16,48,32,4);px(mint,18,48,29)
  for(let i=18;i<48;i+=5){px('#167aa9',i,49,2,4);px('#ffdf91',i,49,2)}
  px('#8cfff1',16,51,32);px('#b5fff5',17,51,10)
  // Water bowl.
  by(dark,45,44,20,10,2);by('#0877b4',46,46,18,7)
  px('#29c5d8',48,48,14,3);px(mint,49,49,2,2)
  by(dark,45,43,20,6);by('#b7fcff',46,44,18,4)
  by(blue,47,44,16,3);px('#3dfff4',48,45,14);px(white,49+ph,45,3)
  px(white,57,50,3);px(white,58,49,1,3)
 })
}
function crate(ctx,x,y,s=1,t=0,open=0){
 const lift=round(max(0,min(1,open))*36),blink=floor(t*4)%2
 frame(ctx,x,y,s,'c'+lift+':'+blink,53,44,(px,o,line,by,art)=>{
  const iron='#34507d',steel='#7498bc',glow='#c4f7fd'
  // Open front. The gate and padlock lift, while the frame stays put.
  for(let x of [0,47]){
   by(dark,x,6,6,37);px(iron,x+1,7,4,34);px(steel,x+1,7,2,34);px(glow,x+1,10,1,16)
   for(let j of [10,33]){px(dark,x,j,6,4);px(steel,x+1,j+1,4,2);px(white,x+1,j+1)}
  }
  for(let x of [9,24,36,41]){
   px(dark,x,8,3,max(0,31-lift));px(steel,x+1,8,1,max(0,31-lift))
   if(lift<20)px(glow,x+1,13,1,3)
  }
  if(lift<32){
   by(dark,5,36-lift,43,5);px(iron,6,37-lift,41,3);px(glow,6,37-lift,41)
   if(lift<23){
    by(dark,34,24-lift,10,11,3);by(glow,35,25-lift,8,8,2);by(iron,36,26-lift,6,7)
    by(dark,32,29-lift,14,12,2);by('#ce541c',33,30-lift,12,10);by(gold,34,30-lift,10,8)
    px(lemon,34,30-lift,10);px('#ffe474',34,31-lift,2,5)
    o(dark,39,33-lift,1);px(dark,38,34-lift,2,3)
   }
  }
  by(dark,0,39,53,5);px(iron,1,40,51,3);px(steel,2,40,49)
  for(let x=3;x<51;x+=8){px(glow,x,41);px(dark,x+1,42)}
  by(dark,18,0,17,8,2);by(steel,19,1,15,6);px(glow,21,1,11);px(dark,21,3,11,3)
  by(dark,0,4,53,6);px(steel,1,5,51,4);px(glow,2,5,49);px(iron,1,8,51)
  for(let x=4;x<48;x+=6){px(dark,x,7,3);px(dark,x+1,6,3);px(gold,x+3,7,3);px(gold,x+4,6,3)}
  by(dark,22,3,9,7);px(lift>18?'#00da90':blink?'#ff4324':'#b8293b',23,4,7,5)
  px(lift>18?mint:rose,24,5,5);px(white,24,5,2)
 })
}
return {pup,house,crate}
})()
if(typeof module!=='undefined')module.exports=Socorro
