// Boteco da Virada. Sprites desenhados na malha de pixels, com quadros reaproveitados.
window.Boteco=(()=>{
'use strict';
const K='#20132e',U='#432046',D='#6a3447',W='#fff9df',wh='#fff',Y='#ffd137',H='#fff987',O='#ff8e1a',R='#ff3c4c',B='#ae193f',P='#ff7781',T='#24dfbf',L='#bbffef',A='#078099',G='#24477a',F='#5489c9',M='#acc1de',V='#9040cd';
const {floor,round,abs,sin,cos,PI,max,min}=Math;
const palettes=[
 ['#f99856','#ba5041','#ffd295','#e46046'],
 ['#b85e3d','#7e3840','#f39b62','#9a3743'],
 ['#ffbd83','#df7353','#ffe2ad','#ed7860'],
 ['#8f4835','#60293a','#d98757','#923038']
];
const tops=[[Y,'#e67926',H],[T,'#0e93a4',L],[P,'#bf2356','#ffbbb1'],[W,'#9d9bd0',wh],['#8163f1','#502d91','#c9b7ff'],['#45bbf4','#2b5cad','#b7efff']];
const looks=[
 [[0,0,1],[1,1,2]],[[2,3,2],[3,2,3]],[[4,5,0],[5,4,1]]
];
const cache=new Map();
let g;
function cv(w,h){
 const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
 c.width=w;c.height=h;return c
}
function box(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h)}
function cut(c,x,y,w,h,k=1){
 box(c,x+k,y,w-k*2,h);
 for(let i=0;i<k;i++){const a=k-i;box(c,x+i,y+a,1,h-a*2);box(c,x+w-i-1,y+a,1,h-a*2)}
}
function dot(c,x,y,r,q=r){
 for(let i=-q;i<=q;i++){const d=floor((r+.44)*Math.sqrt(1-(i/(q+.34))**2));box(c,x-d,y+i,2*d+1)}
}
function line(c,x,y,a,b,r=0){
 const n=max(abs(x-a),abs(y-b),1);
 for(let i=0;i<=n;i++)box(c,round(x+(a-x)*i/n)-r,round(y+(b-y)*i/n)-r,2*r+1,2*r+1)
}
function stamp(x,y,rows,p){
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++)if(p[rows[j][i]])box(p[rows[j][i]],x+i,y+j)
}
function star(x,y){
 stamp(x-5,y-5,['.....k.....','....khk....','....khk....','.kkkhhykkk.','khhhhhyyyyk','.kyyyyyyok.','..kyyyyok..','..kyyyook..','..kyokook..','.kyok.kook.','.kkk...kkk.'],{k:K,h:H,y:Y,o:O})
}
function spark(x,y,f){
 for(let i=0;i<9;i++){
  const a=2*PI*i/9+.15*(f%6),dist=6+(i+f)%4;
  const dx=round(cos(a)*dist),dy=round(sin(a)*dist);
  line([O,Y,W,T][(i+f)%4],x+dx,y+dy,x+round(dx*.72),y+round(dy*.72));
  if((i+f)%2)box(H,x+round(dx*1.4),y+round(dy*1.4),2,2)
 }
 dot(O,x,y,4);box(Y,x-6,y-1,13,3);box(Y,x-1,y-6,3,13);
 dot(H,x,y,3);box(wh,x-4,y,9);box(wh,x,y-4,1,9);box(W,x-1,y-1,3,3)
}
function mug(x,y,f,foam=true){
 // Origem no centro da base. Caneca com alça, espuma e reflexos.
 cut(K,x-10,y-14,10,11,2);cut(M,x-9,y-13,8,9);cut(K,x-8,y-12,6,7);
 cut(K,x-6,y-16,14,17,2);cut(M,x-5,y-15,12,14);box(W,x-4,y-14,10,13);
 box('#ac4720',x-4,y-13,10,11);box(O,x-4,y-13,8,10);box(Y,x-3,y-13,5,10);box(W,x-4,y-11,1,7);
 box(H,x-1,y-9,1,6);box(Y,x+3,y-8,1,5);box(W,x+5,y-12,1,3);box(W,x-2,y-1,6);
 if(foam){
  cut(K,x-7,y-18,15,7,2);dot(K,x-3,y-17,3);dot(K,x+1,y-18,3);
  cut('#ffdf86',x-6,y-17,13,5);dot(W,x-3,y-17,2);dot(W,x+1,y-18,2);
  box(W,x-5,y-16,11,3);box(wh,x-3,y-18,4,2);box(W,x+3,y-14,2,4+f%2);box(H,x+2,y-10,2,2);
 }
 box(W,x+1,y-4-f%6);box(W,x+3,y-4-(f+2)%5)
}
function bottle(x,y){
 stamp(x-5,y-24,[
 '...kkkkk...','...kgyyk...','...kbobk...','...klbbk...','...kybbk...','...koobk...','..klobbkk..','.klobbbbbk.','kloobbbbdkk',
 'kloobbbbdbk','klobbbbbbdk','kwggggggggk','kwwwwwwwwwk','kwrrrgrrrwk','kwrrgygrrwk','kwrrrgrrrwk','kwwwwwwwwwk','kgggggggggk','klobbbbbbdk','klobbbbbbdk','koobbbbbbdk','kbbbbbbdddk','kdddggddddk','.kkkkkkkkk.'
 ],{k:K,b:'#763426',d:'#491a28',o:'#d36b24',l:'#ffc95a',g:O,y:Y,w:W,r:B})
}
function chair(){
 for(const x of [-18,8]){
   line(K,x,-26,x+(x<0?-4:4),-3,3);line(B,x,-26,x+(x<0?-4:4),-3,2);line(R,x+1,-26,x+(x<0?-3:5),-3)
 }
 cut(K,-23,-32,37,10,3);cut(B,-22,-31,35,7);box(R,-19,-31,30,3);
 line(K,-26,-54,-20,-31,4);line(R,-26,-54,-20,-31,2);line(P,-28,-54,-22,-32);
 cut(K,-30,-61,16,9,3);cut(R,-28,-59,14,6,2);box(P,-26,-59,10,2)
}
function legs(tuck,tan){
 for(let i=0;i<2;i++){
  const kx=11+i*8-round(tuck*(i?5:10)),ky=-29+(i?-2:0)-round(tuck*(i?7:4))
  const ax=kx+(i?2:-3)-round(tuck*(i?4:11)),ay=-6-round(tuck*(i?5:10))
  line(K,kx,ky,ax,ay,5);line(tan[1],kx,ky,ax,ay,3);line(tan[0],kx+1,ky,ax+1,ay,2)
  line(K,-5+i*4,-34,kx,ky,7);line(G,-5+i*4,-34,kx,ky,5);
  line(F,-6+i*4,-37,kx,-34-round(tuck*4),2);box(M,kx-3,-33-round(tuck*4),4);
  cut(K,ax-6,ay-4,14,9,2);cut(K,ax-3,ay-2,17,8,2);cut(W,ax-5,ay-3,11,6);cut(M,ax-4,ay,16,5);box(W,ax-3,ay,13,3);box(K,ax-3,ay+3,15);box(R,ax-2,ay-2,3,3);box(R,ax+3,ay-1,2,2)
 }
}
function face(h,tan,panic,settled,blink,sip,speech=0){
 const [skin,shade,glow,cheek]=tan, hair=[K,'#5b2532','#8e8196',K,'#833522','#412442'][h], hi=['#714047','#c54740','#f3e7d6','#644469','#fb8c38','#a74943'][h];
 const lady=h===1||h===3;
 if(lady){
  cut(K,-17,-17,32,42,9);cut(hair,-15,-16,28,39,8);box(hi,-15,-10,2,23);
  if(h===1){dot(K,-13,-13,9);dot(hi,-14,-14,6);dot(hair,-12,-13,6)}
 }
 // Ears and angular jaw
 cut(K,-13,-13,27,32,7);cut(shade,-11,-12,24,29,6);cut(skin,-8,-12,21,27,5);box(skin,-5,11,14,5);
 cut(K,-16,-1,8,11,3);cut(skin,-14,0,6,8,2);box(shade,-13,2,3,3);box(glow,-13,1,4);
 box(glow,11,-5,2,6);box(glow,9,-8,2,2);box(glow,9,3,3,2);
 if(h===3||h===0){
  const curls=[[-13,-8],[-11,-12],[-6,-15],[0,-16],[7,-15],[12,-11],[-14,-3]];
  for(const [x,y] of curls)dot(K,x,y,h===3?7:5);
  for(const [x,y] of curls){dot(hair,x,y,4);box(hi,x-2,y-3,4);box(hi,x-3,y-2,2)}
  if(h===3){line(B,-16,-10,-7,-17,2);line(R,-17,-11,-8,-18);dot(K,-12,-14,4);dot(P,-13,-15,3);box(Y,-14,-16,3,3)}
 }else{
  cut(K,-14,-17,28,10,4);cut(hair,-13,-15,26,7,3);box(hair,-12,-11,5,10);box(hair,-10,-10,5,5);box(hi,-11,-12,2,7);box(hi,-10,-13,5,2);
  if(h===2){
   cut(skin,-6,-15,15,11,4);box(glow,-2,-15,7,2);line(hi,10,-11,12,-8,1);box(hi,-11,-5,2,4)
  }else{
   cut(K,-7,-20,18,8,3);cut(hair,-7,-18,19,8,3);box(hi,-4,-18,8,2);box(hi,2,-16,6);box(hi,-7,-14,10);
   if(h===1){line(hair,-10,-5,0,-12,2);line(hi,-9,-8,-3,-13)}
   if(h===5){
    cut(K,-16,-18,29,10,3);cut(W,-14,-17,25,9,2);box(M,-14,-14,5,5);box(R,0,-15,6,3);box(K,-5,-11,24,4);box(O,-4,-10,21,2)
   }
  }
 }
 // Distinct brows, pupils and highlights
 for(const x of [-5,6]){
  let y=panic?-3:-2;
  if(panic){cut(K,x-1,y-1,8,9,2);cut(wh,x,y,6,7,2);box(K,x+2,y+2,3,4);box(wh,x+2,y+2)}
  else if(settled&&!blink){
   cut(W,x,y+1,6,6);box(K,x+2,y+2,4,5);box(wh,x+3,y+2,2)
  }
  else if(blink||settled||sip){box(K,x,1,6,2);box(K,x+1,0,4,2);if(lady)box(K,x-1,0,2)}
  else{cut(W,x,y,6,7,1);box(K,x+2,y,4,7);box(wh,x+3,y+1,2,2);box(K,x,y-1,6);if(lady)box(K,x-1,-3,3)}
  const ey=panic?-7:-6;
  if(settled){
   const a=x<0?-1:1
   line(K,x,ey-a,x+5,ey+a);line(K,x,ey+1-a,x+5,ey+1+a)
  }else{box(K,x,ey,5,2);box(K,x-1,ey+1,2);box(K,x+4,ey+1,2)}
  box(cheek,x-1,5,5,2)
 }
 box(shade,3,3,2,4);box(shade,4,6,4);box(glow,5,4,2,2);
 if(lady){
  cut(K,-15,7,6,8,2);cut(Y,-14,8,4,6);box(shade,-13,9,2,3);box(H,-14,8,2,2)
 }else{
  if(h!==2){box(hair,-10,5,3,7);box(hair,-8,10,3,5);box(hair,-5,13,4,4);box(hair,-3,14,12,4);box(hair,9,12,3,4);box(hi,-6,13,2,2);box(hi,0,16,4)}
  cut(hair,-4,7,15,4);box(hair,-5,9,3,3);box(hair,10,8,2,4);box(hi,-3,8,5);box(hi,6,8,3)
 }
 if(panic){cut(K,0,8,9,9,3);box(W,2,9,5,2);box(R,2,14,5,2);box(P,3,14,3)}
 else if(settled){
  if(speech){
   const w=speech===2?10:7
   cut(K,4-floor(w/2),9,w,4+speech,2)
   box(W,2,10,5);box(speech===2?P:R,3,11+speech,4)
  }else{box(K,1,10,7,2);box(K,0,11,2,2);box(K,7,11,2,2)}
 }
 else if(sip){box(K,3,10,6,3)}
 else{cut(K,-2,9,12,6,2);box(K,-3,8,2,4);box(K,8,8,3,4);box(W,-1,9,10,2);if(!settled)box(P,1,13,6);if(lady)box('#bf2449',0,15,7)}
 if(panic){box(L,-15,-8,2,4);box(W,-15,-8);box(W,-19,-4,2,2)}
}
function arm(x,y,bx,by,ex,ey,tan,shirt,hand=true){
 line(K,x,y,bx,by,5);line(K,bx,by,ex,ey,4);line(tan[1],bx,by,ex,ey,3);line(tan[0],bx+1,by-1,ex+1,ey-1,2);
 line(tan[2],bx+1,by-3,ex+1,ey-3);
 const mx=round((bx+x)/2),my=round((by+y)/2)
 line(shirt[1],x,y,bx,by,3);line(shirt[0],x,y,mx,my,4);line(shirt[2],x-2,y-3,mx-2,my-3)
 if(hand)fist(ex,ey,tan)
}
function fist(x,y,tan){
 cut(K,x-4,y-4,9,10,2);cut(tan[1],x-3,y-3,7,8);cut(tan[0],x-3,y-3,6,6);box(tan[2],x-2,y-3,4,2);box(tan[1],x+1,y,2);box(tan[1],x+1,y+2,2)
}
// A mão espalmada fica à frente da camisa depois do susto.
function palm(x,y,tan){
 cut(K,x-5,y-3,11,9,2);cut(tan[1],x-4,y-2,9,7)
 for(let i=0;i<4;i++){
  const yy=y-2+2*i,tx=x+4+(i<2?1:0)
  line(K,x,yy,tx,yy-3,1)
 }
 for(let i=0;i<4;i++){
  const yy=y-2+2*i,tx=x+4+(i<2?1:0)
  line(i?tan[0]:tan[2],x,yy,tx,yy-3)
 }
 line(K,x-4,y,x-4,y-5,1);line(tan[0],x-4,y,x-4,y-5)
 cut(tan[0],x-4,y-2,6,6);box(tan[2],x-4,y-2,3)
}
function guest(x,dir,style,f,reaction,drinks){
 const [hair,c,skin]=style,tan=palettes[skin],shirt=tops[c];
 const idle=reaction<0,shocked=!idle&&reaction<.755,settled=reaction>=.755
 // Partidas defasadas, trajetória parabólica e amortecimento após a queda.
 const delay=drinks?.045:.109
 const p=max(0,min(1,(reaction-delay)/.63)),curve=4*p*(1-p)
 const leap=round((drinks?36:33)*curve)
 const tuck=min(1,curve*1.35)
 const land=max(0,min(1,(reaction-delay-.63)/.15))
 const load=idle?0:round(3*sin(land*PI)+(reaction<delay?2:0))
 const bow=settled?round(4*sin(PI*min(1,(reaction-.755)/.48))):0
 const speech=settled&&reaction<3.4?[1,2,1,0,1,2,0,2,1,0,0,0][(floor(reaction*12)+(drinks?0:3))%12]:0
 const blink=settled?(bow>2||abs(reaction-(drinks?2.4:2.67))<.09):f===3
 const sip=idle&&drinks&&f>=5&&f<=9
 g.save();g.translate(x,0);g.scale(dir,1);chair()
 // O corpo sai da cadeira, gira para trás e permanece caído no chão.
 if(!idle){const fall=min(1,p*1.2);g.translate(-round(13*fall),round(9*fall));g.rotate(-1.19*fall)}
 g.translate(-round(6*curve),-leap);legs(tuck,tan)
 const bob=idle?round(sin(f*PI/6)):load+round(bow/2)
 g.translate(0,bob)
 const raise=shocked?round(16*tuck):0
 const hx=shocked?24:drinks?(sip?9:24):24
 const hy=shocked?-67-raise:drinks?(sip?-65:-53+round(2*sin(f*.53))):settled?-47:-68+round(2*sin(f*.53))
 if(settled)arm(9,-54,16,-44,13,-38,tan,shirt)
 else arm(9,-54,17,shocked?-51-raise:-47,hx,hy,tan,shirt,false)
 cut(K,-15,-60,31,31,5);cut(shirt[1],-13,-58,27,27,4);cut(shirt[0],-9,-59,21,26,3);
 box(shirt[2],10,-53,2,15);box(shirt[2],-7,-38,14,2);box(shirt[1],-12,-36,16,2);
 cut(K,-7,-64,15,11,3);cut(tan[1],-6,-62,13,8,3);box(tan[0],-2,-58,7,4);box(shirt[1],-3,-53,9);box(shirt[2],-1,-52,7)
 if(hair%2){line(Y,-6,-56,2,-47);line(Y,3,-47,8,-54);box(H,1,-47,3,2);box(shirt[1],-10,-44,18,2);box(shirt[2],-10,-42,20)}
 else{box(shirt[2],-12,-45,24,3);box(shirt[1],-11,-42,22);cut(shirt[1],3,-52,6,7);box(Y,4,-51,4,4);box(K,-11,-31,16,2)}
 g.save()
 g.translate(shocked?-1:settled?1+round(bow/2):0,-75-(shocked?2:0)+bow)
 face(hair,tan,shocked,settled,blink,sip,speech)
 g.restore()
 if(settled){
  arm(-11,-54,-19,-39,-3,-48,tan,shirt,false)
  palm(-3,-48,tan)
 }else{
  if(drinks){
   mug(hx+5,hy+6,f,!shocked)
   if(shocked)for(let i=0;i<7;i++){
    const xx=hx+4+i*3,yy=hy-9-i-round(3*curve)+round(42*p*p)
    dot(i%2?W:Y,xx,yy,1+(i%2))
   }
  }else if(idle){
   line(K,hx,hy,hx+10,hy-17,1);line(M,hx,hy-2,hx+10,hy-17)
   spark(hx+10,hy-17,f)
  }
  if(shocked){
   const drop=round(30*max(0,(p-.77)/.23))
   arm(-11,-54,-23,-54-round(tuck*6),-24,-63-raise+drop,tan,shirt,false)
   palm(-24,-63-raise+drop,tan)
   if(drinks)fist(hx,hy,tan)
   else palm(hx,hy,tan)
  }else{
   fist(hx,hy,tan);arm(-11,-54,-14,-38,5,-33,tan,shirt)
  }
 }
 g.restore()
}
function table(v){
 const check=[R,T,'#ff794a'][v],shade=[B,A,'#c53040'][v],fade=['#ffada1','#8be5d6','#ffcb87'][v]
 for(let side of [-1,1]){
  const x=side*25;line(K,x,-30,x+side*4,-4,4);line(shade,x,-30,x+side*4,-4,2);line(check,x+1,-28,x+side*4+1,-4,1);
  box(K,x-3+side*4,-2,7,2)
 }
 cut(K,-40,-45,81,10,4);cut(fade,-38,-43,77,8,2);
 for(let i=0;i<13;i++)box(i%2?check:W,-38+i*6,-41,6,3);
 cut(K,-42,-38,84,15,2);box(check,-40,-36,80,10)
 for(let i=0;i<16;i++){
  const x=-40+i*5;
  box(i%2?check:W,x,-36,5,5);box(i%2?W:check,x,-31,5,5);
  box(i%2?fade:shade,x,-28,5,3)
 }
 box(shade,-39,-25,78)
 bottle(-28,-40);mug(29,-40,1)
 cut(K,-25,-42,18,6,2);cut(W,-24,-41,16,3);box(M,-22,-39,12)
 for(let i=0;i<3;i++){
  const x=-22+i*5,dy=i===1?2:0;cut(K,x-1,-46-dy,7,6+dy);cut(O,x,-45-dy,5,4+dy);box(Y,x+1,-45-dy,3,2);box(W,x+1,-45-dy)
 }
}
function bucket(f,off){
 if(!off){
  for(const [x,y,d,c] of [[-6,-62,-1,R],[7,-60,1,T],[0,-65,0,V]]){
   line(K,x,-47,x+d*4,y,4);line(c,x,-47,x+d*4,y,3)
   for(let i=0;i<2;i++)line(W,x-2+d*(1+i),-53-i*5,x+2+d*(1+i),-55-i*5,1)
   for(let i=0;i<=5;i++)box(K,x+d*4-5+i,y-i,11-2*i)
   for(let i=0;i<4;i++)box(c,x+d*4-3+i,y-i,7-i*2)
   box(W,x+d*4-2,y-1,2)
  }
  spark(0,-71,f)
 }
 cut(K,-12,-54,25,18,3);cut(off?G:B,-10,-52,21,14,2);box(off?F:R,-9,-51,16,12);box(off?M:P,-9,-50,2,10)
 cut(K,-14,-55,29,6);box(off?M:O,-12,-54,25,3);box(off?W:H,-12,-54,24)
 box(K,-11,-40,23);box(off?M:Y,-10,-39,21,2)
 if(!off)star(0,-45)
 else{box(K,-6,-46,3,2);box(K,4,-46,3,2);box(K,-3,-43,7);box(K,-4,-44);box(K,4,-44)}
}
function mesa(ctx,x,y,s=1,t=0,reacao=-1,variant=0,extinguished=reacao>=0){
 // Mais quadros no salto, menos na fala. A partir de 3,4 s há um só quadro em repouso.
 const v=((variant|0)%3+3)%3,f=reacao<0?floor(abs(t)*8)%12:0
 const rf=reacao<0?-1:reacao>=3.4?3.4:reacao<1.25?floor(reacao*24)/24:floor(reacao*12)/12
 const key='b'+v+':'+rf+':'+f+':'+Number(extinguished);
 let tile=cache.get(key);
 if(!tile){
  tile=cv(330,168);g=tile.getContext('2d');g.translate(165,145);
  guest(-48,1,looks[v][0],f,rf,true);guest(48,-1,looks[v][1],(f+4)%12,rf,false);
  table(v);bucket(f,extinguished);
  cache.set(key,tile)
 }
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(tile,round(x-s*165),round(y-s*145),round(330*s),round(168*s));ctx.restore()
}
function barrel(){
 const teal='#04968d',green='#016579',cyan='#36e4c0',dark='#123358',blue='#256086',purple='#514980';
 // Raised ring sight.
 cut(K,-6,-86,13,12,3);cut(blue,-5,-85,11,10,3);
 g.clearRect(-3,-83,7,6);box(Y,0,-82,1,5);box(H,-1,-82,3,2);
 for(const a of [-1,1]){
  cut(K,a*11-2,-80,5,9);box(blue,a*11-1,-79,3,7);box(H,a*11-1,-78,3,2)
 }
 // Bands span the barrel in perspective. Coloured highlights are deliberately stepped.
 function band(y,h,w,z,cols){
  for(let j=0;j<h;j++){
    const d=round(w+(z-w)*j/(h-1));
    for(let x=-d;x<=d;x++){
      const a=(x/d+1)*.5,b=round(3*(1-(x/d)**2));
      let c=(abs(x)>=d-1||j===0||j===h-1)?K:cols[a<.16?0:a<.24?1:a<.29?2:a<.38?1:a<.49?3:a<.76?0:a<.87?4:5];
      if(j===1&&abs(x)<d-1)c=cols[2];
      if(j===h-2&&abs(x)<d-1)c=cols[5];
      box(c,x,y+j-b)
    }
  }
 }
 const metallic=[blue,F,M,'#3375a1',dark,U],enamel=[teal,cyan,L,T,green,dark],stripe=[O,Y,W,H,'#ef6523','#af3341']
 band(-73,71,12,24,enamel)
 band(-74,12,14,15,metallic)
 band(-69,6,15,15,stripe)
 band(-62,10,12,14,enamel)
 band(-53,10,16,17,stripe)
 band(-45,30,16,21,enamel)
 // Rear reinforced receiver.
 band(-23,14,22,25,metallic)
 band(-19,8,23,25,stripe)
 band(-13,30,24,29,enamel)
 for(let a of [-1,1]){
  const x=a*16;
  dot(K,x,-30,2);dot(M,x,-30,1);box(W,x-1,-31)
  dot(K,x,-18,2);box(blue,x-1,-19,3,3);box(M,x-1,-19,2)
 }
 // Enamel insignia on top of the tube.
 cut(K,-10,-45,21,19,5);cut(green,-9,-44,19,17,5);cut(dark,-8,-43,17,15,4);
 star(0,-36);box(W,-4,-44,9);box(T,-4,-28,9)
 // Dog's grip at each side, with three curled toes and a cream thumb.
 for(const a of [-1,1]){
   g.save();g.scale(a,1);g.translate(1,a===1?2:-3);
   const fur='#ffad31',warm='#ff741b',brown='#b84428',milk='#ffecaf',tan='#ffcc79';
   cut(K,13,-15,21,30,5);cut(brown,15,-15,17,28,5);cut(warm,15,-15,14,27,4);box(fur,16,-12,8,15);
   cut(K,15,-30,17,23,6);cut(brown,16,-28,14,18,4);cut(fur,17,-28,12,16,4);box(warm,26,-23,4,12);
   for(let j=2;j>=0;j--){
     const x=14+2*j,y=-32+j*6;
     cut(K,x,y,13,11,3);cut(tan,x+2,y+1,9,8,2);cut(milk,x+2,y+1,7,6,2);
     box(W,x+3,y+1,5,2);box(fur,x+8,y+5,2,3);box(brown,x+9,y+7)
   }
   cut(K,23,-24,9,14,3);cut(fur,24,-22,6,10,2);box(tan,25,-21,3,4);box(warm,28,-17,2,5);box(brown,28,-12,3)
   box(fur,20,-10,8,4);box(fur,23,-13,3,5);
   g.restore()
 }
}
function canhao(ctx,x,y,s=1,t=0,angulo=0,recuo=0){
 let tile=cache.get('l')
 if(!tile){tile=cv(74,115);g=tile.getContext('2d');g.translate(37,87);barrel();cache.set('l',tile)}
 const a=max(-1.35,min(1.35,angulo)),r=min(1,max(0,recuo));
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(round(x),round(y));ctx.rotate(a);
 ctx.scale(s,s);ctx.translate(0,round(r*13+sin(t*3)*.9));
 ctx.drawImage(tile,-37,-87);ctx.restore()
}
return {mesa,canhao}
})()
