/* Vila da Virada • pixel sprites, drawn on small integer grids and cached by pose. */
(() => {
  'use strict';
  const ink='#211733', deep='#392951', steel='#5a547e', chrome='#adafd2', ice='#edf7ff', white='#fffbe8',
    gold='#ffc331', light='#fff58b', coral='#ff5154', red='#d82343', garnet='#8e2444', teal='#00859b',
    sea='#12c6bc', mint='#9affdf', navy='#344376', blue='#377bbe', cyan='#65dbfa', lilac='#a394ef';
  let g;
  const cache=new Map();
  function sprite(ctx,x,y,s,key,w,h,dx,dy,draw) {
    let tile=cache.get(key);
    if (!tile) {
      tile=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas');
      tile.width=w; tile.height=h;
      g=tile.getContext('2d'); draw(); cache.set(key,tile);
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(tile,Math.round(x-s*dx),Math.round(y-s*dy),Math.round(w*s),Math.round(h*s));
    ctx.restore();
  }
  function box(c,x,y,w=1,h=1) {g.fillStyle=c;g.fillRect(x,y,w,h);}
  function cut(c,x,y,w,h,n=1) {
    box(c,x+n,y,w-2*n,h);
    for(let i=0;i<n;i++) {
      const a=n-i;
      box(c,x+i,y+a,1,h-2*a);
      box(c,x+w-i-1,y+a,1,h-2*a);
    }
  }
  function stroke(c,x0,y0,x1,y1,r=0) {
    const n=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0));
    for(let i=0;i<=n;i++)
      box(c,Math.round(x0+(x1-x0)*i/n)-r,Math.round(y0+(y1-y0)*i/n)-r,2*r+1,2*r+1);
  }
  function stamp(rows,x,y,palette) {
    rows.forEach((row,j)=>{for(let i=0;i<row.length;i++) if (palette[row[i]]) box(palette[row[i]],x+i,y+j);});
  }
  function wheel(x,y,r,phase) {
    g.save();g.translate(x,y);
    const d=r*2+1;
    cut(ink,-r,-r,d,d,r-3);
    cut(deep,1-r,1-r,d-2,d-2,r-3);
    box(steel,-3,1-r,6);box(steel,2-r,-3,1,3);box(ink,-3,r-1,7);
    const a=r-3;
    cut(steel,-a,-a,a*2+1,a*2+1,a-2);
    cut(chrome,1-a,1-a,2*a-1,2*a-1,a-2);
    box(ice,1-a,1-a,a+1);box(ice,1-a,2-a,1,a-1);
    for(let i=0;i<3;i++) {
      const angle=i*2.0944+phase*0.2618;
      const vx=Math.round((a-2)*Math.cos(angle)),vy=Math.round((a-2)*Math.sin(angle));
      box(navy,vx,vy,2,2);
      box(steel,Math.round((r-1)*Math.cos(angle)),Math.round((r-1)*Math.sin(angle)));
    }
    cut(ink,-2,-2,5,5);box(chrome,-1,-1,3,3);box(white,-1,-1,2);
    g.restore();
  }
  function van(ctx,x,y,s,t) {
    const f=Math.floor(t*12)%8;
    sprite(ctx,x,y,s,'v'+f,100,60,50,59,()=>{
      g.save(); g.translate(2,4+(f%4===1?1:0));
      // Chassis and rear kennel
      cut(ink,3,32,86,15,3);box(deep,25,43,42,2);
      cut(ink,0,6,53,38,3);cut(chrome,2,8,50,34,2);box(ice,2,9,47,29);
      box(white,4,8,45,2);box(white,2,10,2,24);
      box(teal,2,31,49,10);box(sea,2,31,49,5);box(mint,2,31,48);
      box(navy,2,39,49,2);box(steel,28,40,20);
      cut(ink,5,12,40,17,2);cut(steel,6,13,38,15);
      box(ink,7,14,36,12);box(deep,8,16,35,10);
      for(let i=0;i<7;i++){
        const a=8+i*5;box(navy,a+1,15,2,11);
        box(chrome,a,14,2,13);box(ice,a,14,1,12);
      }
      box(steel,7,24,36);box(chrome,7,25,36);box(white,7,25,12);
      box(ink,7,16,36);box(steel,7,17,36);
      box(ink,26,9,1,29);box(steel,27,9,1,29);
      for(let i=0;i<3;i++) {box(steel,45,13+i*7,5,3);box(white,46,13+i*7,3);}
      // Bright paw badge stays readable at speed.
      cut(ink,24,16,18,18,5);cut(white,25,17,16,16,5);
      stamp(['...bb.bb...','...bb.bb...','bb.......bb','bb..bbb..bb','...bbbbb...','..bbbbbbb..','.bbbbbbbbb.','.bbbbbbbbb.','..bbb.bbb..'],28,20,{b:teal});
      box(ink,0,31,4,8);box(red,1,32,2,5);box(gold,1,32,2,2);
      cut(ink,-1,39,11,6);box(steel,0,40,8,2);box(ice,0,40,8);
      // Cab roof, hood and sloped windscreen
      cut(ink,49,8,25,36,2);
      for(let i=0;i<16;i++){
        const a=Math.floor(i*0.72);
        box(ink,70,9+i,a+4);box(chrome,70,11+i,a+3);
        if(i>1&&i<14)box(navy,71,10+i,a+1);
      }
      cut(ink,51,23,43,22,3);cut(ice,51,25,41,17,2);box(white,53,25,37,2);
      box(ice,51,10,22,21);box(white,52,10,21,2);
      box(chrome,71,24,4);box(navy,78,22,4);
      for(let i=0;i<9;i++)box(cyan,74+Math.floor(i*.68),14+i,2);
      box(teal,51,32,40,9);box(sea,51,32,40,5);box(mint,51,32,40);
      box(navy,51,39,36,2);box(steel,51,41,35);
      box(steel,51,12,1,27);box(steel,71,29,1,5);box(steel,52,38,11);
      box(ink,53,29,5,2);box(steel,54,29,3);box(white,54,31,3);
      for(let i=0;i<3;i++)box(steel,79+i*2,28,1,3);
      box(ink,87,28,7,10);box(gold,88,29,4,4);box(light,89,29,3,3);box(white,90,29,2,2);
      box(steel,89,34,4);box(steel,89,36,4);
      cut(ink,84,38,12,7);box(chrome,86,39,9,3);box(white,87,39,7);box(steel,85,42,9);
      // Driver under his cap, plus a wing mirror
      cut(ink,53,12,19,16);box(navy,54,13,16,13);box(blue,55,14,14,10);
      box(cyan,68,14,2,7);box(deep,54,21,5,6);
      stamp([
        '..kkkkkk....',
        '.ksssbbbk...',
        'ksssbbgbkkk.',
        'kkbbkkkkkkk.',
        'khhhpppppk..',
        'khhpkpkwwk..',
        '.khpppkwnk..',
        '.kphpppplpk.',
        '..khphhhhkk.',
        '..kkpppwwk..',
        '.kbkppppk...',
        'kssbkkkk....',
        'sbbbkkk..kk.',
        'bbbkpppkkk.k'
      ],55,13,{k:ink,b:navy,s:steel,g:gold,h:'#763e44',p:'#d78057',l:'#ffb86d',w:white,n:ink});
      box(ink,71,21,4,4);cut(ink,72,18,5,6);box(steel,73,19,3,4);box(ice,73,19,2,2);
      // Fenders
      for(const p of [17,74]) {
        cut(ink,p-10,35,21,12,4);cut(steel,p-9,36,19,11,4);
        box(chrome,p-4,36,9);box(ink,p-8,42,17,5);
        box(gold,p+9,35,2,2);
      }
      // Emergency light
      cut(ink,56,1,12,8,2);box(garnet,57,4,10,4);box(red,58,2,8,5);box(coral,58,3,6,3);
      box(white,59,3,2,2);box(steel,55,7,14,2);box(ink,55,8,14);
      if(f<4) {
        box(light,59,3,6,3);box(white,60,3,3,2);
        for(const p of [-1,1]){box(coral,61+9*p,3,3);stroke(gold,62+p*7,1,62+p*9,-1);}
      }
      g.restore();
      wheel(19,50,8,f);wheel(76,50,8,f);
    });
  }
  function moto(ctx,x,y,s,t) {
    const f=Math.floor(t*16)%8;
    sprite(ctx,x,y,s,'m'+f,59,49,30,48,()=>{
      bike(f);g.save();g.translate(2,4+(f%4===1?1:0));
      // Jeans, sneaker, jersey and gloves
      stroke(ink,18,20,26,25,3);stroke(ink,26,26,22,32,3);
      stroke(navy,18,20,26,25,2);stroke(navy,26,26,22,32,2);
      stroke(blue,17,19,26,24,1);stroke(blue,26,25,23,29);
      cut(ink,18,31,11,6);box(deep,19,32,7,3);box(white,19,35,9);box(white,24,33,2);
      stroke(ink,19,16,24,10,5);stroke('#db732e',19,16,24,10,4);
      stroke(gold,18,15,23,9,3);stroke(light,15,15,20,9);
      stroke(ink,24,12,30,17,3);stroke(ink,30,17,37,16,2);
      stroke(gold,24,12,30,17,2);stroke(light,25,11,30,15);stroke('#ffb477',31,17,36,16,1);
      cut(ink,34,14,6,5);box(steel,35,15,4);
      // Turquoise full-face helmet
      helmet();
      g.restore();
    });
  }
  function bike(f){
      wheel(13,40,7,f);wheel(46,40,7,f);
      g.save();g.translate(2,4+(f%4===1?1:0));
      // Wheels, forks, chain guard and silencer
      stroke(ink,11,35,22,27,1);stroke(steel,11,35,22,27);
      stroke(ink,12,35,27,35,2);stroke(chrome,12,34,27,34);stroke(steel,12,36,27,36);
      stroke(ink,39,21,44,35,2);stroke(chrome,39,21,44,35,1);stroke(white,40,21,45,35);
      cut(ink,37,27,15,6,2);box(red,39,28,10,2);box(coral,41,28,5);box(ink,41,31,7);
      cut(ink,15,23,22,16,5);cut(steel,20,26,15,11,3);
      for(let i=0;i<3;i++)box(chrome,25,28+i*2,8);
      cut(ink,3,22,23,7,2);box(red,4,23,16,4);box(coral,6,23,8);
      box(ink,3,24,3,4);box(gold,3,24,2,2);
      cut(ink,5,31,20,6,2);box(steel,6,32,17,4);box(ice,7,32,14);box(chrome,7,33,14);
      box(ink,5,32,3,3);
      cut(ink,8,21,21,5);box(deep,10,22,15,2);box(steel,11,22,11);
      cut(ink,24,19,14,10,3);cut(red,25,20,12,7,2);box(coral,28,20,6,2);box(white,29,20,3);
      box(gold,31,24,3);box(gold,30,25,2);
      cut(ink,37,18,10,9,2);cut(red,38,19,8,7,2);box(ink,42,19,4,6);
      box(gold,43,20,3,4);box(light,44,20,2,3);box(white,45,20,1,2);
      stroke(ink,38,19,42,14);cut(ink,40,12,5,4);box(chrome,41,13,3);
      g.restore();
  }
  function helmet(){
      stamp([
        '.....kkkkkkkk....',
        '...kkmmmmmmmmkk..',
        '..kmmmwwmaaaaakk.',
        '.kmmwwaaaaattttk.',
        '.kmmaaaatkkkkkkk.',
        'kmaaaaatkbbccwwkk',
        'kaaaattkbbccwwcck',
        'kaatktkbbccwwccbk',
        'kttkmkkbccccbbbnk',
        '.ktkaktkkkkkkkkkk',
        '.kttktmmaaaaaatk.',
        '..kttaaatttkkkkk.',
        '...kkttttttttk...',
        '.....kkkkkkkk....'
      ],19,-2,{k:ink,m:mint,w:white,a:sea,t:teal,n:navy,b:blue,c:cyan});
  }
  // A roda dianteira trava, a suspensão comprime e o piloto se separa do banco.
  // Os dois objetos conservam deslocamentos próprios no referencial da rua.
  function tombo(ctx,x,y,s,t,age) {
    const {round:r,min,max,cos,sin,PI}=Math;
    const bin=r(max(0,min(1.35,age))*36);
    if(!bin){moto(ctx,x,y,s,t);return}
    const a=bin/36, spin=r(15*min(a,.7)-11*min(a,.7)**2);
    const limit=n=>min(1,max(0,n)),smooth=n=>limit(n)**2*(3-2*limit(n));
    const ramp=(x,y)=>smooth((a-x)/(y-x));
    const bump=(x,y)=>{let v=limit((a-x)/(y-x));return 4*v*(1-v)};
    sprite(ctx,x,y,s,'q'+bin,132,86,43,78,()=>{
      g.translate(43,78);
      const throwP=limit((a-.045)/.65), air=bump(.045,.695),bounce=bump(.695,.86);
      const rest=ramp(.695,1.05);
      const riderX=r(-10+66*throwP-3*throwP*throwP+3*ramp(.695,.82)-3*rest);
      const riderY=r(-24+18*throwP-29*air-5*bounce+2*bump(.72,.79));
      const bikeX=r(12*(1-(1-limit(a/.8))**2)-3*ramp(.53,.86));
      const rear=bump(.005,.415), fall=ramp(.19,.56);
      const bikeY=r(-8-7*rear-2*bump(.415,.545)-2*bump(.545,.674)+3*fall);
      const ground=(xx,yy,w)=>{cut('#24133170',xx-w,yy-1,2*w,4,1)};
      ground(bikeX,0,27);
      if(riderX-bikeX>9)ground(riderX,1,11+r(5*rest));
      // Marcas de pneu e fumaça que perde intensidade no fim da derrapagem.
      if(a<.93){
        g.save();g.globalAlpha=min(1,(.93-a)*2);
        for(let i=0;i<2;i++){
          const len=min(34,r(a*65));
          box('#2a1c4180',bikeX-4-len,1+2*i,len,1);
          box(ink,bikeX-4-len,1+2*i,len>>1,1);
        }
        g.restore();
      }
      function puff(xx,yy,k,power){
        if(k<0||k>=1)return;
        g.save();g.globalAlpha=.79*(1-k);
        const size=r(1+power*k);
        cut(chrome,r(xx-14*k)-size,r(yy-10*k*k)-size,2*size+1,2*size+1,min(3,size));
        box(ice,r(xx-14*k)-size+1,r(yy-10*k*k)-size,1+size);
        g.restore();
      }
      for(let i=0;i<6;i++)puff(-13-i*2,-3,(a-.072*i)/.46,6);
      // A parte superior do tanque e os guidões tornam-se visíveis ao deitar.
      const normal=1-.46*fall;
      g.save();g.imageSmoothingEnabled=false;
      g.translate(bikeX,bikeY);
      g.rotate(.392*rear-.07*bump(.415,.565)-.038*bump(.565,.675));
      g.scale(1,normal);
      g.translate(-30,-40);
      bike(spin&7);
      if(fall>.4){
        const amount=limit((fall-.4)/.6);
        cut(ink,15,27,16,r(5+6*amount),3);
        cut(steel,16,28,14,r(4+4*amount),2);
        cut(deep,16,30,13,r(2+4*amount));
        cut(ink,27,25,12,r(8+6*amount),3);
        cut(red,28,26,10,r(6+6*amount),2);box(coral,29,26,6,2);
        cut(ink,31,29,5,4);box(chrome,32,30,3,2);
        stroke(ink,40,25,37,r(28+13*amount),1);
        stroke(ice,40,25,37,r(28+13*amount));
        cut(ink,34,r(26+14*amount),6,5);box(steel,35,r(27+14*amount),4,1);
      }
      g.restore();
      // Pequenos reflexos do metal raspando no asfalto.
      for(let i=0;i<9;i++){
        const q=(a-.245-.04*i)/.23;
        if(q<0||q>1)continue;
        const X=r(bikeX-10-(10+i)*q),Y=r(-2-(3+i%4)*4*q*(1-q));
        stroke(i%2?light:gold,X,Y,X-3,Y-1);
      }
      const stretch=ramp(.025,.28),land=ramp(.47,.70),recover=ramp(.685,.935);
      const trunk=-1.14*ramp(.07,.48)+.73*land+.37*recover;
      g.save();g.translate(riderX,riderY);
      function leg(far){
        let kx=8+r(3*stretch-(far?2:0)),ky=5-r(12*stretch)+r((far?3:-1)*land);
        let ax=4+r(10*stretch+4*land),ay=12-r((far?21:14)*stretch)+r((far?11:4)*land);
        if(far){ax-=5;ay-=2}
        if(!far){kx-=r(3*bump(.16,.55));ky-=r(4*bump(.16,.55))}
        stroke(ink,0,0,kx,ky,3);stroke(ink,kx,ky,ax,ay,3);
        stroke(far?deep:navy,0,0,kx,ky,2);stroke(far?deep:navy,kx,ky,ax,ay,2);
        if(!far){stroke(blue,0,-1,kx,ky-1,1);stroke(blue,kx,ky,ax,ay)}
        const boot=-.74*stretch-.38*land;
        g.save();g.translate(ax,ay);g.rotate(boot);
        cut(ink,-4,-2,11,6);box(deep,-3,-1,7,3);box(white,-3,2,9);box(chrome,2,0,2);
        g.restore();
      }
      leg(true);
      g.save();g.translate(0,r(2*bump(.685,.84)));g.rotate(trunk);
      function arm(far){
        const reach=ramp(.025,.27);
        const ex=r(12+reach*(far?1:-13)+land*(far?-4:-1));
        const ey=r(-3+reach*(far?0:-9)+land*(far?4:10));
        const wx=r(19+reach*(far?2:-26)+land*(far?-6:3));
        const wy=r(-4+reach*(far?-1:-13)+land*(far?9:20));
        stroke(ink,6,-8,ex,ey,3);stroke(ink,ex,ey,wx,wy,2);
        stroke(far?'#db732e':gold,6,-8,ex,ey,2);stroke(light,6,-9,ex,ey-1);
        stroke('#ffb477',ex,ey,wx,wy,1);
        cut(ink,wx-3,wy-2,6,5);box(steel,wx-2,wy-1,4);box(chrome,wx,wy-1,2);
      }
      arm(true);
      stroke(ink,1,-4,6,-10,5);stroke('#db732e',1,-4,6,-10,4);
      stroke(gold,0,-5,5,-11,3);stroke(light,-2,-6,2,-11);
      g.save();g.translate(9,-15);g.rotate(.11*air-.26*land+.16*rest);
      g.translate(-27,-5);helmet();g.restore();
      arm(false);g.restore();
      leg(false);
      g.restore();
      for(let i=0;i<5;i++)puff(riderX+(i%2?12:-5),-1,(a-.674-i*.024)/.39,5);
      if(a>.695){
        const hx=riderX+r(9*cos(trunk)+15*sin(trunk));
        const hy=riderY+r(9*sin(trunk)-15*cos(trunk));
        for(let i=0;i<3;i++){
          const q=(a-.68)*8+2*PI*i/3;
          const tx=hx+r(cos(q)*14),ty=hy-13+r(4*sin(q));
          stamp(['...k...','..kyk..','kkyyykk','.kywyk.','..kyk..','.ky.yk.','.k...k.'],tx-3,ty-3,{k:ink,y:i===0?light:gold,w:white});
        }
      }
    });
  }
  const tans=[
    ['#ffba7e','#f08a60','#ffd4a3','#cf5b4c'],
    ['#c46a43','#95403f','#f49764','#ae4442'],
    ['#f59664','#c15743','#ffc08c','#ed6551'],
    ['#99503e','#6d333a','#cd7860','#b5403d']
  ];
  const clothes=[
    [sea,teal,mint],[gold,'#e66c2a',light],[coral,garnet,'#ffa075'],
    [lilac,'#7354bd','#e6c6ff'],[white,chrome,white],[cyan,blue,ice]
  ];
  function chair(x,y,face) {
    g.save();g.translate(x,y);g.scale(face,1);
    for (const a of [-7,6]) {
      stroke(ink,a,-12,a+(a>0?2:-2),-2,2);
      stroke(red,a,-12,a+(a>0?2:-2),-2,1);
    }
    stroke(ink,-11,-23,-8,-11,2);stroke(red,-11,-23,-8,-11,1);
    stroke(coral,-12,-23,-9,-11);cut(ink,-10,-15,20,6);box(red,-9,-14,18,4);box(coral,-9,-14,18);
    g.restore();
  }
  function spark(x,y,f) {
    stroke(ink,x,y,x+3,y-7);
    for(let i=0;i<6;i++){
      const a=i*1.047+f*.35,r=(f*3+i)%4+3;
      const p=Math.round(x+3+Math.cos(a)*r),q=Math.round(y-7+Math.sin(a)*r);
      box(i%3===0?coral:i%3===1?light:gold,p,q,i%3===0?2:1,2);
    }
    box(gold,x,y-7,7);box(light,x+3,y-10,1,7);cut(white,x+2,y-8,3,3);
  }
  function head(hair,tan,pose,blink) {
    const [skin,shade,glow,blush]=tan;
    const dark=[deep,'#733543','#91422c',ink,'#e57230',deep][hair];
    const hi=[steel,'#cb6250','#f4913d',steel,'#ffcd59',steel][hair];
    if(hair===1 || hair===4) {
      cut(ink,-9,0,17,21,4);cut(dark,-8,1,15,19,3);
      box(hi,-8,6,1,9);
      if (hair===1){cut(ink,-10,-2,8,8,2);cut(dark,-9,-1,6,6);box(hi,-8,0,3);}
    }
    if(hair===3) {
      for(const [x,y] of [[-10,2],[-8,-2],[-3,-3],[2,-2],[5,1],[-9,6]])cut(ink,x,y,7,7,2);
      cut(deep,-8,0,16,10,3);
      box(steel,-6,0,3);box(steel,1,0,3);box(steel,-8,3,2);
    }
    cut(ink,-7,1,15,16,3);cut(shade,-6,3,13,13,3);cut(skin,-4,3,11,12,2);
    box(glow,6,6,1,4);box(glow,4,5,2);
    cut(ink,-8,7,5,6);box(skin,-7,8,3,4);box(shade,-6,9,2,2);
    if(hair===0 || hair===2 || hair===5) {
      cut(ink,-8,0,16,6,2);box(ink,-7,4,3,5);box(ink,-5,5,2,2);
      cut(dark,-7,1,14,4);box(dark,-6,4,2,4);
      if(hair!==5){
        box(ink,-4,-1,9,2);box(dark,-4,0,8,3);
        box(hi,-4,1,4);box(hi,-2,2,5);box(hi,-6,3,1,2);
      }else{
        cut(ink,-8,-2,14,7,2);cut(red,-7,-1,12,5,2);box(coral,-5,-1,7);
        box(ink,-2,2,12,3);box(coral,-2,3,11);box(white,1,0,2,2);
      }
    }else if(hair!==3){
      cut(ink,-7,0,15,5,2);box(dark,-6,1,12,3);box(dark,-6,3,4,4);box(dark,-4,4,4,2);
      box(hi,-4,1,5);box(hi,-5,2,3);
      box(gold,-7,12,2,2);box(light,-7,12);
    }else box(deep,-6,3,2,4);
    // Eyes are looking slightly towards the table.
    for (const x of [-2,3]) {
      if(pose===2 || blink) {
        box(ink,x,8,3);if(pose===2)box(ink,x+1,7);
      }else{
        const up=pose===1?1:0;
        box(white,x,7-up,3,3+up);box(ink,x+1,7,2,3);box(white,x+1,7);
        box(ink,x,6-up,3);
      }
    }
    box(blush,-3,10,3);box(blush,5,10,2);box(shade,2,10);
    if(hair===2) {
      box(dark,-4,12,2,2);box(dark,6,12);box(dark,-2,14,7,2);box(dark,-3,13,2,2);
      box(dark,-1,11,7);
    }
    if (pose===1) {cut(ink,0,11,4,5);box(coral,1,14,2);}
    else if(pose===2) {box(ink,-1,12,6);box(ink,-2,11);box(ink,5,11);box(white,0,12,4);}
    else {cut(ink,-1,11,6,4);box(white,0,11,4);box(coral,1,13,3);}
  }
  function guest(x,y,face,style,f,react,seat,prop=0) {
    const [hair,c,skin]=style, tan=tans[skin], [shirt,seam,top]=clothes[c];
    const [peach,shade,glow]=tan;
    const startled=react>=0 && react<6, calm=react>=6, pose=startled?1:calm?2:0;
    const bounce=calm?0:[0,1,1,2,2,1,0,0][f], wave=Math.floor(f/2);
    const jump=startled?[1,6,10,11,9,5][react]:0;
    const seated=seat&&!startled, base=seated?36:42;
    g.save();g.translate(x,y-base-jump);g.scale(face,1);
    // Legs, denim shorts and trainers
    for(const side of [-1,1]) {
      const hx=side*3,ax=seated?(side===1?14:7):side*(startled?9:5);
      const kx=seated?ax-2:side*(startled?8:4),ky=seated?27:34;
      stroke(ink,hx,27,kx,ky,3);stroke(ink,kx,ky,ax,base-4,2);
      stroke(shade,kx,ky,ax,base-4,1);stroke(peach,kx+1,ky,ax+1,base-4);
      stroke(navy,hx,27,kx,ky,2);stroke(blue,hx,26,kx,ky-1);
      box(ink,ax-3,base-4,7,4);box(ink,ax+3,base-3,3,3);
      box(white,ax-2,base-3,5,2);box(white,ax+3,base-2,2);box(red,ax+1,base-3,2);
    }
    g.translate(0,bounce);
    if(hair===4||hair===1)cut(ink,-9,8,12,13,3);
    cut(ink,-7,15,15,14,2);cut(seam,-6,16,13,12);box(shirt,-4,17,10,10);
    box(top,5,18,1,7);box(shade,-2,15,5,3);box(peach,0,16,3,2);
    if(hair===5||hair===0||hair===2) {
      box(top,-4,20,10);box(top,-4,23,10);box(seam,-4,24,10);
    }else {
      box(top,1,21,4,2);box(top,2,20,2,4);
      box(light,2,21,2,2);box(top,-3,26,9);
    }
    head(hair,tan,pose,f===7&&hair%2===0&&pose===0);
    for (const a of [-1,1]) {
      const high=startled||(!seat&&a===1)||(calm&&a===1);
      const ex=a*(high?10:8), ey=high?(startled?15:18):24;
      const handX=a*(high?12:seat?11:9);
      const handY=high?(startled?7:calm?11:9+Math.abs(1-wave)):(seat?22-bounce:27);
      stroke(ink,ex,ey,handX,handY,2);stroke(ink,a*5,19,ex,ey,3);
      stroke(shade,ex,ey,handX,handY,1);stroke(peach,ex+1,ey,handX+1,handY);
      stroke(seam,a*5,19,ex,ey,2);stroke(shirt,a*5,18,ex,ey-1,1);box(top,a*5-1,17,3);
      if(calm&&high) {
        for (const dx of [-2,2]) {
          stroke(ink,handX,handY,handX+dx,handY-4,1);
          stroke(peach,handX,handY,handX+dx,handY-4);
        }
      }else if(!pose&&high&&(prop===1||prop===2)) {
        spark(handX,handY,f);
      }else if(!pose&&high){
        cut(ink,handX-3,handY-6,7,7);box(ice,handX-2,handY-5,5,5);
        box(coral,handX-2,handY-4,5,4);box(white,handX+1,handY-4,1,2);
      }
      cut(ink,handX-2,handY-2,5,5);
      box(peach,handX-1,handY-1,3,3);box(glow,handX-1,handY-1,2);
    }
    g.restore();
  }
  function table(variant) {
    const c=variant?teal:red, h=variant?sea:coral, p=variant?mint:white;
    for(const x of [-14,11]){
      stroke(ink,x,-16,x+(x>0?1:-1),-3,2);
      stroke(c,x,-16,x+(x>0?1:-1),-3,1);box(h,x,-13,1,10);
    }
    cut(ink,-19,-20,37,8);box(c,-18,-19,35,6);box(h,-18,-19,35,2);
    for(let i=0;i<6;i++) {
      box(p,-17+i*6,-19,3,3);box(variant?sea:'#ffc3a3',-14+i*6,-16,3,3);
    }
    // A bottle of guaraná, orange soda and a plate of salgadinhos.
    stamp([
      '..kkk..','..krk..','..kmk..','..kak..','.kmttk.','kmattak','kmmmttk',
      'kwwwwwk','kwrrrwk','kwwwwwk','kaatttk','.kkkkk.'
    ],-15,-31,{k:ink,t:'#157369',a:'#24ba6d',m:mint,r:red,w:white});
    cut(ink,10,-26,6,7);box(ice,11,-25,4,5);box(gold,11,-24,4,4);
    box(white,12,-24,1,3);stroke(ink,12,-26,14,-29);
    cut(ink,-7,-23,16,4);box(white,-6,-22,14);box(chrome,-5,-21,12);
    for(const i of [-5,0,4]) {
      cut(ink,i,-25,5,4);box('#eb7741',i+1,-24,3,2);box(gold,i+1,-24,2);
    }
    cut(ink,-2,-27,6,4);box(gold,-1,-26,4,2);box(light,0,-26,2);
  }
  const looks=[
    [[2,1,1],[1,0,0],[0,4,2]],
    [[3,3,3],[4,2,0],[5,4,1],[0,1,2]],
    [[4,3,2],[3,1,3],[5,5,0]]
  ];
  function bar(ctx,x,y,s,t,reaction=-1,variant=0) {
    const v=(variant|0)%3;
    const r=reaction<0?-1:Math.min(8,Math.floor(reaction*12));
    const f=r<0?Math.floor(t*8)%8:r===8?Math.floor(t*2)%2:0;
    sprite(ctx,x,y,s,'p'+v+':'+r+':'+f,106,70,53,70,()=>{
      const paint=(i,dx,dy,flip,seated=false,prop=0)=>{
        const stage=r<0?-1:Math.max(0,r-(i%3));
        guest(53+dx,70+dy,flip,looks[v][i],(f+3*i)%8,stage,seated,prop);
      };
      if(v===1) {
        paint(1,-12,-4,1,false,1);paint(2,11,-2,-1);
        paint(0,-32,0,-1);paint(3,31,0,1,false,2);
      } else {
        chair(25,70,1);chair(81,70,-1);
        paint(2,-1,-4,v===2?-1:1,false,1);
        paint(0,-28,0,1,true);paint(1,28,0,-1,true);
        g.save();g.translate(53,70);table(v===2);g.restore();
      }
    });
  }
  window.Vila={van,moto,bar,tombo};
})();
