// Hand-pixeled, indexed sprites. Each cycle is cached at native resolution.
window.Pets=(()=>{
  const palette={
    '#':'#241428',k:'#473148',n:'#374059',m:'#7a829e',S:'#cddbec',
    b:'#773038',r:'#a4442a',a:'#cc5b21',o:'#ed8120',g:'#ffae2b',y:'#ffd455',l:'#ffeda4',
    t:'#e19a61',c:'#ffd89b',C:'#fff1cd',W:'#fffefa',p:'#ff946c',
    B:'#951238',R:'#e92336',F:'#ff4841',I:'#ff9071',P:'#ff6286',H:'#ffacc1',
    z:'#404668',Z:'#656e8e',s:'#939fb9',f:'#f4f8ff',v:'#deaf9d'
  };
  const cache=new Map(),round=Math.round;
  function make(w,h,paint){
    const board=new Array(w*h);
    function row(x,y,colors){
      if(y<0||y>=h)return;
      for(let i=0;i<colors.length;++i)if(colors[i]!='.'&&x+i>=0&&x+i<w)board[y*w+x+i]=colors[i];
    }
    const stamp=(x,y,rows)=>rows.forEach((r,j)=>row(x,y+j,r));
    function dot(x,y,rx,ry,c){
      x=round(x);y=round(y);
      for(let j=-ry;j<=ry;++j) {
        const len=Math.floor((rx+.35)*Math.sqrt(1-(j/(ry+.35))**2));
        row(x-len,y+j,c.repeat(2*len+1));
      }
    }
    function stroke(path,r,c){
      let [x,y]=path[0];
      for(let i=1;i<path.length;++i){
        const [xx,yy]=path[i],d=Math.max(1,Math.abs(xx-x),Math.abs(yy-y));
        for(let k=0;k<=d;++k)dot(x+(xx-x)*k/d,y+(yy-y)*k/d,r,r,c);
        x=xx;y=yy;
      }
    }
    paint({row,stamp,dot,stroke});
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
    const g=cv.getContext('2d');
    for(let i=0;i<w*h;){
      const c=board[i],x=i%w,y=Math.floor(i/w); let n=1;
      while(x+n<w&&board[i+n]===c)++n;
      if(c){g.fillStyle=palette[c];g.fillRect(x,y,n,1);}
      i+=n;
    }
    return cv;
  }
  function show(ctx,x,y,s,key,factory){
    let cv=cache.get(key); if(!cv){cv=factory();cache.set(key,cv);}
    ctx.save(); ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cv,x-s*cv.width/2,y-s*cv.height,s*cv.width,s*cv.height);
    ctx.restore();
  }
  function head({stamp,row,dot},dx,dy,phase,hurt) {
    const art=(x,y,rows)=>stamp(dx+x,dy+y,rows);
    art(27,1,[
      '....###..###',
      '....#gg##yg#####',
      '...##gyyyyyggggg##',
      '..#oyyllllyyyyyggg##',
      '.#oyylllyyyyyggggggg#',
      '.#gyyyyygggggggggggg#',
      '#oyyggggggggggggggggg#',
      '#oggggggggggggggggggg#',
      '#ogggggggggggggggggggg#',
      '#ogggggggggggggggggggg#',
      '#ogggggggggggggggggggg#',
      '#aoggggggggggggggggggg#',
      '#aoggggggggggggggggggg##',
      '#aogggggggggggggggggggg#',
      '.#aoggggggggggggggggggg#',
      '.#aogggggggggggggggggg#',
      '.#aaoggggggggggggggggg#',
      '..#aaogggoogggooooooo#',
      '...#raaoooogggoooaaa#',
      '....#raaaooooaaarr##',
      '.....##rraaaaarr##',
      '.......#########'
    ]);
    if(hurt){
      art(35,8,['##.......##','..##...##','...##.##','..##...##','##.......##']);
    } else {
      art(35,5,[
        '..bbb....bb',
        '.b.........b',
        '..###....##',
        '.#WWW#..#WW#',
        '.#W###..#W##',
        '.#W#WW#.#W#W#',
        '.#W####.#W###',
        '.#W####.#nk##',
        '..#nk##..###',
        '...###'
      ]);
    }
    art(31,14,[
      '...yy.......CCCCCC###',
      '..pppg....CCWWWCC#####',
      '..pppg..CCWWWWCtt#####',
      '...gCCCCWWWCrCCCCC###',
      '....#CCCWrCCCCCCCCtt#',
      '.....##CCCCCCCcttt##',
      '......###########',
      '.....#c#b######',
      '......#c#BB###',
      '.......######'
    ]);
    art(47,13,[
      '.#####',
      '#nWWnn#',
      '#nnkkk#',
      '.#####',
      '..###'
    ]);
    if(!hurt){
      art(42,20,[
        '.####',
        '#FPHP#',
        '#RPRP#',
        '#RPPP#',
        '.#RP#',
        '..##'
      ].slice(0,phase==2||phase==3?4:6));
      if(phase==2||phase==3)art(42,24,['.####']);
    } else art(37,19,['.CCCCCCCCt#','..CC###tt#','..t##CC##','...tttt#','....###']);
  }
  // Stride frames are mirrored in time between the two sides of the body.
  // Each leg has an explicit hock and paw location to keep the feet planted.
  const rear=[
    [10,29, 5,31],[11,30, 8,35],[13,31,14,37],[17,31,21,36],
    [19,30,25,34],[17,32,22,37],[12,33,13,37],[9,32, 5,36],
    [11,31, 8,34],[16,33,21,37]
  ];
  const fore=[
    [36,29,43,29],[35,30,39,32],[33,33,34,37],[29,33,29,37],
    [26,31,26,34],[28,31,32,32],[33,31,37,30],[35,29,42,29],
    [36,29,44,29],[29,33,33,37]
  ];
  function runner(ph){
    return make(54,40,p=>{
      const {stamp,dot,row,stroke}=p;
      const jump=ph===8,hurt=ph===9;
      const bob=[0,1,2,2,1,1,1,0,0,4][ph], turn=jump?0:hurt?-2:0;
      const earBob=[-1,0,2,3,4,2,0,-2,-2,5][ph];
      function leg(back,far){
        const frame=far?(jump?3:hurt?4:(ph+6)%8):ph;
        const [hx,hy,px,py]=(back?rear:fore)[frame];
        const x=back?(far?17:15):(far?32:30),y=24+bob;
        const path=[[x,y],[hx,hy],[px,py]];
        const base=far?'r':'o',bright=far?'a':'g';
        stroke(path,3,'#'); dot(px,py,3,2,'#');
        if(back)dot(x,y+2,5,5,'#');
        stroke(path,2,base);
        if(back)dot(x,y+1,4,5,base);
        stroke(path.map(([x,y])=>[x+1,y-1]),1,bright);
        const padX=back&&px<11?px-1:px+1;
        stamp(padX-3,py-2,far?[
          '.#####.','#ttttt#','#ttatt#','#araar#','.#####.'
        ]:[
          '.#####.','#CCCCC#','#CctCc#','#ttatt#','.#####.'
        ]);
      }
      leg(true,true);leg(false,true);
      // Tail. The cream tip follows the hindquarters with a slight delay.
      const wag=[-2,0,2,4,5,3,1,-2,-3,9][ph];
      const tail=[[15,23+bob],[9,23+bob],[5,20+round(wag/2)],[3,15+wag]];
      stroke(tail,3,'#');stroke(tail,2,'o');
      stroke(tail.map(([x,y])=>[x,y-1]),1,'g');
      stamp(0,12+wag,[
        '..####.','.#CWC#.', '.#CWCc#', '.#CCcc#', '..#cgg#'
      ]);
      const art=(x,y,rows)=>stamp(x,y+bob,rows);
      art(10,17,[
      '.......################',
        '....###yyyyyyyyyygggggg#',
        '...#yyylllyyyyyyyggggggg#',
        '..#yygggggggggggggggggggg#',
        '.#ygggggggggggggggggggggCC#',
        '.#gggggggggggggggggggggCCC#',
        '#oggggggggggggggggggggCCCC#',
        '#ogggggggggggggggggggcCCCC#',
        '#ogggggggggggggggggcccCCC#',
        '#aogggggggggggggggccccCCc#',
        '#aogggggggggoooocccccttc#',
        '.#aoggggggoooaccccttttt#',
        '..#aaaoooaaaarrttttt###',
        '...###########...###'
      ]);
      leg(false,false);leg(true,false);
      art(29,25,['ogggct','gggcct','gggct','oogt']);
      art(11,20,[
        '...yyggg',
        '..ygggggg',
        '.yggggggg',
        '.gggggggg',
        '.gggggggg',
        '.gggggggo',
        '.oggggggo',
        '..oggggo'
      ]);
      // Collar and two flying tails of the bandana.
      const flutter=[-2,-2,0,1,1,0,-1,-2,-2,4][ph];
      const ribbon=[[26,21+bob],[21,18+flutter],[16,17+flutter],[11,14+flutter]];
      const knot=[[27,20+bob],[22,20+bob],[19,22+bob]];
      stroke(ribbon,3,'#');stroke(knot,2,'#');
      stroke(ribbon,2,'R');stroke(knot,1,'B');
      stroke(ribbon.map(([x,y])=>[x,y-1]),1,'F');
      stamp(7,10+flutter,['##..','#F##','#FFF#','.#FFR','.##RR']);
      art(22,16,[
        '..#####..',
        '.#FFFRR##',
        '#IFRRRRRR####',
        '#FFRBFIIFRRRR##',
        '.#RBRRFFIIFRRRR#',
        '..##BRRRFFIIIFR#',
        '....#BRRRRRRFFR#',
        '.....##BRRRRRRB#',
        '.......##BBBBBB#',
        '.........###BB#',
        '............##'
      ]);
      head(p,turn,bob,ph,hurt);
      const start=[29+turn,10+bob],end=[23+turn,10+bob+earBob];
      const ear=[start,[26+turn,10+bob+round(earBob/2)],end];
      stroke(ear,5,'#');stroke(ear,4,'b');
      stroke(ear.map(([x,y])=>[x,y-1]),3,'r');
      stroke(ear.map(([x,y])=>[x+1,y-2]),1,'a');
      row(24+turn,7+bob+round(earBob/2),'ooo');
      dot(22+turn,11+bob+earBob,1,2,'b');
    });
  }
  function dog(ctx,x,y,s=1,t=0,pose='run'){
    const ph=pose==='hurt'?9:pose==='jump'?8:Math.floor(t*18)%8;
    show(ctx,x,y,s,'d'+ph,()=>runner(ph));
  }
  function friend(isCat,saved,ph){
    return make(26,24,({stamp,row,dot,stroke})=>{
      const j=saved?[0,1,2,1][ph]:ph%2;
      const dx=(saved?0:[0,1,0,-1][ph]),dy=(saved?-j:1);
      const face=(x,y,rows)=>stamp(x+dx,y+dy,rows);
      const tail=isCat?[[15,20],[21,20],[23,17],[23,12-j],[22-j,11-j]]
                      :[[16,20],[20,18],[22+j,15-j]];
      stroke(tail,2,'#');stroke(tail,1,isCat?'Z':'a');
      if(isCat)dot(22-j,11-j,1,1,'S');
      stamp(5,12,[
        '...#########',
        '..#WCCCCCCC#',
        '.#WWWWWWWWCC#',
        '#CWWWWWWWWCC#',
        '#CWWWWWWWWCC#',
        '#CWWWWWWWWCC#',
        '#CWWWWWWWWCC#',
        '#CWWWWWWWWCC#',
        '#tC##WWWW##t#',
        '#t#WW#WW#WW##',
        '##CWC#tt#CWC#',
        '.###########'
      ].map(r=>isCat?r.replaceAll('C','Z').replaceAll('t','z').replaceAll('W','f'):r));
      if(isCat){
        face(3,2,[
          '.##..........##',
          '.#s#........#s#',
          '.#sP########Ps#',
          '.#ZHssZssZssHZ#',
          '.#ssszZzzZzsss#',
          '#ZsssssSSsssssZ#',
          '#ZssssSSSSssssZ#',
          '#ZssssSfSSssssZ#',
          '#ZsssSffffSsssZ#',
          '#ZSSSffffffSSSZ#',
          '.#SffffffffffS#',
          '..#SSffffffSS#',
          '...##SSffSS##',
          '.....######'
        ]);
        face(1,11,['zz................zz','...z............z','..z..............z']);
      }else{
        face(0,3,[
          '......#########',
          '....##CCWWWWWWW###',
          '...#rCCWWWWWWWgggg##',
          '..#ra#WWWWWWWggoorrr#',
          '.#ra#WWWWWWWgggooo#rr#',
          '.#ra#WWWWWWWgggooo#rr#',
          '.#rb#WWWWWWWgggggo#rb#',
          '.#bb#CWWWWWWWgggoo#bb#',
          '..###CCWWWWWWWWCoo###',
          '.....#CCWWWWWWWtt#',
          '......#CCWWWWWtt#',
          '.......##ttttt##',
          '.........#####'
        ]);
      }
      if(saved){
        face(6,8,['.##.....##','#..#...#..#','PP.......PP']);
        face(9,11,['.###.','#.#.#','.###.','.#P#.','..#..']);
      }else{
        face(6,7,[
          '..k....k',
          '.k......k',
          '#W#....#W#',
          '###....###',
          '#k#....#k#'
        ]);
        face(9,11,['.###.','..#..','.###.','#...#']);
        face(4,12,['S............S','f............f']);
      }
    });
  }
  function pet(ctx,x,y,s=1,t=0,kind='cat',saved=false){
    const isCat=kind==='cat',phase=Math.floor(t*(saved?8:14))%4;
    show(ctx,x,y,s,(isCat?'c':'p')+(saved?'+':'-')+phase,()=>friend(isCat,saved,phase));
  }
  // Dois apoios, suspensão estendida e recolhimento das patas sob a barriga.
  function catRun(ph){
    return make(38,24,({stamp,row,dot,stroke})=>{
      const bob=[-1,0,1,1,0,1,0,-1][ph],arch=[0,0,1,2,3,2,1,0][ph];
      const hip=24-arch,front=14+round(arch*.5),backY=13+bob-arch;
      const feet=[
        [[10,16,5,16],[10,18,6,20],[11,19,10,22],[14,19,14,22],
         [18,18,18,21],[17,17,13,19],[13,17,11,19],[10,16,7,17]],
        [[27,16,31,17],[28,17,29,20],[25,18,25,20],[21,18,18,19],
         [17,18,14,21],[19,18,19,22],[23,19,23,22],[27,17,29,20]]
      ];
      function leg(rear,far){
        const [joint,h,foot,k]=feet[+rear][(ph+(far?7:0))%8];
        const path=[[rear?hip:front,rear?backY+1:13+bob],[joint,h],[foot,k]];
        stroke(path,2,'#');dot(foot-1,k,2,1,'#');
        stroke(path,1,far?'z':'Z');row(foot-2,k,far?'sSS':'fff');
      }
      leg(true,true);leg(false,true);
      const wave=[0,1,3,4,3,1,0,-1][ph],tx=34-arch;
      const tail=[[hip+1,backY],[hip+5,backY+1],[tx-3,11+round(wave*.5)],[tx,7+wave],[tx-1,4+wave]];
      stroke(tail,2,'#');stroke(tail,1,'Z');dot(tx-1,4+wave,1,1,'f');
      row(tx-1,9+wave,'zz');
      const spine=[[front,13+bob],[18,12+bob-arch],[hip,backY]];
      stroke(spine,5,'#');stroke(spine,4,'s');
      for(let i=0;i<3;i++)row(17+i,9+bob-arch+i,'Z..Z');
      stroke([[front,15+bob],[19,15+bob-arch],[hip,15+bob-arch]],1,'f');
      leg(true,false);leg(false,false);
      dot(hip,backY,3,3,'s');dot(hip-1,backY+1,2,2,'Z');
      const hx=front-10,hy=2+bob;
      stamp(hx,hy,[
        '..##.......##',
        '..#s#.....#s#',
        '..#P######Ps#',
        '.#HszsZsszHZ#',
        '.#sszsZsszss#',
        '#SssSSSsssssZ#',
        '#SS#fSSSsssZZ#',
        '#SS##SSSsssZZ#',
        '.#S##SfSvvSZ#',
        '#PfffffffSSZ#',
        '.#ff##fffSS#',
        '..##PfffSS#',
        '...#######'
      ]);
      row(hx-2,hy+8,'zz');row(hx-2,hy+10,'zz');row(hx+9,hy+9,'zzzz');
      row(hx+10,hy+11,'zzz');
    });
  }
  function correrGato(ctx,x,y,s=1,t=0){
    const ph=Math.floor(Math.abs(t)*18)%8;
    show(ctx,x,y,s,'corre'+ph,()=>catRun(ph));
  }
  return {dog,pet,correrGato};
})();
