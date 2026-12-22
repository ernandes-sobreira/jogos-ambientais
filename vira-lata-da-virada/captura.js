/* Vira-Lata da Virada • carrocinha e fiscais
   x é o meio do veículo ou do conjunto homem + puçá. y é a linha do chão.
   ataque: 0 (preparando a rede) até 1 (tentando capturar). */
window.Captura=(()=>{
 'use strict'
 const ink='#201430',dim='#382749',asphalt='#454275',steel='#6b7199',metal='#b6bdd5',ice='#e6f3ff',white='#fffde6',
  marine='#103657',blue='#175b85',teal='#007b8b',sea='#0ac8b2',mint='#90ffdf',cyan='#72e5ff',
  yellow='#ffdf38',light='#fff891',orange='#ff8b1a',rust='#ca4636',red='#ed2540',salmon='#ff6960',wine='#99213d',
  skin='#fdaf6a',shade='#ba5b47',cheek='#f27c50',lit='#ffda90'
 const {round,min,max,abs,cos,sin,floor}=Math
 const tiles=new Map()
 let g
 function tile(ctx,key,x,y,s,w,h,ox,oy,fn){
  let cv=tiles.get(key)
  if(!cv){
   cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
   cv.width=w;cv.height=h;g=cv.getContext('2d');g.save();fn();g.restore();tiles.set(key,cv)
  }
  ctx.save();ctx.imageSmoothingEnabled=false
  ctx.drawImage(cv,round(x-s*ox),round(y-s*oy),round(w*s),round(h*s))
  ctx.restore()
 }
 function b(c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function cut(c,x,y,w,h,r=1){
  b(c,x+r,y,w-2*r,h)
  for(let a=0;a<r;a++){
   b(c,x+a,y+r-a,1,h-2*(r-a));b(c,x+w-1-a,y+r-a,1,h-2*(r-a))
  }
 }
 function line(c,x,y,X,Y,r=0){
  const len=max(1,abs(X-x),abs(Y-y))
  for(let i=0;i<=len;i++)b(c,round(x+(X-x)*i/len)-r,round(y+(Y-y)*i/len)-r,2*r+1,2*r+1)
 }
 function pixels(x,y,rows,p){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=p[row[i]];if(c)b(c,x+i,y+j)}})
 }
 const letters={
  C:[15,16,16,16,16,16,15], A:[14,17,17,31,17,17,17], R:[30,17,17,30,20,18,17],
  O:[14,17,17,17,17,17,14], I:[7,2,2,2,2,2,7], N:[17,25,21,21,19,17,17], H:[17,17,17,31,17,17,17]
 }
 function plaque(x,y){
  cut(ink,x,y,63,13,2);cut(mint,x+1,y+1,61,11);b(marine,x+2,y+2,59,9)
  let l=x+3
  for(const letter of 'CARROCINHA'){
   let w=letter==='I'?3:5
   letters[letter].forEach((v,j)=>{for(let i=0;i<w;i++)if((v>>(w-i-1))&1)b(j<2?white:light,l+i,y+j+3)})
   l+=w+1
  }
 }
 function wheel(x,y,f){
  g.save();g.translate(x,y)
  cut(ink,-9,-9,19,19,6);cut(dim,-8,-8,17,17,5)
  b(asphalt,-4,-8,8);b(asphalt,-7,-5,3);b(ink,-3,7,7)
  cut(steel,-6,-6,13,13,4);cut(ice,-5,-5,11,11,3)
  cut(metal,-4,-3,9,9,3);b(white,-2,-5,5)
  for(let i=0;i<4;i++){
   let a=i*Math.PI*.5+f*Math.PI/8
   b(asphalt,round(3.8*cos(a)-.55),round(3.8*sin(a)-.55),2,2)
   b(steel,round(7.5*cos(a)),round(7.5*sin(a)))
  }
  cut(ink,-2,-2,5,5);b(metal,-1,-1,3,3);b(white,-1,-1,2)
  g.restore()
 }
 function badge(x,y){
  cut(ink,x,y,18,16,5);cut(white,x+1,y+1,16,14,4)
  pixels(x+3,y+3,[
   '...##..##...','...##..##...','##........##','##...##...##',
   '....####....','...######...','..########..','.##########.','.####..####.'
  ],{'#':teal})
 }
 function kennels(f){
  cut(ink,1,8,61,45,3);cut(metal,3,9,58,41,2)
  b(ice,4,10,55,34);b(white,4,11,2,28)
  cut(ink,6,13,51,26,2);cut(steel,7,14,49,24);b(marine,8,15,47,21);b(dim,9,15,46,5)
  b(teal,3,40,57,10);b(sea,3,40,57,5);b(mint,3,40,57)
  b(marine,3,49,57,2);b(blue,4,48,56)
  // Uma orelha caída e o focinho branco por trás da grade.
  pixels(10,17+(f>5?1:0),[
   '.....kkkkk.....','...kkwwwwwkk...','..kgwwwwwgggk..','.kgwwwwwwggggk.',
   '.kggwwwwwwggggk','kgggwwwwwwggggk','kggkkwwwgkkwggk','kggkkwwwgkkwggk',
   'kkgwwwwwwwwwwgk','.kkwwwkkkkwwwk.','..kwwwkkkkwwwk.','..kwwwwkkwwwwk.',
   '...kwkkkkkkwk..','....kwkrpkwk...','...kwwkrrkwwk..','..krrrkkkkrrrk.',
   '..kwwwwwwwwwwk.','..kwwwwwwwwwwk.'
  ],{k:ink,g:orange,w:ice,r:red,p:salmon})
  for(let n=0;n<8;n++){
   const x=9+6*n
   b(ink,x-1,15,3,21);b(steel,x,15,2,21);b(ice,x,15,1,21)
  }
  for(const y of [15,34]){b(ink,8,y,47,2);b(metal,8,y,47);b(white,8,y,17)}
  // O focinho e as patas passam à frente das barras.
  pixels(11,20+(f>5?1:0),[
   'ggwwwwwggggg.','gkkwwwwwkkgg.','gkkwwwwwkkgg.', 
   'wwwwkkkkwwwg.','wwwwkkkkwwww.','.wwwwkkwwww..',
   '.wwkkwwkkww..','..wwkrpkwg...','....krrk.....','.....kk......'
  ],{g:orange,w:white,k:ink,r:red,p:salmon})
  for(const i of [10,20]){
    cut(ink,i,31,6,6);cut(white,i+1,32,4,4);b(metal,i+2,34,1,2)
  }
  for(const x of [4,57])for(const y of [17,29]){
   b(steel,x,y,3,4);b(ice,x,y+1,3)
  }
  cut(ink,47,23,7,6);b(metal,48,24,5,4);b(white,48,24,5);b(yellow,50,25,2,2)
  cut(ink,1,37,5,10);b(red,2,38,3,7);b(light,2,38,3,2);b(salmon,2,42,3)
  cut(ink,0,47,11,6);b(steel,1,48,8,3);b(ice,1,48,8)
  badge(28,21)
  for(let n=0;n<4;n++){
   let x=34+n*6
   line(marine,x,46,x+3,43,1);line(white,x,45,x+3,42)
  }
  plaque(0,1)
 }
 function cab(f){
  cut(ink,60,8,27,45,3)
  for(let i=0;i<18;i++){
   let dx=floor(i*.57)
   b(ink,84,9+i,2+dx);b(metal,84,11+i,1+dx)
   if(i>2&&i<15)b(blue,83,11+i,1+dx)
  }
  cut(ink,78,26,29,27,4);cut(metal,80,28,25,23,3)
  b(ice,62,11,20,37);b(ice,81,29,23,13);b(white,82,29,20,2)
  b(white,63,10,20,2);b(teal,62,40,42,10);b(sea,62,40,42,5)
  b(mint,62,40,42);b(marine,62,49,42)
  b(steel,82,31,1,10);b(steel,62,35,1,15);b(blue,63,48,9);b(ink,64,35,6,2)
  b(metal,64,35,5);b(white,65,37,4)
  cut(ink,63,13,19,21);cut(blue,64,14,17,19);b(marine,64,15,14,14)
  cut(ink,63,24,5,8);b(marine,64,25,3,6)
  // Motorista de boné, bigode e as duas mãos no volante.
  pixels(64,14,[
   '....kkkkkkkk....','...kbbaaaaaak...','..kbaaaaatyyk...','..kaaattkkkkkkk.',
   '..ktttkkkbbbbbbk','..kkkkgppkkkkkkk','..khhgppppppk...','..khhpppkkkpk...',
   '..kphpppwwkpk...','..kgppppwwkkpk..','...khpppggppgk..','...kgppkkkkkk...',
   '...kkgkkwwwkk...','..ktakgggggk....','.kaatkkkkkk..kk.',
   '.kattkkkpppk.k..','kattbbbkpppkkk..','ktttttbkkkkkk...'
  ],{k:ink,b:blue,a:sea,t:teal,g:shade,h:dim,p:skin,w:white,y:yellow})
  b(ink,82,23,6,4);cut(ink,84,20,6,7);b(steel,85,21,4,5);b(ice,85,21,3,2)
  b(ink,100,33,7,12);b(orange,101,34,5,6);b(light,102,34,4,5);b(white,103,35,3,2)
  b(metal,102,41,4);b(steel,102,43,4)
  cut(ink,94,45,14,8,2);b(steel,95,47,12,4);b(ice,95,46,10);b(metal,95,47,9,2)
  b(ink,95,49,6);b(orange,95,50,4)
  // Giroflex.
  cut(ink,66,0,13,10,3);b(wine,67,4,11,5);cut(red,68,1,9,7,2)
  b(salmon,69,2,6,5);b(white,70,2,2,3)
  b(ink,65,7,15,3);b(steel,66,8,13)
  if(f<4){
   b(light,69,3,7,3);b(white,70,3,4,2)
   for(let d of [-1,1]){
    b(salmon,71+8*d,5,3,2);line(yellow,72+d*7,2,72+d*9,0)
   }
  }
 }
 function body(ctx,x,y,s,f){
  tile(ctx,'v'+f,x,y,s,108,65,54,65,()=>{
   g.save();g.translate(0,1+(f%4===1?1:0))
   cut(ink,4,38,98,17,4);b(dim,28,51,43,2);b(steel,41,52,18)
   kennels(f);cab(f)
   for(const n of [19,83]){
    cut(ink,n-12,40,25,15,6);cut(steel,n-11,41,23,14,5)
    b(metal,n-5,41,10);b(ink,n-9,47,19,8);b(orange,n+11,40,2,2)
   }
   g.restore()
   wheel(19,55,f);wheel(83,55,f)
  })
 }
 // Cabeça voltada para a direita, emblema quadrado no boné.
 function face(x,y,blink){
  pixels(x,y,[
   '....kkkkkkkkk......','..kkmmazzzaaakk....','.kmmmaaataaatttk...',
   '.kmaaaaaaatytltk...','kaaaattttttyyttk...','kttttttkkkkkkkkkkk.',
   'kkkkkkkkbbbbbbbbbkk','.khhhggpkkkkkkkkkk.','.khhggpppppppppk...',
   '.khhgpkkppppkppk...','kpphgpwwkkpwwkkk...','kghpgpwwkkpwwkkgk..',
   '.kppgpwwkkppplllpk.','..khgpppppggppppgk.','..kggpppkkkkkkkkk..',
   '...kggpkkkkkkkkk...','....kggppwwwwwk....','.....kkgppppgk.....',
   '.......kkkkkk......'
  ],{k:ink,h:dim,m:mint,z:sea,a:sea,t:teal,b:blue,y:yellow,l:lit,g:shade,p:skin,w:blink?cheek:white})
  if(blink){b(ink,x+6,y+11,4);b(ink,x+11,y+11,4)}
 }
 function torso(x,y){
  cut(ink,x-8,y,17,15,2);cut(teal,x-7,y+1,15,13)
  b(sea,x-3,y+1,10,11);b(mint,x+4,y+3,2,8)
  b(rust,x-5,y+1,4,12);b(orange,x-4,y+1,3,12)
  b(rust,x+4,y+1,3,12);b(orange,x+4,y+1,2,12)
  b(yellow,x-7,y+8,15,2);b(light,x-4,y+8,11)
  b(ink,x-7,y+13,15,2);b(metal,x+1,y+13,4,2)
 }
 function fist(x,y){
  cut(ink,x-3,y-3,7,7,2);cut(shade,x-2,y-2,5,5);b(skin,x-2,y-2,4,3)
  b(lit,x-1,y-2,3);b(cheek,x-1,y+1,2)
 }
 function arm(x,y,ex,ey,hx,hy){
  line(ink,x,y,ex,ey,3);line(ink,ex,ey,hx,hy,2)
  line(shade,ex,ey,hx,hy,1);line(skin,ex,ey-1,hx,hy-1)
  line(teal,x,y,ex,ey,2);line(sea,x-1,y-1,ex-1,ey-1,1)
  b(mint,x-2,y-2,3);b(yellow,ex-1,ey-1,3,2)
 }
 // A boca oval de metal é a parte que desce. A malha frouxa balança acima dela.
 function net(x,y,w,h,lean){
  const mid=floor(w/2)
  for(let i=0;i<h;i++){
   const dx=round(lean*(1-i/h)),top=max(0,5-i),side=round((1-i/h)*4)+top
   const l=x+dx+side,r=x+dx+w-1-side
   b(ink,l-1,y+i-h,2);b(ink,r,y+i-h,2)
   if(i===0)b(ink,l,y+i-h-1,r-l+1)
   const Y=y+i-h
   b('#226d9fcb',l,Y,r-l+1)
   for(let j=0;j<=r-l;j++){
    const u=j+l-x-dx
    if((u+i)%6===0||(u-i)%6===0)b(i%3===0?white:cyan,l+j,Y)
   }
   b(ice,l,Y);b('#79c5ff',r,Y)
  }
  cut(ink,x-1,y-2,w+2,7,3)
  cut(orange,x,y-1,w,5,2)
  b(light,x+2,y-1,w-4)
  cut(marine,x+2,y,w-4,3);b(ink,x+4,y+1,w-8)
  b(yellow,x+4,y+3,mid);b(white,x+1,y,2)
  b(rust,x+mid+2,y+3,2)
 }
 function stick(x,y,xx,yy){
  line(ink,x,y,xx,yy,2);line(steel,x,y,xx,yy,1)
  line(ice,x,y-1,xx,yy-1)
  cut(ink,xx-3,yy-2,6,5);b(metal,xx-2,yy-1,4,3);b(white,xx-2,yy-1,4)
 }
 function rider(ctx,x,y,s,f,q){
  const bounce=[0,1,1,0,-1,-1,0,0][f]
  tile(ctx,'c'+q+':'+bounce,x,y,s,142,65,-23,81,()=>{
   g.translate(-77,17+bounce)
   const k=q/16,dx=round(5*k),dy=round(6*k)
   // A bota e o braço de apoio ficam sobre o capô.
   line(ink,93,23,87,31,3);line(blue,93,23,87,31,2)
   cut(ink,82,29,11,6);b(dim,83,30,8,3);b(metal,83,33,7)
   arm(92+dx,16+dy,88,17,85,11);fist(85,11)
   torso(95+dx,13+dy)
   face(87+dx,dy-3,false)
   const nx=110+round(k*72),ny=14+round(k*24)+bounce
   const hx=104+dx,hy=22+round(k*11)
   const bx=99,by=round(hy+(hy-ny)*(hx-99)/(nx-hx))
   arm(94+dx,19+dy,98+dx,24+dy,hx,hy)
   stick(bx,by,nx+1,ny)
   net(nx,ny,20+round(k*6),20+round(k*4),max(-1,1-round(k*3))+bounce)
   fist(hx,hy)
  })
 }
 function van(ctx,x,y,s=1,t=0,ataque=0){
  const f=floor(abs(t)*14)%8
  body(ctx,x,y,s,f)
  rider(ctx,x,y,s,f,round(min(1,max(0,ataque))*16))
 }
 function leg(x,y,kx,ky,ax,ay,far){
  line(ink,x,y,kx,ky,3);line(ink,kx,ky,ax,ay,2)
  line(far?marine:blue,x,y,kx,ky,2);line(far?marine:blue,kx,ky,ax,ay,1)
  if(!far)line(steel,x,y-2,kx,ky-2)
  cut(ink,ax-2,ay-1,9,5);b(dim,ax-1,ay,5,2);b(metal,ax-1,ay+2,7)
 }
 function agente(ctx,x,y,s=1,t=0,ataque=0){
  const f=floor(abs(t)*16)%8,q=round(min(1,max(0,ataque))*8)
  tile(ctx,'a'+q+':'+f,x,y,s,64,53,32,53,()=>{
   // O desenho é espelhado inteiro para o fiscal vir da direita da tela.
   g.translate(62,6);g.scale(-1,1)
   const k=q/8,dx=round(3*k),dy=[1,0,1,2,1,0,1,2][f]+round(2*k)
   const steps=[[23,34,26,41],[24,34,23,42],[20,36,17,43],[15,36,11,43],[12,35,7,41],[12,34,4,37],[16,33,7,36],[22,32,14,37]]
   leg(15,28+dy,...steps[(f+4)%8],true)
   leg(15,28+dy,...steps[f],false)
   const hand=[8,5,4,6,8,10,12,10][f],elevation=[30,28,26,28,29,30,30,31][f]
   arm(11+dx,18+dy,6,23+dy,hand,elevation+dy);fist(hand,elevation+dy)
   torso(15+dx,15+dy);face(8+dx,dy,false)
   const nx=39,ny=21+round(k*19)+floor(dy/2),hx=27+dx,hy=24+round(k*7)+floor(dy/2)
   arm(15+dx,20+dy,20+dx,26+dy,hx,hy)
   stick(hx-6,hy-round(6*(ny-hy)/(nx-hx)),nx+1,ny)
   net(nx,ny,19,18,dy%3-1);fist(hx,hy)
  })
 }
 return {van,agente}
})()
