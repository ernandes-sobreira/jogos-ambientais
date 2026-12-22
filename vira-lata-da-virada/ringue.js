/* Sprites de luta. A origem é o ponto médio entre os pés. O quadro
   é composto em pixels inteiros, com o adversário espelhado no final. */
const Ringue=(()=>{
'use strict'
const {sin,cos,round:r,floor,min,max,abs,sqrt,PI}=Math
const K='#231331',D='#461d3c',B='#773042',W='#fffce7',H='#fff3ad',Y='#ffdb43',O='#ff8f27',
 R='#fa3242',P='#ff7974',V='#ac123f',C='#8dfde5',T='#00c2ae',A='#08788b',
 J='#1b456f',N='#132846',F='#4583bc',M='#a9c4e0',I='#edfaff',
 G='#ffad2e',L='#ffd458',U='#cf5627',E='#93332c',Q='#ffd48a'
let g
const cache=new Map()
function box(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(r(x),r(y),r(w),r(h))}
function cut(c,x,y,w,h,d=1){
 for(let i=0;i<h;i++){const a=max(0,d-min(i,h-i-1));box(c,x+a,y+i,w-2*a)}
}
function oval(c,x,y,w,h=w){
 for(let i=-h;i<=h;i++){const a=floor((w+.36)*sqrt(1-(i/(h+.37))**2));box(c,x-a,y+i,2*a+1)}
}
function line(c,x,y,X,Y,sz=0){
 const d=max(abs(X-x),abs(Y-y),1)
 for(let i=0;i<=d;i++)box(c,x+(X-x)*i/d-sz,y+(Y-y)*i/d-sz,sz*2+1,sz*2+1)
}
function limb(coords,radius,base,shine){
 for(const [c,s,d] of [[K,radius,0],[base,radius-1,0],[shine,radius-2,-1]]){
  if(!c)continue
  for(let i=2;i<coords.length;i+=2)line(c,coords[i-2],coords[i-1]+d,coords[i],coords[i+1]+d,s)
 }
}
function stamp(x,y,rows,map){
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  let c=map[rows[j][i]];if(c)box(c,x+i,y+j)
 }
}
function at(x,y,fn){g.save();g.translate(r(x),r(y));fn();g.restore()}
function twinkle(x,y,col){
 at(x,y,()=>{box(K,-4,-1,9,3);box(K,-1,-4,3,9);box(K,-2,-2,5,5)
 box(col,-3,0,7);box(col,0,-3,1,7);box(col,-1,-1,3,3);box(W,0,0)})
}
function stars(x,y,f){
 for(let i=0;i<3;i++){
  const a=f*PI/6+i*2*PI/3
  twinkle(x+r(14*cos(a)),y+r(4*sin(a)),i?Y:H)
 }
}
function tween(p){
 if(p<.16)return -p*.82
 if(p<.45)return -.13+1.13*(1-((.45-p)/.29)**2)
 if(p<.53)return 1
 return (1-p)**2/.47**2
}
function move(pose,p,f){
 const phase=f*PI/6,up=+['win','lose'].includes(pose)
 const hit=pose==='hurt'?sin(PI*(p**.67)):0,punch=['attack','punch'].includes(pose)?tween(p):0
 const guard=pose==='guard'?1:0,wind=pose==='windup'?1:0
 const bark=pose==='bark'?sin(PI*sqrt(p)):0
 const win=up&&pose==='win'?1:0,lose=up&&pose==='lose'?1:0
 const dx=r(6*punch-7*hit-3*wind+3*bark-3*guard-2*lose)
 const bob=r((1+sin(phase))*(win?2:1)+guard*3+wind*2-hit*3-3*win+lose*10)
 return {phase,hit,punch,guard,wind,bark,win,lose,dx,bob}
}
function glove(x,y,far,horizontal=false){
 at(x,y,()=>{
  const c=far?'#e3213d':R,shadow=far?'#73133d':V
  if(!horizontal){
   cut(K,-6,2,11,9,2);cut(shadow,-5,3,9,7)
   box(W,-5,5,9,3);box(M,-5,7,9);box(M,-5,5,2,2)
  }else{
   cut(K,-12,-5,10,11,2);cut(shadow,-11,-4,8,9)
   box(W,-9,-4,3,9);box(M,-9,3,3,2)
  }
  cut(K,-7,-7,16,15,5);cut(shadow,-6,-6,14,13,4)
  cut(c,-5,-6,13,11,4);box(P,-3,-5,7,2);box(P,4,-4,2,2)
  box(W,-3,-5,4);box(P,-4,-4,2,2)
  box(shadow,4,2,3);box(shadow,5,1,2)
  cut(K,-8,-1,7,7,2);cut(c,-7,0,6,5,1);box(shadow,-6,4,5);box(P,-6,0,3)
  box(c,-3,0,3,3)
 })
}
function dogHead(x,y,m,f){
 const {hit,phase,bark,punch,win,lose}=m
 at(x,y,()=>{
  cut(K,-13,-13,27,27,8);cut(U,-12,-12,25,25,7)
  cut(O,-11,-12,24,23,7);cut(G,-9,-12,22,22,6)
  // Golden forelock and a single floppy ear.
  stamp(-9,-15,['..kkk.kkk','.kgggkyyykk','kgyyylllyyyyk','.kyylllyyyyggg','..glllyyyggggg','...yyygggggggg'],{k:K,g:G,y:L,l:H})
  const ear=r(sin(phase+1)*1.7-6*punch-5*bark+3*lose)
  const lobes=[[-11,-6],[-14,-5],[-17,-3+r(ear*.5)],[-19,1+ear]]
  for(const [col,w] of [[K,6],[B,5],[E,4]])for(const [ax,ay] of lobes)oval(col,ax,ay,w,w-1)
  line(U,-11,-9,-17,-5+r(ear*.6),1);box(O,-13,-8,3)
  oval(B,-20,3+ear,2,1);box(U,-21,-1+ear,2)
  // Eyes, eyebrows, and muzzle.
  for(let i=0;i<2;i++){
   let ex=i?10:0
   if(hit>.2||bark>.35||lose){
    line(K,ex-2,-4,ex+2,-2);line(K,ex+2,-2,ex-2,0)
   }else if(win){
    line(K,ex-3,-2,ex,-5);line(K,ex,-5,ex+2,-2)
   }else{
    oval(K,ex,-2,i?3:4,5);oval(W,ex,-2,i?2:3,4)
    oval(K,ex+1,-1,2,4);box(W,ex,-4,2,2);box('#75537d',ex+1,1,2)
   }
   line(B,ex-3,-9+(i?2:0),ex+2,-9+(i?0:2),0)
   line(B,ex-3,-8+(i?2:0),ex+2,-8+(i?0:2),0)
  }
  box(P,-7,2,4,2);box('#ff9760',-8,3,2)
  const open=2+r(5*bark)+win
  cut(K,1,7,15,5+open,3);cut(B,3,8,11,3+open,2)
  cut(P,6,8+open,7,3,1);box(R,6,9+open,4)
  cut(K,-4,4,24,7,3);cut(K,4,1,17,9,3)
  cut(Q,-4,4,23,6,3);cut(W,-3,4,21,5,2)
  cut(W,5,2,15,6,2);box('#efb158',0,9,8)
  box(U,3,6,1);box(U,1,7);box(U,5,7)
  cut(K,13,0,10,7,2);cut('#51405d',14,1,8,4,1);box(W,15,1,4,2);box(K,16,5,5,2)
  if(m.jaw>.125){
    const low=11+r((6-5*m.snap)*m.jaw)
    cut(K,2,10,17,max(4,low-6),2)
    cut(D,4,10,14,max(2,low-9),1)
    cut(R,5,low-2,8,3);box(P,8,low-2,5)
    cut(K,4,low,16,4,2);box(Q,6,low+1,12,2);box(W,12,low+1,6)
    for(const i of [7,12,17]){
      box(W,i-1,9,3,2);box(W,i,11,1,2)
      box(W,i-2,low,2);box(W,i-1,low-1)
    }
  }
  if(hit>.24||lose)stars(-2,-21,f)
 })
}
function drawDog(pose,p,f){
 const m=move(pose,p,f)
 const {phase,hit,punch,guard,wind,bark,win,lose,dx,bob}=m
 const hip=r(dx*.36),hy=-17+r(bob*.72)
 const tailY=hy-10+r(sin(phase*2)*4+lose*12)
 limb([hip-5,hy-1,hip-15,hy-2,hip-21,tailY],3,U,G)
 oval(K,hip-22,tailY-1,3,4);oval(Q,hip-22,tailY-1,2,3);box(W,hip-23,tailY-4,3,3)
 for(const far of [true,false]){
  const leg=far?1:-1,ankle=leg*11,foot=ankle+2
  limb([hip+leg*5,hy,ankle+4,-10+r(lose*3),ankle,-5],4,far?E:U,far?U:O)
  cut(K,foot-6,-7,14,7,3);cut(far?'#ce8349':Q,foot-5,-6,12,5,2)
  box(far?Q:W,foot-3,-6,7,2);box(U,foot+1,-3,1,2);box(U,foot+4,-4,1,2)
 }
 let gy=-32+bob+r(3*bark+9*lose-12*win+sin(phase+1)*2)
 let gx=dx+19-r(punch*5+win*7+hit*6-guard*4)
 limb([dx+7,-30+bob,gx-4,gy+10,gx,gy+3],3,E,O)
 glove(gx,gy,true)
 limb([hip,hy-3,dx,-31+bob],9,U,G)
 oval(Q,dx+3,-24+bob,6,9);oval(W,dx+4,-24+bob,5,7)
 // Boxing shorts and striped waistband.
 cut(K,hip-10,hy-5,22,10,3);cut(J,hip-9,hy-4,20,8,2);box(F,hip-5,hy-2,15,4)
 box(K,hip-9,hy-5,20,4);box(W,hip-8,hy-4,18,2);box(Y,hip+1,hy-4,4,3)
 box(C,hip-6,hy-1,2,4);box(K,hip+1,hy+2,2,3)
 let knot=-34+bob
 limb([dx-7,knot,dx-15,knot+1,dx-22,knot+r(3*sin(phase))],3,V,R)
 box(P,dx-18,knot-1,8);line(K,dx-11,knot+2,dx-17,knot+6,2)
 line(R,dx-11,knot+2,dx-17,knot+6,1)
 cut(K,dx-11,knot-4,23,10,4);cut(V,dx-10,knot-3,21,8,3)
 cut(R,dx-9,knot-3,20,6,3);box(P,dx+1,knot,8,2)
 dogHead(dx+1+r(2*punch-3*hit),-48+bob-r(3*bark),m,f)
 let handX=dx+1+r(38*punch+9*guard-11*wind-8*win-12*hit-6*bark)
 let handY=-26+bob+r(-11*punch-10*guard+5*wind-15*win+6*lose+3*bark+sin(phase)*2)
 let elbowX=dx-9+r(23*punch+7*guard-3*wind),elbowY=-20+bob-r(16*punch+5*guard+11*win)
 limb([dx-7,-29+bob,elbowX,elbowY,handX-3,handY+3],4,U,G);line(L,dx-9,-32+bob,elbowX-2,elbowY-2)
 glove(handX,handY,false,punch>.28)
}
// Os valores das articulações são relativos ao centro entre as patas em repouso.
// A pancada chega à extensão máxima nos dois quadros que cercam 47%.
function step(a,b,p){
 const u=max(0,min(1,(p-a)/(b-a)))
 return u*u*(3-2*u)
}
function arc(p,a,b,c,d){return step(a,b,p)*(1-step(c,d,p))}
function blend(a,b,w){return r(a+(b-a)*w)}
// Giramos a grade inteira em torno da articulação e buscamos o texel mais
// próximo. Assim a borda também é um pixel sólido nos quadros inclinados.
function angled(x,y,rot,fn){
 if(abs(rot)<.045){at(x,y,fn);return}
 const size=32,mid=size/2,screen=g,art=new Array(size*size)
 g={fillRect(a,b,w,h){
  for(let j=b;j<b+h;j++)for(let i=a;i<a+w;i++)art[(j+mid)*size+i+mid]=this.fillStyle
 }}
 fn();g=screen
 const u=cos(rot),v=sin(rot)
 for(let j=-mid;j<mid;j++)for(let i=-mid;i<mid;i++){
  const a=mid+r(u*i+v*j),b=mid+r(u*j-v*i)
  if(a<0||a>=size||b<0||b>=size)continue
  const paint=art[b*size+a]
  if(paint)box(paint,x+i,y+j)
 }
}
function strikeFoot(x,y,far,tilt){
 angled(x,y,tilt,()=>{
  cut(K,-5,-4,14,9,3)
  cut(far?'#c58042':Q,-4,-3,12,7,2)
  box(far?Q:W,-3,-3,7,3);box(far?U:'#eda854',-3,2,8)
  line(B,2,1,5,1);line(B,3,-2,6,-2)
  box(far?'#a84533':U,6,-1,1,2);box(far?U:W,4,2,2)
 })
}
function strikeTorso(hx,hy,sx,sy,tilt,phase,force){
 const dx=sx-hx,dy=sy-hy
 limb([hx,hy-3,sx,sy],9,U,G)
 const bellyX=hx+.48*dx+4,bellyY=hy+.48*dy+5*sin(tilt)
 oval(Q,bellyX,bellyY,7,7);oval(W,bellyX+1,bellyY,5,6)
 angled(hx,hy,tilt*.6,()=>{
  cut(K,-10,-5,22,10,3);cut(J,-9,-4,20,8,2);box(F,-5,-2,15,4)
  box(K,-9,-5,20,4);box(W,-8,-4,18,2);box(Y,1,-4,4,3)
  box(C,-6,-1,2,4);box(K,1,2,2,3)
 })
 const nx=sx+2*sin(tilt),ny=sy-2*cos(tilt)
 const u=ny+3*sin(phase)-7*force
 limb([nx-7,ny,nx-15,ny+1-2*force,nx-22-force*5,u],3,V,R)
 line(P,nx-18,ny-1-3*force,nx-8,ny-1)
 line(K,nx-11,ny+2,nx-17-force*3,ny+6-3*force,2)
 line(R,nx-11,ny+2,nx-17-force*3,ny+6-3*force,1)
 angled(nx,ny,tilt,()=>{
  cut(K,-11,-4,23,10,4);cut(V,-10,-3,21,8,3)
  cut(R,-9,-3,20,6,3);box(P,1,0,8,2)
 })
}
function drawStrike(pose,p,f){
 if(p===0||p===1){drawDog('idle',0,f);return}
 const bite=pose==='bite',fly=pose==='fly'
 const prep=arc(p,0,.14,.14,.32),land=arc(p,.72,.855,.855,1)
 const turn=arc(p,.09,.415,.555,.91)
 const chamber=arc(p,.1,.305,.645,.91)
 const reach=arc(p,.297,.45,.505,.69)
 const lean=arc(p,.115,.444,.53,.84)
 const jumpTime=max(0,min(1,(p-.135)/.68))
 const jump=fly?4*jumpTime*(1-jumpTime):0
 const phase=PI*(.2+3.5*p),crouch=6*prep+4*land
 const tilt=bite?1.36*lean-.11*prep:fly?-.87*lean+.23*prep+.26*land:-.51*turn+.19*prep
 const hx=r((bite?-3:fly?3:2)*turn-3*prep)
 const hy=r(-17+crouch-26*jump+(bite?3:fly?0:-2)*turn)
 const sx=hx+r(15*sin(tilt)),sy=hy-r(15*cos(tilt))
 const tx=hx-22-r((bite?2:7)*lean),ty=hy-10+r(sin(phase*2)*3-2*lean+4*jump-6*turn*(bite?1:-1))
 limb([hx-5,hy-1,hx-15,hy-2+5*jump,tx,ty],3,U,G)
 oval(K,tx-1,ty-1,3,4);oval(Q,tx-1,ty-1,2,3);box(W,tx-2,ty-4,3,3)
 function leg(far){
  const side=far?1:-1,active=far||fly
  let hipX=hx+side*5,hipY=hy
  let kx=side*11+4,ky=-10+r(crouch*.6),ax=side*11,ay=-4,footRotation=0
  if(bite){
   kx=blend(kx,hx+(far?4:-12),turn);ky=blend(ky,-11,turn)
   ax=blend(ax,hx+(far?-1:-19),turn)
  }else if(active){
   const w=fly?jump:chamber
   // Primeiro a flexão, depois a extensão da canela em arco.
   const tuckedX=hx+(far?16:11),tuckedY=hy+(far?-9:2)
   kx=blend(kx,tuckedX,w);ky=blend(ky,tuckedY,w)
   ax=blend(ax,hx+(far?13:6),w);ay=blend(ay,hy+(far?2:10),w)
   kx=blend(kx,far?21:16,reach);ky=blend(ky,fly?(far?-50:-39):-26,reach)
   ax=blend(ax,far?30:27,reach);ay=blend(ay,fly?(far?-49:-39):-28,reach)
   footRotation=.42*w-1.03*reach
  }else{
   kx=blend(kx,hx-3,turn);ky=blend(ky,-11,turn)
   ax=blend(ax,-6,turn)
  }
  const shade=far&&(fly||bite)
  limb([hipX,hipY,kx,ky,ax,ay],4,shade?E:U,shade?U:G)
  if(active&&!bite&&reach>.5)line(far?O:L,kx,ky-3,ax,ay-3)
  strikeFoot(ax,ay,shade,footRotation)
 }
 leg(true);if(!fly)leg(false)
 const gX=sx+19-r((fly?11:7)*turn),gY=sy+r((bite?10:-5)*turn)
 limb([sx+7,sy+2,gX-4,gY+8,gX,gY+3],3,E,O)
 glove(gX,gY,true)
 strikeTorso(hx,hy,sx,sy,tilt,phase,turn)
 if(fly)leg(false)
 const ex=sx+1+r(13*sin(tilt)),ey=sy-r(16*cos(tilt))-r(bite?3*turn:0)
 const jaw=bite?arc(p,.14,.365,.59,.76):0
 const m={hit:0,phase,bark:0,punch:lean,win:0,lose:0,jaw,
  snap:bite?arc(p,.379,.46,.52,.608):0}
 dogHead(ex,ey,m,f)
 const handX=blend(sx+1,sx+(bite?1:fly?-9:-8),turn)
 const handY=blend(sy+5,sy+(bite?7:fly?10:-5),turn)
 const elbowX=blend(sx-9,sx+(bite?-5:-18),turn)
 const elbowY=blend(sy+11,sy+(bite?8:fly?4:9),turn)
 limb([sx-7,sy+2,elbowX,elbowY,handX-3,handY+3],4,U,G)
 line(L,sx-9,sy,elbowX-2,elbowY-2);glove(handX,handY,false)
}

const skins=[['#ffb165','#c05a40','#ffde90'],['#bd6b40','#773146','#f99c56'],['#ffce99','#db704d','#ffefbc']]
function head(x,y,agent,skin,m,v,f){
 const [c,d,h]=skin,{win,lose,hit,wind,guard}=m
 at(x,y,()=>{
  cut(K,-13,-12,26,26,6);cut(d,-12,-11,24,24,5);cut(c,-7,-10,19,22,4)
  cut(K,-15,-2,7,9,2);cut(c,-14,-1,6,7,2);box(d,-12,1,3,2);box(h,-13,0,3)
  const hi=v===1?'#8f6276':v===2?'#e17d45':'#813638',hair=v===2?B:K
  cut(K,-14,-14,26,12,5);cut(hair,-13,-13,24,10,4);box(hair,-12,-6,5,5)
  box(hair,-9,-6,3,9);box(hi,-11,-5,2,4)
  if(agent){
   cut(K,-15,-17,28,13,5);cut(A,-14,-16,26,11,4);cut(T,-11,-16,23,10,4)
   box(C,-9,-15,12,2);box(K,-4,-8,22,4);box(A,-2,-7,19,2);box(T,4,-7,13)
   cut(K,0,-16,8,9,2);cut(Y,1,-15,6,7,2);box(W,2,-14,4);box(B,3,-12,2,3)
  }else{
   for(const [a,b] of [[-10,-10],[-5,-14],[1,-12],[8,-13],[11,-10]])oval(K,a,b,5)
   for(const [a,b] of [[-10,-10],[-5,-14],[1,-12],[8,-13],[11,-10]]){oval(hair,a,b,4);box(hi,a-2,b-3,4)}
   box(K,-14,-11,29,5);box(v===2?T:R,-13,-10,27,3);box(W,-10,-10,12)
   box(Y,5,-10,3,3)
  }
  for(let i=0;i<=1;i++){
   const ex=i?9:0
   if(lose||hit>.2){
    line(K,ex-2,-2,ex+2,0);line(K,ex+2,0,ex-2,2)
   }else if(win){line(K,ex-2,0,ex,-2);line(K,ex,-2,ex+2,0)}
   else{
    cut(K,ex-3,-3,7,7,2);cut(W,ex-2,-2,5,5)
    box(K,ex,-2,3,5);box(W,ex,-2)
    const brow=wind||guard?1:0
    line(K,ex-3,-5+(i?2+brow:0),ex+2,-5+(i?0:2+brow))
    line(K,ex-3,-4+(i?2+brow:0),ex+2,-4+(i?0:2+brow))
   }
  }
  cut(K,3,1,9,5,2);cut(d,4,1,7,4);box(c,4,1,6,3);box(h,5,1,4)
  box(d,-5,3,4,2)
  if(hit>.2||lose){
    oval(K,5,8,3,3);box(P,4,9,3)
    stars(-3,-23,f)
    cut(K,-9,0,5,7,2);cut(C,-8,1,3,5);box(W,-7,2,1,2)
  }else{
   cut(K,-2,5,13,6,2);box(W,0,6,10,3);box(M,3,8,1);box(M,8,6)
   if(win)box(R,1,8,6,2)
   if(agent||v===1){
    line(hair,-3,6,2,5,1);line(hair,9,5,12,6,1)
    box(hi,-2,5,5)
   }
  }
 })
}
function net(x,y,lean,f){
 const w=10,h=17
 at(x,y,()=>{
  for(let i=0;i<=h;i++){
   const d=r(3+7*sqrt(i/h)),u=r(lean*(1-i/h)),Y=i-h
   box(K,-d+u-1,Y,2);box(K,d+u,Y,2)
   box('#19457cbf',-d+u+1,Y,d*2-1)
   if(!i)box(K,u-d,Y-1,d*2+1)
   for(let j=-d;j<=d;j++){
    if((i+j)%5===0||(i-j)%5===0)box(i%3?C:W,j+u,Y)
   }
   box(I,u-d,Y);box(F,u+d,Y)
  }
  cut(K,-w-2,-2,2*w+5,7,3);cut(O,-w-1,-1,2*w+3,5,2)
  cut(N,-w+1,0,2*w-1,3);box(Y,-w+2,-1,2*w-3);box(H,-w+3,3,8)
  box(W,w-2,0,2);box(F,-4,1,9)
 })
}
function rocket(x,y,f,dir){
 at(x,y,()=>{
  limb([0,8,dir*2,-13],1,U,null)
  for(let i=0;i<14;i++){
   let off=r(i/6)*dir
   box(K,-4+off,-i,9)
   box(i%8<4?R:W,-3+off,-i,7);box(i%8<4?P:M,off+2,-i)
  }
  for(let i=0;i<=6;i++){
   box(K,dir*2-6+i,-14-i,13-2*i)
   if(i<5)box(Y,dir*2-4+i,-15-i,9-2*i)
  }
  box(W,dir*2+1,-16,2)
  if(f%4!==1)twinkle(-3,3,f%2?Y:R)
 })
}
function hand(x,y,skin,open=false){
 const [c,d,h]=skin
 at(x,y,()=>{
  if(open)for(let i=0;i<4;i++){
   const len=[3,6,7,5][i]
   line(K,-4+i*3,0,-5+i*3,-len-2,1);line(c,-4+i*3,0,-5+i*3,-len-2)
  }
  cut(K,-6,-5,13,12,4);cut(d,-5,-4,11,10,3);cut(c,-4,-4,10,8,2)
  box(h,-2,-4,6);box(h,3,-3,2,2)
  if(!open)for(let y=-1;y<=3;y+=2)box(d,3,y,3)
  cut(K,-6,0,6,6,2);cut(c,-5,1,5,4);box(h,-4,1,3)
 })
}
function drawFoe(kind,pose,p,v,f){
 const agent=kind==='agente',skin=skins[v],[sk,sd,sh]=skin
 const top=agent?[T,A,C]:[[Y,'#ec7a29',H],[P,'#bb2462','#ffd2c6'],['#947dff','#52248a','#ddc4ff']][v]
 const [bright,shade,glow]=top
 const m=move(pose,p,f),{hit,dx,bob,guard,punch,phase,wind,lose,win}=m
 const hip=r(dx*.55),hy=-26+r(bob*.5),y=-46+bob
 const holdX=dx+17+r((agent?7:-11)*punch-8*hit-2*wind-5*lose)
 const holdY=y+8+r(4*punch-9*wind+12*lose-4*guard+sin(phase))
 function arm(a,b,X,Y,hx,hy){
  limb([X,Y,hx,hy],4,sd,sk)
  limb([a,b,X,Y],5,shade,bright)
  line(glow,a-2,b-3,X-2,Y-3)
  box(agent?YELLOW:W,X-3,Y-2,7,2)
 }
 const YELLOW=Y
 arm(dx+7,y,dx+14,y+9,holdX,holdY)
 // Feet remain on the floor as the character shifts weight.
 for(const far of [true,false]){
  const ax=far?12:-11,kx=ax+4+r(dx*.4),ky=-15+r(bob*.5)
  limb([kx,ky,ax,-5],4,agent?N:sd,agent?J:sk)
  limb([hip+(far?5:-5),hy-1,kx,ky],5,N,far?J:F)
  if(!agent)line(M,kx-4,ky+3,kx+4,ky+3)
  const shoe=agent?N:R
  cut(K,ax-5,-8,12,8,2);cut(K,ax-4,-6,17,6,2)
  box(shoe,ax-4,-7,10,5);box(shoe,ax+4,-5,7,3)
  box(M,ax-4,-3,16,2);box(W,ax+5,-3,7)
  box(agent?F:W,ax+1,-6,3);box(agent?F:W,ax+3,-5,3)
 }
 if(!agent){rocket(dx-15,y-4,f,-1);rocket(dx-9,y-8,f,0)}
 limb([hip,hy-6,dx,y+3],11,shade,bright)
 cut(K,hip-11,hy-4,23,6,2);box(agent?N:J,hip-10,hy-3,21,3)
 box(agent?Y:W,hip+1,hy-3,6,3);box(B,hip+3,hy-2,2)
 if(agent){
  for(const i of [-6,7]){
   line(V,dx+i,y-4,hip+i,hy-6,2)
   line(O,dx+i,y-4,hip+i,hy-6,1)
   line(H,dx+i+1,y-3,hip+i+1,hy-6)
  }
  box(Y,hip-9,hy-9,20,3);box(H,hip-8,hy-9,16)
  cut(K,dx-3,y+4,8,8,2);cut(Y,dx-2,y+5,6,6,2);box(H,dx-1,y+5,3,2)
 }else{
  for(const [u,h] of [[-5,5],[5,7],[0,12],[8,13]]){
   const x=dx+u;box(glow,x-2,y+h,5);box(glow,x,y+h-2,1,5);box(shade,x,y+h)
  }
  line(K,dx+7,y-2,hip+7,hy-6);box(W,dx+6,y+7,2,2)
 }
 head(dx+2-r(hit*3),y-15,agent,skin,m,v,f)
 if(agent&&!lose&&!win){
  const nx=holdX+10+r(2*punch-5*wind),ny=holdY-12+r(14*punch-3*wind)
  limb([holdX-6,holdY+r((holdY-ny)*.55),nx-4,ny+3],2,F,M)
  net(nx,ny,3*r(sin(phase)) -r(5*punch),f)
 }
 hand(holdX,holdY,skin,!!lose)
 const gx=dx+1+r((agent?21:41)*punch+10*guard-12*wind-8*hit-9*lose)
 const gy=y+12+r(-9*punch-13*guard+3*wind+sin(phase)*2-24*lose-19*win)
 arm(dx-8,y+1,dx-13+r(24*punch+6*guard),y+10-r(punch*7+lose*12+win*11),gx,gy)
 hand(gx,gy,skin,!!lose)
}
function draw(ctx,x,y,s,t,kind,pose,p,v){
 const extra=kind==='dog'&&['bite','kick','fly'].includes(pose)
 const frames=extra?32:20
 const f=floor(abs(t)*13)%12,step=r(min(1,max(0,p))*frames)
 const moving=extra||['punch','attack','hurt','bark'].includes(pose)
 const frame=moving?step%12:f,key=[kind,pose,v,moving?step:frame].join('/')
 let img=cache.get(key)
 if(!img){
  img=typeof OffscreenCanvas==='function'?new OffscreenCanvas(135,112):document.createElement('canvas')
  img.width=135;img.height=112;g=img.getContext('2d')
  g.translate(65,112)
  if(extra)drawStrike(pose,step/frames,frame)
  else if(kind==='dog')drawDog(pose,step/20,frame)
  else drawFoe(kind,pose,step/20,v,frame)
  if(cache.size>260)cache.delete(cache.keys().next().value)
  cache.set(key,img)
 }
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.translate(r(x),r(y))
 if(kind!=='dog')ctx.scale(-1,1)
 ctx.drawImage(img,r(-65*s),r(-112*s),r(135*s),r(112*s))
 ctx.restore()
}
function dog(ctx,x,y,s=1,t=0,pose='idle',p=0){draw(ctx,x,y,s,t,'dog',pose,p,0)}
function foe(ctx,x,y,s=1,t=0,kind='agente',pose='idle',p=0,variant=0){draw(ctx,x,y,s,t,kind,pose,p,abs(variant|0)%3)}
return {dog,foe}
})()
if(typeof module!=='undefined')module.exports=Ringue
