/* Obstáculos e itens do bairro. Cada quadro é desenhado numa grade de pixels uma só vez. */
window.Perigos=(()=>{
  'use strict';
  const {round:r, floor, max, min, abs, sqrt, cos, sin, PI}=Math, frames=new Map();
  const pal={
    '#':'#1e1231',k:'#37254b',d:'#414568',g:'#676f93',a:'#969db8',s:'#c3cde3',i:'#e2f1f9',w:'#fffdf0',
    b:'#78283b',o:'#b95425',t:'#ef8c3e',h:'#ffc467',c:'#ffe3a2',y:'#ffda20',v:'#fff899',
    z:'#991e48',e:'#e51e45',r:'#ff4b4a',p:'#ff83ac',l:'#f469ff',
    B:'#343d9a',A:'#1465bb',U:'#0e9ef7',C:'#52d8ff',I:'#a6faff',
    G:'#0b5b52',j:'#20854b',L:'#52ba43',m:'#98e646',n:'#dafa83'
  };
  let g;
  function box(c,x,y,w=1,h=1){g.fillStyle=pal[c]||c;g.fillRect(r(x),r(y),w,h)}
  function roundBox(c,x,y,w,h,b=1){
    box(c,x+b,y,w-2*b,h);
    for(let j=0;j<b;j++){box(c,x+j,y+b-j,1,h-2*(b-j));box(c,x+w-j-1,y+b-j,1,h-2*(b-j))}
  }
  function ellipse(c,x,y,R,S=R){
    x=r(x);y=r(y);
    for(let k=-S;k<=S;k++){
      const a=floor((R+.43)*sqrt(1-k*k/((S+.29)*(S+.29))));
      box(c,x-a,y+k,2*a+1)
    }
  }
  function line(c,x,y,X,Y,b=0){
    const n=max(abs(x-X),abs(y-Y),1);
    for(let i=0;i<=n;i++)box(c,x+(X-x)*i/n-b,y+(Y-y)*i/n-b,2*b+1,2*b+1)
  }
  function path(c,xy,b=0){for(let j=2;j<xy.length;j+=2)line(c,xy[j-2],xy[j-1],xy[j],xy[j+1],b)}
  function stamp(x,y,rows){rows.forEach((row,j)=>{for(let k=0;k<row.length;k++)if(row[k]!=='.')box(row[k],x+k,y+j)})}
  function rotate(cx,cy,a,x,y){
    return [cx+r(x*cos(a)-y*sin(a)),cy+r(x*sin(a)+y*cos(a))]
  }
  function hole(f,vapor,active){
    // Tampa inclinada, abertura escura e água lá embaixo.
    ellipse('#',15,-7,14,8);ellipse('g',15,-8,13,6);ellipse('s',15,-9,12,5);ellipse('d',15,-8,11,5);
    for(let x=8;x<=21;x+=4){line('a',x,-11,x+3,-6);line('k',x+1,-11,x+4,-6)}
    box('s',8,-8,15);box('k',9,-7,15);box('w',8,-13,6);
    ellipse('#',20,0,20,6);ellipse('d',20,0,19,5);ellipse('s',20,-1,19,5);ellipse('a',20,-1,17,4);
    ellipse('#',20,-1,16,4);ellipse('#100922',20,0,15,3);
    for(let i=0;i<4;i++){
      const x=9+i*6+((f+i*2)%4),y=1+(i+floor(f/3))%2;
      box('A',x,y,4);box((i+f)%3?'U':'I',x,y,2)
    }
    box('w',6,-4,6);box('i',11,3,6);box('i',5,2,3);box('w',24,4,5);
    for(const [x,y] of [[1,-2],[7,2],[16,4],[25,4],[34,2]]){
      box('#',x,y,3,2);box('y',x,y,2);box('t',x+1,y+1,2)
    }
    // Sinal triangular de obras.
    box('#',34,-10,4,11);box('t',35,-10,2,10);box('w',35,-5,2,2);
    stamp(29,-20,['......##.....','.....#yy#....','.....#yy#....','....#y##y#...','...#vy##yy#..','...#yy##yy#..','..#vyy##yyy#.','..#yyyyyyyy#.','.#vyyy##yyyy#','.#yyyyyyyyyy#','.############']);
    if(!vapor)return;
    if(!active){
      for(let j=0;j<2;j++){
        const p=(f+j*4)%8;box('I',16+j*5+r(sin(p)), -3-p,2,2);
      }
      return;
    }
    g.save();
    for(let j=0;j<27;j++){
      let width=4+floor(j*.18)+r(sin(f*.78+j*.35)),x=19+r(sin(j*.46+f*.78)*1.5);
      g.globalAlpha=.93-j*.012;
      box('U',x-width,-j,2*width+1);box('C',x-width+1,-j,2*width-1);
      box('I',x-width+3,-j,2*width-4);box('w',x-1,-j,3)
    }
    for(let j=0;j<5;j++){
      const u=(j*3+f)%8;
      g.globalAlpha=.96-u*.07;
      const x=8+j*5+r(sin(j+f*.78)*2),y=-22-u;
      ellipse('C',x,y,5,5);ellipse('i',x,y-1,4,4);ellipse('w',x-1,y-2,3,2)
    }
    for(let j=0;j<4;j++)box('w',j%2?6:29,-7-(f*2+j*5)%14,2,3);
    g.restore();
  }
  function rival(f,big,happy){
    const H=big?31:25,cy=H-(big?13:12)+[0,-1,-1,0,1,1,1,0][f],
      left=big?14:12,right=big?30:25,tail=big?38:32,body=big?'g':'o',shine=big?'a':'t',far=big?'d':'b';
    function leg(hind,back){
      const x=(hind?right:left)+(back?2:-1),v=(f+(back?3:0)+(hind?4:0))%8;
      const px=x+[6,4,1,-4,-6,-4,0,4][v], py=H-3-[1,0,0,0,1,3,5,4][v],
        elbow=x+(hind?-2:3),midY=min(cy+5,py-1);
      const joints=[x,cy,elbow,midY,px,py];
      path('#',joints,2);path(back?far:body,joints,1);
      roundBox('#',px-4,py-1,7,4);box(back?far:(big?'i':'h'),px-3,py,5,2);box(back?'k':body,px-2,py+1)
    }
    leg(true,true);leg(false,true);
    const tip=cy-(big?8:6)+r(sin(f*.785)*(happy?4:3));
    const curl=[right-2,cy,right+6,cy-3,tail,tip,tail-(big?2:3),tip-2];
    path('#',curl,2);path(big?'a':'k',curl,1);box(big?'s':'t',tail-2,tip-3,2,2);
    const center=big?22:19,rx=big?13:11,ry=big?8:6;
    ellipse('#',center,cy,rx+1,ry+1);ellipse(body,center,cy,rx,ry);
    ellipse(big?'a':'k',center,cy-2,rx-1,ry-2);box(big?'s':'d',center-4,cy-ry,9,2);
    if(!big)ellipse('k',right,cy-1,5,4);
    ellipse(big?'s':'h',center-6,cy+3,6,ry-3);
    leg(true,false);leg(false,false);
    ellipse(body,right-1,cy,4,4);box(shine,right-2,cy-2,4,2);
    const collar=big?20:15;
    for(let i=0;i<(big?14:11);i++){
      const x=collar-floor(i*.4),y=cy-7+i;
      box('#',x,y,6);box(big?'e':'U',x+1,y,4);
      box(big?'r':'C',x+1,y,1);
      if(i%5===2)box('w',x+3,y,2,2)
    }
    if(big){
      g.save();g.translate(0,cy-15);
      stamp(0,0,[
        '...####.........####..',
        '..#gggg#########ggag#.',
        '..#g#ggssssssagg#kga#.',
        '..#gkaaaaiiisaaggkgg#.',
        '...#aaassiiisssaagg#..',
        '...#gsaaaaiiiaaaaggg#.',
        '..#gaaaaaaiiaaaagggg#.',
        '..#gaaaaaiiisaaaggggg#',
        '..#gaaaasiiisssaagggg#',
        '..#gaaaasiwiiisaaggdg#',
        '..#gssaiiwwwiiissaaad#',
        '.#ssiiwwwwwwwwiisssgd#',
        '#iisiiw######wwiissag#',
        '#wwiii##g####wwwiissa#',
        '#wiwwi.######wwwiiisa#',
        '#iiwwwii###iwwwwwiia#.',
        '.#iiiiiww#wwiiiiiisg#.',
        '..#sssiiiiiiiiiisaa#..',
        '...#gasssssiisssag#...',
        '....#gggassssssgg#....',
        '.....##gggggggg##.....',
        '.......########.......'
      ]);
      if(happy){
        stamp(3,7,['.##.......##.','#..#.....#..#','....i..i.....','ppp......pppp']);
        stamp(5,16,['##########','.########.','..#pppp#..','..#rprp#..','..#rrrp#..','...####...'])
      }else{
        stamp(3,6,['##..........##','####......####','#ww##....##ww#','#w##w#..#w##w#','.####....####.']);
        stamp(3,15,['w............w','w############w','#wiw######wiw#','.#w#wwwwww#w#.','..##########..'])
      }
      box('#',6,14);box('y',16,20,3,3);box('v',16,20,2,1);
      g.restore()
    }else{
      g.save();g.translate(0,cy-12);
      stamp(0,0,[
        '.......##......##.',
        '......#kk#...##d#.',
        '.....#kkdk###kd##.',
        '.....#kttkkdk#bk#.',
        '.....#ktttk#tbk#..',
        '....#kkhhhoobkk#..',
        '....#ktthhhookk#..',
        '...#ottthhhookkk#.',
        '...#ottthhtookkk#.',
        '.##ottthhhhtookk#.',
        '#g##hhhhhhttookk#.',
        '####ccchhhhtook#..',
        '.##cchhhhhhtoo#...',
        '..#ccccccchto#....',
        '...#ttttttto#.....',
        '....#ooooto#......',
        '.....######.......'
      ]);
      if(happy){
        stamp(6,7,['.###.','#...#','...pp']);
        stamp(2,12,['########','.#ppp##.','.#rrp#..','.#rrp#..','..###...'])
      }else{
        stamp(5,5,['.....##','...###.','####w#.','#w##w#.','.####..']);
        stamp(2,12,['#########','.w#w###w#','..######.'])
      }
      box('y',13,17,2,2);
      g.restore()
    }
  }
  function kite(f){
    let x=9,y=18;
    for(let j=0;j<19;j++){
      const nextY=21+r(2.8*sin((f+j*.47)*PI*.25))+floor(j*.09);
      line('#',x,y,x+1,nextY,1);line('c',x,y,x+1,nextY);
      y=nextY;x++;
    }
    for(let j=2;j<20;j+=6){
      const u=10+j,v=21+r(2.8*sin((f+j*.47)*PI*.25))+floor(j*.09);
      const c=['e','m','U'][(j-2)/6];
      stamp(u-3,v-2,['.#...#.','#'+c+'#.#'+c+'#','#'+c+c+'w'+c+c+'#','#'+c+'#.#'+c+'#','.#...#.'])
    }
    for(let i=0;i<20;i++){
      const k=r(i<8?1+i:9-(i-8)*.73);
      box('#',10-k,i,2*k+1);
      if(k>1){
        box(i<=8?'t':'r',11-k,i,k-1);box(i<=8?'C':'B',11,i,k-1);
        if(k>=4){box(i<=8?'y':'e',12-k,i,k-2);box(i<=8?'U':'l',11,i,k-2)}
        box('w',10,i)
      }
    }
    box('w',2,8,17);box('#',9,7,3,3);box('v',10,8)
  }
  function ball(f){
    ellipse('#',9,9,9);ellipse('s',9,9,8);ellipse('i',8,8,7);ellipse('w',8,7,6);
    const angle=-f*PI/20;
    for(let j=0;j<5;j++){
      const a=angle+j*2*PI/5;
      const [x,y]=rotate(9,9,a,7,0);
      line('g',9,9,x,y);
      ellipse('#',x,y,2)
    }
    stamp(6,6,['..##..','.####.','######','######','.####.','.####.']);
    box('g',8,7,2);box('w',5,4,2)
  }
  function cart(f){
    for(let x of [9,30]){
      ellipse('#',x,24,5);ellipse('k',x,24,4);ellipse('a',x,24,3);ellipse('g',x,24,2);
      const [a,b]=rotate(x,24,-f*PI/4,2,0);box('i',a,b);box('w',x-1,23,2,2)
    }
    const lift=(f%4===1)?-1:0;
    g.save();g.translate(0,lift);
    line('#',31,14,38,7,1);box('#',35,5,5,4);line('g',31,14,38,7);box('a',36,6,3,2);
    roundBox('#',3,8,32,14,2);box('b',4,9,30,11);
    // Frutas coloridas, com folhas e casca de melancia.
    ellipse('#',20,8,8,7);ellipse('m',20,8,7,6);
    for(let j=15;j<=25;j+=5)line('j',j,3,j-1,12,1);
    box('n',18,3,3);box('G',24,7,1,4);
    for(const [x,y,c,h] of [[9,7,'t','y'],[29,8,'e','r'],[5,11,'e','r'],[13,11,'e','r'],[20,12,'t','y'],[27,11,'t','y']]){
      ellipse('#',x,y,4);box('G',x,y-5,4,2);box('m',x+2,y-5,2);
      ellipse(c,x,y,3);ellipse(h,x-1,y-1,2);box('v',x-2,y-2,2)
    }
    roundBox('#',0,12,37,5);box('h',2,13,33);box('t',1,14,35);box('o',1,15,35);
    for(let j=3;j<34;j+=5){
      box('o',j,16,4,5);box('t',j,16,3,4);box('h',j,17,3)
    }
    for(let j of [3,31]){box('#',j,13,3,9);box('s',j+1,14,1,7)}
    box('#',8,21,22);box('y',7,19,23);g.restore()
  }
  function wave(f){
    const t=f*PI/4;
    // Immobile at the base, curling crest sweeps left.
    for(let i=0;i<19;i++){
      const start=11-floor(i*.45+2*sin((i-6)*.23+t)),end=21+floor(i*.87);
      box('#',start,5+i,end-start+1);
      box('B',start+1,5+i,end-start-1);
      box('U',start+1,5+i,end-start-3);
      if(i<16)box('C',start+1,5+i,2+i%3);
      if(i>3)box('A',start+6,5+i,2)
    }
    for(const [x,y,R] of [[22,8,3],[18,6,4],[13,5,4],[9,6,4],[6,8,4],[5,11,3],[11,8,3]]){
      const Y=y+r(sin(t+x/3));
      ellipse('#',x,Y,R+1);ellipse('C',x,Y,R);ellipse('w',x-1,Y-1,R-1)
    }
    path('C',[6,12,9,8,14,7,19,8,29,19],1);
    path('U',[7,11,11,8,16,9,21,12,28,21]);
    box('i',3,11,3,2);box('I',10,9,3);
    for(let i=0;i<7;i++){
      let x=3+i*5,y=21+r(sin(i*1.6+t));
      ellipse('#',x,y,4,3);ellipse('C',x,y,3,2);ellipse('w',x,y-1,3,1)
    }
    box('B',2,24,34);box('I',6,23,8);box('i',19,22,9);
    for(let k=0;k<4;k++){
      const y=18-(f*2+5*k)%14;
      box('w',k*9+1,y,2,2)
    }
  }
  function drum(f){
    ellipse('#',12,12,12);ellipse('g',12,12,11);ellipse('s',11,11,10);
    ellipse('#',12,12,9);ellipse('o',12,12,8);ellipse('t',11,11,7);
    const a=-f*PI/4;
    for(let j=-6;j<=6;j+=4){
      const R=floor(sqrt(62-j*j));
      let l=rotate(12,12,a,-R,j),q=rotate(12,12,a,R,j);
      line('b',...l,...q);
      l=rotate(12,12,a,1-R,j+1);q=rotate(12,12,a,R-1,j+1);
      line('h',...l,...q)
    }
    for(let j=0;j<6;j++){const [x,y]=rotate(12,12,a+j*PI/3,10,0);box('d',x,y,2);box('w',x,y-1)}
    let [x,y]=rotate(12,12,a,0,5);ellipse('#',x,y,2);ellipse('h',x,y,1);
  }
  function caiman(f){
    const open=[0,1,2,3,4,3,2,1][f],lift=f%4===1?-1:0;
    // Tail, dorsal scutes, hind legs.
    for(let x=19;x<52;x++){
      const p=x-19,h=max(0,5-floor(p*.17)),y=13-r((p/32)**4*(4+2*sin(f*.785)));
      box('#',x,y-h-1,1,h*2+3);box('j',x,y-h,1,h*2+1);
      if(h>0){box('L',x,y-h,1,h);box('m',x,y-h)}
      if(x%4===0&&x<48){box('#',x-1,y-h-3,3,3);box('L',x,y-h-2,1,2)}
    }
    box('n',21,16,12,2);
    for(let x of [20,34]){
      let dx=r(2.2*sin(f*.785+(x===34?PI:0)));
      line('#',x,14,x+dx,18,2);line('j',x,14,x+dx,18,1);box('L',x-1,14,3,2);
      roundBox('#',x+dx-5,17+lift,8,4);box('j',x+dx-4,18+lift,6,2);
      box('c',x+dx-4,19+lift);box('c',x+dx-2,19+lift)
    }
    // Dimples and belly.
    box('G',30,10,2);box('G',28,12,2);box('G',40,11,2);box('m',24,10,3);
    roundBox('#',0,11,22,8,3);roundBox('n',1,12,20,6,2);
    for(let x=2;x<=21;x++){
      const y=r(10-(1-x/21)*open*1.4);
      const h=15-y;
      box('#',x,y,1,h);box('b',x,y+2,1,h-2);
      if(x<12)box('r',x,14);
      if(x%4===1){box('w',x,12,1,3);box('w',x+1,13,1,2)}
      box('#',x,y-4,1,6);box('L',x,y-3,1,4);box('m',x,y-3);
      if(x%4===3){box('i',x,y+2,2);box('w',x,y+3)}
    }
    const nose=9-open;
    roundBox('#',0,nose-4,7,6,2);roundBox('m',1,nose-3,5,4);box('G',2,nose-2,2);
    ellipse('L',19,10,5,4);box('m',19,11,3);
    stamp(13,0,['...#####..','..#mmLmm#.','.#mnyyymL#','.#L#yyymL#','.#L##y#mL#','.#Ly#wymL#','.#Lyy#ymL#','..#jjjjLL#','..LLLLLLj.']);
  }
  function gift(f){
    stamp(2,0,['....#......##......','...#r#....#yy#....#','..#rpr#..#yvy#..#C#','..#rer#..#ere#.#CUB#','..#ww#..#wwr#..#ii#','...#re#.#erw#.#UC#','...#ww#.#wre#.#wi#','....#e#.#rew##CU#.']);
    stamp(0,5,[
      '.....####.....####.....',
      '....#vvyy#...#vyyh#....',
      '....#yh#vy###vy#ht#....',
      '.....#hyhyvvvyhyh#.....',
      '.#####################.',
      '#rpppppppyvvvyprrrrrrr#',
      '#rrrerrrrhyyyhrrrreree#',
      '#eeeeeeeehyyyheeeeeeee#',
      '.#####################.',
      '.#errrrrrohhhooooooez#.',
      '.#erprrrryvvyhrrrrrez#.',
      '.#erprrrryvvyhrrrrrez#.',
      '.#erprrrryvvyhrrrrrez#.',
      '.#errrrrrevvyhrrrrrez#.',
      '.#eeeeeeehyyyheeeeeez#.',
      '.#zzzzzzzhththzzzzzzz#.',
      '..###################..'
    ]);
    for(const [x,y] of [[1,4],[21,8]]){const d=(f+(x===1?0:4))%8;if(d<5){box('v',x-1,y,3);box('w',x,y-1,1,3)}}
  }
  const specs={
    bueiro:[42,0,7,f=>hole(f,false,false)],vapor:[42,0,7,(f,a)=>hole(f,true,a)],
    bravo:[40,31,12,(f,a)=>rival(f,true,a)],cao:[34,25,14,(f,a)=>rival(f,false,a)],
    pipa:[32,27,10,kite],bola:[19,19,16,ball],carrinho:[39,30,12,cart],
    onda:[38,25,11,wave],barril:[25,25,13,drum],jacare:[52,21,9,caiman],caixa:[23,22,10,gift]
  };
  function draw(ctx,tipo,x,y,s=1,t=0,fase=0){
    const spec=specs[tipo];if(!spec)return;
    const [w,h,fps,paint]=spec,frame=(floor(t*fps)%8+8)%8;
    const state=tipo==='vapor'?fase>.5:(tipo==='bravo'||tipo==='cao')&&fase>0;
    const key=tipo+frame+(state?'a':'b');
    let cv=frames.get(key);
    if(!cv){
      cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(64,48):document.createElement('canvas');
      cv.width=64;cv.height=48;
      g=cv.getContext('2d');g.translate(32-floor(w/2),40-h);paint(frame,state);g=null;
      frames.set(key,cv)
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cv,r(x-32*s),r(y-40*s),r(64*s),r(48*s));ctx.restore()
  }
  return {draw}
})();
