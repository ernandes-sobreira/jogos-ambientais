"use strict";
const $=id=>document.getElementById(id),cv=$("world"),rad=$("radar").getContext("2d");
const gpu=cv.getContext("webgl",{antialias:true,alpha:false,powerPreference:"high-performance"});
const cpu=gpu?null:cv.getContext("2d");
const gl=gpu||new Proxy({},{get:()=>()=>{}});
const PI=Math.PI,TAU=PI*2,clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),mix=(a,b,t)=>a+(b-a)*t,
V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),distance=(a,b)=>len(sub(a,b)),
forward=(yaw,pitch)=>[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],right=yaw=>[-Math.cos(yaw),0,-Math.sin(yaw)];
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const color=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];const C={bark:color("65523a"),branch:color("80704a"),leaf:["325c3a","416e3b","548144","6c9148","839d4e","2f624a","427c55"].map(color),sand:color("b4a270"),ground:color("637e43"),river:color("448c9a"),black:color("292f32"),grey:color("899596"),white:color("e3e5ce"),bill:color("6c6d61"),talon:color("c3a35c"),gold:color("f7d673"),red:color("bd5942")};
function matmul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
function perspective(fov,aspect,near,far){let f=1/Math.tan(fov/2);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0])}
const reduceBank=window.matchMedia?.("(prefers-reduced-motion: reduce)");
function horizonRoll(){
 return !cinema8&&camera===1&&p&&state!=="home"&&!reduceBank?.matches?p.bank*(focus?.055:.155):0;
}
function lookAt(eye,at,roll=0){
 const z=norm(sub(eye,at)),r=norm(cross([0,1,0],z)),u=cross(z,r);
 const c=Math.cos(roll),s=Math.sin(roll);
 const x=roll?sub(mul(r,c),mul(u,s)):r,y=roll?add(mul(r,s),mul(u,c)):u;
 return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function transform(m,p){const [x,y,z]=p;return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]]}
class Mesh{
 constructor(skip=false){this.a=[];this.skip=skip}
 tri(a,b,c,col){if(this.skip)return;
 if(cinema8){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
   let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
   const s=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
   nx*=s;ny*=s;nz*=s;
   const r=col[0],g=col[1],blue=col[2];
   this.a.push(a[0],a[1],a[2],nx,ny,nz,r,g,blue,b[0],b[1],b[2],nx,ny,nz,r,g,blue,c[0],c[1],c[2],nx,ny,nz,r,g,blue);return
 }
 const n=norm(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c])this.a.push(...v,...n,...col)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 ball(o,s,col,lat=5,lon=8,rotation=0){const pts=[];for(let j=0;j<=lat;j++){const a=j/lat*PI,row=[];for(let i=0;i<=lon;i++){const b=i/lon*TAU;const x=Math.sin(a)*Math.cos(b)*s[0],z=Math.sin(a)*Math.sin(b)*s[2];row.push([o[0]+x*Math.cos(rotation)-z*Math.sin(rotation),o[1]+Math.cos(a)*s[1],o[2]+x*Math.sin(rotation)+z*Math.cos(rotation)])}pts.push(row)}
 for(let j=0;j<lat;j++)for(let i=0;i<lon;i++)this.quad(pts[j][i],pts[j+1][i],pts[j+1][i+1],pts[j][i+1],col)}
 tube(a,b,r1,r2,col,n=7){
  // Mark wood and vines for the scenery pass. Only leaves can vanish entirely.
  if(gpu&&(col===C.branch||col===C.bark||col===C.leaf[5]||col[0]>1.12*col[1]))col=[-col[0],col[1],col[2]];
  const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);if(len(axis)<.012)return;const A=[],B=[];for(let i=0;i<=n;i++){const ang=i/n*TAU,dir=add(mul(u,Math.cos(ang)),mul(v,Math.sin(ang)));A.push(add(a,mul(dir,r1)));B.push(add(b,mul(dir,r2)))}for(let i=0;i<n;i++){this.quad(A[i],A[i+1],B[i+1],B[i],col);if(!cinema8||Math.max(r1,r2)>.052){this.tri(b,B[i],B[i+1],col);this.tri(a,A[i+1],A[i],col)}}}
 ring(center,axis,r,th,col,n=36){const u=norm(cross(axis,[0,1,0])),v=norm(cross(axis,u));for(let i=0;i<n;i++){const get=(a,rad)=>add(center,add(mul(u,Math.cos(a)*rad),mul(v,Math.sin(a)*rad))),a=i/n*TAU,b=(i+1)/n*TAU;this.quad(get(a,r-th),get(a,r+th),get(b,r+th),get(b,r-th),col)}}
}
let terrainCount=0;
let prog,loc,staticBuffer,dynBuffer,staticCount=0,staticChunks=[],viewproj,eye;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function setupGL(){
 const vs=shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform vec3 eye;varying vec3 vColor;varying float depth;varying mediump float wood;void main(){wood=c.r<0.?1.:0.;gl_Position=vp*vec4(p,1.);float l=.70+.35*abs(dot(normalize(n),normalize(vec3(-.45,.8,.4))));vColor=abs(c)*l;depth=distance(eye,p);}`);
 const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;
varying vec3 vColor;
varying float depth;
varying mediump float wood;
uniform vec3 fog;
uniform float atmosphere;
uniform vec2 windowSize;
uniform vec4 clearBird;
uniform vec4 clearTarget;
uniform float cut;
float opacityAt(vec2 uv,float z,vec4 hole){
 if(hole.w<=0.0 || z>hole.z+2.0) return 1.0;
 float shape=smoothstep(hole.w,hole.w+.085,distance(uv,hole.xy));
 return max(shape,smoothstep(hole.z,hole.z+2.0,z));
}
void main(){
 if(cut>0.5){
   vec2 uv=gl_FragCoord.xy*windowSize.x;
   float z=1.0/gl_FragCoord.w;
   float opacity=min(smoothstep(3.0,9.0,z),min(opacityAt(uv,z,clearBird),opacityAt(uv,z+(cut>1.5?5.0:0.0),clearTarget)));
   if(wood>.5){
     // Keep a continuous silhouette, especially just before contact.
     // Behind the bird, let a partial view through an obstructing trunk.
     float front=clearBird.z>0.?smoothstep(clearBird.z-7.,clearBird.z-2.,z):1.;
     float prey=clearTarget.w>0.?opacityAt(uv,z+5.,clearTarget):1.;
     opacity=max(opacity,smoothstep(.55,1.8,z)*(.5+.5*min(front,prey)));
   }
   if(opacity<.001)discard;
   if(opacity<.999){
     vec2 tile=mod(floor(gl_FragCoord.xy),4.);
     vec2 bit=mod(tile,2.);
     float phase=mod(2.*bit.x+3.*bit.y,4.)*4.+mod(2.*floor(tile.x*.5)+3.*floor(tile.y*.5),4.);
     if(opacity*16.<phase+.5)discard;
   }
 }
 float f=clamp(1.-exp(-depth*atmosphere),0.,.91);
 gl_FragColor=vec4(mix(vColor,fog,f),1.);
}

`);
 prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);loc={};for(let a of ["p","n","c"])loc[a]=gl.getAttribLocation(prog,a);for(let a of ["vp","eye","fog","atmosphere","windowSize","clearBird","clearTarget","cut"])loc[a]=gl.getUniformLocation(prog,a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);staticBuffer=gl.createBuffer();dynBuffer=gl.createBuffer()
}
function bindDraw(buffer,count,first=0){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<3;i++){const a=loc[["p","n","c"][i]];gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)}gl.drawArrays(gl.TRIANGLES,first,count)}
function height(x,z){return 2.7*Math.sin(x*.022)*Math.cos(z*.015)+1.5*Math.sin(z*.033+x*.018)}
let trees=[],obstacles=[],anchors=[],worldSeed=0,worldWeather="claro",fires=[],nest=[112,56,45],den=[0,72,-280],worldTime=0;
function riverX(z){return 215+52*Math.sin(z*.008)+18*Math.sin(z*.018)}
function makeWorld(seed,weather,fragment=false,extra=false){
 const rand=rng(seed),m=new Mesh(!gpu),tiles=new Map();for(const chunk of staticChunks)gl.deleteBuffer(chunk.buffer);staticChunks=[];worldSeed=seed;worldWeather=weather;trees=[];obstacles=[];anchors=[];fires=[];
 for(let x=-540;x<540;x+=24)for(let z=-540;z<540;z+=24){let g=mul(C.ground,.91+rand()*.16);m.quad([x,height(x,z),z],[x+24,height(x+24,z),z],[x+24,height(x+24,z+24),z+24],[x,height(x,z+24),z+24],g)}
 for(let z=-540;z<540;z+=18){let a=riverX(z),b=riverX(z+18),w=23+6*Math.sin(z*.014);m.quad([a-w,3.2,z],[a+w,3.2,z],[b+w,3.2,z+18],[b-w,3.2,z+18],C.river);m.quad([a-w-7,3.3,z],[a-w,3.3,z],[b-w,3.3,z+18],[b-w-7,3.3,z+18],C.sand)}
 terrainCount=m.a.length/9;
 // A regular but jittered distribution produces contiguous canopy with navigable gaps.
 for(let x=-475;x<=475;x+=35)for(let z=-475;z<=475;z+=35){
  let tx=x+(rand()-.5)*24,tz=z+(rand()-.5)*24;
  if(mission.i===4&&Math.abs(tx)<(tz< -184?23:13)&&tz> -312&&tz<399)continue;
  if(isSloth()&&tz< -48&&Math.abs(tx)<34&&tz> -310)continue;
  if(Math.abs(tx-riverX(tz))<34||Math.hypot(tx,tz+280)<30)continue;
  const txi=Math.floor(tx/125),tzi=Math.floor(tz/125),tileKey=txi+","+tzi;if(!tiles.has(tileKey))tiles.set(tileKey,{m:new Mesh(!gpu),x:(txi+.5)*125,z:(tzi+.5)*125});const m=tiles.get(tileKey).m;
  if(fragment&&Math.abs(tz-35)<75&&Math.abs(tx)<220){if(rand()<.88){if(rand()<.26){let g=height(tx,tz);m.tube([tx,g,tz],[tx,g+1.3+rand()*3,tz],1.4,1.15,C.bark,6);m.tube([tx,g+.7,tz],[tx+12,g+.5,tz+7],1.2,.8,C.bark,6)}continue}}
  const th=27+rand()*28+(rand()<.1?12:0),r=1.2+rand()*1.7,ty=height(tx,tz),leaf=C.leaf[Math.floor(rand()*C.leaf.length)],tree={x:tx,z:tz,h:th+ty,r:r,leaf:leaf,base:ty};trees.push(tree);
  const base=[tx,ty,tz],top=[tx+1,ty+th,tz-1];tree.trunk={a:base,b:top,r,rEnd:r*.39};m.tube(base,top,r,r*.39, C.bark,6);m.tube(base,[tx-2,ty+6,tz],r*1.4,r*.55,C.branch,5);
  let count=3+Math.floor(rand()*2);
  for(let k=0;k<count;k++){const aa=rand()*TAU,span=7+rand()*10,yy=ty+th*(.64+rand()*.23),end=[tx+Math.cos(aa)*span,yy+3+rand()*5,tz+Math.sin(aa)*span];m.tube([tx,yy,tz],end,r*.49,.25,C.branch,5);if(k<2){obstacles.push({a:[tx,yy,tz],b:end,r:r*.49,rEnd:.25});const perch=add(end,[Math.cos(aa)*7,-2,Math.sin(aa)*7]);m.tube(end,perch,.32,.14,C.branch,5);obstacles.push({a:end,b:perch,r:.32,rEnd:.14});anchors.push({p:perch,tree:tree})}
   let sz=6+rand()*7;m.ball(add(end,[0,3.2,0]),[sz,4+rand()*4,sz*.9],mul(leaf,.9+rand()*.17),3,6,aa);
   if(rand()<.14){const v=add(end,[0,-8-rand()*7,0]);m.tube(end,v,.22,.12,C.leaf[5],4);obstacles.push({a:end,b:v,r:.22,rEnd:.12,vine:true})}
  }
  m.ball(add(top,[0,.7,0]),[10+rand()*6,6+rand()*4,10+rand()*5],leaf,4,7);
  if(rand()<.15)m.ball([tx+3,ty+2,tz-3],[4,2.4,5],mul(leaf,.85),3,5)
 }
 // Nest and dedicated tall nesting tree.
 let nTree=trees.reduce((a,t)=>Math.hypot(t.x-105,t.z-45)<Math.hypot(a.x-105,a.z-45)?t:a,trees[0]);nest=[nTree.x+2,nTree.h+10,nTree.z+2];m.tube([nTree.x,0,nTree.z],add(nest,[0,-2,0]),2.1,.65,C.bark,8);
 m.ball(add(nest,[0,-1.2,0]),[5.2,1.3,4.7],color("92774c"),4,12);
 for(let k=0;k<25;k++){const a=k*.91,r=2.8+rand()*2.8;let p=add(nest,[Math.cos(a)*r,-.4,Math.sin(a)*r]),q=add(nest,[Math.cos(a+1.4)*r,-.9,Math.sin(a+1.4)*r]);m.tube(p,q,.14,.11,C.branch,4)}
 // Low, distant ridge provides depth and a stable horizon.
 for(let i=0;i<24;i++){const a=i/24*TAU;let d=618+rand()*80;m.ball([Math.cos(a)*d,0,Math.sin(a)*d],[70+rand()*70,25+rand()*56,70+rand()*70],color("648777"),4,7)}
 if(weather==="fogo"){for(let i=0;i<10;i++){let x=rand()*220-110,z=10+rand()*130;fires.push([x,4,z]);m.ball([x,1,z],[16,1.8,15],color("514735"),3,9);m.tube([x,3,z],[x+13,6,z+8],1.8,1,color("493831"),6)}}
 if(extra){for(let i=0;i<12;i++){if(isSloth()&&i<5||mission.i===4)continue;let z=-220+i*38,x=Math.sin(i*1.5)*27,y=53+Math.cos(i*.8)*13;const a=[x-17,y,z],b=[x+17,y+5,z+3];m.tube(a,b,1.4,.5,C.branch,8);obstacles.push({a,b,r:1.4,rEnd:.5},{a,b:[a[0],4,z],r:1.6,rEnd:2.2,trunk:true});m.tube(a,[a[0],4,z],1.6,2.2,C.bark,7)}}
 staticCount=m.a.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.STATIC_DRAW);for(const t of tiles.values()){const buffer=gl.createBuffer(),count=t.m.a.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(t.m.a),gl.STATIC_DRAW);staticChunks.push({buffer,count,x:t.x,z:t.z})}
}
function closestSegment(p,a,b){let d=sub(b,a);return distance(p,add(a,mul(d,clamp(dot(sub(p,a),d)/(dot(d,d)||1),0,1))))}
const species={
 preg:{name:"Preguiça",color:"a99a75",mass:4.5,speed:1.5,food:36,alert:17,points:220},
 mac:{name:"Macaco-prego",color:"825e42",mass:3.4,speed:9,food:29,alert:45,points:360},
 igu:{name:"Iguana",color:"a1b354",mass:2.2,speed:7,food:20,alert:26,points:250},
 ara:{name:"Arara",color:"d25840",mass:1.0,speed:19,food:16,alert:48,points:420},
 qua:{name:"Quati",color:"ba9162",mass:4.6,speed:8,food:33,alert:35,points:360},
 our:{name:"Ouriço-cacheiro",color:"725c46",mass:3.1,speed:2.2,food:24,alert:22,points:430}
};
const missions=[
 ["Primeiro voo","Rota de aprendizagem","gate",4,"claro",null,0,0,"Atravesse os anéis dourados. Arraste o controle para mudar de direção e altitude."],
 ["Entre as embaúbas","Copas densas","gate",5,"claro",null,0,1,"Desça até a copa e atravesse os anéis sem tocar nos galhos."],
 ["Olhos de caçadora","Reconhecimento","scan",2,"claro","preg",0,0,"Procure duas preguiças. Ative Observar e mantenha cada uma na mira até completar o círculo."],
 ["O primeiro alimento","Caça de precisão","hunt",1,"claro","preg",0,0,"Encontre uma preguiça. Observe, plane por cima e abra as garras ao entrar no alcance."],
 ["Refeição fugidia","Caça em movimento","hunt",1,"claro","igu",0,1,"Procure a iguana entre os galhos. Observe, aproxime-se por cima e antecipe a corrida."],
 ["Caça aérea","Perseguição","hunt",1,"claro","ara",0,0,"Persiga uma arara em voo; antecipe a curva, economize energia e acione as garras."],
 ["O bando em alerta","Defesa coletiva","hunt",1,"claro","mac",0,1,"O grupo de macacos emite alertas e foge. Ataque um animal isolado."],
 ["Carga preciosa","Transporte","deliver",1,"claro","preg",0,0,"Capture uma presa e leve-a ao ninho. Voe com cuidado: o peso reduz a velocidade e a subida."],
 ["A chuva chega","Voo na chuva","gate",6,"chuva",null,0,1,"Ventos deslocam o voo. Cruze os anéis da rota em segurança."],
 ["Caçada ao entardecer","Visibilidade reduzida","hunt",1,"tarde","qua",0,1,"Busque um quati entre as árvores; cuide de sua energia."],
 ["Território de caça","Mapeamento","scan",4,"claro",null,0,0,"Use Observar e mantenha quatro animais diferentes no círculo, um de cada vez."],
 ["Invasores do território","Defesa do ninho","defend",3,"claro",null,0,0,"Afaste bandos de aves que se aproximam do ninho. Intercepte uma ave de frente e toque em Afastar."],
 ["Material para o ninho","Construção","build",3,"claro",null,0,1,"Voe até os gravetos, pegue um por vez e leve cada um ao ninho indicado por N."],
 ["Guardiã do ovo","Proteção","defend",5,"chuva",null,0,0,"Proteja o território contra aves intrusas, mesmo sob ventos. Não precisa capturar."],
 ["O filhote espera","Alimentação parental","deliver",2,"claro",null,0,0,"Leve duas presas ao ninho. O filhote depende do seu sucesso."],
 ["Floresta silenciosa","Escassez","survive",105,"tarde",null,0,0,"Sobreviva e encontre alimento. As presas são mais raras e a saciedade diminui."],
 ["Espinhos","Presa arriscada","hunt",1,"claro","our",0,1,"Aproxime-se pelas costas de um ouriço. Ataques bruscos podem ferir a harpia."],
 ["Fuga da fumaça","Incêndio florestal","gate",6,"fogo",null,1,1,"Atravesse a área alterada. Ganhe altitude para evitar a fumaça e os impactos."],
 ["A floresta partida","Fragmentação","gate",7,"claro",null,1,0,"Atravesse a abertura entre fragmentos evitando perder energia."],
 ["Sem árvores no caminho","Busca de recursos","deliver",1,"claro",null,1,0,"Na floresta fragmentada as presas são raras. Encontre uma e traga-a ao ninho."],
 ["Asa ferida","Resiliência","gate",5,"chuva",null,0,1,"Uma lesão reduz a capacidade de subir. Atravesse a rota sem novos acidentes."],
 ["Novas copas","Dispersão","gate",8,"claro",null,1,0,"Desloque-se até uma área de floresta mais distante. Plane para preservar energia."],
 ["Um ninho seguro","Construção e abrigo","build",4,"tarde",null,0,1,"Reúna quatro gravetos e volte ao ninho sem se chocar com os galhos."],
 ["Família em crescimento","Alimentação intensa","deliver",3,"chuva",null,0,0,"Capture e transporte três presas, enquanto a chuva dificulta o voo."],
 ["Senhora das copas","Desafio final","final",3,"fogo",null,1,1,"Alimente o filhote com três presas em uma floresta alterada pelo fogo."],
].map((a,i)=>({i,title:a[0],subtitle:a[1],type:a[2],goal:a[3],weather:a[4],species:a[5],fragment:!!a[6],extra:!!a[7],desc:a[8]}));
const FREE={i:25,title:"Voo livre",subtitle:"Exploração",type:"free",goal:1e9,weather:"claro",fragment:false,extra:false,desc:"Explore livremente, procure alimento e tente melhorar seu recorde."};
const STORE="senhora-copas-v1";
let records={unlock:0,scores:{},free:0};try{const d=JSON.parse(localStorage.getItem(STORE)||"null");if(d&&d.scores)records=d}catch{}
function save(){try{localStorage.setItem(STORE,JSON.stringify(records))}catch{}}
let state="home",mission=missions[0],p=null,prey=[],gates=[],sticks=[],intruders=[],particles=[],flock=[],camera=0,focus=false,paused=false,modalKind="",last=0,uiLast=0,homeT=0,soundOn=false,audio=null,noticeUntil=0,hitFlash=0,focusCandidate=null,focusTime=0,currentTarget=null,score=0,progress=0,time=0,carry=null,attempts=0,successful=0,collisions=0,seen=new Set(),weatherWind=0;
let input={x:0,y:0,flap:false,dive:false,brake:false},keys={};
function randChoice(arr,r){return arr[Math.floor(r()*arr.length)]}
function initPrey(m,rand){
 prey=[];const names=Object.keys(species),amount=m.type==="free"?32:m.type==="survive"||m.fragment?17:30;
 const allowed=anchors.filter(a=>Math.hypot(a.p[0],a.p[2]+280)>45&&Math.abs(a.p[0])<210&&a.p[2]>-240&&a.p[2]<240);
 const primary=allowed.filter(a=>Math.abs(a.p[0])<105&&a.p[2]<-75);
 for(let i=0;i<amount;i++){
  let key=i<8&&m.species?m.species:randChoice(names,rand);
  if(!m.species&&i===0)key="preg";
  const a=randChoice(i<8&&primary.length?primary:allowed,rand),b=a.p.slice();
  if(key==="ara")b[1]+=13+rand()*12;else b[1]+=2;
  const sp=species[key];prey.push({id:i,key,sp,base:b,pos:b.slice(),phase:rand()*TAU,yaw:rand()*TAU,alive:true,alert:0,flee:0,detected:false})
 }
 // A nearby individual gives beginners a reachable but still unmarked search target.
 if(primary.length&&(m.type==="scan"||m.type==="hunt"||m.type==="deliver"||m.type==="final")){
   let a=primary.reduce((a,b)=>Math.hypot(b.p[0],b.p[2]+205)<Math.hypot(a.p[0],a.p[2]+205)?b:a);
   let q=prey[0];q.base=q.pos=add(a.p,[0,q.key==="ara"?20:2.8,0]);
 }
}
// Seven routes, each with a distinct crossing rule. Every position is in
// world space. The radar, compass, renderer and crossing test share gates[].
let gateCombo=0,gateFeathers=0,gateMisses=0;
let courseBase=[],courseFork=[],courseClock=null,courseLast=0,courseShort=0;
function gateRadius(){return mission.i===0?14:mission.i===1?13:mission.i===20?12:mission.i<18?11.5:10.5}
function gateCore(){return gateRadius()*(mission.i===1?.53:mission.i===0?.43:.36)}
const flightTasks={
 0:["Cruze 4 anéis","Passe pelos quatro anéis dourados. O azul mostra a próxima curva. A pena central rende um bônus."],
 1:["Colete 2 penas","Atravesse os cinco anéis e colete pelo menos duas penas centrais. Se faltarem penas, só o centro dos últimos anéis contará."],
 8:["Siga os alvos móveis","Os seis anéis se deslocam na chuva. As setas mostram o movimento. Antecipe a posição do alvo e compense o vento."],
 17:["Fuja da fumaça","Cruze os seis anéis acima da faixa vermelha. Se entrar na fumaça, suba e volte pelo mesmo arco."],
 18:["Escolha sua rota","Em cada uma das sete bifurcações, cruze o arco dourado mais alto ou arrisque o arco estreito de cor cobre para ganhar mais 100 pontos."],
 20:["Plane com a asa ferida","Entre nos cinco anéis com Planar ativo. Bater asas ou mergulhar durante a travessia invalida a passagem."],
 21:["Complete 4 pares","O primeiro anel de cada par inicia uma contagem de 10 segundos. Acelere até o segundo. Se o tempo acabar, volte ao início desse par."]
};
function courseObjective(m=mission){return flightTasks[m.i]?.[0]||m.title}
function courseDescription(m=mission){return flightTasks[m.i]?.[1]||m.desc}
function needFeather(){return mission.i===1&&2-gateFeathers>=mission.goal-progress}
function planeReady(){return input.brake&&!isFlapping()&&!isDiving()}
function courseHint(){
 if(mission.type!=="gate"||!gates[progress])return "";
 const g=gates[progress],turn=Math.abs(bearing(g))>1.65;
 if(turn&&mission.i!==18)return "Faça a volta e cruze pelo outro lado.";
 switch(mission.i){
 case 1:return needFeather()?"Faltam "+(2-gateFeathers)+" · Cruze o círculo central.":gateFeathers<2?"Penas "+gateFeathers+"/2 · Mire no centro.":"Penas completas. Passe pelos anéis restantes.";
 case 8:return driftSign(progress)>0?"O anel vai à esquerda. Antecipe a curva.":"O anel vai à direita. Antecipe a curva.";
 case 17:return "Fique acima da fumaça · "+Math.round(g[1]-4)+" m";
 case 18:return "Alto e largo ou estreito por +100 pts?";
 case 20:return planeReady()?"Plane até sair do anel.":"Ative Planar antes de cruzar.";
 case 21:return courseClock?"Acelere · "+Math.max(0,courseClock.end-time).toFixed(1).replace(".",",")+" s para fechar o par":"Par "+(1+Math.floor(progress/2))+"/4 · Cruze para iniciar os 10 s.";
 default:return ""
 }
}
function clearCoursePoint(x,h,z,pad){
 for(const t of trees)if(Math.hypot(t.x-x,t.z-z)<pad+4)h=Math.max(h,t.h+6);
 for(const o of obstacles){
   if(Math.abs(z-o.a[2])>42||Math.abs(x-o.a[0])>60)continue;
   if(closestSegment([x,h,z],o.a,o.b)<o.r+pad)h=Math.max(h,o.a[1]+7,o.b[1]+7);
 }
 return [x,h,z]
}
function initCourse(m){
 gates=[];gateCombo=gateFeathers=gateMisses=courseLast=courseShort=0;
 courseBase=[];courseFork=[];courseClock=null;
 if(m.type!=="gate")return;
 const routes={
   0:[[-20,80],[-31,89],[6,78],[36,69]],
   1:[[18,66],[43,53],[11,64],[-36,57],[-12,76]],
   8:[[-21,82],[21,72],[55,84],[18,94],[-35,71],[-60,85]],
   17:[[-20,86],[-56,99],[-12,77],[46,84],[21,100],[-46,81]],
   18:[[17,82],[58,77],[5,85],[-55,76],[-31,83],[43,78],[19,90]],
   20:[[-20,76],[-50,64],[0,80],[45,69],[-9,81]],
   21:[[21,88],[67,71],[13,58],[-51,78],[-3,97],[62,69],[-7,60],[-71,81]]
 };
 const route=routes[m.i];
 for(let i=0;i<m.goal;i++){
   const [x,y]=route[i],z=-198+i*(m.i<2?74:82);
   const g=clearCoursePoint(x,y,z,m.i===8?14:6);
   gates.push(g.slice());courseBase.push(g);
   if(m.i===18){
     const other=clearCoursePoint(x+(x<0?32:-32),y-18,z,4);
     g[1]=gates[i][1]=Math.max(g[1],other[1]+13);
     courseFork.push(other)
   }
 }
 if(m.i===8)moveCourse(0)
}
function driftSign(i){return Math.cos(time*.89+i*1.86)}
function moveCourse(t){
 for(let i=progress;i<gates.length;i++){
   gates[i][0]=courseBase[i][0]+8*Math.sin(t*.89+i*1.86);
   gates[i][1]=courseBase[i][1]+2.5*Math.sin(t*.71+i*1.3);
 }
}
// A fork has two working physical apertures. Switch only the cue (with
// hysteresis) if the player turns toward the narrower route.
function forkCue(){
 const a=courseBase[progress],b=courseFork[progress];
 if(!a||!b)return;
 const aim=forward(p.yaw,p.pitch);
 const scoreAt=g=>dot(norm(sub(g,p.pos)),aim)-distance(g,p.pos)*.0015;
 const preferred=scoreAt(b)-scoreAt(a);
 if(preferred>.018)gates[progress]=b;
 else if(preferred<-.018)gates[progress]=a
}
const courseInk=["704126","ffbc32","fff7bf","8de2ea","329aab","ff9b21","f76331","f1bc7e","77321f","99f57d","b4d9f1"].map(color);
function drawCourse(m){
 if(mission.type!=="gate"||!gates[progress])return;
 const g=gates[progress],next=gates[progress+1],axis=[0,0,1],r=gateRadius(),core=gateCore();
 const [rim,amber,ivory,ice,blue,orange,red,copper,brick,lime,mist]=courseInk;
 if(next&&distance(p.pos,next)<230){
   m.ring(next,axis,r-.24,.26,blue,32);m.ring(next,axis,r+.26,.24,ice,32);
   if(mission.i===18)m.ring(courseFork[progress+1],axis,7.8,.29,ice,28)
 }
 const hoop=(q,radius,paint)=>{
   m.ring(q,axis,radius-.65,.12,rim,42);
   m.ring(q,axis,radius-.11,.42,paint,42);
   m.ring(q,axis,radius+.44,.13,ivory,42);
   m.ring(q,axis,radius+.67,.1,rim,42);
   const arc=(a,d)=>[q[0]+d*Math.cos(a),q[1]+d*Math.sin(a),q[2]];
   for(let i=0;i<20;i++){
     const a=i*TAU/20,u=core-.15,v=core+.15;
     m.quad(arc(a,u),arc(a,v),arc(a+.16,v),arc(a+.16,u),ivory);
     if(i%5===0)m.tri(arc(a-.055,radius-.77),arc(a+.055,radius-.77),arc(a,radius-1.6),ivory)
   }
   const angle=.51+Math.sin(worldTime*2.1)*.07,ca=Math.cos(angle),sa=Math.sin(angle);
   const tip=(u,v)=>[q[0]+core*(u*ca+v*sa),q[1]+core*(v*ca-u*sa),q[2]];
   for(let s of [-1,1]){
     const col=s<0?ivory:orange;
     m.quad(tip(0,-.32),tip(s*.18,-.16),tip(s*.21,.18),tip(0,.12),col);
     m.quad(tip(0,.12),tip(s*.2,.24),tip(s*.13,.43),tip(0,.66),col)
   }
   m.quad(tip(-.028,-.65),tip(.028,-.65),tip(.019,.52),tip(-.019,.52),amber)
 };
 if(mission.i===18){
   hoop(courseBase[progress],r,amber);
   const short=courseFork[progress];
   hoop(short,7.8,red);
   m.ring(short,axis,8.8,.34,copper);
   m.ring(short,axis,9.32,.15,brick);
   return
 }
 hoop(g,r,mission.i===20?planeReady()?lime:amber:mission.i===21&&courseClock?lime:amber);
 const local=(x,y,z=0)=>[g[0]+x,g[1]+y,g[2]+z];
 if(needFeather()){
   m.ring(g,axis,core,.45,lime,36);
   for(let i=0;i<12;i++){
     const a=TAU*i/12,point=d=>local(Math.cos(a)*d,Math.sin(a)*d);
     m.tube(point(core+1),point(r-1),.11,.23,copper,3)
   }
 }
 if(mission.i===8){
   const sign=Math.sign(driftSign(progress));
   for(const i of [0,1]){
     const x=sign*(r+2+i*3);
     m.quad(local(x,-2.2),local(x+sign*2,0),local(x+sign*3,0),local(x+sign,-2.2),ivory);
     m.quad(local(x,2.2),local(x+sign*2,0),local(x+sign*3,0),local(x+sign,2.2),ice)
   }
 }
 if(mission.i===17){
   // Smoke is below the scarlet crossing floor. Keep the upper opening clear.
   for(let j=-3;j<=3;j++){
     const y=-10+Math.sin(worldTime*1.3+j)*.65;
     m.ball(local(j*4.5,y,1.4),[4.4,4.5,2.3],mul(color("79645d"),1+j*.035),3,6)
   }
   m.tube(local(-13,-4),local(13,-4),.39,.39,red,6);
   for(let k=-12;k<=12;k+=4)m.tube(local(k,-4,-.04),local(k+1.6,-4,-.04),.4,.4,ivory,5)
 }
 if(mission.i===20){
   const col=planeReady()?lime:mist;
   for(let sign of [-1,1])for(let j=0;j<3;j++){
     const edge=sign*(r+1);
     m.tri(local(edge,-j*.88+1),local(edge,-j*.88),local(edge+sign*(5.5-j*1.3),2.2-j*1.38),col)
   }
 }
 if(mission.i===21&&courseClock){
   const remain=clamp((courseClock.end-time)/10,0,1);
   for(let j=0;j<20;j++){
     const arc=a=>local((r+1.8)*Math.sin(a),(r+1.8)*Math.cos(a));
     m.tube(arc(j*TAU/20),arc((j+.73)*TAU/20),.32,.32,j<20*remain?(remain<.28?red:lime):rim,4)
   }
 }
}
function missCourse(msg){
 gateCombo=0;gateMisses++;
 showNotice(msg,2.5);tone(205,.12)
}
function passCourse(prev){
 if(mission.type!=="gate"||!gates[progress]||state!=="play")return;
 const earlier=gates[progress].slice(),t0=courseLast;
 courseLast=time;
 if(mission.i===8)moveCourse(time);
 if(mission.i===18)forkCue();
 let g=gates[progress];
 const before=prev[2]-g[2],after=p.pos[2]-g[2];
 const crosses=before!==0&&before*after<=0;
 const u=crosses?before/(before-after):1,at=mix(t0,time,u);
 if(courseClock&&at>courseClock.end){
   // Undo only the provisional first hoop. No repeatable points or
   // energy, and all completed relay pairs stay safe.
   progress--;score-=courseClock.gain;gateFeathers-=courseClock.feather;
   courseClock=null;missCourse("Tempo esgotado. Volte ao início deste par.");return
 }
 if(!crosses)return;
 if(mission.i===8)g=mixVec(earlier,g,u);
 const hit=mixVec(prev,p.pos,u);
 let d=distance(hit,g),short=false;
 if(mission.i===18){
   const a=courseBase[progress],b=courseFork[progress];
   const da=distance(hit,a),db=distance(hit,b);
   short=db<da;g=short?b:a;d=short?db:da
 }
 if(d>(short?7.8:gateRadius())){
   const vertical=Math.abs(hit[1]-g[1])>Math.abs(hit[0]-g[0]);
   const where=vertical?(hit[1]>g[1]?"Passou acima":"Passou abaixo"):"Passou ao lado";
   missCourse(where+". Faça a curva e volte pelo anel.");return
 }
 const feather=d<=gateCore();
 if(needFeather()&&!feather){missCourse("Faltou a pena. Volte pelo centro verde.");return}
 if(mission.i===17&&hit[1]<=g[1]-4){missCourse("Cruzou na fumaça. Volte acima da faixa.");return}
 if(mission.i===20&&!planeReady()){missCourse("Ative Planar e tente o anel de novo.");return}
 gateCombo=feather?gateCombo+1:0;
 if(feather)gateFeathers++;
 if(short)courseShort++;
 const gain=150+(short?100:0)+(feather?75+25*Math.min(5,gateCombo-1):0);
 score+=gain;progress++;
 let label=short?"Rota estreita":feather?(gateCombo>1?"Penas em série ×"+gateCombo:"Pena coletada"):"Anel atravessado";
 if(mission.i===21){
   if(progress%2){courseClock={end:at+10,gain,feather:Number(feather)};label="Acelere! 10 s para fechar o par"}
   else{courseClock=null;label="Par completo · "+(progress/2)+"/4"}
 }
 if(!courseClock)p.energy=clamp(p.energy+(feather?9:5),0,100);
 showNotice(courseClock?label:label+" · +"+gain+" pts",courseClock?1.1:1.6);
 tone(feather?875+Math.min(5,gateCombo)*50:690,.15,.048);
 checkWin()
}


function initSticks(rand){sticks=[];let list=anchors.filter(a=>Math.abs(a.p[0]-nest[0])<125&&Math.abs(a.p[2]-nest[2])<125&&distance(a.p,nest)>22);for(let i=0;i<17&&list.length;i++){let a=list.splice(Math.floor(rand()*list.length),1)[0];sticks.push({pos:add(a.p,[0,4,0]),used:false})}}
function initIntruders(rand){intruders=[];for(let i=0;i<mission.goal+2;i++){let a=rand()*TAU,d=30+i*9;intruders.push({pos:add(nest,[Math.cos(a)*d,9+rand()*13,Math.sin(a)*d]),angle:a,phase:rand()*TAU,active:true})}}
// Camera mode is independent of the lens. The same physical direction is used
// for steering, targeting and the on-screen reticle.
// A run owns its state. A restart cannot inherit a checkpoint, a pending
// delivery or an enemy from another chapter.
let run7;
const M=()=>mission.i+1;
const stages7=[
 ["Primeiro voo","Cruze 4 anéis","Atravesse os anéis dourados. A pena central vale pontos extras e o arco azul indica a próxima curva."],
 ["Entre as embaúbas","Colete 2 penas","Atravesse cinco anéis e passe pelo centro de pelo menos dois deles."],
 ["Olhos de caçadora","Observe 2 preguiças","Mantenha duas preguiças diferentes na mira até completar o círculo. Deixe ambas no galho."],
 ["Ataque vertical","Ataque por cima","Observe a preguiça. Fique pelo menos 1 m acima dela ao abrir as garras."],
 ["Refeição fugidia","Intercepte a iguana","Observe a iguana e antecipe a corrida no galho. Você tem 14 s para atacar antes de perder a marca."],
 ["Caça aérea","Intercepte a arara","Corte a curva da arara e ataque em voo a pelo menos 38 km/h. Bata asas para acompanhar."],
 ["Alarme na mata","Isole o macaco","Procure o macaco que se afastou do grupo. A aproximação de um bando assusta a harpia."],
 ["Carga preciosa","Volte com a presa","Capture uma preguiça e transporte a carga até o N do radar. Compense o peso na subida."],
 ["Vendaval","Siga os arcos móveis","Antecipe o deslocamento lateral dos seis anéis. Corrija a deriva provocada pela chuva."],
 ["Rastro ao entardecer","Siga as pegadas","Passe pelas duas pegadas azuis na ordem indicada. Depois observe e capture o quati."],
 ["Inventário das copas","Registre 4 espécies","Observe quatro espécies distintas. Animais da mesma espécie contam uma única vez."],
 ["Invasores do território","Afaste 3 invasores","Intercepte três aves que rondam o ninho. Voe de frente até 16 m de cada uma e use Afastar."],
 ["Fundação do ninho","Leve 3 gravetos","Busque três gravetos com o sinal + no radar. Carregue um por vez até o ninho."],
 ["Guardiã do ovo","Defenda o ovo","A ave com o halo vermelho vai investir contra o ovo. Intercepte cinco ondas. Cada invasão reduz a proteção do ninho."],
 ["Dieta variada","Varie as entregas","Alimente o filhote com duas espécies diferentes. Uma espécie já entregue deixa de contar."],
 ["Floresta silenciosa","Sobreviva 105 s","Consiga alimento e sobreviva por 1 min e 45 s. A fome consome sua saúde quando a saciedade chega a zero."],
 ["Espinhos","Aproxime-se em silêncio","Observe o ouriço e plane por 2 s seguidos antes de atacar. Evite o voo ruidoso e espere os espinhos baixarem."],
 ["Fuga da fumaça","Passe sobre a fumaça","Cruze seis arcos por cima da linha vermelha. A fumaça bloqueia a parte de baixo."],
 ["A floresta partida","Escolha sua rota","Em cada bifurcação, escolha o arco alto ou o estreito. Complete sete escolhas."],
 ["Ponte entre matas","Atravesse a clareira","Capture uma presa e voe pelo refúgio azul entre os fragmentos antes de levá-la ao ninho."],
 ["Asa ferida","Cruze em planeio","Poupe a asa ferida. Passe pelos cinco anéis com Planar ligado e sem bater asas."],
 ["Novas copas","Complete 4 duplas","Inicie cada dupla no primeiro anel e cruze o segundo em até 10 s."],
 ["Trama do ninho","Alterne os gravetos","Entregue na ordem um graveto grosso, um fino, outro grosso e outro fino. Observe o formato e a cor."],
 ["Corrida contra a chuva","Faça 3 entregas","Depois de cada captura, você tem 55 s para chegar ao ninho. Se atrasar, refaça só aquela entrega."],
 ["Senhora das copas","Complete a jornada","Observe duas espécies, alimente o filhote e afaste o invasor do ninho enquanto o fogo avança."]
];
for(const m of missions){
 const [name,goal,rule]=stages7[m.i];m.title=name;m.short=goal;m.desc=flightTasks[m.i]?.[1]||rule
}
function initField(){
 run7={species:new Set(),trail:[],step:0,glide:0,deadline:0,markedAt:0,shield:3,
  raid:0,warning:0,scoutCD:0,first:0,finalScan:0,phase:0};
 if(training)return;
 if(M()===7){
   const monkeys=prey.filter(q=>q.key==="mac");
   for(const q of monkeys)q.solitary=true;
   for(let j=2;j<monkeys.length;j+=3){
     const q=monkeys[j],other=monkeys[j-1];
     q.solitary=other.solitary=false;
     q.pair=other;q.base=add(other.base,[5,1,-2]);q.pos=q.base.slice()
   }
 }
 if(M()===10){
   run7.trail=[[-15,72,-231],[15,63,-181]];
   const q=prey[0];q.base=[-9,53,-124];q.pos=q.base.slice()
 }
 if(M()===23){
   // Offer more than one safe route for each material.
   for(let i=0;i<sticks.length;i++)sticks[i].thick=i%2===0
 }
 if(M()===14)armRaid();
 if(M()===25){mission.type="scan";mission.goal=3}
}
function trailTarget(){return run7?.trail[run7.step]||null}
function priorityBird(){
 return M()===14?intruders.find(q=>q.active&&q.lead)||null:null
}
function goodStick(q){return !q.used&&(M()!==23||q.thick===(progress%2===0))}
function validIntruder(q){return q.active&&(M()!==14||q.lead)}
function canStudy(q){
 if(training)return true;
 if(trailTarget()||M()===7&&!q.solitary)return false;
 if(M()===11||M()===15||M()===25&&mission.type==="scan")return !run7.species.has(q.key);
 return true
}
function armRaid(){
 for(const q of intruders)q.lead=false;
 const list=intruders.filter(q=>q.active);
 if(!list.length)return;
 const bird=list[progress===0&&list.length>2?2:(progress*3+1)%list.length];
 bird.lead=true;run7.raid=time+23;
}
function scanRecord(q){
 if(!training){
   run7.species.add(q.key);
   if(M()===25){
     run7.finalScan++;
     if(run7.finalScan<2){specificHint(q.sp.name+" · Falta outra espécie.",2);return}
     progress=1;mission.type="deliver";run7.phase=1;
     focus=false;input.brake=true;scout.mark=null;seen.clear();run7.species.clear();
     showNotice("Espécies registradas. Agora leve uma presa.",2.5);return
   }
 }
 progress++;specificHint(q.sp.name+" · Registro +65 pts",1.8);checkWin()
}
function finalGuard(){
 mission.type="defend";run7.phase=2;
 focus=false;focusCandidate=null;focusTime=0;scout.mark=null;
 const angle=Math.atan2(p.pos[2]-nest[2],p.pos[0]-nest[0])+.95;
 intruders=[{angle,phase:0,pos:add(nest,[Math.cos(angle)*31,15,Math.sin(angle)*31]),active:true}];
 showNotice("O filhote comeu. Afaste o invasor!",2.3)
}
function prepareCargo(q){
 carry={q,mass:q.sp.mass};
 if(M()===24)run7.deadline=time+55;
 if(M()===20){
   const mid=mixVec(p.pos,nest,.52);
   mid[0]+=mid[0]>0?-26:26;mid[1]=Math.max(81,mid[1]+10);
   run7.trail=[mid];run7.step=0
 }
}
function releaseRoute(){
 run7.trail=[];run7.step=0;run7.deadline=0
}
function deliver7(){
 if(!carry||trailTarget()||distance(p.pos,nest)>=13)return;
 const c=carry;carry=null;progress++;score+=c.stick?180:420;
 p.energy=clamp(p.energy+13,0,100);
 if(c.q){
   p.food=clamp(p.food+8,0,100);run7.species.add(c.q.key)
 }
 releaseRoute();
 showNotice(c.stick?"Graveto no ninho.":M()===15&&progress===1?"Entregue outra espécie agora.":"Alimento entregue ao filhote.",2);
 tone(920,.2,.08);
 if(c.q){beginScene8("meal",c.q,"nest");return}
 checkWin()
}
function fieldTick(dt){
 if(training||!flying())return;
 const here=trailTarget();
 if(here&&distance(p.pos,here)<=12){
   run7.step++;score+=90;tone(860,.16);
   specificHint(M()===20?"Travessia feita. Voe até o ninho.":run7.step===1?"Primeiro rastro. Siga a próxima pegada.":"Rastros completos. Observe o quati.",2.2)
 }
 run7.glide=input.brake&&!isFlapping()&&!isDiving()?run7.glide+dt:0;
 if(M()===5&&scout.mark&&time-run7.markedAt>14){
   scout.mark=null;scout.lost=0;focus=false;
   specificHint("Ela escapou. Observe a iguana outra vez.",2.2)
 }
 if(M()===7){
   for(const q of prey)if(q.alive&&q.pair){
     q.pos=add(q.pair.pos,[4.1,1.1,Math.sin(time*1.3)*2]);q.yaw=q.pair.yaw;
     if(distance(p.pos,q.pos)<14&&time>=run7.scoutCD){
       run7.scoutCD=time+4;
       p.energy=Math.max(0,p.energy-9);
       specificHint("Alarme do bando! Procure o solitário.",2);tone(245,.2)
     }
   }
 }
 if(M()===14&&time>=run7.raid&&priorityBird()){
    const q=priorityBird();run7.shield--;
    q.pos=add(nest,[0,3,0]);
    if(run7.shield<=0){finish(false,"O ninho perdeu a proteção. Intercepte a ave de halo vermelho antes de o tempo acabar.");return}
    run7.raid=time+23;tone(166,.18);
    showNotice("Invasão! Proteção restante · "+run7.shield+"/3",2.4)
 }
 if(M()===24&&carry&&time>=run7.deadline){
    const q=carry.q;
    // A timed-out delivery is repeatable even in a long session.
    if(q){q.alive=true;q.pos=q.base.slice();q.alert=0;q.flee=0}
    carry=null;releaseRoute();scout.miss++;specificHint("Tempo esgotado. Refaça esta entrega.",2.6);return
 }
 deliver7()
}
function phaseGoal(){
 if(mission.type==="gate")return courseObjective();
 if(M()===10)return run7.step<2?"Siga as pegadas":"Capture o quati";
 if(M()===20&&carry)return trailTarget()?"Passe pelo refúgio":"Leve ao ninho";
 if(M()===23)return carry?"Leve ao ninho":progress%2?"Pegue um fino":"Pegue um grosso";
 if(M()===25)return [run7.finalScan?"Observe outra espécie":"Observe 2 espécies",carry?"Volte ao ninho":"Capture uma presa","Afaste o invasor"][run7.phase];
 if(M()===26)return "Voo livre";
 return mission.short
}
function extraStrike(q,d,dy){
 if(training)return "";
 if(M()===4&&dy<1)return "Ganhe 1 m de altura sobre a preguiça.";
 if(M()===6&&p.speed<38/3.6)return "Acelere até 38 km/h.";
 if(M()===17&&run7.glide<2)return "Plane por 2 s antes do ataque.";
 return ""
}

const views=["Atrás","Olhos","Do alto"],DETECT_TIME=.68;
let training=false,locked=null,guide=null,guideUntil=0,camFlash=0,lookPitch=0,tracking=false;
let stickBegan=0,stickPointer=null,steerSurface=null,originTouch=null,touchMoved=false,holds=new Map();
const isSloth=()=>mission.species==="preg";
const isLesson=()=>mission.i===2||mission.i===3;
// The camera changes only after a successful, player-initiated strike.
// Delivery clocks and control input are suspended for the close-ups.
let cinema8=null,detail8=false,previewKey8="preg";
const smooth8=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)};

function setDetail8(on){
 detail8=!!on;
 const btn=$("detailToggle");
 if(btn){btn.setAttribute("aria-pressed",String(detail8));btn.textContent=detail8?"Detalhes ativados":"Ativar detalhes"}
 $("huntLink").textContent=detail8?"Predação detalhada":"Cenas de caça";
}
function showHunt8(){
 openModal("Cenas de caça",`<section id="huntChoice">
 <div class="h8head">
 <svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="61" fill="#ffda73"/><path fill="#35554e" d="m24 110 5-19 18-20 35-16 13 24-10 39a60 60 0 0 1-61-8Z"/><path fill="#57616a" d="M39 81 28 64l19 6-16-23 18 8-5-33 12 14 7-29 9 32 11-20-5 33Z"/><path fill="#c5d4d3" d="M33 89 49 49l23-5 21 13 5 19-11 19-18 6-13-11-15 6 4-12Z"/><path fill="#f5f3de" d="m57 88 12-22 27-1-3 17-12 19-16-2Z"/><path fill="#142936" d="m58 54 31 9-8 7-9-2Zm27 21 10-10 11 12-7 13-1-9-9 1Z"/><circle cx="77" cy="64" r="4" fill="#ffb531"/><circle cx="78" cy="64" r="2.4" fill="#19252e"/></svg>
 <div><div class="h8eyebrow">Modo de exibição</div><strong>Predação detalhada</strong></div></div>
 <p>Mostra sangue, vísceras e a harpia rasgando a presa para alimentar o filhote. Para jogar sem esses detalhes, deixe a opção desligada.</p>
 <button id="detailToggle" aria-pressed="false"></button>
 <div class="h8buttons"><button id="huntPlay" class="primary">Jogar a fase 8</button><button id="huntCampaign" class="secondary">25 missões</button></div>
 <div class="h8demo" id="h8demo"><label for="samplePrey">Prévia da captura e da alimentação</label>
 <div><select id="samplePrey">${Object.keys(species).map(k=>'<option value="'+k+'" '+(previewKey8===k?"selected":"")+'>'+species[k].name+'</option>').join("")}</select><button id="samplePlay">Ver cena</button></div></div></section>`,"huntChoice");
 setDetail8(detail8);
 $("detailToggle").onclick=()=>setDetail8(!detail8);
 $("huntPlay").onclick=()=>start(7,false,true);
 $("huntCampaign").onclick=showStages;
 $("samplePlay").onclick=()=>{
    const key=$("samplePrey").value||previewKey8;
    previewKey8=key;
    closeModal();
    beginScene8("catch",{key,sp:species[key],phase:0,yaw:0},"demo")
 }
}
function clearScene8(){
 cinema8=null;$("movie8").hidden=true;last=0
}
function beginScene8(kind,q,after){
 if(!q||training&&after!=="demo")return;
 const demo=after==="demo",feeding=after==="nest"||demo;
 if(!cinema8&&!demo){
   const brake=input.brake;
   resetControls();input.brake=brake;
   lookPitch=p.pitch
 }
 cinema8={kind,q,t:0,after,feeding,demo,hold:false,graphic:detail8,
           duration:kind==="catch"?(detail8?3.45:2.45):feeding?(detail8?8.35:5.6):(detail8?5.8:3.25)};
 $("home").hidden=true;$("playui").hidden=true;$("movie8").hidden=false;
 $("story8").textContent=kind==="catch"?"O bote":feeding?"No ninho":"No poleiro";
 $("animal8").textContent=q.sp.name;
 $("pause8").textContent="Pausar";$("bar8").style.transform="scaleX(0)";
 $("next8").textContent=kind==="catch"&&(demo||after==="eat")?"Avançar":demo?"Voltar":"Pular";
 updateStory8();last=0
}
function endScene8(){
 const c=cinema8;
 if(!c)return;
 if(c.kind==="catch"&&(c.demo||c.after==="eat")){
   beginScene8("meal",c.q,c.after);return
 }
 clearScene8();
 if(c.demo){$("home").hidden=false;showHunt8();return}
 $("playui").hidden=false;
 if(c.after==="nest"&&M()===25)finalGuard();
 else if(c.after==="nest"||c.after==="eat")checkWin();
 if(!flying())return;
 if(c.after==="cargo"){
    specificHint(trailTarget()?"Passe pela árvore azul antes da entrega.":M()===24?"Você tem 55 s para chegar ao ninho.":"Presa nas garras. Voe até o ninho.",2.2)
 }
 syncActions();updateHud()
}
function updateStory8(){
 const c=cinema8,t=c.t,u=t/c.duration;
 $("bar8").style.transform="scaleX("+u+")";
 write("subtitle8",c.kind==="catch"?(t<.55?"Aproximação":"Presa nas garras"):!c.feeding?"Alimentação da harpia":u<.39?"Preparando o alimento":"Alimentando o filhote")
}
function advance8(dt){
 const c=cinema8;
 if(!c||c.hold||document.hidden)return;
 const prev=c.t;
 c.t+=dt;
 if(soundOn){
   const impact=c.kind==="catch",unit=c.duration/(impact?c.duration:c.feeding?8.35:5.8);
   for(const moment of impact?[.42,1.38,2.22]:c.feeding?[1.06,1.88,3.16,5.02,5.84,7.12]:[1.06,2.12]){
     if(prev<unit*moment&&c.t>=unit*moment){
       if(!impact&&c.feeding&&moment%3.96>3)tone(1840,.12,.019,"sine");
       else rustle8(impact?.26:.13,impact?285:1100)
     }
   }
 }
 if(c.t>=c.duration)endScene8();
 else updateStory8()
}
function rustle8(length,hz){
 if(!soundOn||!audio||audio.state!=="running")return;
 try{
  const size=Math.round(audio.sampleRate*length),b=audio.createBuffer(1,size,audio.sampleRate);
  const a=b.getChannelData(0);for(let i=0;i<size;i++)a[i]=Math.random()*2-1;
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime;
  src.buffer=b;filter.type="bandpass";filter.frequency.value=hz;filter.Q.value=.78;
  gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.13,now+.03);gain.gain.exponentialRampToValueAtTime(.0001,now+length);
  src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start()
 }catch{}
}
function hold8(){
 if(!cinema8)return;
 cinema8.hold=!cinema8.hold;
 $("pause8").textContent=cinema8.hold?"Continuar":"Pausar";last=0
}
$("pause8").onclick=hold8;$("next8").onclick=endScene8;
$("huntLink").onclick=showHunt8;
document.addEventListener("visibilitychange",()=>{if(document.hidden&&cinema8&&!cinema8.hold)hold8()});
function sceneKey8(e){
 if(!cinema8||e.repeat)return;
 if(e.code==="Escape"){e.preventDefault();endScene8()}
 else if(e.code==="Space"&&document.activeElement?.tagName!=="BUTTON"){e.preventDefault();hold8()}
}

const flying=()=>state==="play"&&!paused&&!cinema8;
function setActive(id,on){
 const b=$(id);b.classList.toggle("active",!!on);b.setAttribute("aria-pressed",String(!!on));
}
function resetControls(){
 if(steerSurface&&steerSurface.hasPointerCapture?.(stickPointer))steerSurface.releasePointerCapture(stickPointer);
 stickPointer=null;steerSurface=null;originTouch=null;touchMoved=false;holds.clear();
 $("knob").style.transform="";input={x:0,y:0,flap:false,dive:false,brake:false};keys={};
 if(p)p.flapAnim=p.diveAnim=0;
 for(const key of ["flap","dive","brake"])setActive(key,false);
}
// Crossing limbs in a break in the canopy. Each animal runs along a physical
// branch, above the leaves, rather than through the ellipsoids of a crown.
function prepareIguanas(){
 const positions=[[1,55,-226],[-9,53,-155],[6,58,-78],[-7,49,3],[5,54,83],[-4,53,174],[12,52,263],[-7,60,355]];
 for(let n=0;n<positions.length;n++){
   if(!training&&n===0)positions[0]=[runNumber%2?9:-9,55,-220];
   const q=prey[n],[x,y,z]=positions[n],side=n%2?-1:1;
   const angle=(n%3-1)*.19+.07,dir=[Math.cos(angle),0,Math.sin(angle)];
   const middle=[x,y-.7,z];
   const along=d=>add(middle,mul(dir,d*side));
   const root=along(21),joint=along(10),tip=along(-10);
   q.limb={dir,side,angle,root,joint,tip,span:5.25,cycle:.3+n*1.73};
   q.base=[x,y,z];q.phase=n*2.64;q.alert=0;
   runIguana(q,0,60);
   obstacles.push({a:root,b:joint,r:1.18,rEnd:.77,ledge:true},{a:joint,b:tip,r:.77,rEnd:.62,ledge:true},
     {a:root,b:add(root,[2*side,9,1]),r:1.4,rEnd:.69,ledge:true,trunk:true});
   trees.push({x:root[0],z:root[2],r:1.3,base:0,h:y+12,handbuilt:true,trunk:{a:[root[0]+2*side,0,root[2]+2],b:root,r:2.5,rEnd:1.37}});
 }
 // Keep non-objective animals on their own trees, never on the same runway.
 for(const q of prey.slice(8)){
   if(q.key==="igu")q.extraIguana=true;
 }
}
function runIguana(q,dt,range){
 const a=q.limb;
 const alarm=range<25&&!previewPrey;
 q.bolt=Math.max(0,(q.bolt||0)-dt);
 a.cycle+=dt*(training?(alarm?1.16:.57):q.bolt||scout.noise>.5&&range<32?1.93:alarm?.76:.47);
 const velocity=Math.cos(a.cycle);
 q.phase+=dt*(1.4+Math.abs(velocity)*(alarm?5:2.6));
 q.pos=add(q.base,mul(a.dir,a.span*Math.sin(a.cycle)));
 const yaw=a.angle+(velocity<0?PI/2:-PI/2);
 if(!dt)q.yaw=yaw;
 else q.yaw+=clamp(Math.atan2(Math.sin(yaw-q.yaw),Math.cos(yaw-q.yaw)),-dt*9,dt*9);
}
function drawIguanaPerch(m,q){
 const {root,joint,tip,side,dir}=q.limb;
 const bark=color("765237"),sun=color("a27f4c"),moss=color("87a451");
 const base=[root[0]+2*side,0,root[2]+2],fork=add(root,[2*side,9,1]);
 m.tube(base,root,2.5,1.37,bark,7);
 m.tube(root,fork,1.4,.69,C.bark,6);
 for(let j=-1;j<=1;j++){
   const node=add(fork,[j*4.4,2.7-j*j*2,Math.cos(j*2)*4.3]);
   m.tube(fork,node,.67,.28,bark,5);
   m.ball(add(node,[0,2,0]),[5.8,3.4,5.7],C.leaf[j+3],3,7);
 }
 m.tube(root,joint,1.18,.77,bark,7);
 m.tube(add(root,[0,-7,0]),joint,.65,.33,C.bark,5);
 m.tube(joint,tip,.77,.62,sun,9);
 // A long strip of moss and two offshoots frame the running surface.
 m.tube(add(joint,[0,.55,.05]),add(tip,[0,.5,.05]),.2,.14,moss,6);
 const end=add(tip,mul(dir,-side*2.85));
 m.tube(tip,add(end,[0,1.25,0]),.61,.12,bark,5);
 for(let j=0;j<2;j++){
   const a=j?mixVec(root,joint,.54):tip;
   const b=add(a,[side*(j?1:-1)*2.6,2.4+j,2]);
   m.tube(a,b,.32,.105,C.branch,5);
   for(let i=0;i<6;i++){
     const angle=TAU*i/6,vec=[1.33*Math.cos(angle),.5*Math.sin(i*3),1.3*Math.sin(angle)];
     const mid=add(b,mul(vec,.53)),pt=add(b,vec),perp=mul([-vec[2],0,vec[0]],.25);
     m.quad(b,add(mid,perp),pt,sub(mid,perp),i%2?C.leaf[4]:moss)
   }
 }
}

function prepareLesson(){
 if(mission.i===4){prepareIguanas();return}
 // Two exposed branches along the first approach. The moving bodies hang
 // below the grips. Keep the path clear of unrelated procedural crowns.
 if(!isSloth())return;
 const sign=runNumber%2?1:-1;
 const perches=training?[[1.2,64.6,-243],[-8.4,63.5,-204],[19,67,-143],[-23,64,-68]]:
    [[-10*sign,59,-227],[14*sign,64,-175],[-19*sign,53,-113],[22*sign,60,-60]];
 for(let i=0;i<perches.length;i++){
   const q=prey[i];q.base=perches[i].slice();q.pos=q.base.slice();q.branch=true;q.yaw=PI+.32;
   const [x,y,z]=q.base,from=[x+(i%2?-13:13),y+1,z+7],joint=[x-.88,y+1.64,z+2.7],end=[x+1.35,y+1.64,z-3.6];
   q.branchPoints=[from,joint,end];
   const side=Math.sign(from[0]-joint[0]);
   obstacles.push({a:from,b:joint,r:.62,rEnd:.33,lesson:true},{a:joint,b:end,r:.35,rEnd:.16,lesson:true},
     {a:[from[0]+side*8,0,from[2]-4],b:from,r:2.3,rEnd:1.04,lesson:true,trunk:true},
     {a:from,b:add(from,[side*2,10,0]),r:1.07,rEnd:.56,lesson:true,trunk:true});
 }
 for(const q of prey.slice(4))if(Math.abs(q.base[0])<28&&q.base[2]<-145){q.base[0]+=q.base[0]>0?44:-44;q.pos=q.base.slice()}
}
function renderPerch(m,q){
 const [a,b,c]=q.branchPoints;
 const side=Math.sign(a[0]-b[0]);
 const tip=add(a,[side*2,10,0]);
 m.tube([a[0]+side*8,0,a[2]-4],a,2.3,1.04,C.bark,7);
 m.tube(a,tip,1.07,.56,C.bark,6);
 for(let i of [-1,1]){
   const fork=add(a,[i*5,6,Math.cos(i)*3]);
   m.tube(a,fork,.58,.18,C.branch,5);
   m.ball(add(fork,[0,2,0]),[4.2,2.35,4.2],C.leaf[i+3],4,7);
 }
 m.tube(a,b,.62,.33,C.branch,6);m.tube(b,c,.35,.16,C.bark,6);
 m.tube(add(a,[side*.83,-7,-.4]),mixVec(a,b,.46),.42,.2,C.bark,5);
 for(let i=0;i<4;i++){
  const pt=add(tip,[Math.sin(i*1.8)*3,1+Math.cos(i)*2,Math.cos(i*2.6)*4]);
  m.ball(pt,[6.1,3,5.1],C.leaf[(i+2)%7],3,6);
 }
 const twig=add(c,[2.25,.97,.14]);m.tube(mixVec(b,c,.81),twig,.11,.03,C.branch,4);
 for(let i=1;i<=4;i++)m.ball(add(twig,[-i*.41,.16-i*.16,.28*(i%2?1:-1)]),[.5,.13,.25],C.leaf[2+i],2,4);
}
function eligible(q){
 return q.alive&&!q.extraIguana&&canStudy(q)&&(!mission.species||q.key===mission.species)&&(mission.type!=="scan"||!seen.has(q.id));
}
function suggested(){
 if(carry||!["scan","hunt","deliver","final","survive","free"].includes(mission.type))return null;
 if(locked&&eligible(locked))return locked;
 if(guide&&eligible(guide)&&time<guideUntil&&distance(p.pos,guide.pos)>3.2)return guide;
 let best=null,min=Infinity;
 for(const q of prey){
  if(!eligible(q))continue;
  const d=distance(p.pos,q.pos),angle=Math.abs(bearing(q.pos));
  const weight=(isSloth()&&!q.branch?700:0)+d+angle*22+(d<4?18:0);
  if(weight<min){best=q;min=weight}
 }
 return best;
}
function aimAngles(pos){
 const d=sub(pos,p.pos);return [bearing(pos),Math.atan2(d[1],Math.hypot(d[0],d[2]))];
}
function aimAt(q){
 const [delta,elev]=aimAngles(q.pos);
 p.yaw+=delta;p.pitch=lookPitch=clamp(elev,-1.08,.92);
}
function releaseLock(){locked=null;tracking=false}
// Flight practice keeps the player in clear air and only advances after
// the requested gesture has produced the expected effect on the bird.
let flightSchool=false,lessonStage=0,heldTurn=0,turnSign=1,stageTime=0,turnImpulse=0;
function trainFlight(){
 start(25);flightSchool=true;lessonStage=heldTurn=stageTime=turnImpulse=0;
 turnSign=1;input.brake=false;p.pos[1]=92;p.speed=11;
 write("mission","Treino de voo");write("objective","Experimente os botões de voo.");
 updateHud()
}
function finishFlight(){
 state="result";paused=true;resetControls();
 openModal("Treino de voo concluído",'<p>Você fez curvas para os dois lados, ganhou velocidade e voltou a planar. Na campanha, pilote pelo centro do anel dourado para ganhar a pena. O anel azul mostra a curva seguinte.</p><div class="dialogactions"><button id="playNow" class="primary">'+(records.unlock?"Continuar campanha":"Iniciar campanha")+'</button><button id="retry" class="secondary">Repetir</button><button class="secondary" id="backhome">Menu</button></div>',"result");
 $("playNow").onclick=()=>start(records.unlock);$("retry").onclick=trainFlight;$("backhome").onclick=home;tone(870,.28)
}
function tickFlight(dt){
 let x=clamp(input.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1);
 const prev=lessonStage;
 stageTime+=dt;worldTime+=dt;time+=dt;
 if(lessonStage<2){
   if(turnImpulse!==0&&Math.abs(x)<.17)x=turnImpulse;
   const direction=lessonStage===0?turnSign:-turnSign;
   if(lessonStage===0&&heldTurn===0&&Math.abs(x)>.18)turnSign=Math.sign(x);
   if(x*direction>.16)heldTurn+=dt;
   p.yaw+=x*dt*1.55;
   if(heldTurn>=.32){lessonStage++;heldTurn=0;turnImpulse=0}
 }else{
   if(lessonStage===2&&isFlapping())lessonStage++;
   if(lessonStage===3&&input.brake)lessonStage++;
 }
 if(prev!==lessonStage){stageTime=0;tone(420+lessonStage*94,.12)}
 const flap=isFlapping();p.flapAnim=Math.max(0,p.flapAnim-dt);
 p.speed=mix(p.speed,flap?27:input.brake?6:11,1-Math.exp(-dt*4));
 p.pitch=mix(p.pitch,flap?.21:0,1-Math.exp(-dt*5));
 if(stageTime<1.2||Math.abs(x)>.16||flap){
   p.pos=add(p.pos,mul(forward(p.yaw,p.pitch),dt*p.speed));
   p.pos[1]=clamp(p.pos[1],86,108);
   if(Math.abs(p.pos[0])>435||Math.abs(p.pos[2])>435)p.pos=[0,92,-280];
 }
 updateBank(dt);
 if(lessonStage===4&&stageTime>.92)finishFlight()
}
function flightScreen(){
 const ui=$("playui"),nextRight=lessonStage===0||turnSign<0;
 ui.dataset.mode="school";ui.dataset.stage=String(lessonStage);ui.dataset.turn=nextRight?"right":"left";
 ui.dataset.extra="no";ui.dataset.state="lesson";
 write("mission",["Faça uma curva","Inverta a curva","Ganhe velocidade","Reduza a velocidade","Voo controlado"][lessonStage]);
 write("chapter","Treino de voo");write("progresslabel",Math.min(4,lessonStage+1)+" / 4");
 $("progress").style.width=25*(lessonStage+heldTurn/.32)+"%";
 write("nextStep",lessonStage<2?"Arraste o círculo para a "+(nextRight?"direita.":"esquerda."):lessonStage===2?"Toque em Bater asas para acelerar.":lessonStage===3?"Agora toque em Planar para frear.":"Muito bem! A harpia desacelerou.");
 write("teachNote","");$("flap").classList.toggle("teach",lessonStage===2);$("brake").classList.toggle("teach",lessonStage===3);
}
// One contextual action for touch and keyboard. The same state decides the
// prompt, the action, the target highlight and the slow-motion timing.
let previewPrey=null,route=null,attack=null,extraButtons=false;
let tutorMsg="",msgLife=0,still=0,prep=0;
const scanOnly=()=>mission.type==="scan";
const huntMode=()=>!trailTarget()&&["scan","hunt","deliver","survive","final","free"].includes(mission.type)&&!carry;
function resetGuide(){
 $("marker").classList.remove("rustle");$("skill").classList.remove("pending");
 for(const key of ["left","top","width","height"])$("cross").style[key]="";
 $("offscreen").hidden=true;
 flightSchool=false;
 previewPrey=route=attack=null;msgLife=still=prep=0;tutorMsg="";
}
function specificHint(msg,seconds=2.5){tutorMsg=msg;msgLife=seconds}
function endAssist(){
 previewPrey=route=null;releaseLock();guide=null;guideUntil=0;focus=false;focusCandidate=null;focusTime=0;
 p.focusId=-1;lookPitch=p.pitch;
}
function homeIn(pos,dt){
 const [turn,elev]=aimAngles(pos);
 p.yaw+=clamp(turn,-dt*2.55,dt*2.55);
 p.pitch=lookPitch=mix(p.pitch,clamp(elev,-1.28,1.23),1-Math.exp(-dt*9));
}
function findPrey(){
 if(!training)return;

 const q=suggested();
 if(!q){specificHint("Voe até outra parte da floresta.");return}
 endAssist();cancelPower();input.brake=true;
 previewPrey=guide=q;guideUntil=time+90;prep=distance(p.pos,q.pos);
 p.speed=Math.min(8,p.speed);msgLife=0;tone(550,.12);
}
function lockPrey(q){
 if(!q||!eligible(q))return;
 input.x=input.y=0;previewPrey=null;route=null;msgLife=0;
 prep=distance(p.pos,q.pos);chooseAnimal(q);p.speed=Math.min(p.speed,11);
}
function preferredTarget(items,ok,range=0,dotMin=.45){
 let choice=null,low=Infinity;
 for(const q of items){
  if(!ok(q)||range&&!isAligned(q.pos,range,dotMin))continue;
  const rank=distance(q.pos,p.pos)+Math.abs(bearing(q.pos))*7;
  if(rank<low){low=rank;choice=q}
 }
 return choice
}
// Campaign. Only a real steering input changes the heading. Observation,
// recognition, pursuit and the final lunge use separate physical tests.
let scout={},expedition=false,runNumber=0;
const manualMode=()=>!training&&!flightSchool;
function resetScout(){
 scout={ready:true,mark:null,region:null,near:null,miss:0,noise:0,
        lost:0,perfect:0,steered:false,breaks:0,scares:0};
 if(!manualMode())return;
 if(mission.type==="gate"){input.brake=mission.i===0;p.speed=mission.i===0?11:16}
 else{input.brake=true;p.speed=7}
 survey();
}
function survey(){
 if(!huntMode()){scout.near=scout.region=null;return}
 let best=Infinity,nearest=Infinity,region=null,near=null;
 const axis=forward(p.yaw,p.pitch);
 for(const q of prey){
   if(!eligible(q))continue;
   const off=sub(q.pos,p.pos),d=len(off),cos=dot(off,axis)/(d||1);
   // A nearby tree with movement is a hint, never a steering destination.
   const w=d+Math.max(0,1-cos)*41+(d<4?22:0)+(isSloth()&&!q.branch?180:0);
   if(w<best){best=w;region=q}
   const err=1-cos+d*.000235;
   if(d<115&&cos>.82&&err<nearest){nearest=err;near=q}
 }
 scout.region=region;scout.near=near
}
function angleTo(pos){
 const vec=norm(sub(pos,p.pos));
 return Math.acos(clamp(dot(forward(p.yaw,p.pitch),vec),-1,1))
}
const studyTime=()=>mission.i<5?.9:1.12;
const studyCone=()=>mission.i<6?.132:.118;
function study(dt){
 if(!huntMode()){scout.mark=null;focus=false;return}
 const marked=scout.mark;
 if(marked){
   if(!eligible(marked)||distance(p.pos,marked.pos)>115){
     scout.mark=null;scout.lost=0;focus=false;
     specificHint("Perdeu a presa de vista. Procure movimento.",2);
   }else if(Math.abs(bearing(marked.pos))>1.45){
     scout.lost+=dt;
     if(scout.lost>4){scout.mark=null;scout.lost=0;focus=false;specificHint("Ela ficou para trás. Observe outra presa.",1.6)}
   }else scout.lost=0;
 }
 if(!focus){focusCandidate=null;focusTime=0;return}
 const q=scout.near;
 const valid=q&&q!==scout.mark&&distance(p.pos,q.pos)<=84&&angleTo(q.pos)<=studyCone();
 if(!valid){
   focusTime=Math.max(0,focusTime-dt*2.5);
   if(!focusTime&&focusCandidate){scout.breaks++;focusCandidate=null}
   return
 }
 if(q!==focusCandidate){focusTime=0;focusCandidate=q}
 focusTime+=dt;
 if(focusTime<studyTime())return;
 if(!seen.has(q.id)){score+=65;seen.add(q.id)}
 q.detected=true;focusCandidate=null;focusTime=0;
 tone(760,.13);
 if(scanOnly()){
   scanRecord(q);
   scout.near=scout.region=null;survey()
 }else{
   scout.mark=q;run7.markedAt=time;run7.glide=0;scout.lost=0;focus=false;input.brake=true;
   if(q.key==="ara")specificHint(M()===6?"Bata asas e ataque a 38 km/h ou mais.":"Antecipe a curva da arara.",1.7);
   else if(M()!==17)specificHint(q.sp.name+" na mira. Plane por cima.",1.7)
 }
}
function strikeRange(q){return q?.key==="ara"?19:mission.i<6?15:13.5}
function strikeCone(q){return q?.key==="ara"?.37:mission.i<6?.31:.26}
function strikeFault(q){
 if(!q||!eligible(q))return "Observe a presa antes de atacar.";
 const d=distance(q.pos,p.pos),dy=p.pos[1]-q.pos[1];
 if(p.grabCd>0)return "Aguarde as garras se abrirem.";
 if(d>strikeRange(q))return "Fora de alcance. Aproxime-se planando.";
 if(d<2.1)return "Passou perto demais. Dê a volta.";
 if(q.key!=="ara"&&dy<-.35)return "Você está abaixo da presa. Suba e volte.";
 const special=extraStrike(q,d,dy);if(special)return special;
 if(angleTo(q.pos)>strikeCone(q))return "Ajuste a mira antes de atacar.";
 if(q.key==="our"&&q.alert>.7)return "Espinhos erguidos. Afaste-se e volte.";
 if(q.key!=="ara"&&(isFlapping()||p.speed>(q.key==="our"?8.5:15)))return "Voo ruidoso. Toque em Planar.";
 return ""
}
function strikeOK(q){return !strikeFault(q)}
function huntFailure(q,why){
 attempts++;p.energy=Math.max(0,p.energy-7);p.grabCd=1.65;
 q.alert=1;q.flee=2.8;
 if(q.limb)q.bolt=2.5;
 scout.miss++;scout.noise=1;
 if(q.key!=="preg"&&q.key!=="our"){
   scout.mark=null;focusCandidate=null;focusTime=0;scout.lost=0
 }
 specificHint(why+" −7 de energia",1.8);tone(165,.14)
}
function launch(){
 const q=scout.mark;
 if(!q||p.grabCd>0)return;
 const why=strikeFault(q);
 if(why){huntFailure(q,why);return}
 const d=distance(q.pos,p.pos),f=forward(p.yaw,p.pitch);
 const reach=clamp(d,2,strikeRange(q));
 // Commit to the direction at launch. The animal keeps moving. A hit is
 // resolved at the talons at impact. No interpolation to prey coordinates.
 const aim=add(p.pos,mul(f,reach)),duration=.17+reach*.014;
 attack={q,origin:p.pos.slice(),aim,elapsed:0,duration,dir:f,reach};
 p.grabAnim=duration+.16;focus=false;cancelPower();input.brake=true;
 msgLife=0;tone(355,.09)
}
function diveAtPrey(dt){
 const a=attack,q=a.q;
 a.elapsed+=dt;
 const t=clamp(a.elapsed/a.duration,0,1);
 const end=add(sub(a.aim,mul(a.dir,.82)),[0,1.42,0]);
 p.pos=mixVec(a.origin,end,t*(1.38-.38*t));
 p.pos[1]+=.55*Math.sin(PI*t);
 p.bank*=Math.exp(-dt*7);worldTime+=dt;time+=dt;
 // The prey still has a chance to escape. The close-up is slowed for
 // readability and naturally faster species demand a larger lead.
 if(q.limb)runIguana(q,dt*.55,0);
 else if(q.velocity)q.pos=add(q.pos,mul(q.velocity,dt*.48));
 if(t<1)return;
 attack=null;p.grabAnim=.24;p.speed=5;input.brake=true;
 const error=distance(q.pos,a.aim);
 const tolerance=(q.key==="ara"?2.65:1.65)+a.reach*(q.key==="ara"?.21:.18);
 if(!eligible(q)||error>tolerance){
   huntFailure(q,"A presa desviou. Mire à frente.");return
 }
 const clean=error<Math.max(1.1,tolerance*.48);
 if(clean){scout.perfect++;score+=95}
 // End a successful attack with a short recovery, without changing yaw.
 scout.mark=null;p.pitch=lookPitch=0;p.collisionCd=.85;
 grab(q);
 if(flying()){
   if(carry)specificHint(trailTarget()?"Passe pela árvore azul antes da entrega.":M()===24?"Você tem 55 s para chegar ao ninho.":"Presa nas garras. Voe até o ninho.",2);
   else if(clean)specificHint("Ataque preciso · +95 pts",1.7)
 }
}
function manualAction(){
 if(attack)return "strike";
 if(trailTarget())return "level";
 if(carry)return "home";
 if(mission.type==="gate")return "level";
 if(mission.type==="build")return "pick";
 if(mission.type==="defend")return "repel";
 if(scout.mark){
   if(Math.abs(bearing(scout.mark.pos))>1.5||distance(p.pos,scout.mark.pos)>66)return "release";
   return "attack"
 }
 return focus?"leave":"observe"
}
function precisionMode(){
 if(!huntMode()||attack)return;
 scout.ready=false;focus=!focus;focusCandidate=null;focusTime=0;
 if(focus){
   cancelPower();input.brake=true;
   if(scout.mark){scout.mark=null;scout.lost=0}
 }
 msgLife=0;tone(focus?585:348,.07);syncActions()
}
function command(){
 scout.ready=false;
 const k=manualAction();
 if(k==="observe"||k==="leave")precisionMode();
 else if(k==="release"){scout.mark=null;focus=false;scout.lost=0;specificHint("Marca removida. Procure outro movimento.",1.4)}
 else if(k==="attack")launch();
 else if(k==="level"||k==="home"){
   lookPitch=0;p.pitch*=.28;cancelPower();
   specificHint(k==="home"?"Voo nivelado. Pilote até o N do radar.":"Voo nivelado. Você controla a curva.",1.2)
 }else if(k==="pick"||k==="repel"){
   if(p.grabCd>0)return;
   const dest=localTarget();
   if(!dest?.ready){
     p.grabCd=.7;scout.miss++;p.energy=Math.max(0,p.energy-3);
     specificHint(k==="pick"?"Mire no graveto a menos de 11 m.":"Voe de frente até 16 m da ave.",1.7);
     tone(216,.11)
   }else{
     grab();input.brake=true;
     if(carry)specificHint("Com graveto. Voe até o ninho.",2)
   }
 }
 updateHud()
}
function tickPilot(dt){
 if(scout.ready){
   const started=input.x||input.y||input.flap||input.dive||p.flapAnim||p.diveAnim||keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS||keys.ArrowUp||keys.ArrowDown||keys.ArrowRight||keys.ArrowLeft;
   if(!started){worldTime+=dt*.24;msgLife=Math.max(0,msgLife-dt);return}
   scout.ready=false
 }
 if(attack){diveAtPrey(dt);return}
 msgLife=Math.max(0,msgLife-dt);still+=dt;
 const q=scout.mark;
 const near=q&&distance(q.pos,p.pos)<strikeRange(q)+4&&Math.abs(bearing(q.pos))<.8;
 // A brief spatial slowdown offers thumb travel time. Neither heading nor
 // aim is corrected, and the simulation and the animal never stop.
 const step=dt*(near&&input.brake&&!isFlapping()?.66:1);
 if(q&&!q.startled&&scout.noise>.48&&distance(p.pos,q.pos)<q.sp.alert){
    q.startled=true;scout.scares++;
    if(q.limb)q.bolt=1.65;
    if(q.key!=="preg"&&q.key!=="our"&&q.key!=="ara"){
      specificHint("O ruído alertou a presa. Plane.",1.4);
      q.alert=1;q.flee=1.65
    }
 }
 const wasCarry=carry;
 update(step);
 if(!flying())return;
 if(wasCarry&&!carry){lookPitch=p.pitch=0;scout.mark=null}
 survey();study(dt);
}
function manualSteer(sx,sy,dt,fatigue,wing,flap,dive){
 if(Math.abs(sx)>.035||Math.abs(sy)>.035)scout.steered=true;
 const precision=focus||scout.mark&&distance(p.pos,scout.mark.pos)<25;
 p.yaw+=sx*dt*(precision?.88:1.6)*fatigue;
 lookPitch=clamp(lookPitch-sy*dt*(precision?.68:1.02)*wing,-1.16,1.08);
 const wanted=dive?Math.min(lookPitch,-.62):lookPitch+(flap?.09:0);
 p.pitch=mix(p.pitch,wanted,1-Math.exp(-dt*11))
}
function manualSpeed(brake){
 const q=scout.mark;
 if(focus)return 4.2;
 if(!brake)return 18;
 if(q){
   const d=distance(q.pos,p.pos);
   if(q.key==="ara")return d>24?15:10;
   return d<22?5.9:9.8
 }
 if(mission.type==="gate")return 10.5;
 if(carry)return 11.5;
 return 8.2
}
function flightCamera(){
 const aspect=cv.clientWidth/Math.max(1,cv.clientHeight),f=forward(p.yaw,p.pitch),u=cross(right(p.yaw),f);
 const portrait=aspect<1;
 const zoom=focus||scout.mark;
 if(camera===1){
   const from=add(p.pos,[0,.42,0]);
   return {eye:from,at:add(from,mul(f,38)),fov:focus?.8:1.12,aspect}
 }
 if(camera===2){
   const from=add(p.pos,add([0,44,0],mul(forward(p.yaw,0),-25)));
   return {eye:from,at:add(p.pos,mul(f,22)),fov:1.18,aspect}
 }
 // Mount the lens on the pilot, never on a selected animal.
 const back=(zoom?17.6:13.8)*clamp(.97/aspect,1,1.95),lift=back*(portrait?(zoom?.29:.34):.36);
 const from=add(p.pos,add(mul(f,-back),mul(u,lift)));
 const aim=add(p.pos,add(mul(f,43),mul(u,portrait?-4.15:0)));
 return {eye:from,at:aim,fov:zoom?.79:1.03,aspect}
}

function canStrike(q){
 if(!q||!eligible(q))return false;
 const d=distance(q.pos,p.pos);
 // Inside the reach of the claws a rapidly turning bearing is unstable.
 return d<=3.6||d<11&&(q===locked||isAligned(q.pos,11,.45));
}
function readyPrey(){
 if(manualMode())return scout.mark&&strikeOK(scout.mark)?scout.mark:null;
 if(!huntMode()||scanOnly())return null;
 if(locked||previewPrey){
    const selected=locked||previewPrey;
    return canStrike(selected)?selected:null
 }
 if(training)return null;
 return preferredTarget(prey,canStrike);
}
function localTarget(){
 const t=mission.type;
 if(trailTarget())return{pos:trailTarget(),mode:"trail"};
 if(carry)return{pos:nest,mode:"home"};
 if(t==="gate")return{pos:gates[progress],mode:"gate"};
 if(t==="build"||t==="defend"){
  const build=t==="build",items=build?sticks:intruders,ok=build?goodStick:validIntruder;
  const next=preferredTarget(items,ok,build?11:16,build?.1:.15);
  const obj=next||preferredTarget(items,ok);
  if(obj)return{obj,pos:obj.pos,mode:t,ready:!!next}
 }
 return null
}

function approaching(){
 return tracking&&locked&&eligible(locked)
}
function currentAction(){
 if(manualMode())return manualAction();
 if(attack)return "strike";

 if(readyPrey())return "catch";
 if(approaching())return "follow";
 if(previewPrey&&eligible(previewPrey))return "track";
 return "search"
}
function activateSkill(){
 if(!flying()||attack||flightSchool)return;
 if(manualMode()){command();return}
 const k=currentAction();
 if(k!=="follow"){const glideOn=input.brake;resetControls();input.brake=glideOn;}
 if(k==="catch"){
   const q=readyPrey();
   if(q){
    attack={q,elapsed:0,origin:p.pos.slice(),pitch:p.pitch};
    cancelPower();focus=false;focusCandidate=null;input.brake=true;p.grabAnim=.8;
    p.grabCd=0;msgLife=0;tone(315,.17)
   }
 }else if(k==="search")findPrey();
 else if(k==="track")lockPrey(previewPrey);
 else if(k==="follow")specificHint(scanOnly()?"Mantenha a presa à vista.":"Espere o botão ficar verde.",1.3);

 updateHud()
}

function tickWorld(dt){
 if(!flying())return;
 if(flightSchool){tickFlight(dt);return}
 if(!training){tickPilot(dt);return}
 msgLife=Math.max(0,msgLife-dt);
 still+=dt;
 // Commit only a strike the player explicitly launched in reach. Approach
 // from above, stretch the feet, then transfer the animal or show the result.
 if(attack){
   const a=attack;a.elapsed+=dt;worldTime+=dt;
   const t=clamp(a.elapsed/.59,0,1),u=t*t*(3-2*t);
   const end=add(sub(a.q.pos,mul(forward(p.yaw,0),.83)),[0,1.54,0]);
   p.pos=mixVec(a.origin,end,u);p.pos[1]+=.38*Math.sin(PI*t);p.pitch=mix(a.pitch,-.12,u);
   p.grabAnim=.82-t*.4;p.bank*=Math.exp(-dt*9);
   if(t===1){
      attack=null;endAssist();p.speed=6;input.brake=true;
      grab(a.q);
   }
   return
 }
 // Only the two guided hunts can reach this point. Read instructions
 // at your own pace, then follow the marked animal until it is in reach.
 if(previewPrey&&eligible(previewPrey)&&!readyPrey())homeIn(previewPrey.pos,dt*1.55);
 if(!approaching()||readyPrey()){
   worldTime+=dt*.24;updateBank(dt);return
 }
 update(dt)
}
function triggerAt(x,y){
 if(manualMode()){
   if(!flying()||flightSchool||attack)return;
   if(scout.mark&&viewproj){
     const v=project(facePoint(scout.mark));
     if(v&&Math.hypot(x-(v[0]+1)*cv.clientWidth/2,y-(1-v[1])*cv.clientHeight/2)<55){command();return}
   }
   if(huntMode()&&!scout.mark&&!focus)precisionMode();
   return
 }
 if(attack||!flying()||flightSchool)return;
 if(readyPrey()){
  const q=readyPrey(),v=project(facePoint(q));
  if(v&&Math.hypot(x-(v[0]+1)*cv.clientWidth/2,y-(1-v[1])*cv.clientHeight/2)<Math.max(58,.115*cv.clientHeight)){
    activateSkill();return
  }
 }
 if(training&&!previewPrey)return;
 if(locked&&approaching())return;
 if(previewPrey){
  const xy=project(facePoint(previewPrey));
  if(xy&&Math.hypot(x-(xy[0]+1)*cv.clientWidth/2,y-(1-xy[1])*cv.clientHeight/2)<Math.max(54,cv.clientHeight*.095)){
    lockPrey(previewPrey);updateHud();return
  }
 }

}

function chooseAnimal(q){
 if(!training||!q||!q.alive||!flying())return;
 if(mission.type==="scan"&&seen.has(q.id)){showNotice("Já observada. Procure outra.",1.8);return}
 if(mission.species&&q.key!==mission.species){showNotice("Procure "+species[mission.species].name.toLowerCase()+" nesta missão.",1.9);return}
 cancelPower();focus=true;input.brake=true;locked=q;tracking=true;guide=q;guideUntil=time+10;
 aimAt(q);focusTime=0;p.focusId=q.id;focusCandidate=q;syncActions();tone(455,.07)
}

function start(index,practice=false,standalone=false){
 clearScene8();
 expedition=standalone&&!practice&&index>records.unlock;
 if(!practice&&index!==25)runNumber++;
 resetGuide();training=practice;mission={...(index===25?FREE:missions[clamp(index,0,24)])};const r=rng(151+index*97);
 resetControls();releaseLock();guide=null;guideUntil=0;lookPitch=0;camFlash=0;
 makeWorld(609+Math.floor(index/3)*19,mission.weather,mission.fragment,mission.extra);
 initPrey(mission,r);prepareLesson();initCourse(mission);initSticks(r);if(mission.type==="defend")initIntruders(r);else intruders=[];
 p={pos:mission.type==="build"||mission.type==="defend"?add(nest,[0,14,-40]):[0,["hunt","scan","deliver"].includes(mission.type)?68:77,-280],yaw:0,pitch:0,bank:0,lastYaw:0,speed:isLesson()?4.2:18,health:mission.i===20?64:100,energy:100,food:mission.type==="survive"?44:85,wing:mission.i===20?.57:1,collisionCd:0,grabCd:0,grabAnim:0,flapAnim:0,diveAnim:0,focusId:-1};
 progress=0;time=0;score=0;carry=null;attempts=0;successful=0;collisions=0;seen.clear();particles=[];
 focus=false;focusTime=0;focusCandidate=null;currentTarget=null;camera=0;paused=false;modalKind="";state="play";
 closeModal();$("home").hidden=true;$("playui").hidden=false;$("effects").style.opacity=mission.weather==="chuva"?.6:0;
 $("chapter").textContent=training?"Treino de caça":expedition?"Livre · "+(index+1)+" de 25":index===25?"Exploração":"Missão "+(index+1)+" de 25";
 $("mission").textContent=index===2?"Observe 2 preguiças":index===3?"Capture a preguiça":index===4?"Capture a iguana":mission.title;
 $("objective").textContent=mission.desc;
 input.brake=isLesson()||huntMode()||training;hitFlash=0;last=0;
 $("notice").classList.remove("visible");noticeUntil=0;
 initField();resetScout();if(manualMode())write("mission",pilotGoal());syncActions();updateHud()
}

function showNotice(msg,seconds=2){if(flying()&&!training)specificHint(msg,seconds);$("notice").textContent=msg;$("notice").classList.add("visible");noticeUntil=time+seconds}
function tone(f=350,d=.08,v=.045,type="triangle"){if(!soundOn)return;try{audio=audio||new (AudioContext||webkitAudioContext)();if(audio.state==="suspended")audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(50,f*.58),audio.currentTime+d);g.gain.setValueAtTime(v,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d+.01)}catch{}}
// Contact is tested against the same tapered segments the renderer draws.
function touchesWood(o){
 const a=o.a,b=o.b,x=p.pos[0]-a[0],y=p.pos[1]-a[1],z=p.pos[2]-a[2];
 const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2];
 const t=clamp((x*X+y*Y+z*Z)/(X*X+Y*Y+Z*Z||1),0,1);
 const r=mix(o.r,o.rEnd??o.r,t)+1.05;
 return (x-X*t)**2+(y-Y*t)**2+(z-Z*t)**2<r*r
}
function flightContact(){
 const [x,y,z]=p.pos;
 for(const t of trees){
   if(Math.abs(t.x-x)>7||Math.abs(t.z-z)>7||!t.trunk)continue;
   if(touchesWood(t.trunk))return "Tronco"
 }
 for(const o of obstacles){
   if(o.lesson&&mission.type==="scan")continue;
   if(Math.abs(o.a[0]-x)>39||Math.abs(o.a[2]-z)>29||!o.trunk&&Math.abs(o.a[1]-y)>24)continue;
   if(touchesWood(o))return o.trunk?"Tronco":o.vine?"Cipó":"Galho"
 }
 return ""
}
function impact(n,source){
 if(p.collisionCd>0||training||!flying())return;
 const loss=Math.min(n,p.health);
 p.health=Math.max(0,p.health-loss);
 p.collisionCd=1.3;collisions++;hitFlash=1;
 p.struckAt=worldTime;
 const msg=source+" · −"+Math.ceil(loss)+" de saúde";
 p.lossMessage=msg;showNotice(msg,1.55);
 tone(88,.14,.1,"triangle");
 if(navigator.vibrate)navigator.vibrate(55);
 if(p.health<=0)finish(false,"A harpia se feriu demais.")
}
function hurt(n,why){if(p.collisionCd>0)return;p.collisionCd=1.3;p.health=Math.max(0,p.health-n);p.energy=Math.max(0,p.energy-n*.7);p.speed*=.65;p.wing=Math.max(.42,p.wing-n*.004);p.pitch=Math.max(p.pitch,.08);collisions++;hitFlash=1;showNotice(why);tone(115,.2,.11,"sawtooth");if(navigator.vibrate)navigator.vibrate(70);if(p.health<=0)finish(false,"A harpia se feriu demais.")}
function spawnBits(pos,kind,count=12){for(let i=0;i<count;i++)particles.push({pos:pos.slice(),v:[(Math.random()-.5)*12,Math.random()*6,(Math.random()-.5)*12],life:.5+Math.random()*.6,kind})}
function food(q){p.food=clamp(p.food+q.sp.food,0,100);p.energy=clamp(p.energy+9,0,100)}
function isAligned(q,distLimit=10,dotLimit=.67){let d=sub(q,p.pos);return len(d)<distLimit&&dot(norm(d),forward(p.yaw,p.pitch))>dotLimit}
function grab(picked=null){
 if(state!=="play"||paused||p.grabCd>0&&!picked)return;
 if(mission.type==="scan"||training&&!picked)return;
 p.grabCd=.52;p.grabAnim=.48;tone(210,.13,.04);if(carry){showNotice("Já está transportando algo. Volte ao ninho ou solte.");return}
 if(mission.type==="defend"){let q=preferredTarget(intruders,validIntruder,16,.15);attempts++;if(q){q.active=false;successful++;score+=260;progress++;if(M()===14&&progress<mission.goal)armRaid();spawnBits(q.pos,"feather");showNotice("Bando afastado!",2);tone(650,.14);checkWin()}else showNotice("Aproxime-se da ave intrusa.");return}
 if(mission.type==="build"){let q=preferredTarget(sticks,goodStick,11,.1);attempts++;if(q){q.used=true;carry={stick:true,resource:q,mass:q.thick?1.8:1.3};successful++;score+=95;showNotice("Graveto coletado. Retorne ao ninho.");tone(550,.1)}else showNotice("Chegue mais perto do graveto.");return}
 attempts++;
 let q=picked||prey.filter(q=>q.alive&&isAligned(q.pos,11,.45)).sort((a,b)=>Number(eligible(b))-Number(eligible(a))||distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];
 if(!q){p.energy=Math.max(0,p.energy-2);showNotice("Garras no vazio. Aproxime-se mais da presa.");return}
 if(q.key==="our"&&(p.speed>29||q.alert>.7)){hurt(13,"Os espinhos feriram suas garras.");q.flee=4;return}
 if(q.key==="mac"&&q.alert>.8&&p.speed>23){hurt(8,"O bando reagiu. Tente uma aproximação discreta.");q.flee=4;return}
 if(locked===q)releaseLock();if(guide===q)guide=null;focusCandidate=currentTarget=null;
 q.alive=false;successful++;score+=q.sp.points;if(training)spawnBits(q.pos,"feather",8);tone(700,.18,.08);
 if(mission.type==="deliver"||mission.type==="final"){prepareCargo(q);carry.since=time;showNotice(q.sp.name+" · Leve ao ninho.",3);beginScene8("catch",q,"cargo")}
 else{food(q);if(mission.type==="hunt"&&(!mission.species||q.key===mission.species))progress++;showNotice(q.sp.name+" · +"+q.sp.points+" pontos",3);if(training)checkWin();else beginScene8("catch",q,"eat")}
}
function drop(){if(!carry||!flying()||training)return;endAssist();if(carry.q){
   const animal=carry.q;
   food(animal);releaseRoute();
   if(prey.filter(eligible).length<mission.goal-progress){
     animal.alive=true;animal.pos=animal.base.slice();animal.flee=animal.alert=0;animal.startled=false
   }
   showNotice("Presa consumida. Não conta como entrega.");beginScene8("meal",animal,"snack");
 }else {if(carry.resource)carry.resource.used=false;showNotice("Graveto solto.");}carry=null;releaseRoute()}
function checkWin(){if(progress>=mission.goal&&mission.type!=="free")finish(true)}
function finish(win,reason=""){
 if(state!=="play")return;state="result";paused=true;let final=Math.max(0,Math.round(score+(win?250:0)+p.health*3+p.energy+Math.min(300,p.food*2)-collisions*25));const acc=attempts?Math.round(successful/attempts*100):null;
 if(training&&win){
  const name=mission.species==="igu"?"a iguana":"a preguiça";
  openModal("Você capturou "+name+"!",`<div class="prize"><span>Treino concluído</span><strong>+ ${final.toLocaleString("pt-BR")} pontos</strong></div>
  <p>Na campanha você pilota. Toque em Observar, mantenha a presa no círculo e aproxime-se por cima. Use Garras quando o botão ficar verde.</p>
  <div class="dialogactions"><button id="playNow" class="primary">${records.unlock?"Continuar campanha":"Iniciar campanha"}</button><button id="again" class="secondary">${mission.i===3?"Treinar com iguana":"Treinar com preguiça"}</button><button class="secondary" id="practiceFly">Treinar voo</button><button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>`,"result");
  $("practiceFly").onclick=trainFlight;$("playNow").onclick=()=>start(records.unlock);$("again").onclick=()=>start(mission.i===3?4:3,true);
  $("retry").onclick=()=>start(mission.i,true);$("backhome").onclick=home;tone(850,.25);return
 }
 const master=win&&manualMode()&&mission.i<25&&challenge().every(g=>g[1]);
 if(master){final+=250;if(!expedition){records.mastery=records.mastery||{};records.mastery[mission.i]=true}}
 if(!training&&!expedition){if(win&&mission.i<25)records.unlock=Math.max(records.unlock,Math.min(24,mission.i+1));
 if(mission.i===25)records.free=Math.max(records.free,final);else if(win)records.scores[mission.i]=Math.max(records.scores[mission.i]||0,final);save()}
 const ecology=["Uma harpia utiliza árvores altas e uma área de floresta extensa para se manter.","Galhos e copas formam um ambiente tridimensional: postura e trajetória importam.","Preguiças podem permanecer discretas entre a folhagem.","Capturar presas exige aproximação, precisão e energia.","Presas móveis tornam a abordagem mais difícil.","Aves podem mudar rapidamente de direção.","Alguns primatas emitem vocalizações de alerta ao detectar predadores.","O peso da presa aumenta o esforço durante o transporte.","O vento e a chuva alteram as condições de voo.","A disponibilidade de presas varia entre ambientes.","Florestas diversas oferecem vários nichos de caça.","O comportamento territorial pode proteger recursos e áreas de reprodução.","A harpia utiliza grandes galhos para nidificar.","A reprodução exige investimento contínuo dos adultos.","O filhote depende do alimento levado pelos pais.","A escassez de presas pode comprometer a condição corporal.","O manejo equivocado de presas defensivas traz risco.","A fumaça e a perda de vegetação afetam o habitat.","A fragmentação separa áreas importantes de floresta.","A perda de habitat afeta a disponibilidade de alimento.","Ferimentos podem reduzir a capacidade de voo.","Conectividade florestal facilita o deslocamento.","Árvores maduras são importantes para a reprodução.","Criar um filhote depende do sucesso repetido de caça.","A conservação de grandes extensões florestais ajuda a manter a espécie."][mission.i]||"A floresta é um habitat complexo e dinâmico.";
 openModal(win?(training?"Treino concluído":"Missão concluída"):mission.type==="free"?"Fim do voo":"Missão não concluída",`<p>${reason|| (win?"Você completou "+mission.title+".":"Tente novamente com outra trajetória.")}</p><div class="results"><div class="metric"><small>Pontuação</small><b>${final.toLocaleString("pt-BR")}</b></div><div class="metric"><small>${mission.type==="gate"?"Penas centrais":scanOnly()?"Animais identificados":"Precisão das garras"}</small><b>${mission.type==="gate"?gateFeathers+" / "+mission.goal:scanOnly()?progress:acc===null?"—":acc+"%"}</b></div><div class="metric"><small>Tempo</small><b>${Math.floor(time/60)}m ${Math.floor(time%60)}s</b></div><div class="metric"><small>Colisões / danos</small><b>${collisions}</b></div></div>${masteryCard(win)}${expedition?"<p>Desafio livre. Seu progresso na campanha foi mantido.</p>":""}${scout.perfect?"<p>Ataques precisos · "+scout.perfect+" · +"+scout.perfect*95+" pts</p>":""}<p><b>Ecologia</b> · ${ecology}</p><div class="dialogactions">${win&&!expedition&&(training?mission.i===2:mission.i<24)?'<button class="primary" id="nextMission">'+(training?"Praticar captura":"Próxima missão")+'</button>':""}<button class="secondary" id="listAgain">25 missões</button><button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>`,"result");
 $("listAgain").onclick=()=>{home();showStages()};
 if($("nextMission"))$("nextMission").onclick=()=>start(mission.i+1,training);$("retry").onclick=()=>start(mission.i,training,expedition);$("backhome").onclick=home;
 tone(win?850:180,.35,.09); 
}
// Roll follows the measured turn, including turns toward a moving target.
// It is purely visual, so releasing the stick stops steering immediately.
function updateBank(dt){
 const delta=p.yaw-p.lastYaw;
 p.lastYaw=p.yaw;
 if(!(dt>0))return;
 const rate=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))/dt,-2.5,2.5);
 const speed=p.speed*Math.cos(p.pitch);
 const desired=clamp(.68*Math.atan2(rate*speed,9.81),-.78,.78);
 const response=Math.abs(desired)>.01?10.4:7.8;
 p.bank=mix(p.bank,desired,1-Math.exp(-dt*response));
 if(Math.abs(p.bank)<.0001)p.bank=0;
}
function update(dt){
 const prevPos=p.pos.slice();
 time+=dt;worldTime+=dt;p.collisionCd=Math.max(0,p.collisionCd-dt);p.grabCd=Math.max(0,p.grabCd-dt);p.grabAnim=Math.max(0,p.grabAnim-dt);hitFlash=Math.max(0,hitFlash-dt*2);
 const sx=clamp(input.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),sy=clamp(input.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),-1,1);
 const flap=isFlapping(),dive=isDiving(),brake=input.brake;
 p.flapAnim=Math.max(0,p.flapAnim-dt);p.diveAnim=Math.max(0,p.diveAnim-dt);
 const load=carry?carry.mass:0,wing=p.wing,fatigue=p.energy<18?.65:1;
 if(sx||sy||dive||flap||!locked?.alive)releaseLock();
 
 if(manualMode())manualSteer(sx,sy,dt,fatigue,wing,flap,dive);
 else if(locked&&tracking)aimAt(locked);
 let speedTarget=manualSpeed(brake);
 if(training&&locked&&tracking){
   const gap=distance(locked.pos,p.pos);
   speedTarget=gap>65?23:gap>27?15:gap>14?9:gap>10?5:2.8;
 }
 if(dive)speedTarget=32;
 if(flap)speedTarget=27;
 speedTarget=Math.max(1,speedTarget*fatigue*(.65+.35*wing)-load*.72);
 p.speed=mix(p.speed,speedTarget,1-Math.exp(-dt*(brake||focus?6:4)));
 const f=forward(p.yaw,p.pitch);
 const wind=mission.weather==="chuva"?4.3:mission.weather==="fogo"?2.6:.16;
 const drift=[wind*Math.sin(time*.8+1),wind*.22*Math.cos(time*.6),wind*.45*Math.sin(time*.43)];
 if(manualMode()){
   scout.noise=clamp(scout.noise+dt*(flap||dive?1.8:p.speed>18?.48:-.68),0,1);
   scout.wind=dot(drift,right(p.yaw));
 }
 p.pos=add(p.pos,mul(add(mul(f,p.speed),drift),dt));
 p.pos[1]+=dt*((flap?2.3:0)-load*.15-(p.energy<10?.8:0));

 if(p.pos[1]>126){p.pos[1]=126;p.pitch=Math.min(0,p.pitch)}
 const floor=height(p.pos[0],p.pos[2])+4;
 if(p.pos[1]<floor){
   p.pos[1]=floor;
   if(!p.grounded)impact(15,"Solo");
   p.grounded=true;
   if(!flying())return
 }else if(p.pos[1]>floor+.45)p.grounded=false;
 let bound=485;if(Math.abs(p.pos[0])>bound||Math.abs(p.pos[2])>bound){p.pos[0]=clamp(p.pos[0],-bound,bound);p.pos[2]=clamp(p.pos[2],-bound,bound);p.yaw+=dt*2.4;if(!route&&!locked)showNotice("Limite do território. Faça uma curva.");}
 updateBank(dt);
 const effort=(flap&&p.energy>0?6.3:0)+(sy<-.15?Math.abs(sy)*2.1:0)+(dive?.8:0)+load*.13+(mission.weather==="chuva"?.25:0);
 const recover=brake?5.5:(!flap&&Math.abs(sy)<.4?1.3:.4);
 p.energy=clamp(p.energy+((manualMode()&&p.grabCd>0?0:recover)-effort)*dt,0,100);
 p.food=clamp(p.food-dt*(mission.type==="survive"?.58:.13+effort*.08),0,100);
 if(p.food<=0)p.health-=dt*1.25;if(p.energy<=0)p.health-=dt*.22;
 if(p.health<=0){finish(false,"Sem condições de continuar. Procure alimento e poupe energia.");return}
 // One wound per uninterrupted contact, even after the invulnerability
 // timer expires. No changes to the tree, trajectory, energy or wing stats.
 if(!training){
   const contact=flightContact();
   if(contact&&!p.inWood)impact(contact==="Tronco"?13:9,contact);
   p.inWood=!!contact;
   if(!flying())return
 }
 if(mission.weather==="fogo"&&p.collisionCd<=0){for(let fz of fires){if(Math.hypot(p.pos[0]-fz[0],p.pos[2]-fz[2])<19&&p.pos[1]<55){hurt(11,"Fumaça intensa. Suba acima das copas!");break}}}
 // Each species follows a distinct movement and detection policy.
 for(const q of prey){if(!q.alive||q.extraIguana)continue;if(q.limb){runIguana(q,dt,distance(q.pos,p.pos));continue}if(q.branch){q.phase+=dt*.53;q.yaw=PI+.32+.16*Math.sin(q.phase);q.pos=add(q.base,[Math.sin(q.phase)*.32,Math.sin(q.phase*1.5)*.07,-Math.sin(q.phase)*.82]);continue}let dist=distance(p.pos,q.pos),escape=norm(sub(q.pos,p.pos));const detect=q.sp.alert*(p.speed>22?1.25:brake?.65:1);
 const quiet=manualMode()&&brake&&scout.noise<.3;
 const before=q.pos;
 if(dist<detect*(quiet?.53:1)){q.alert=clamp(q.alert+dt*(p.speed>22?1.3:quiet?.16:.55),0,1);if(q.alert>.35)q.flee=1.5}
 else{q.alert=Math.max(0,q.alert-dt*.35);q.flee=Math.max(0,q.flee-dt)}
 q.phase+=dt*(q.key==="preg"?.45:q.key==="ara"?1:1.8);
 let target=q.base.slice(),span=q.key==="preg"?1.6:q.key==="ara"?21:q.key==="our"?3:7;
 target[0]+=Math.sin(q.phase)*span;target[2]+=Math.cos(q.phase*.7)*span;
 target[1]+=q.key==="ara"?Math.sin(q.phase*.9)*8:q.key==="mac"?Math.abs(Math.sin(q.phase*2))*2.5:Math.sin(q.phase)*.5;
 if(q.flee>0&&q.key!=="preg"&&q.key!=="our"){
  target=add(q.pos,mul(escape,q.sp.speed*dt*1.8));target[1]=q.key==="ara"?clamp(target[1],30,84):clamp(target[1],q.base[1]-2,q.base[1]+3);
  const offset=sub(target,q.base);if(len(offset)> (q.key==="ara"?50:18))target=add(q.base,mul(norm(offset),q.key==="ara"?50:18))
 }
 const diff=sub(target,q.pos),spd=Math.min(len(diff),q.sp.speed*dt);if(spd>.008){q.yaw=Math.atan2(-diff[0],diff[2]);q.pos=add(q.pos,mul(norm(diff),spd))}
 if(manualMode())q.velocity=mul(sub(q.pos,before),1/Math.max(dt,.00001));
 }
 // Nearby macaws form an alerting flock and can harass a fast approach.
 if(mission.type==="defend"){for(const q of intruders){if(!q.active)continue;q.phase+=dt;q.angle+=dt*.42;const rush=M()===14&&q.lead?clamp((run7.raid-time)/6,.09,1):1;let r=(27+Math.sin(q.phase*.7)*8)*rush;q.pos=mixVec(q.pos,add(nest,[Math.cos(q.angle)*r,3+(10+Math.sin(q.phase*2)*4)*rush,Math.sin(q.angle)*r]),dt*1.5);if(distance(p.pos,q.pos)<3.2&&p.collisionCd<=0)hurt(4,"Uma ave intrusa passou muito perto.")}}
 if(mission.type==="gate")passCourse(prevPos);
 fieldTick(dt);if(!flying())return;
 if(mission.type==="survive"){progress=Math.min(time,mission.goal-(successful>0?0:1));if(time>=mission.goal&&successful===0&&msgLife<=0)showNotice("Ainda falta conseguir alimento.");checkWin()}
 if(state!=="play")return;
 if(training){
 focusCandidate=null;currentTarget=null;
 const cam=pose(),vp=matmul(perspective(cam.fov,cam.aspect,.3,950),lookAt(cam.eye,cam.at,horizonRoll()));
 let min=Infinity,closest=Infinity;
 for(let q of prey){
  if(!q.alive)continue;
  const dist=distance(q.pos,p.pos);
  if(dist<11&&dist<closest&&isAligned(q.pos,11,.45)){currentTarget=q;closest=dist}
  if(!focus||dist>110||!eligible(q)||carry||locked&&q!==locked)continue;
  const v=transform(vp,q.pos);if(v[3]<.4)continue;
  const d=Math.hypot(v[0]*cv.clientWidth,v[1]*cv.clientHeight)*.5/v[3];
  const radius=clamp(Math.min(cv.clientWidth,cv.clientHeight)*.08,32,50)+5;
  if((d<radius||q===locked)&&d<min){focusCandidate=q;min=d}
 }
 if(focusCandidate){
   const q=focusCandidate;
   if(p.focusId!==q.id){p.focusId=q.id;focusTime=0}
   focusTime=Math.min(DETECT_TIME,focusTime+dt);
   if(focusTime>=DETECT_TIME&&!seen.has(q.id)){
    seen.add(q.id);q.detected=true;score+=65;tone(695,.1);
    if(mission.type==="scan"){
      progress++;releaseLock();focusCandidate=null;focusTime=0;guide=null;guideUntil=0;
      checkWin();if(state!=="play")return;
      if(isSloth()){
        focus=false;input.brake=true;setActive("focus",false);
        guide=suggested();guideUntil=time+(training?12:4.5);lookPitch=0;
        showNotice("Primeira observada. Procure a próxima.",2.4);
      }else showNotice(q.sp.name+" · +65 pontos",2);
    }else showNotice(q.sp.name+" · +65 pontos",1.5);
   }
 }else{focusTime=0;p.focusId=-1}

 }
 if(noticeUntil<time)$("notice").classList.remove("visible");
 for(let o of particles){o.life-=dt;o.pos=add(o.pos,mul(o.v,dt));o.v[1]-=dt*5}particles=particles.filter(o=>o.life>0);
}
function mixVec(a,b,t){return a.map((v,i)=>mix(v,b[i],clamp(t,0,1)))}
function oriented(origin,yaw,pitch=0){const f=forward(yaw,pitch),r=right(yaw),u=norm(cross(r,f));return (x,y,z)=>add(origin,add(mul(r,x),add(mul(u,y),mul(f,z))))}
// Model pieces build a stylized 3D harpy with articulated feathers, crest and feet.
function harpy(m,origin,yaw,pitch,flapping,grab,scale=1,hero=false,load8=null){
 // The wrist follows the shoulder. The outer flight feathers flex on the upstroke.
 const clock=cinema8?cinema8.t:worldTime,active=flapping?1:0;
 let anim=harpy.motion;
 if(!anim||anim.hero!==hero||clock<anim.t||clock-anim.t>.4){
   anim=harpy.motion={t:clock,hero,amplitude:active,beat:0};
 }
 const dt=Math.max(0,clock-anim.t);anim.t=clock;
 if(active&&anim.amplitude<.08)anim.beat=0;
 anim.amplitude+=(active-anim.amplitude)*(1-Math.exp(-dt*(active?23:11)));
 anim.beat+=dt*(hero?5.1:8.8);
 const drive=anim.amplitude,beat=anim.beat,bob=Math.sin(clock*1.7)*.014-drive*.055*Math.sin(beat);
 // A protective fold of the wings and a short body flinch. Animation only.
 const phase=hero||p.struckAt==null?1:clamp((clock-p.struckAt)/.56,0,1);
 const flinch=phase>=1?0:Math.sin(PI*Math.sqrt(phase))*(1-phase);
 pitch+=.19*flinch;
 const bank=hero?0:(p?.bank||0)+.26*flinch,lean=Math.sin(bank),level=Math.cos(bank);
 const heading=yaw+bank*.15;
 const cy=Math.cos(heading),sy=Math.sin(heading),cp=Math.cos(pitch),sp=Math.sin(pitch);
 function at(x,y,z){
   const side=x*level+y*lean;
   y=y*level-x*lean+bob;x=side;
   const d=z*cp-y*sp;
   return [origin[0]-scale*(x*cy+d*sy),origin[1]+scale*(y*cp+z*sp),origin[2]+scale*(d*cy-x*sy)];
 }
 const slate=color("39434e"),deep=color("1c2530"),ink=color("161d24"),cover=color("505e6a"),silver=color("8999a2"),pearl=color("d9e1df"),head=color("b4c2c7"),footColor=color("daa441");
 const scaleTube=(a,b,r,t,col,n=4)=>m.tube(a,b,r*scale,t*scale,col,n);
 // The neck counter-rotates around its base to keep the eyes nearly level.
 const nc=Math.cos(bank*.88),ns=Math.sin(bank*.88);
 function face(x,y,z){
   const h=y-.28;
   return at(x*nc-h*ns,h*nc+x*ns+.28,z);
 }
 const ball=(x,y,z,size,col,lat=4,lon=7)=>m.ball(face(x,y,z),mul(size,scale),col,lat,lon,heading);
 // Continuous back, chest band and pale underside.
 let prev;
 for(const [z,y,w,h] of [[-1.04,.03,.15,.12],[-.58,.05,.4,.34],[.12,.035,.49,.43],[.59,.05,.4,.37],[.87,.14,.26,.25]]){
   const row=[];
   for(let i=0;i<10;i++){const a=TAU*i/10;row.push(at(Math.sin(a)*w,y+Math.cos(a)*h,z))}
   if(prev)for(let i=0;i<10;i++){const j=(i+1)%10;
     m.quad(prev[i],prev[j],row[j],row[i],(i>=3&&i<7&&z<.55)?pearl:(i<1||i>=9)?slate:deep);
   }
   prev=row;
 }
 // The wing is one surface from the root to the wrist, including the trailing edge.
 const lift=.075+.46*flinch+.023*Math.sin(clock*2.2)+drive*(.53*Math.sin(beat)+.035),
       bend=-.055-.64*flinch+drive*(.66*Math.sin(beat-.72)-.035),
       flex=-.08-.91*flinch+drive*.72*Math.sin(beat-1.08),
       sweep=.47*flinch+drive*Math.max(0,Math.cos(beat))*.34;
 const ca=Math.cos(lift),sa=Math.sin(lift),cb=Math.cos(bend),sb=Math.sin(bend),cc=Math.cos(flex),sc=Math.sin(flex);
 for(const side of [-1,1]){
   // Slightly retract and sweep the inside wrist, keeping both shoulders joined.
   const inside=Math.max(0,side*lean),trim=side*lean*.065;
   function wing(x,y,z){
     const a=Math.min(x-.2,1.62),b=clamp(x-1.82,0,1.19),c=Math.max(0,x-3.01);
     const reach=.2+a*ca+b*cb+c*cc-inside*(.08*b+.16*c);
     return at(side*reach,.18+y+a*sa+b*sb+c*sc-trim*(b+c),z-(sweep+.23*inside)*(b*.4+c));
   }
   let last;
   // The front edge, arched coverts, secondaries and trailing edge share their seams.
   for(const [x,front,back,arch] of [[.22,.54,-.87,.17],[.74,.62,-1.16,.16],[1.22,.57,-1.29,.145],[1.73,.51,-1.25,.135],[2.13,.6,-1.07,.13],[2.55,.65,-.87,.11],[2.98,.60,-.59,.09],[3.37,.46,-.32,.05],[3.72,.23,-.08,.018]]){
     const panel=[wing(x,-.035,front),wing(x,arch,mix(front,back,.27)),wing(x,.02,mix(front,back,.65)),wing(x,-.075,back),wing(x,-.14,mix(front,back,.4))];
     if(last)for(let i=0;i<5;i++){const j=(i+1)%5;
       m.quad(last[i],panel[i],panel[j],last[j],[x<2.5?cover:slate,slate,deep,x<1.75?pearl:slate,x<2.4?head:deep][i]);
     }
     last=panel;
   }
   // Broad overlapping secondaries, then individually tapered, splayed primary tips.
   for(let i=0;i<8;i++){
     const x=.28+i*.235,z=-1.26+.18*Math.pow((x-1.35)/1.12,2);
     m.quad(wing(x,.06,-.46),wing(x+.24,.055,-.44),wing(x+.31,-.075,z-.13),wing(x+.07,-.09,z-.06),i%2?slate:deep);
     m.tri(wing(x,.115,-.02),wing(x+.25,.125,.01),wing(x+.17,.055,-.58),i%2?cover:slate);
   }
   const primaries=[[1.99,2.43,-1.37],[2.20,2.81,-1.37],[2.43,3.18,-1.29],[2.67,3.55,-1.15],[2.89,3.87,-.95],[3.09,4.08,-.68],[3.27,4.16,-.36],[3.43,4.11,-.08],[3.52,3.94,.135]];
   for(let i=0;i<primaries.length;i++){
     const [x,X,Z]=primaries[i],z=-.53+i*.094,tip=wing(X,-.13,Z),w=.13-i*.006;
     const a=wing(x-.15,.035,z-.14),b=wing(x+.17,.048,z+.14);
     const l=wing(mix(x,X,.83)-w,-.087,mix(z,Z,.83)-.078),r=wing(mix(x,X,.83)+w,-.07,mix(z,Z,.83)+.082);
     m.quad(a,b,r,l,i%2?deep:slate);m.tri(l,r,tip,ink);
   }
   // Forked crest, hooked beak and heavy feet folded toward the tail in level flight.
   for(let i=0;i<3;i++){
     const x=.06+i*.085,tip=face(side*(.19+i*.115),1.22-i*.105,.52+i*.048);
     const a=face(side*(x-.085),.69,.86),b=face(side*(x+.095),.67,.9),c=face(side*(x+.11),1.025-i*.084,.57);
     m.tri(a,b,c,i===1?cover:silver);m.tri(c,tip,a,i===1?slate:cover);
   }
   if(load8)continue;
   const ankle=grab?at(side*.37,-.87,.35):at(side*.24,-.305,-.74);
   scaleTube(at(side*.23,-.19,-.12),ankle,.145,.085,grab?footColor:pearl,5);
   for(let i=-1;i<=1;i++){
     const toe=grab?at(side*.38+i*.15,-1.02,.67-Math.abs(i)*.065):at(side*.24+i*.055,-.35,-.89);
     const hook=grab?at(side*.36+i*.135,-1.22,.61):at(side*.24+i*.05,-.33,-.966);
     scaleTube(ankle,toe,.052,.042,footColor,3);scaleTube(toe,hook,.045,.004,ink,3);
   }
   if(grab)scaleTube(ankle,at(side*.33,-1.19,.14),.072,.008,ink,4);
 }
 if(load8)grip8(m,at,scale,load8);
 // Banded tail feathers fan out to support braking and the final approach.
 const fan=(grab?.82:.54+.065*Math.sin(clock*1.42))+.23*Math.abs(lean);
 for(let i=-3;i<=3;i++){
   const u=i/3,zEnd=-2.1+.22*u*u;
   function vane(dx,a){
     return at((u+dx)*mix(.19,fan,a)-.29*lean*a,.04-a*.08-.085*u*u+.12*lean*u*a,-.58+(zEnd+.58)*a)
   }
   let l=vane(-.18,0),r=vane(.18,0);
   for(const [t,c] of [[.28,deep],[.39,silver],[.72,deep],[.84,head],[1,ink]]){
     const L=vane(-.18,t),R=vane(.18,t);m.quad(l,r,R,L,c);l=L;r=R;
   }
 }
 ball(0,.355,.879,[.377,.399,.415],head,5,9);
 ball(0,.337,1.075,[.31,.3,.304],pearl,4,7);
 for(const s of [-1,1]){
   ball(s*.205,.408,1.276,[.069,.06,.057],C.gold,3,5);
   ball(s*.212,.409,1.321,[.034,.04,.031],ink,3,5);
   m.tri(face(s*.32,.57,1.13),face(s*.082,.43,1.34),face(s*.302,.458,1.255),slate);
 }
 scaleTube(face(0,.37,1.29),face(0,.31,1.53),.128,.071,deep,6);
 scaleTube(face(0,.31,1.53),face(0,.149,1.506),.077,.005,ink,5);
}
function renderIguana(m,q,pos,scale=1){
 // The animal's local +Z faces the direction of travel. Keep its feet at
 // branch level and swing diagonal limbs together as the body undulates.
 const phase=(q.phase||0)*3.4,yaw=q.yaw||0,cy=Math.cos(yaw),sy=Math.sin(yaw);
 const at=(x,y,z)=>[pos[0]-scale*(x*cy+z*sy),pos[1]+scale*y,pos[2]+scale*(z*cy-x*sy)];
 const close=!eye||distance(eye,pos)<36*scale;
 const lime=color("b6e64c"),leaf=color("79c947"),jade=color("237e58"),ink=color("152e2f");
 const gold=color("ffcf54"),amber=color("ed8338"),cream=color("faeea1");
 const sway=.065*Math.sin(phase),raise=.04*Math.cos(phase*.52),nose=-sway*1.6;
 // A continuous banded tail, trunk and blunt snout share their cross sections.
 const sides=close?6:4;
 let prev=null;
 function ring(x,y,z,w,h,col,body=false){
   const row=[];
   for(let i=0;i<sides;i++){
     const angle=i*TAU/sides;
     row.push(at(x+w*Math.sin(angle),y+h*Math.cos(angle),z))
   }
   if(prev)for(let i=0;i<sides;i++){
     const j=(i+1)%sides,dorsal=i===0||j===0;
     const c=!body?col:dorsal?col:(i===sides/2||j===sides/2)?cream:leaf;
     m.quad(prev[i],prev[j],row[j],row[i],c)
   }
   prev=row;
 }
 const count=close?9:7;
 for(let i=count;i>=0;i--){
   const t=i/count,r=.252-.233*t;
   const x=.69*t*Math.sin(2.97*t+phase*.57)+sway*(1-t);
   ring(x,.27-.16*t+.045*Math.sin(t*4.7),-.73-2.25*t,.9*r,r,i%2?jade:(i===0?leaf:gold));
 }
 ring(.8*sway,.335,-.43,.398,.324,leaf,true);
 ring(0,.37,-.04,.463,.365,lime,true);
 ring(-.6*sway,.398,.39,.406,.342,lime,true);
 ring(-sway,.458,.686,.293,.267,leaf,true);
 ring(nose,.55+raise,.886,.393,.355,lime,true);
 ring(nose,.56+raise,1.205,.354,.312,lime,true);
 ring(nose,.52+raise,1.513,.222,.172,leaf,true);
 for(let i=0;i<sides;i++)m.tri(prev[i],prev[(i+1)%sides],at(nose,.51+raise,1.55),i===0||i===sides-1?lime:cream);
 // Tall swept spines, with a warm broad base that is visible from above.
 for(let i=0;i<7;i++){
   const z=-.663+i*.223,y=[.505,.65,.71,.72,.72,.71,.735+raise*.4][i],x=-sway*z*1.45;
   const tip=at(x,y+.177+i*.038,z-.13),front=at(x,y+.01,z+.116),back=at(x,y-.03,z-.097);
   for(const s of [-1,1]){
     const foot=at(x+s*.101,y-.065,z);
     m.tri(front,tip,foot,gold);m.tri(back,foot,tip,amber)
   }
 }
 // The dewlap flexes slightly when the iguana lifts its head.
 const chin=at(nose,.36+raise,1.37),throat=at(nose*.55,.26,.46);
 const flap=at(nose+.035*Math.cos(phase),-.034+raise*.4,1.049);
 for(const s of [-1,1]){
   const jaw=at(nose+s*.16,.305+raise,.982);
   m.tri(chin,jaw,flap,gold);m.tri(jaw,throat,flap,amber);
   if(close){
     // Amber iris and dark pupil, angled slightly forward and upward.
     const center=at(nose+s*.408,.703+raise,1.213);
     let a,b;
     for(let i=0;i<=6;i++){
       const t=i*TAU/6,u=Math.sin(t),v=Math.cos(t);
       const edge=at(nose+s*(.314-.053*v-.046*u),.666+raise+.122*v,1.167+.121*u);
       const pupil=at(nose+s*(.388-.023*v-.022*u),.694+raise+.062*v,1.205+.059*u);
       if(i){m.quad(a,edge,pupil,b,gold);m.tri(center,b,pupil,ink)}
       a=edge;b=pupil
     }
     m.tri(at(nose+s*.409,.724+raise,1.18),at(nose+s*.41,.69+raise,1.191),at(nose+s*.411,.726+raise,1.213),cream);
     m.tri(at(nose+s*.356,.48+raise,1.22),at(nose+s*.231,.47+raise,1.514),at(nose+s*.355,.448+raise,1.22),jade)
   }
   for(const front of [-1,1]){
     const stride=front*s*Math.sin(phase),lift=Math.max(0,front*s*Math.cos(phase));
     const z=front*.49,elbowZ=z-.215*front+.109*stride;
     const x=s*(.79-.09*front),y=.033+.122*lift;
     const footZ=z+stride*.252;
     const top=at(s*.685,.396+.087*lift,elbowZ);
     const outer=at(s*.77,.235+.087*lift,elbowZ-.117*front);
     const inner=at(s*.517,.167+.087*lift,elbowZ+.154*front);
     const shoulder=at(s*.21,.351,z),foot=at(x,y,footZ);
     m.tri(shoulder,outer,top,lime);m.tri(shoulder,top,inner,leaf);m.tri(shoulder,inner,outer,jade);
     m.tri(foot,top,outer,leaf);m.tri(foot,inner,top,lime);m.tri(foot,outer,inner,jade);
     if(close)for(let j=-2;j<=2;j++){
       const toe=footZ+.046*j,reach=.235-.024*Math.abs(j);
       m.tri(at(x-.055*s,y+.033,toe-.047),at(x+.037*s,y+.034,toe+.036),
         at(x+s*reach,y-.04+.02*lift,footZ+.111*j+.137+.029*stride),j===0?cream:gold)
     }
   }
 }
}

function animal(m,q,origin=q.pos,scale=1){
 const T=oriented(origin,q.yaw||0),at=(x,y,z)=>T(x*scale,y*scale,z*scale),b=(x,y,z,s,c,lat=4,lon=7)=>m.ball(at(x,y,z),mul(s,scale),c,lat,lon,q.yaw||0),col=color(q.sp.color),dark=mul(col,.65),light=mul(col,1.17),k=q.key,step=Math.sin(q.phase*3.4)*.32;
 if(k==="ara"){b(0,0,0,[.55,.66,1],col);b(0,.56,.62,[.41,.45,.39],col);b(0,.52,.95,[.21,.25,.42],C.white);b(0,.44,1.2,[.18,.23,.24],C.bill);for(let s of [-1,1]){let f=Math.sin(worldTime*11+q.phase)*.9;m.quad(at(s*.25,.1,.38),at(s*2.65,f,-.08),at(s*2.25,f-.18,-.66),at(s*.3,0,-.6),color("285c9b"));m.tri(at(s*.25,.12,.15),at(s*1.7,f*.6,-.1),at(s*.48,.13,-.64),C.gold)}m.tube(at(0,0,-.6),at(0,-.12,-2.2),.23,.02,color("2a6198"),5);return}
 if(k==="igu")return renderIguana(m,q,origin,scale);
 if(k==="preg"){
   // A sloth hangs below its four feet. Its face tilts upward toward the canopy.
   const near=!eye||distance(origin,eye)<34,phase=q.phase||0,swing=Math.sin(phase*1.6),reach=Math.sin(phase*2.15);
   const fur=color("a37b4f"),shadow=color("654735"),cream=color("f1d39e"),mask=color("4b362d"),nose=color("211f1c");
   const seg=(a,b,r1,r2,c,n=4)=>m.tube(a,b,r1*scale,r2*scale,c,n);
   const dy=.05*Math.sin(phase*1.8),tilt=.09*swing;
   b(tilt,-.20+dy,-.15,[.61,.55,.985],fur,near?4:3,near?7:5);
   if(near)b(tilt,-.39+dy,-.27,[.53,.42,.76],shadow,3,6);
   // Lighter saddle visible when the player approaches from overhead.
   if(near)b(tilt,.24+dy,-.25,[.41,.15,.64],light,3,6);
   const hx=tilt+.13*Math.sin(phase),hy=.01+dy+.065*reach;
   b(hx,hy,.828,[.512,.469,.443],shadow,near?4:3,near?7:5);
   b(hx,hy+.093,1.005,[.468,.409,.355],cream,near?4:3,near?7:5);
   for(const s of [-1,1]){
     b(hx+s*.246,hy+.177,1.272,[.207,.125,.096],mask,3,6);
     if(near){
       b(hx+s*.166,hy+.194,1.35,[.065,.061,.053],nose,3,5);
       b(hx+s*.163-.014,hy+.221,1.388,[.019,.02,.017],C.white,2,4);
     }
     for(let j=0;j<2;j++){
       const z=j?.51:-.77,dz=(j?1:-1)*s*reach*.16;
       const root=at(tilt+s*.354,-.252+dy,z),elbow=at(tilt+s*(j?.801:.647),j?.052:.026,z+(j?.23:-.26)+dz);
       const wrist=at(s*.283,.815+dz*.34,z+(j?.545:-.05)+dz);
       seg(root,elbow,.207,.171,shadow,4);
       seg(elbow,wrist,.172,.109,fur,4);
       if(near&&j)for(let c=-1;c<=1;c++){
         const tip=at(s*.078,.901+dz*.28,z+(j?.545:-.05)+dz+c*.075);
         seg(wrist,tip,.047,.024,cream,3);
         seg(tip,at(s*.055,.786+dz*.28,z+(j?.528:-.05)+dz+c*.075),.028,.005,C.white,3);
       }
       else seg(wrist,at(s*.053,.857,z+(j?.51:-.05)+dz),.085,.018,cream,3);
     }
   }
   b(hx,hy+.11,1.368,[.121,.084,.069],nose,3,6);
   return;
 }
 if(k==="mac"){b(0,.47,0,[.53,.64,.8],dark);b(0,.95,.59,[.4,.4,.39],col);b(0,.96,.87,[.29,.28,.12],light);for(let s of [-1,1]){b(s*.37,.98,.59,[.13,.15,.15],col);m.tube(at(s*.37,.5,.4),at(s*.66,.03,.62+step*s),.15,.09,col,6);m.tube(at(s*.28,.39,-.52),at(s*.52,.02,-.59-step*s),.14,.09,dark,6)}m.tube(at(0,.52,-.58),at(0,.78,-1.5),.11,.09,dark,5);m.tube(at(0,.78,-1.5),at(.23,1.3,-1.84),.09,.04,dark,5);return}
 if(k==="qua"){b(0,.48,0,[.52,.58,.94],col);b(0,.54,.85,[.36,.4,.45],light);m.tube(at(0,.53,1.05),at(0,.38,1.56),.22,.07,dark,6);for(let i=0;i<5;i++)m.tube(at(0,.48+i*.29,-.65-i*.11),at(0,.48+(i+1)*.29,-.65-(i+1)*.11),.14-i*.012,.13-i*.012,i%2?dark:light,6);for(let s of [-1,1])for(let z of [-.52,.52])m.tube(at(s*.28,.38,z),at(s*.32,0,z+s*step),.13,.08,dark,6);return}
 b(0,.55,0,[.75,.65,1.0],dark);b(0,.43,.8,[.4,.37,.49],light);for(let i=0;i<20;i++){const a=i*2.399,px=Math.sin(a)*.7,pz=Math.cos(a)*.8,py=.52+Math.abs(Math.sin(i*1.51))*.55;m.tube(at(px*.8,py,pz),at(px*1.28,py+.34,pz*1.3),.065,.006,i%2?C.white:light,4)}for(let s of [-1,1])for(let z of [-.45,.45])m.tube(at(s*.38,.32,z),at(s*.42,0,z),.13,.08,dark,5);
}

let lastCamera=null;
function project(pos){const v=transform(viewproj,pos);if(v[3]<.01)return null;return [v[0]/v[3],v[1]/v[3],v[2]/v[3]]}
// The two screenspace openings have their own depth limits. A crown in
// front of the player or the selected animal fades, distant trees stay solid.
function activeAnimal(){
 if(!p||state==="home"||flightSchool||carry)return null;
 if(manualMode())return attack?.q||scout.mark||scout.near||null;
 return attack?.q||locked||previewPrey||readyPrey()||null
}
function facePoint(q){
 return q.key==="igu"?add(q.pos,[0,.79,0]):q.pos
}
function screenWindow(where,scale,minRadius,extent){
 if(!where)return [0,0,0,0];
 const v=transform(viewproj,where),z=v[3],w=cv.width,h=cv.height;
 if(z<=.15)return [0,0,0,0];
 return [(.5+.5*v[0]/z)*w/h,.5+.5*v[1]/z,z+extent,clamp(scale*viewproj[5]*.5/z,minRadius,.54)]
}
function openings(){
 const target=activeAnimal();
 const player=p&&state!=="home"&&camera!==1&&(!target||attack||distance(p.pos,target.pos)>=4.4)?screenWindow(p.pos,5.3,.155,1.8):[0,0,0,0];
 const dest=manualMode()&&state==="play"&&(trailTarget()||(carry?nest:mission.type==="gate"?gates[progress]:null));
 const subject=dest?screenWindow(dest,mission.type==="gate"?gateRadius()+2:8,.115,-3):target?screenWindow(facePoint(target),target.key==="igu"?5:3.9,.17,1.8):[0,0,0,0];
 return [player,subject]
}
function cameraUniforms(){
 const [a,b]=openings();
 gl.uniform2f(loc.windowSize,1/cv.height,cv.width/cv.height);
 gl.uniform4f(loc.clearBird,...a);gl.uniform4f(loc.clearTarget,...b);
}
// The Canvas renderer paints an entire tree at once. Test each subject
// against its projected silhouette, including the full trunk height.
function projectedTreeOpacity(holes,w,h,x,top,bottom,r,depth){
 let alpha=clamp((depth-4)/9,0,1);
 for(const [u,v,dist,size] of holes){
   if(!size||depth>dist+5)continue;
   const dy=Math.max(0,Math.min(top,bottom)-(1-v)*h,(1-v)*h-Math.max(top,bottom));
   const d=Math.hypot(x-u*h,dy);
   const atEdge=clamp((d-r-size*h)/(.09*h),0,1);
   alpha=Math.min(alpha,Math.max(atEdge,clamp((depth-dist)/5,0,1)));
 }
 return alpha
}

function pose(){
 if(manualMode())return flightCamera();
 const aspect=cv.clientWidth/Math.max(1,cv.clientHeight);
 const f=forward(p.yaw,p.pitch),level=forward(p.yaw,0),up=cross(right(p.yaw),f);
 const target=activeAnimal();
 const gap=target?distance(target.pos,p.pos):Infinity;
 const framed=target&&(attack||locked||gap<4||Math.abs(bearing(target.pos))<.09);
 const follow=framed?facePoint(target):add(p.pos,mul(f,focus?37:53));
 const near=framed?clamp((15-gap)/11,0,1):0;
 function lens(from,at,fov){
   if(framed){
    const span=target.key==="igu"?4.85:3.1;
    // Even a phone in portrait needs room for the whole animal and tail.
    fov=Math.max(fov,Math.min(1.64,2*Math.atan(span/(Math.min(aspect,1.6)*Math.max(1,distance(from,at))))));
   }
   // Leave the bottom third of a phone free for the next action and flight controls.
   if(framed&&aspect<1&&camera===0){
     const lift=distance(from,at)*Math.tan(.5*fov)*.104;
     at=add(at,mul(up,-lift))
   }
   return{eye:from,at,fov,aspect}
 }
 if(camera===2){
   const from=add(p.pos,add(mul(level,-13-(framed?clamp((gap-24)*.55,0,20):0)),[0,36,0]));
   const aim=framed&&gap>4?mixVec(follow,p.pos,aspect<1?.58:.45):focus||framed?follow:add(p.pos,mul(level,18));
   return lens(from,aim,framed?.99:focus?.81:1.23);
 }
 if(camera===1){
   let from=add(p.pos,add(mul(f,.76),mul(up,.44)));
   if(framed){
    // Back the lens out before the near plane intersects a moving animal.
    const back=Math.max(0,9.7-distance(from,follow));
    from=add(from,add(mul(f,-back),[0,back*.39,0]));
   }
   return lens(from,follow,focus?.59:framed?.76:1.12)
 }
 const back=(focus?16.4:13.4)*clamp(.94/aspect,1,1.96);
 let from=add(p.pos,add(mul(f,-back),mul(up,back*(framed?clamp(.11+2.85/Math.max(1,gap),.165,.39):.29))));
 if(near>0)from=add(from,mul(right(p.yaw),near*back*.34));
 from[1]=Math.max(height(from[0],from[2])+4,from[1]);
 return lens(from,follow,focus?.64:framed?.78:1.01)
}


// Local grip frame. The sternum is pinned. The neck, tail and limbs retain
// their own inertia. Rest changes the joints from suspended to supported.
function presa8(m,q,t,motion,opening=0,rest=0){
 const k=q.key,sloth=k==="preg",lizard=k==="igu",bird=k==="ara",
   coati=k==="qua",monkey=k==="mac",spiny=k==="our";
 const {sin,cos,sqrt,abs,max,min,PI}=Math;
 const a=clamp(motion,0,1),cut=clamp(opening,0,1.46),lay=clamp(rest,0,1);
 const tempo=sloth?6.1:lizard?13.7:bird?16:spiny?8.6:12.4;
 const u=t*tempo+.29*sin(3.2*t)+(q.phase||0)*.32;
 const flex=a*(.7+.3*sin(u*.52)),breath=flex*sin(u*.52);
 const [fur,dusk,shine,bib]=({
   preg:["9e7650","654735","bb945e","e8c695"],
   mac:["805132","3a2d27","a8794d","e4b37e"],
   igu:["7cb94c","2b744e","badf60","efe590"],
   ara:["d95039","962b24","f77d42","ffdd84"],
   qua:["b77742","532e24","d49d62","f3d8aa"],
   our:["6d4c3b","382821","9f805b","d0a977"]
 })[k].map(color);
 const [ink,light,bone,gold,cobalt,navy,pink]=["17191a","fffbea","e2d5a8","f7bf45","276caa","183554","aa5749"].map(color);
 const B=(p,s,c,n=4,w=7)=>m.ball(p,s,c,n,w);
 // Joining consecutive cross-sections keeps even a small toe continuous.
 function sweep(path,radii,cols,sides=6){
   let prev,across;
   for(let i=0;i<path.length;i++){
     const v=path[i],dir=norm(sub(path[min(i+1,path.length-1)],path[max(0,i-1)]));
     if(!i)across=abs(dir[2])<.82?[0,0,1]:[0,1,0];
     const up=norm(cross(dir,across));
     across=cross(up,dir);
     const rim=[],r=radii[i],c=cols[max(i-1,0)%cols.length];
     for(let j=0;j<sides;j++){
       let phi=j*2*PI/sides;
       rim.push(add(v,add(mul(up,cos(phi)*r),mul(across,sin(phi)*r))))
     }
     if(i)for(let j=0;j<sides;j++){
       const l=(j+1)%sides;
       m.quad(prev[j],prev[l],rim[l],rim[j],c)
     }
     if(i===path.length-1)for(let j=0;j<sides;j++)m.tri(v,rim[j],rim[(j+1)%sides],c);
     prev=rim
   }
 }
 // The outer surface and the inside of the cut share one set of edges.
 // Parameterize the ellipsoid from the point facing the adult's beak.
 const slices=16,depth=.33,high=(lizard?.306:spiny?.356:.332)+breath*.009;
 const tilt=.275,ct=cos(tilt),st=sin(tilt);
 const ring=(ra,offset=0,ragged=0)=>Array.from({length:slices},(_,j)=>{
   const phi=2*PI*j/slices;
   const radius=ra*(1+ragged*(.089*sin(7*phi)+.078*cos(5*phi)+.094*sin(3*phi)));
   const y=sin(phi)*sin(radius),z=cos(radius);
   return [.67*cos(phi)*sin(radius),high*(ct*y+st*z),depth*(ct*z-st*y)+offset]
 });
 let prev;
 const connect=(r,palette)=>{
   if(prev)for(let j=0;j<slices;j++){
     const i=(j+1)%slices;
     const y=(r[j][1]+prev[j][1])*.5;
     const c=palette?palette[j%palette.length]:y<-.185?bib:y<-.102?shine:y>.15&&spiny?dusk:y>.105&&lizard?shine:fur;
     m.quad(prev[j],prev[i],r[i],r[j],c)
   }
   prev=r
 };
 const cap=(v,c)=>{for(let i=0;i<slices;i++)m.tri(prev[i],prev[(i+1)%slices],v,c)};
 if(cut>0){
   const [wine,blood,raw,lip]=["510e19","94192a","c63635","ec7764"].map(color);
   connect(ring(.26*cut,-.082*cut,1));cap([0,.09,.317-.141*cut],wine);
   connect(ring(.366*cut,-.016*cut,1),[blood,wine,blood,raw]);
   connect(ring(.405*cut,.017*cut,1),[raw,lip,blood,raw]);
   connect(ring(.462*cut,.005*cut,1),[blood,raw,blood]);
   connect(ring(.507*cut,0,1),[wine,blood,wine,blood,raw]);
 }
 const start=cut>0?.507*cut:0;
 for(let n=1;n<=10;n++){
   connect(ring(start+(PI-start)*n/11));
   if(n===1&&!cut)cap([0,high*st,depth*ct],fur)
 }
 cap([0,-high*st,-depth*ct],fur);
 // A travelling wave runs down the tail as its free end falls.
 if(!sloth&&!bird){
   const points=[[-.505,.02,0]],radii=[lizard?.174:.116],colors=[];
   const count=12,seg=lizard?.112:monkey?.11:coati?.101:.082;
   for(let i=1;i<=count;i++){
     const f=i/count;
     const bend=.30+(.94-.78*lay)*f+(monkey?-2.25*f*f:spiny?-.75*f*f:0)+.68*flex*sin(u*.78-5.1*f);
     const yaw=.19+.44*flex*cos(u*.63-3*f)+.16*lay;
     const from=points[i-1];
     const pos=add(from,[-cos(bend)*cos(yaw)*seg,-sin(bend)*seg,sin(yaw)*cos(bend)*seg]);
     pos[1]=mix(pos[1],-.266+.28*Math.exp(-f*4),lay);
     points.push(pos);
     radii.push(lizard?.166-.151*f:coati?.115-.071*f*f:monkey?.077-.044*f:.084-.058*f);
     colors.push(lizard?(i%3===1?dusk:i%3===2?shine:fur):coati?(i%2?dusk:shine):monkey&&i>6?dusk:fur)
   }
   sweep(points,radii,colors,7)
 }
 if(lizard){
   for(let i=0;i<11;i++){
     const x=-.565+.106*i,h=.306*sqrt(1-(x/.67)**2);
     const peak=[x-.076,h+.071+i*.012,0];
     for(const s of [-1,1]){
       const mid=[x,h-.015,s*.058];
       m.tri([x-.07,h-.04,0],mid,peak,color("db7838"));
       m.tri([x+.07,h-.019,0],mid,peak,gold)
     }
   }
 }
 if(spiny){
   for(let i=0;i<72;i++){
     const phi=i*2.399963,ang=.25+1.14*i/72;
     const x=.622*cos(phi)*sin(ang),z=.31*sin(phi)*sin(ang),y=.325*cos(ang);
     if(z>.19&&abs(x)<.32&&y<.256)continue;
     const size=.72+.31*sin(i*1.74)+.26*flex*cos(u);
     const root=[x,y,z],ray=[(x*.27-.073)*size,.22*size,(z*.46)*size];
     const mid=add(root,mul(ray,.71)),tip=add(root,ray);
     const R=[x+.023,y-.034,z+.018],L=[x-.041,y-.011,z-.018],T=[x+.02,y-.03,z-.04];
     const s=add(mid,[.012,0,.011]),r=add(mid,[-.02,0,-.015]);
     m.quad(R,L,r,s,i%2?shine:bone);m.tri(s,r,tip,ink);m.tri(T,R,tip,dusk);m.tri(T,L,tip,dusk)
   }
 }
 // Limb lengths remain constant as the elbow and wrist swing. The two
 // sides are out of phase, including the web of toes on the iguana.
 for(const side of [-1,1])for(const front of [-1,1]){
   if(bird&&front>0)continue;
   const sign=front*side,step=u+sign*1.4+side*.37;
   const root=[front*(bird?.23:.368),-.099,.17*side];
   const long=sloth?1.22:monkey?1.14:lizard?.98:spiny?.78:bird?.82:.94;
   const width=sloth?.133:bird?.058:lizard?.072:monkey?.102:.109;
   const arm=front>0,spread=arm?1:-1;
   const swing=flex*(.67*sin(step)+.18*cos(2*step));
   const angle=(arm?.025:.20)+swing+side*.14;
   const lower=(arm?.51:-.52)+flex*.79*sin(step-.9);
   const A=.285*long,D=(arm?.34:.26)*long;
   const joint=add(root,[A*sin(angle),-A*cos(angle),side*(lizard?.25:.113)+.039*flex*sin(step)]);
   const paw=add(joint,[D*sin(lower),-D*cos(lower),side*(.012+.095*flex*cos(step))]);
   const push=arm?.07:-.08;
   joint[0]=mix(joint[0],root[0]+push,lay);
   joint[1]=mix(joint[1],-.20,lay);joint[2]=mix(joint[2],side*.376,lay);
   paw[0]=mix(paw[0],root[0]+spread*.257,lay);
   paw[1]=mix(paw[1],-.257,lay);paw[2]=mix(paw[2],side*.524,lay);
   const hand=add(paw,[.096*spread+.06*flex*cos(step),-.086+.078*lay,side*.028]);
   const c=bird?gold:lizard?shine:arm?fur:dusk;
   sweep([root,joint,paw,hand],[width,width*.86,width*.61,width*.49],[c,bird?gold:fur,lizard?dusk:bird?gold:dusk],6);
   for(let j=-1;j<=1;j++){
     if(sloth){
       const toe=add(hand,[0,.002,.026*j]);
       const mid=add(hand,[.075*spread,-.037+.03*lay,.063*j]);
       const hook=add(hand,[.046*spread,-.108+.065*lay,.07*j]);
       sweep([toe,mid,hook],[.024,.018,.003],[bone,light],4);
       continue
     }
     const v=add(hand,[.059*spread,-.049+.054*lay,.038*j]);
     const w=add(v,[.042*spread+.034*flex*sin(step),-.017+.02*lay,.032*j]);
     const col=lizard?gold:ink;
     const edge=add(hand,[0,-.008,j*.034]);
     m.quad(add(edge,[.019,0,.012]),add(edge,[-.017,.007,-.022]),add(v,[-.01,0,-.012]),add(v,[.011,0,.014]),col);
     m.tri(add(v,[-.01,0,-.012]),add(v,[.011,0,.014]),w,col)
   }
 }
 if(bird){
   for(const s of [-1,1]){
     // The near wing folds back, leaving the breast exposed.
     const wave=flex*sin(u+s*.21),lift=wave*.51;
     const shoulder=[.238,.19,s*.147],wrist=[-.26,.18+lift,s*(.31+.25*a)],
        tip=[-.62-.16*a,.04-.28*(1-lay)+lift*.93,s*(.41+.35*a)];
     const ridge=[-.11,.313+.11*a,s*.19];
     m.tri(shoulder,ridge,wrist,shine);m.tri(ridge,wrist,tip,fur);
     m.tri(shoulder,wrist,add(wrist,[.07,-.107+.094*lay,s*.06]),gold);
     const vane=d=>{
       const feather=[mix(wrist[0],tip[0],d),mix(wrist[1],tip[1],d),mix(wrist[2],tip[2],d)];
       const edge=add(feather,[-.33-.17*d,-.14-.19*d+.11*lay,s*(.037+.116*d)]);
       return [feather,add(mul(feather,.47),mul(edge,.53)),edge]
     };
     for(let j=0;j<8;j++){
       const f=j/8,g=(j+1)/8;
       const [L,A,F]=vane(f),[R,D,G]=vane(g);
       const end=add(mul(add(F,G),.5),[-.06,-.035,s*.017]);
       m.quad(L,R,D,A,j<3?gold:cobalt);
       m.quad(A,D,G,F,j%2?cobalt:navy);m.tri(F,G,end,navy)
     }
   }
   for(let j=-2;j<=2;j++){
     const tip=[-1.47+.097*abs(j),-.32+.097*lay+.24*breath,.101*j];
     m.tri([-.46,.05,.083*j-.081],[-.46,-.035,.083*j+.081],tip,j===0?fur:navy);
     m.tri([-.46,.05,.083*j-.081],[-.76,-.065,.098*j],tip,j===0?shine:cobalt)
   }
 }
 // Turn the head partly toward the lens. The throat remains at the
 // shoulder as the tip of the snout arcs and falls between movements.
 const yaw=(sloth?1.13:monkey?.8:bird?.36:coati?.34:.41)+.19*flex*sin(u*.66);
 const pitch=-.43+.38*lay+.275*a+.28*flex*sin(u*.84);
 const axis=[cos(yaw)*cos(pitch),sin(pitch),sin(yaw)*cos(pitch)];
 const up=[-cos(yaw)*sin(pitch),cos(pitch),-sin(yaw)*sin(pitch)];
 const side=[-sin(yaw),0,cos(yaw)];
 const neck=[.478,.058,0],center=[.708+.024*breath,.03+.256*sin(pitch),.046+.081*sin(yaw)];
 const face=(f,h=0,s=0)=>add(center,add(mul(axis,f),add(mul(up,h),mul(side,s))));
 const H=(f,h,s,r,c,n=4,w=7)=>B(face(f,h,s),r,c,n,w);
 const shut=1-a+a*Math.pow(max(0,cos(u*.33-1.31)),32);
 const gape=.032*a*max(0,sin(u*.84));
 sweep([neck,center],[.228,.165],[fur],7);
 const eye=(f,h,s,sz)=>{
   const pos=face(f,h,s);
   if(shut>.82){
     sweep([face(f-.012,h,s*.8),pos,face(f,h-.022,s*1.12)],[.01,.012,.003],[ink],3);return
   }
   const ht=sz*(1-.68*shut);
   B(pos,[sz,ht,sz],lizard||bird?gold:ink,4,6);
   if(lizard||bird)B(face(f+.008,h,s*1.09),[sz*.56,ht*.63,sz*.59],ink,3,6);
   H(f+.012,h+.011,s*1.13,[.009,.009,.009],light,3,4)
 };
 if(lizard){
   H(.005,0,0,[.266,.205,.223],shine,5,9);
   H(.205,-.04,0,[.19,.119,.156],fur);
   H(.199,-.115-gape,0,[.158,.058,.137],bib);
   const fan=face(.001,-.442-.048*breath+.104*lay,0);
   for(const s of [-1,1]){
     H(-.037,-.041,s*.204,[.085,.072,.039],bib);
     H(.092,.059,s*.16,[.099,.078,.067],dusk);
     eye(.126,.066,s*.212,.046);
     m.tri(face(.266,-.116,s*.04),face(-.045,-.086,s*.084),fan,gold);
     m.tri(face(-.045,-.086,s*.084),face(-.21,-.111,0),fan,color("eb8436"));
     sweep([face(.081,-.082,s*.187),face(.255,-.086,s*.141),face(.373,-.084,s*.058)],[.008,.011,.004],[dusk],3)
   }
 }else if(bird){
   H(0,.025,0,[.247,.248,.226],fur,5,9);
   for(const s of [-1,1]){
     H(.103,.016,s*.164,[.136,.132,.074],light);
     eye(.123,.051,s*.231,.036);
   }
   sweep([face(.154),face(.331,.013),face(.406,-.075),face(.35,-.208)],[.114,.112,.075,.005],[bone,ink,ink],7);
   H(.196,-.14-gape,0,[.107,.07,.088],navy);
 }else if(sloth||monkey){
   const R=sloth?.299:.255;
   H(0,.017,0,[R,R,R],dusk,6,10);
   H(.125,.022,0,[R*.86,R*.82,R*.84],bib,6,9);
   for(const s of [-1,1]){
     const y=sloth?.044:.066;
     H(.235,y,s*.123,[.071,.061,.099],sloth?dusk:shine);
     if(sloth)sweep([face(.253,.061,s*.104),face(.231,.018,s*.199),face(.149,-.045,s*.238)],[.056,.051,.021],[dusk],5);
     if(monkey){
       H(-.018,.023,s*.231,[.084,.088,.064],fur);H(.006,.023,s*.264,[.054,.059,.033],bib);
       sweep([face(-.042,.19,s*.117),face(.058,.24,s*.106),face(.138,.301,s*.135)],[.10,.064,.002],[dusk],5)
     }
     eye(sloth?.311:.299,y+.012,s*.108,.033);
   }
   H(.288,-.088,0,[.083,.082,.119],sloth?bib:shine);
   H(.354,-.045,0,[.044,.041,.067],ink);
   sweep([face(.361,-.108,-.068),face(.374,-.125-gape),face(.359,-.108,.067)],[.007,.013,.006],[gape>.015?pink:ink],3)
 }else{
   H(0,0,0,[.26,.236,.229],spiny?shine:fur,5,9);
   for(const s of [-1,1]){
     H(-.079,.154,s*.149,[.095,.122,.07],dusk);
     H(-.048,.156,s*.183,[.059,.081,.05],bib);
     H(.09,.022,s*.159,[.134,.08,.077],dusk);
     H(.121,.094,s*.178,[.095,.041,.049],bib);
     eye(.15,.047,s*.209,.033);
   }
   const nose=coati?.487:.313;
   sweep([face(.103,-.057),face(.209,-.049),face(nose,-.108)],[.166,.119,.046],[shine,bib],8);
   H(nose,-.102,0,[.069,.054,.065],ink);
   H(nose-.115,-.148-gape,0,[.121,.044,.089],dusk);
   if(spiny)for(let j=-1;j<=1;j+=2)H(.277,-.16,.03*j,[.029,.046,.023],bone,3,5);
 }
}

// The upper beak is the end effector. Head, shoulders and nape follow its
// local frame while the toes stay planted, even when the adult leans forward.
const penas8 = ["141a24","26313e","3b4958","596978","8f9ea6","b9c8cd","e2e8df","fff9df","ebb24b","b77733","353b44","77818a","ffdb72","111318","fffdf3","dcb679","dce1d2","f8efdc","bc8f51"].map(color);
function mae8(m,t,tip,gape,effort){aveNinho8(m,t,tip,gape,effort,false)}
function cria8(m,t,tip,gape,swallow){aveNinho8(m,t,tip,gape,swallow,true)}
function aveNinho8(m,t,tip,gape,action,young){
 const [black,ink,slate,ash,grey,silver,ivory,cream,gold,ochre,beak,gloss,iris,pupil,glint,straw,down,snow,buff]=penas8;
 const S=Math.sin,C=Math.cos,pi=Math.PI,dir=young?-1:1;
 const blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];
 const offset=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
 const dot=(c,r,col,n=3,k=6)=>m.ball(c,r,col,n,k);
 const breathe=S((young?5.7:3.25)*t+.45),straining=clamp(action,0,1);
 const lean=young?clamp((1.2-tip[0])*4,0,1):clamp((tip[0]+.15)/1.15,0,1);
 const low=young?0:clamp((1.18-tip[1])*.97,0,1);
 const pitch=young?.01+.2*lean+.07*S(4.7*t):-.14-.79*low+.52*lean+.024*S(3.1*t);
 const yaw=(young?.27:.32)+.051*S(2.9*t+1.28)+.08*low-.065*lean;
 const cp=C(pitch),sp=S(pitch),cy=C(yaw),sy=S(yaw),scale=young?.63:1;
 // Local head axes are bill, crown, cheek. The bill points slightly down
 // unless the begging chick tips its chin up.
 function H(x,y,z=0){
   x=(x-.625)*scale;y=(y+.196)*scale;z*=scale;
   const u=x*cp-y*sp;
   return [tip[0]+dir*(u*cy-z*sy),tip[1]+x*sp+y*cp,tip[2]+u*sy+z*cy]
 }
 // Each slice is a centre and two radii. Loft along the spine (or bill).
 function loft(T,slices,n,vertical,paint){
   let old;
   for(let j=0;j<slices.length;j++){
     const [x,y,z,rx,rz]=slices[j],row=[];
     for(let i=0;i<n;i++){
       const a=2*pi*i/n,u=C(a)*rx,v=S(a)*rz;
       row.push(vertical?T(x+u,y,z+v):T(x,y+u,z+v));
     }
     if(old)for(let i=0;i<n;i++){
       const k=(i+1)%n;
       m.quad(old[i],old[k],row[k],row[i],paint(j,i))
     }
     old=row
   }
 }
 // Closed, tapered segments also work for ankle scales and talons shorter
 // than the mesh's world-space twig threshold.
 function segment(a,b,r,u,col,n=5){
   const axis=norm(sub(b,a));
   const v=norm(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[0,0,1])),w=cross(axis,v);
   let first,prev;
   for(let i=0;i<=n;i++){
     let p;
     if(i===n)p=first;
     else{
       const d=2*pi*i/n,j=add(mul(v,C(d)),mul(w,S(d)));
       p=[add(a,mul(j,r)),add(b,mul(j,u))];if(!i)first=p
     }
     if(prev)m.quad(prev[0],prev[1],p[1],p[0],col);
     prev=p
   }
 }
 const neck=H(-.14,-.095);
 if(!young){
   // Haunches support the torso. The black breast band travels with the
   // shoulders as the back folds from vertical towards the nest.
   const flex=low+.35*lean;
   const hip=[-1.11,.29+.015*breathe,-.48],shoulder=[-.99+.7*lean+.2*low,1.085-.24*flex+.018*breathe,-.41+.1*low+.12*lean];
   const B=(u,y,z)=>offset(blend(hip,shoulder,y),u*(1-.26*lean),Math.min(0,y)*.46-u*(.62*lean+.21*low),z);
   const W=.012*breathe;
   loft(B,[[0,-.47,0,.1,.11],[0,-.16,0,.38,.34],[0,.18,0,.52+W,.468],[0,.58,0,.52+W,.48],[0,.67,0,.508,.48],[0,.93,0,.46,.435],[0,1.14,0,.35,.356],[0,1.23,0,.19,.18]],12,true,
     (j,i)=>j>=4?(i===0||i===11?ink:slate):i<3||i>=9?ivory:i===3||i===8?silver:ink);
   // Broad barred rectrices. The tips spread as the adult shifts weight.
   for(let i=-2;i<=2;i++){
     const s=i*.086,tipY=-.287+.21*lean+.18*low+.046*i;
     const tail=(u,a)=>[mix(-1.25,-2.08+Math.abs(i)*.036,a),mix(.48,tipY,a)+u*.95,mix(-.55+s,-.69+(s+u)*1.48,a)+u*.58];
     let l=tail(-.07,0),r=tail(.07,0);
     for(const [f,col] of [[.41,black],[.54,silver],[.78,ink],[.91,ivory],[1,black]]){
       const L=tail(-.07,f),R=tail(.07,f);m.quad(l,r,R,L,col);l=L;r=R
     }
   }
   // Fixed curved toes, striped feathered thighs and articulated hocks.
   for(const s of [-1,1]){
     const front=s>0,foot=front?[-.364,.24,.078]:[-.94,-.324,-.29];
     const knee=offset(hip,.16+.14*lean+(front?.12:0),.16-.048*low,s*.24);
     const hock=front?[-.79,.364+.032*straining,.104]:[-1.26,-.084,-.34];
     const root=offset(knee,-.18,.21,-s*.08);
     segment(root,knee,.202,.167,ivory,7);
     let p=knee;
     for(let k=1;k<=5;k++){
       const q=blend(knee,hock,k*.2);
       segment(p,q,.18-.017*k,.163-.017*k,k%2?ivory:ash,7);p=q
     }
     segment(hock,foot,.093,.065,gold,6);
     for(let i=0;i<3;i++){
       const a=.17+.21*i;
       segment(blend(hock,foot,a),blend(hock,foot,a+.05),.095-i*.007,.094-i*.007,ochre,5)
     }
     dot(foot,[.1,.075,.098],gold);
     for(let i=-1;i<3;i++){
       const back=i===2,x=back?-.15:.136-.05*Math.abs(i),z=back?.09:i*.115+.075;
       const a=offset(foot,x,.017,z),b=offset(a,back?-.061:.05,-.07,z*.32);
       const c=offset(b,back?.04:-.026,front?-.107:-.029,z*.27);
       segment(foot,a,.05,.042,gold);segment(a,b,.044,.031,black);segment(b,c,.031,.002,black)
     }
     // Folded wings. The wrist lifts with a tug and the primaries overlap
     // from the shoulder to the lower back like roof tiles.
     const lift=.035*S(3*t)+.061*straining;
     const wing=(u,v,w)=>offset(blend(shoulder,hip,Math.min(1,v)),u-.075-.13*v-(v>1?.36*(v-1):0),.028+lift-.083*v-.68*Math.max(0,v-1)-u*(.45*lean+.25*low),s*(.34+w));
     dot(wing(-.045,.26,.006),[.354,.366,.157],ink,4,8);
     for(let j=0;j<3;j++){
       const count=6-j;
       for(let i=0;i<count;i++){
         const a=i/(count-1),x=.266-.525*a,xEnd=x-.22+.17*(1-a)+.043*j;
         const y=.41-.215*j+.16*a,e=1.36-.385*j+.022*a;
         const w=.19+.038*j-.046*Math.abs(a-.45);
         const F=(d,v,z)=>wing(mix(x,xEnd,v)+d,mix(y,e,v),w-.135*v*v+z);
         const col=j===2?(i%2?ash:slate):j?(i%2?slate:ink):(i%2?black:ink);
         const a1=F(-.086,0,0),b1=F(.086,0,0),r=F(.066,.79,0),l=F(-.065,.79,0),end=F(-.022,1,0);
         m.quad(a1,b1,r,l,col);m.tri(l,r,end,j===0?black:col);m.tri(F(-.06,.17,.007),F(-.031,.31,.018),F(-.023,.84,.009),j===2?grey:ash)
       }
     }
   }
   // A soft swept neck joins the moving cranium to the broad dark collar.
   const start=offset(shoulder,.09,-.04,.015),mid=offset(blend(start,neck,.51),-.042,.083+.14*low,-.018);
   segment(start,mid,.39,.315,ink,10);segment(mid,neck,.314,.268,grey,10);
   dot(mid,[.323,.312,.315],ash,4,8);dot(neck,[.303,.257,.283],silver,4,8);
 }else{
   const lift=.016*breathe+.038*lean;
   const base=[1.56,-.091+lift,-.103];
   const body=offset(base,-.091*lean,.16*lean,0);
   for(const s of [-1,1]){
     const toe=[1.48,-.392,-.083+s*.139];
     for(let d=-1;d<=1;d++)segment(toe,offset(toe,-.158,-.006,d*.062),.037,.021,straw);
     dot(toe,[.095,.046,.071],straw)
   }
   dot(base,[.385,.349,.325],ivory,5,9);
   dot(body,[.354,.375,.316],snow,5,9);
   const mid=offset(blend(body,neck,.54),-.036,.031,0);
   segment(body,mid,.294,.206,down,8);segment(mid,neck,.22,.181,snow,8);
   dot(mid,[.229+.038*straining,.21,.218],snow,4,8);
   dot(neck,[.188,.211,.2],snow,4,8);
   for(let i=0;i<7;i++){
     const a=i*2.39996;
     dot(offset(body,.27*C(a),.24*S(a),.151),[.102,.094,.091],i%2?snow:down,2,5)
   }
   // A short wing flutter follows each begging call.
   for(const s of [-1,1]){
     const flap=(.5+.5*S(t*17))*gape;
     const root=offset(body,-.012,.083,.235*s),wrist=offset(root,.19,-.103+.185*flap,s*(.051+.07*flap));
     dot(root,[.162,.158,.083],down,3,7);
     for(let i=0;i<4;i++){
       const end=offset(wrist,.222-i*.04,-.07-i*.047+.175*flap,-s*.077);
       segment(offset(root,.028,.067-i*.055,0),end,.071,.024,i%2?ivory:silver,5)
     }
   }
 }
 // Raptor face. The bill and orbital ridge rotate in unison. A secondary
 // blink is faster than the main lid to avoid a fixed stare.
 const shell=young?snow:silver,halo=young?down:grey;
 loft(H,[[-.35,.004,0,.081,.08],[-.263,.011,0,.245,.249],[-.106,0,0,.33,.323],[.055,.012,0,.356,.35],[.21,.022,0,.31,.316],[.321,.018,0,.196,.234],[.374,.002,0,.108,.141],[.38,0,0,0,0]],12,false,
    (j,i)=>i>=4&&i<=7?young?glint:ivory:j<3||i===0||i===11?halo:shell);
 const blink=Math.pow(Math.max(0,C((young?3.5:2.43)*t+(young?1.62:1.03))),109);
 for(const s of [-1,1]){
   if(!young){
     // Two pointed crest fans, not a single plume.
     for(let i=0;i<4;i++){
       const a=H(-.17,.174,s*(.026+i*.06)),b=H(.051,.21,s*(.092+i*.061));
       const flutter=.023*S(6*t+i*.66)+.045*straining;
       const y=.651-i*.066+flutter,z=s*(.138+i*.066);
       const r=H(-.115-i*.068,y-.07,z),l=H(-.276-i*.06,y-.126,z);
       const end=H(-.249-i*.076,y,z+.024*s);
       m.quad(a,b,r,l,i%2?ash:slate);m.tri(l,r,end,i%2?ink:slate);
       m.tri(a,H(-.164,.222,s*(.064+i*.062)),end,grey)
     }
     for(let j=0;j<4;j++)m.tri(H(.121-j*.057,.024-j*.024,s*.317),H(.21-j*.049,-.104-j*.021,s*.271),H(-.124-j*.07,-.171-j*.034,s*.317),j%2?silver:grey);
   }else for(let i=0;i<5;i++){
     const a=.44+i*.61;
     const root=H(.256*C(a),.267*S(a),s*.116);
     dot(root,[.063,.061,.059],i%2?glint:snow,2,5)
   }
   const ey=.096,ex=.221,wide=(young?.115:.09)*scale,open=1-.93*blink;
   const orb=(x,y,z,r,h,col)=>dot(H(x,y,s*z),[r*wide,wide*h,wide*r],col,3,7);
   orb(ex,ey,.259,1.27,1.11-.95*blink,young?buff:ink);
   if(blink<.86){
     orb(ex+.013,ey,young?.277:.288,1.05,.975*open,young?beak:iris);
     orb(ex+.021,ey,young?.318:.339,young?.85:.53,(young?.83:.53)*open,pupil);
     orb(ex+.033,ey+.019,young?.395:.377,.176,.169*open,glint)
   }
   if(!young){
     m.tri(H(.067,.243,s*.302),H(.334,.13,s*.212),H(.238,.133,s*.368),slate);
     m.tri(H(-.012,.236,s*.269),H(.238,.133,s*.368),H(.134,.202,s*.347),grey)
   }
 }
 // Sculpted tomium, hooked upper mandible and an independently hinged jaw.
 const gap=clamp(gape,0,1),open=gap*(young?.263:.194);
 loft(H,[[.265,-.016,0,.114,.152],[.367,.003,0,.142,.13],[.493,.004,0,.107,.105],[.581,-.022,0,.074,.077],[.632,-.085,0,.047,.047],[.625,-.196,0,0,0]],8,false,
   (j,i)=>j===1?(young?straw:gloss):i<2||i>=6?beak:black);
 loft(H,[[.306,-.113,0,.044,.119],[.412,-.135-open*.4,0,.042,.105],[.55,-.136-open*.89,0,.028,.049],[.59,-.128-open,0,0,0]],6,false,
   (j,i)=>gap>.18&&(i===0||i===5)?straw:j<2?gloss:beak);
 for(const s of [-1,1]){
   dot(H(.396,.058,.119*s),[.029*scale,.017*scale,.017*scale],black,2,5);
   m.tri(H(.227,-.075,s*.234),H(.35,-.078,s*.15),H(.437,-.113-open*.38,s*.101),young?gold:straw)
 }
}

// All moving parts share the bird's bank and shoulder transform. The last
// rotation is pendular about the talons rather than about the prey's centre.
const handInk8=["f4c350","bd7326","ecac36","ffc964","313237","14191e","f1ede3","839199","751021","ad1021","da2a2a","e5574a"].map(color);
function localMesh8(m,T){
 const view=Object.create(Mesh.prototype);
 const cache=new WeakMap();
 const point=a=>{let v=cache.get(a);if(!v){v=T(a[0],a[1],a[2]);cache.set(a,v)}return v};
 view.tri=(a,b,c,ink)=>m.tri(point(a),point(b),point(c),ink);
 return view
}
function grip8(m,T,scale,load){
 const {q,t,graphic}=load,cine=!!cinema8;
 const [gold,amber,warm,light,grey,black,white,ash,stain,blood,red,gleam]=handInk8;
 const close=smooth8(.16,.57,t),open=1-close,force=Math.exp(-.24*Math.max(0,t-.62));
 const rattle=force*close*(.64+.36*Math.sin(7.1*t)),lean=cine?0:p.bank;
 const sway=.13*Math.sin(t*4.3)*rattle+.11*Math.sin(t*2.4)+.14*lean;
 const y=-1.39+.06*Math.sin(t*7)*rattle,z=.39+.065*Math.sin(t*4.9)*close;
 const grow=.11*Math.sin(t*4.5)*Math.exp(-.52*t);
 const model=localMesh8(m,T);
 const baseY=y-1.07*(1-smooth8(0,.48,t));
 const roll=close*(.102*Math.sin(5.8*t)*force-.12*lean);
 const sn=Math.sin(roll),cs=Math.cos(roll);
 const hp=(x,dy,dz)=>[x*cs-dy*sn+sway*.26,baseY+dy*cs+x*sn,z+dz+dy*sway];
 presa8(localMesh8(model,hp),q,t,force*(1-smooth8(5.2,9.8,t)));
 for(const d of [-1,1]){
   const x=d*(.29+open*.12)+sway*.26;
   const hip=[d*.206,-.14,-.08],knee=[d*.27,-.57,.023+grow],ankle=[x,y+.405+open*.02+x*sn,z-.012];
   model.tube(hip,knee,.19,.13,white,7);
   for(let j=0;j<3;j++){
      const pos=mixVec(hip,knee,.35+.23*j);
      model.ball(pos,[.17-j*.012,.1,.166-j*.012],j===1?ash:white,3,7)
   }
   model.tube(knee,ankle,.107,.09,warm,7);
   model.ball(ankle,[.13,.112,.13],gold,4,7);
   if(cine)for(let j=1;j<5;j++){
     const center=mixVec(knee,ankle,j/5);
     model.ball(add(center,[0,.007,.079]),[.067,.019,.025],j%2?amber:light,3,6)
   }
   for(const f of [-1,0,1,2]){
     const back=f===2,l=back?-1:1,i=back?0:f;
     const X=x+i*(.135+open*.067),stride=1-.12*Math.abs(i);
     const baseY=ankle[1];
     const bend=[X,baseY-.08+open*.04,z+l*(.255+.09*open)*stride];
     const tip=[X+.02*i,baseY-.264+open*.125,z+l*(.343+.204*open)*stride];
     const hook=[tip[0],tip[1]-.129,z+l*(.336+.288*open)*stride];
     const end=[X-.018*i,tip[1]-.259+.032*open,z+l*(.204+.404*open)*stride];
     model.tube(ankle,bend,.066,.06,warm,6);
     model.tube(bend,tip,.061,.044,gold,6);
     model.tube(tip,hook,.049,.031,grey,5);
     model.tube(hook,end,.033,.002,black,5);
     if(cine)model.ball(bend,[.069,.056,.064],light,3,6);
     if(!graphic||!close||back||i!==0||t<.46)continue;
     const wet=smooth8(.48,.82,t);
     if(wet>0){
       model.ball(hp(x,.067,.298),[.075*wet,.112*wet,.036],stain,4,7);
       model.tube(hp(x,.094,.318),hp(x-.03,-.17*wet,.314),.03*wet,.014*wet,blood,5);
       const a=hp(x-.03,-.09,.32),b=hp(x+.006,-.275,.228);
       model.tube(a,b,.026*wet,.022*wet,red,5);
       const k=(t-.46+(d===1?.23:0))%.63;
       if(t<3.85){
          const drop=add(b,[.045*Math.sin(t*7)*k,-6.2*k*k,-.46*k]);
          const size=(1-smooth8(.48,.61,k))*.032*wet;
          if(size>.004)model.ball(drop,[size,size*(1+k*3),size],blood,3,6)
       }
     }
   }
 }
}
function catch8(m,c){
 const t=c.t,a=1-smooth8(0,.48,t),b=smooth8(.42,.93,t);
 const origin=[.037*Math.sin(5*t)*b,1.39+1.07*a+.035*Math.sin(t*6),-.39];
 harpy(m,origin,-.055-.11*Math.cos(t*1.65),-.025-.038*Math.sin(t*3.9),true,true,1,true,c);
 if(c.q.key!=="ara"&&t<1.93){
   const perch=-.54-3.8*Math.pow(Math.max(0,t-.43),1.6);
   m.tube([-8,perch-.30,-.24],[8,perch+.34,-.22],.29,.17,color("745038"),8);
   m.tube([-1.8,perch-.05,-.26],[-2.2,perch+.97,-.45],.14,.043,color("694534"),6);
   for(let i=0;i<6;i++)leaf8(m,[-1.98,perch+.63,-.32],i*1.13,.4+.15*Math.cos(i),i)
 }
}

const forest8=["174839","37653b","619036","98bc53","38714d","8db894","b5cf97","456e5e","153932","b7b561","ecc16a","efdd97","badcce","476f5b","fae6a7","fff2c7"].map(color);
const wood8=["241c18","443121","694329","876048","bf9460","98704b","63523a","a38651","dab471","30221b"].map(color);
function leaf8(m,base,a,L,i){
 const dx=Math.cos(a)*L,dy=Math.sin(a)*L;
 const pt=(u,v,w)=>add(base,[dx*u-dy*v,dy*u+dx*v,L*w]);
 const end=pt(1,0,.08),axis=pt(.45,0,.13);
 for(const s of [-1,1]){
    const side=pt(.34,s*.184,.05*s),edge=pt(.72,s*.13,0);
    const shade=forest8[(i+(s>0?1:0))%4];
    m.tri(base,side,axis,shade);m.quad(axis,side,edge,end,shade)
 }
}
function forestScene8(m,flight,t){
 const rnd=rng(8206),rise=flight?smooth8(.4,3.6,t):0;
 const back=flight?13:7;
 m.quad([-50,-60,-26],[50,-60,-26],[50,-3,-26],[-50,-3,-26],forest8[0]);
 const sun=[4.6,6-2*rise,-16];
 m.ball(sun,[2,2,.06],forest8[15],3,16);
 // Receding rows of crowns leave the subject against a brighter clearing.
 for(let j=0;j<3;j++){
   const z=-21+5.7*j,size=6.9-1.27*j;
   for(let i=-4;i<=4;i++){
     const x=(i+.34*rnd())*(size*1.42),h=rnd()*2+1.65-j*2.14-rise*back*.42;
     const tint=forest8[j===0?6:j===1?5:7];
     m.ball([x,h-size,z],[size*1.51,size*1.47,size*.6],tint,4,8);
     if(i>=-2&&i<=2)for(let k=0;k<4;k++){
       const X=x+size*.51*(k-1.5),Y=h+size*(.13+.23*Math.sin(k*2+i));
       m.ball([X,Y,z-1.6],[size*.64,size*.47,size*.41],mul(tint,.92+.08*Math.cos(i+k)),3,8)
     }
     if(j>0)m.tube([x-1,-17,z],[x,h+2.3,z],.81,.26,forest8[7],5)
   }
 }
 for(let s of [-1,1]){
   let y=-rise*6;
   const lower=[s*5.4,-12+y,-5.5],fork=[s*5.9,4.4+y,-5.4];
   m.tube(lower,fork,1.1,.64,forest8[8],6);
   m.tube(fork,[s*8.1,14+y,-6],.68,.28,forest8[8],5);
   m.tube([s*5.8,1+y,-5.5],[s*3.17,5.46+y,-5.4],.48,.14,forest8[8],5);
   for(let i=0;i<4;i++){
     const base=[s*(2.4+rnd()*2),4+y+i*.88,-5.2+rnd()];
     m.ball(base,[1.62,1.3,1],forest8[1+i%4],3,6)
   }
   for(let i=0;i<5;i++){
     const origin=[s*(2.75+rnd()*2),-1.1-i*.58+y*.22,-1.43+rnd()*1.1];
     for(let j=0;j<5;j++)leaf8(m,origin,j*.65+.05*Math.sin(t+i),.83+rnd()*.95,j)
   }
 }
 for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      const x=s*(3.41+.71*j),y=4.6+.84*Math.sin(j)-rise*3.5;
      const base=[x,y,-2.9];
      m.tube([x+s*.91,y+2,-3.5],base,.19,.062,forest8[0],5);
      for(let i=0;i<8;i++)leaf8(m,base,i*.77+.023*Math.sin(1.9*t+j),.81+.38*Math.sin(i+j*4),i+1)
    }
 }
 for(let i=0;i<22;i++){
    const x=rnd()*13-6,y=rnd()*10-3,z=-4.5+rnd()*3,r=.012+rnd()*.027;
    m.tri([x,y-rise*3,z],[x+r,y+2*r-rise*3,z],[x+2*r,y-rise*3,z],forest8[14])
 }
}
function roost8(m,nestScene,t){
 const rnd=rng(71);
 if(nestScene){
    m.tube([-.67,-8,-.36],[-.19,-1,-.31],.88,.53,wood8[1],9);
    for(const s of [-1,1]){
      m.tube([-.36,-3.38,-.34],[s*2.48,-.9,-.24],.48,.25,wood8[2],7);
      m.tube([s*1.54,-1.81,-.21],[s*4.45,-1.51,-.32],.26,.11,wood8[2],6);
      for(let j=0;j<7;j++){
        leaf8(m,[s*2.07,-1.8,-.1],j*.78,.78+.26*Math.sin(j),j);
        leaf8(m,[s*.84,-1.96,.09],j*.89,.74+.26*Math.cos(j),j)
      }
    }
    m.ball([0,-.967,0],[2.88,.57,1.69],wood8[1],5,18);
    // Branches in the wall run across each other, never around the actors.
    for(let i=0;i<67;i++){
      let angle=2.39996*i,r=1.94+rnd()*.94,w=.035+rnd()*.052;
      const pt=a=>[r*Math.cos(a),-.56+Math.max(0,-Math.sin(a))*.51-(2.94-r)*.31,.68*r*Math.sin(a)];
      const center=pt(angle);
      m.tube(pt(angle-.51),center,w*.72,w,wood8[2+i%6],4);
      m.tube(center,pt(angle+.43),w,w*.32,wood8[2+i%5],4);
      if(i%6===0)leaf8(m,center,angle,.33+rnd()*.47,i)
    }
    // Broken twigs around the near lip make the woven wall visible from above.
    for(let i=0;i<46;i++){
       const a=.07+i*.066,r=2.52+.15*Math.cos(i*2.4);
       const branch=u=>[r*Math.cos(a+u),-.57-.14*Math.cos(i*2.77)+u*.28,1.71*Math.sin(a+u)];
       m.tube(branch(-.15),branch(.21),.057,.027,wood8[2+i%7],4)
    }
    for(let i=0;i<60;i++){
      const u=rnd()*TAU,r=.68+rnd()*.9;
      const x=r*Math.cos(u),z=r*Math.sin(u)*.68,y=-.397-.09*r*r;
      m.tube([x-.37,y,z-.08],[x+.38,y+.03,z+.16],.018,.025,wood8[3+i%6],4)
    }
 }else{
   m.tube([-5.7,-1.56,.02],[5.7,-1.05,-.25],.999,.756,wood8[2],12);
   m.tube([-2.7,-.96,-.1],[-3.63,1.24,-.4],.37,.13,wood8[1],7);
   for(let i=0;i<32;i++){
     const x=-3.6+7*rnd(),a=rnd()*1.6,y=-1.29+x*.045+.87*Math.cos(a),z=-.1+.87*Math.sin(a);
     m.tube([x,y,z],[x+.67*rnd(),y+.06,z],.025,.045,wood8[1+i%4],4)
   }
 }
 for(const side of [-1,1])for(let j=0;j<7;j++){
   const H=side*(2.62+.17*rnd()),a=2.1+j*.55;
   leaf8(m,[H,-.6,1.45],a+.049*Math.sin(t+j),.6+rnd()*.98,j)
 }
 for(const [x,w,z] of [[-.98,.79,-.16],[0,.81,.06],[1.5,.425,-.08]]){
   if(x>1&&!nestScene)continue;
   m.ball([x,-.424,z],[w,.044,.35],wood8[0],3,12)
 }
}
function shoot8(m,ratio){
 const c=cinema8,t=c.t,flight=c.kind==="catch",u=t/c.duration;
 const calm=reduceBank?.matches;
 const sky=worldWeather==="chuva"&&!c.demo?color("bcd7d8"):color("ffedbc");
 const lift=flight?smooth8(.15,1.12,t):0;
 const glide=calm?0:1;
 const aim=flight?[0,.51+.34*(1-lift),0]:[c.feeding?0:-.31,.70,0];
 let span=flight?Math.max(3.93+(1-lift)*.72+u*.76,4.28*ratio):Math.max(c.feeding?4.53:4.21,3.69*ratio);
 if(!flight){
   const real=u*(c.feeding?8.35:5.8),phase=c.feeding&&real>3.96?real-3.96:real;
   const focusPull=smooth8(.09,1.07,phase)*(1-smooth8(1.98,2.82,phase))*glide;
   span*=1-focusPull*.217;
   aim[0]=mix(aim[0],-.09,focusPull);aim[1]-=.34*focusPull;
 }
 const dist=flight?7.46:7.18,y=flight?-.21+.72*u:1.94;
 const sweep=glide*(flight?-1.96+3.49*smooth8(0,1,u):-.84+1.48*u);
 const view=add(aim,[sweep,y,Math.sqrt(dist*dist-y*y-sweep*sweep)]);
 const fov=2*Math.atan(span/(2*ratio*dist));
 if(flight){forestScene8(m,true,t);catch8(m,c)}
 else{
   // Reuse the stationary nest, trunk and canopy throughout the feeding shot.
   if(!c.environment){
      const set=new Mesh();forestScene8(set,false,0);roost8(set,c.feeding,0);
      c.environment=set.a
   }
   m.a=c.environment.slice();
   meal8(m,c)
 }
 return {eye:view,at:aim,fov,sky}
}

const flesh8=["510c18","861424","ac1625","e53535","ee7b72","e3a692","902531","b83a45","6d182e","d46c69","f0aa9a","b28151","ffce94"].map(color);
// A single continuous path drives both mandibles, the bit being pulled,
// the transfer point and the chick's swallowing motion.
function meal8(m,c){
 const feeding=c.feeding,u=c.t/c.duration,t=u*(feeding?8.35:5.8);
 const second=t>3.96&&feeding,cycle=second?t-3.96:t;
 const S=(a,b)=>smooth8(a,b,cycle),pulse=(a,b,d,e)=>S(a,b)*(1-S(d,e));
 const dip=pulse(.28,.95,1.13,2.02),strain=pulse(.98,1.51,1.86,2.12);
 const nip=pulse(1.12,1.29,1.32,1.49);
 const bend=feeding?pulse(1.99,2.95,3.16,3.55):0;
 const offer=feeding?pulse(2.05,2.88,3.19,3.64):0;
 const swallow=feeding?pulse(3.14,3.37,3.58,3.92):pulse(2.61,2.82,3.34,3.77);
 const yRest=1.23+.055*Math.cos(3*t);
 const idle=[-.225+.043*Math.sin(3*t),yRest,.167];
 let bill=mixVec(idle,[second?.13:-.035,.126,.402],dip);
 bill[0]-=nip*.09+.11*strain;
 bill[1]+=.101*nip+.056*Math.sin(t*38)*strain;
 bill[2]+=.15*strain;
 if(feeding){
   bill=mixVec(bill,[.981,.525,.27],bend);
   bill[1]+=Math.sin(bend*PI)*.104
 }else{
   bill[1]+=.32*swallow;
   bill[0]-=.085*swallow
 }
 const mouth=mixVec([1.217,.26+.053*Math.sin(7*t),.229],[1.046,.55,.241],offer);
 mouth[1]+=.102*swallow;
 const jaw=pulse(.55,.87,1.02,1.16)+pulse(2.88,3.09,3.24,3.4)+(!feeding?pulse(2.3,2.55,2.82,2.97):0);
 const beg=pulse(2.04,2.45,3.08,3.28)+.3*pulse(.07,.29,.43,.61);
 const cut=c.graphic?smooth8(1.02,1.73,t):0;
 const tear=cut*(1+.16*strain+.19*(feeding?smooth8(5,5.82,t):smooth8(1.42,2.24,t)));
 // The shoulders and the pinned flank follow the pull until the tissue parts.
 const pull=strain*(1-S(1.58,1.94));
 const shift=[-.022*pull,.047*pull-.045,0];
 const body=localMesh8(m,(x,y,z)=>[x+shift[0],y+shift[1]+.035*pull*x,z]);
 presa8(body,c.q,t,0,tear,1);
 mae8(m,t,bill,jaw,strain);
 if(feeding)cria8(m,t,mouth,beg,swallow);
 if(cut>.001)viscera8(m,shift,bill,t,cycle,cut,strain);
 const take=S(1.07,1.55),handoff=feeding?S(2.89,3.18):S(2.42,2.77);
 const consume=feeding?S(3.13,3.48):S(2.67,3.04);
 const size=take*(1-consume);
 if(size>.005){
   const food=c.graphic?flesh8[2]:flesh8[11],highlight=c.graphic?flesh8[4]:flesh8[12];
   const receiver=feeding?add(mouth,[.032+consume*.18,-.032,-.016]):add(bill,[-.23,.034,-.089]);
   const from=add(bill,[-.026,-.006,.011]);
   const piece=mixVec(from,receiver,handoff);
   m.ball(piece,mul([.094,.057,.086],size),food,4,8);
   const sag=size*(.211-(feeding?.072:.026)*handoff);
   const bottom=add(piece,[.06*size*Math.sin(cycle*10),-sag,.04]);
   const mid=add(mixVec(piece,bottom,.55),[-.036,.009,.023]);
   m.tube(piece,mid,.082*size,.071*size,food,7);
   m.tube(mid,bottom,.07*size,.037*size,c.graphic?flesh8[7]:flesh8[12],7);
   m.tube(add(piece,[0,0,.063*size]),add(mid,[0,0,.058*size]),.017*size,.008*size,highlight,4)
 }
 if(cut>.05){
    m.ball(add(bill,[0,.027,0]),mul([.033,.047,.034],cut),flesh8[1],3,6);
    if(feeding&&(second||t>3.15))m.ball(add(mouth,[0,.01,.003]),[.023,.021,.025],flesh8[2],3,6)
 }
}
function viscera8(m,shift,bill,t,cycle,cut,strain){
 const [dark,venous,red,bright,rose,cream,liver,pink,burgundy,loop,light]=flesh8;
 const wound=add(shift,[0,.087,.34]);
 const line=(a,b,r,s,col)=>m.tube(a,b,r,s,col,5);
 const wet=(v,x,y,z,c)=>m.ball(v,[x,y,z],c,3,7);
 const timeSince=t-1.02,spill=smooth8(1.52,2.35,t),stretch=smooth8(1.11,1.81,cycle);
 // Dark cavity, lobes and the two layers of the opening.
 wet(wound,.238*cut,.102*cut,.042,dark);
 wet(add(wound,[-.093,.025,.035]),.128*cut,.071*cut,.077,burgundy);
 wet(add(wound,[.11,.008,.023]),.094*cut,.088*cut,.064,liver);
 for(let j=0;j<4;j++){
    const x=(j-1.64)*.111,dx=Math.sin(j*47)*.04;
    const v=add(wound,[x,.045,.045]);
    const l=Math.min([.79,.98,.93,.85][j],timeSince*(1.13+j*.37));
    const end=add(v,[dx*l,-.475*l,.036]);
    const mid=add(mixVec(v,end,.47),[-dx*.63,0,.011]);
    line(v,mid,.04*cut,.024*cut,venous);line(mid,end,.026*cut,.01*cut,red);
    if(l>.87){
      const dt=(t+j*.203)%.61;
      const drop=add(end,[.006,-dt*dt*4,.058*dt]);
      if(drop[1]>-.448)wet(drop,.018,.041,.018,bright);
      wet([x+dx,-.407,.51+.035*Math.sin(j)],(.203+.033*j)*spill,.038,.233*spill,j%2?venous:dark)
    }
 }
 // Successive loops slip over the edge of the wound and settle under gravity.
 for(let j=0;j<3;j++){
    const emerge=smooth8(1.45+j*.24,2.26+j*.28,t);
    if(emerge<=.001)continue;
    let prev;
    for(let i=0;i<=16;i++){
      const r=i/16,a=PI*r,s=Math.sin(a),sag=emerge*[.312,.441,.259][j];
      const v=add(wound,[(j-1)*.123-.066*Math.cos(a)+s*(.081*Math.sin(2*a+j)+.095*Math.sin(8*t-j)*(1-emerge)+.058*Math.cos(5*a+j)+.043*Math.sin(t*3+j)),
         -.013-s*sag+.048*Math.sin(3*a+j)*emerge+.03*s*strain,
         .051+s*(.177+.083*j)*emerge+.078*Math.sin(a*2+1.2*j)]);
      if(prev){
         line(prev,v,.039*emerge,.041*emerge,j===1?pink:loop);
         line(add(prev,[.006,.009,.033*emerge]),add(v,[.006,.009,.033*emerge]),.009*emerge,.008*emerge,j===1?rose:light)
      }
      prev=v
    }
 }
 if(cycle>1.02&&cycle<1.95){
    const start=add(wound,[cycle===t?-.032:.115,.029,.075]);
    const top=add(bill,[-.035,-.056,.03]);
    const shrink=1-smooth8(1.73,1.94,cycle);
    const strength=cut*shrink*smooth8(1.02,1.16,cycle);
    for(let s of [-1,1]){
      const a=add(start,[s*.109,0,.016]),b=add(top,[.02*s,0,.01]);
      const bend=add(mixVec(a,b,.49),[.028*Math.sin(t*18),-.092*stretch,.045]);
      line(a,bend,.082*strength,.033*strength,s<0?red:pink);
      if(strength>.08){
        const flap=add(mixVec(a,bend,.4),[s*.064*strength,.01,.045*strength]);
        m.tri(a,flap,bend,s<0?bright:venous);
        m.tri(a,add(a,[.1*s,0,0]),flap,s<0?liver:rose)
      }
      line(bend,b,.032*strength,.048*strength,s<0?bright:liver)
    }
 }
 // Once it separates, the drips follow ballistic arcs, never the beak.
 const d=cycle-1.83;
 if(d>0&&d<.7)for(let j=0;j<11;j++){
   const v=[-.235+Math.sin(j*12.1)*1.02*d,.79+(.51+Math.sin(j)*.8)*d-5.9*d*d,.455+.6*d*Math.cos(3*j)];
   const radius=.009+.011*(j%3);
   if(v[1]>-.39)wet(v,radius,radius*1.56,radius,j%2?red:bright)
 }
}

function render(){
 const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),dpr=Math.min(window.devicePixelRatio||1,gpu?1.45:1.12,Math.sqrt(2200000/(w*h)));
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 gl.viewport(0,0,cv.width,cv.height);const isHome=state==="home";
 let sky=worldWeather==="chuva"?color("9aabac"):worldWeather==="tarde"?color("e5bd91"):worldWeather==="fogo"?color("b9b8a0"):color("b8dfdc"),fog=sky,at,fov=PI/3.05;
 const m=new Mesh();
 if(cinema8){
  const camera8=shoot8(m,w/h);
  eye=camera8.eye;at=camera8.at;fov=camera8.fov;sky=fog=camera8.sky
 }else if(isHome){
  const o=[35+Math.sin(homeT*.35)*5,79+Math.sin(homeT*.6)*1.1,-145+Math.sin(homeT*.18)*11];
  const portrait=w<h;
  const radius=portrait?Math.max(18,10*h/w):14.6;
  eye=add(o,[radius*.53,radius*.21,radius*.85]);
  const f=norm(sub(o,eye)),side=norm(cross(f,[0,1,0]));
  at=add(o,add(mul(side,portrait?0:-radius*.21*w/h),[0,portrait?-radius*.226:-.48,0]));
  harpy(m,o,-.06,.02,true,false,portrait?1.02:1.38,true);fov=1;
 }else{
  if(!p)return;
  const cam=pose();eye=cam.eye;at=cam.at;fov=cam.fov;
  // Scenery is a separate pass, so only material between the lens and
  // a subject fades. The animal, the player and their footing stay opaque.
  for(const q of prey){
    if(!q.branch&&!q.limb)continue;
    if(q!==locked&&q!==previewPrey&&distance(q.pos,p.pos)>(cpu?145:200))continue;
    if(q.limb)drawIguanaPerch(m,q);else renderPerch(m,q);
  }
  m.perchFloats=m.a.length;
  const subject=activeAnimal(),tooClose=subject&&!attack&&distance(p.pos,subject.pos)<4.4;
  if(camera!==1&&!tooClose)harpy(m,p.pos,p.yaw,p.pitch,isFlapping(),p.grabAnim>0,1.12,false,carry?.q?{q:carry.q,t:time-carry.since+3.1,graphic:detail8}:null);
  else if(p.grabAnim>0){
   const T=oriented(p.pos,p.yaw,p.pitch);
   for(let s of [-1,1])for(let k=0;k<3;k++)m.tube(T(s*.6+(k-1)*.09,-.6,2.8),T(s*.6+(k-1)*.1,-.76,3.6),.07,.012,C.talon,5);
  }

  if(carry&&!carry.q){let under=add(p.pos,[0,-1.4,0]);m.tube(add(under,[-1,0,0]),add(under,[1,0,.5]),.14,.1,C.branch,6)}
  for(let q of prey){
   if(q!==locked&&q!==previewPrey&&distance(q.pos,p.pos)>(cpu?145:200))continue;
   if(!q.alive||q.extraIguana)continue;
   const xy=sub(q.pos,eye),z=dot(xy,norm(sub(at,eye)));
   if(z<0||!q.branch&&z<len(xy)*.42)continue;
   animal(m,q,q.pos,q.branch?2.04:q.limb?1.56:q===locked||q===previewPrey||manualMode()&&q===subject?1.55:1.18)
  }
  for(let q of intruders){if(!q.active)continue;const faked={key:"ara",sp:species.ara,yaw:q.angle+PI/2,phase:q.phase};animal(m,faked,q.pos,1.35)}
  drawCourse(m);drawTasks(m);

  if(carry||mission.type==="defend"||mission.type==="build"||mission.type==="deliver"||mission.type==="final"){
    m.ring(add(nest,[0,5,0]),forward(p.yaw,0),7,.32,C.gold,32);
    if(M()===14){
      m.ball(add(nest,[0,1,0]),[1.1,1.56,1.1],fieldInk[3],6,12);
      for(let i=-1;i<=1;i++)m.ball(add(nest,[i*1.45,4.3,0]),[.53,.53,.53],i+1<run7.shield?fieldInk[4]:fieldInk[5],4,8)
    }else if(![13,23].includes(M())){
      m.ball(add(nest,[0,.9,0]),[.72,.84,.72],C.white);m.ball(add(nest,[0,1.78,-.23]),[.6,.6,.6],C.white);
      m.tube(add(nest,[0,1.68,-.69]),add(nest,[0,1.64,-1.31]),.25,.025,C.gold,5);
      for(const d of [-1,1])m.ball(add(nest,[d*.34,1.95,-.69]),[.085,.09,.1],C.black,3,6)
    }else for(let i=0;i<progress;i++){
      const a=1.27*i,v=[Math.cos(a)*4,.45,Math.sin(a)*4];
      m.tube(add(nest,v),add(nest,[-v[0],.48+i*.19,-v[2]]),.32,.16,i%2&&M()===23?fieldInk[0]:fieldInk[4],6)
    }
  }
  for(let o of particles){m.ball(o.pos,[.2,.055,.4],C.white,2,4)}
  if(worldWeather==="fogo")for(const q of fires){for(let j=0;j<5;j++){const yy=5+j*10+Math.sin(worldTime*1.3+j)*1.5;const dx=Math.sin(worldTime*.7+j)*2+j*.85;m.ball(add(q,[dx,yy,0]),[4+j*1.8,6+j*1.5,4+j*1.8],mul(color("8c8a79"),1-j*.028),3,7)}m.tube(add(q,[0,0,0]),add(q,[Math.sin(worldTime*7)*2,10,0]),5.2,.4,color("bc6c32"),7);m.tube(add(q,[0,1,0]),add(q,[Math.cos(worldTime*9),7,0]),2.9,.12,color("eaba56"),6)}
 }
 viewproj=matmul(perspective(fov,w/h,.3,950),lookAt(eye,at,horizonRoll()));if(cpu){renderSoftware(m,eye,at,fov,sky);return}gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);gl.uniformMatrix4fv(loc.vp,false,viewproj);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.fog,fog);gl.uniform1f(loc.atmosphere,cinema8?.011:worldWeather==="chuva"?.0058:worldWeather==="fogo"?.0047:.0036);
 if(!cinema8){
 cameraUniforms();
 gl.uniform1f(loc.cut,0);bindDraw(staticBuffer,terrainCount);
 gl.uniform1f(loc.cut,isHome?0:1);
 bindDraw(staticBuffer,staticCount-terrainCount,terrainCount);
 const direction=norm(sub(at,eye));
 for(const chunk of staticChunks){
   const offset=[chunk.x-eye[0],0,chunk.z-eye[2]],dist=len(offset);
   if(dist<430&&dot(offset,direction)>-95)bindDraw(chunk.buffer,chunk.count);
 }
 }
 if(m.a.length){
   gl.bindBuffer(gl.ARRAY_BUFFER,dynBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.DYNAMIC_DRAW);
   const branchCount=(m.perchFloats||0)/9;
   if(branchCount){
     gl.uniform1f(loc.cut,2);bindDraw(dynBuffer,branchCount);
   }
   gl.uniform1f(loc.cut,0);
   bindDraw(dynBuffer,m.a.length/9-branchCount,branchCount);
 }
}
function bearing(target){let d=sub(target,p.pos);let a=Math.atan2(-d[0],d[2])-p.yaw;return Math.atan2(Math.sin(a),Math.cos(a))}
function drawRadar(){
 const cx=100,cy=100,r=94,scale=.45;rad.clearRect(0,0,200,200);rad.fillStyle="#173e30";rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.fill();rad.save();rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.clip();rad.strokeStyle="#7da27a55";rad.lineWidth=1;for(let a of [30,60,90]){rad.beginPath();rad.arc(cx,cy,a,0,TAU);rad.stroke()}
 const rvec=right(p.yaw),f=forward(p.yaw,0);function map(q){let d=sub(q,p.pos);return[cx+dot(d,rvec)*scale,cy-dot(d,f)*scale]}
 for(const t of trees){if(Math.abs(t.x-p.pos[0])>220||Math.abs(t.z-p.pos[2])>220)continue;let [x,y]=map([t.x,0,t.z]);rad.fillStyle="#75a96977";rad.beginPath();rad.arc(x,y,2.7,0,TAU);rad.fill()}
 rad.strokeStyle="#77b9ca";rad.lineWidth=14;rad.globalAlpha=.65;rad.beginPath();for(let j=-500;j<=500;j+=30){let [x,y]=map([riverX(j),0,j]);if(j===-500)rad.moveTo(x,y);else rad.lineTo(x,y)}rad.stroke();rad.globalAlpha=1;rad.restore();
 function pin(pos,cl,label){let [x,y]=map(pos),dist=Math.hypot(x-cx,y-cy);if(dist>r-12){x=cx+(x-cx)*(r-12)/dist;y=cy+(y-cy)*(r-12)/dist}rad.fillStyle=cl;rad.beginPath();rad.arc(x,y,7,0,TAU);rad.fill();rad.font="bold 13px system-ui";rad.textAlign="center";rad.textBaseline="middle";rad.fillStyle="#183629";rad.fillText(label,x,y)}
 const q=manualMode()?null:suggested();
 if(manualMode())pilotRadar(pin);
 else if(q&&(q===guide&&time<guideUntil||q===locked))pin(q.pos,"#ffdb75","?");
 if(mission.type==="gate"&&gates[progress])pin(gates[progress],"#f9d66c","•");if(carry||["build","defend","deliver","final"].includes(mission.type))pin(nest,"#d5e5a2","N");
 if(mission.type==="defend")for(let q of intruders)if(validIntruder(q))pin(q.pos,q.lead?"#ff825e":"#e8a48a","!");if(mission.type==="build"&&!carry)for(let s of sticks)if(goodStick(s)&&distance(s.pos,p.pos)<130)pin(s.pos,M()!==23||s.thick?"#ffca63":"#a9ebe0","+");
 rad.fillStyle="#fff";rad.beginPath();rad.moveTo(cx,cy-10);rad.lineTo(cx-7,cy+7);rad.lineTo(cx,cy+3);rad.lineTo(cx+7,cy+7);rad.closePath();rad.fill();rad.strokeStyle="#b8d5a2";rad.lineWidth=2;rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.stroke()
}
const icons={
 search:"M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M8 10.5h5M10.5 8v5",
 track:"M3 8V4h5M16 4h5v4M21 16v4h-5M8 20H3v-4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
 catch:"M3 3q10 3 6 17Q7 10 2 9M10 3q10 3 5 18-1-11-6-13M17 4q9 5 3 15 1-6-4-11",
 home:"M3 10l9-7 9 7M5 9v11h14V9M9 20v-6h6v6",
 gate:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 17V7m-4 4 4-4 4 4",
 follow:"M3 5l7 7-7 7m10-14 7 7-7 7",
 pick:"M3 21L21 3M10 14V6M14 10h7",
 repel:"M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z"
};
const verbs={search:"Buscar",track:"Seguir",follow:"Aproximando",catch:"Capturar",strike:"Atacando"};
function write(id,text){const n=$(id);if(n.textContent!==text)n.textContent=text}
function renderSteps(k){
 const ui=$("playui"),step=k==="search"?1:k==="track"||k==="follow"?2:3;
 const reached=k==="catch"||k==="repel"||k==="pick";
 const wait=k==="follow"||k==="strike"||k==="sailing";
 ui.dataset.mode=training?"tutorial":"normal";
 ui.dataset.extra=extraButtons&&!training?"yes":"no";
 ui.dataset.state=k;
 const skill=$("skill");
 skill.classList.toggle("ready",reached);
 skill.classList.toggle("busy",wait);
 skill.classList.toggle("pulse",!wait&&(reached||training||still>4));
 const label=scanOnly()&&k==="follow"?"Observando":verbs[k];
 write("skillText",label);
 const icon=icons[k]||icons[k==="strike"?"catch":k==="build"?"pick":k==="defend"?"repel":"follow"];
 if($("skillIcon").getAttribute("d")!==icon)$("skillIcon").setAttribute("d",icon);
 const goal=localTarget();
 const q=previewPrey||locked||readyPrey()||attack?.q;
 const point=q?.pos||goal?.pos;
 const range=point?Math.round(distance(p.pos,point)):0;
 let hint="";
 if(k==="search")hint=scanOnly()?(progress?"Toque em Buscar para achar outro animal.":"Toque em Buscar para observar um animal."):training?"Toque em Buscar para encontrar a presa.":"Toque em Buscar para localizar a presa.";
 else if(k==="track")hint=q?.key==="igu"?"Toque em Seguir para se aproximar.":"Toque em Seguir ou no animal marcado.";
 else if(k==="follow")hint=scanOnly()?"Aguarde a identificação.":training?"A harpia se aproxima. Espere o botão verde.":"Solte os controles. Espere o botão verde.";
 else if(k==="catch")hint="Agora toque em Capturar!";

 else if(k==="strike")hint="Garras abertas!";
 if(msgLife>0&&!reached&&k!=="strike")hint=tutorMsg;

 write("nextStep",hint);
 const bar=$("skillFill");
 const portion=reached||k==="strike"?1:wait?clamp(scanOnly()&&focusCandidate?focusTime/DETECT_TIME:1-Math.max(0,range-11)/Math.max(30,prep-11),.035,1):0;
 bar.style.width=portion*100+"%";
 $("skillBar").hidden=!wait&&!reached;
 $("skillDistance").hidden=!point||k==="strike"||reached;
 if(point)write("skillDistance",range+" m");
 if(training){
  write("chapter","Treino de caça");
  write("progresslabel",step+" / 3");
  write("mission",["","Localize a presa","Siga a presa","Use as garras"][step]);
  $("progress").style.width=step/3*100+"%";
  write("teachNote",k==="follow"?"Voo assistido":k==="strike"?"Ataque":"O jogo espera seu toque");
 }
}
function syncActions(){
 if(!p)return;
 const k=currentAction();
 $("grab").hidden=$("hint").hidden=true;
 $("drop").hidden=!carry||!extraButtons||training;
 write("dropText",carry?.q?"Comer":"Soltar");
 $("focus").hidden=!extraButtons||!!carry||training;
 $("dive").hidden=!extraButtons||training;
 write("viewName",views[camera]);
 $("view").setAttribute("title","Mudar câmera · "+views[camera]+" (C)");
 $("view").classList.toggle("changing",time<camFlash);
 setActive("brake",input.brake);setActive("flap",isFlapping());setActive("dive",isDiving());setActive("focus",focus);
 write("brakeText",input.brake?"Planando":"Planar");
 write("focusText",focus?"Ampliado":"Foco");
 write("flight",previewPrey?"Observando":isFlapping()?"Batendo asas":isDiving()?"Mergulho":input.brake?"Planando":focus?"Foco":"Voo");
 if(flightSchool)flightScreen();else if(!training)pilotHUD(k);else renderSteps(k);
}
function updateMarkers(){
 if(manualMode()){pilotMarker();return}
 const mark=$("marker"),q=attack?.q||locked||previewPrey||readyPrey()||(guide&&time<guideUntil&&eligible(guide)?guide:null);
 const goal=route?.obj?.pos;
 const point=q?facePoint(q):goal;
 const xy=point&&viewproj&&project(point);
 const visible=xy&&Math.abs(xy[0])<.92&&Math.abs(xy[1])<.75&&!attack;
 mark.hidden=!visible;
 if(visible){
   mark.style.left=(50+xy[0]*50)+"%";mark.style.top=(50-xy[1]*50)+"%";
   const size=clamp(cv.clientHeight*(q?.key==="igu"?6.4*viewproj[5]*.5:q?.branch?4:3)/Math.max(3,distance(eye,point)),48,Math.min(186,cv.clientHeight*.35,cv.clientWidth*.72));
   mark.style.width=size+"px";mark.style.height=(q?.key==="igu"?Math.max(46,size*.58):size)+"px";mark.classList.toggle("tracked",!!readyPrey()||scanOnly()&&!!focusCandidate);
   write("markLabel",q?q.sp.name:route?.mode==="build"?"Graveto":"Intruso");
   $("markLabel").hidden=size>146&&q?.key!=="igu"||xy[1]>.29||(cv.clientHeight<480&&xy[1]>.08);
 }
}


function updateHud(){
 if(!p||state==="home")return;
 for(let [id,n] of [["health",p.health],["energy",p.energy],["food",p.food]]){$(id+"bar").style.width=clamp(n,0,100)+"%";$(id+"num").textContent=Math.max(0,Math.round(n))}
 $("progress").style.width=mission.type==="free"?"0%":clamp(progress/mission.goal*100,0,100)+"%";
 $("progresslabel").textContent=mission.type==="free"?"":Math.floor(progress)+" / "+mission.goal+(mission.type==="survive"?" s":"");
 $("clock").textContent=String(Math.floor(time/60)).padStart(2,"0")+":"+String(Math.floor(time%60)).padStart(2,"0");
 $("score").textContent=Math.floor(score).toLocaleString("pt-BR")+" pts";
 $("readout").textContent=(previewPrey?"":Math.round(p.speed*3.6)+" km/h · ")+Math.round(p.pos[1])+" m"+(carry?" · "+carry.mass.toFixed(1)+" kg":"");
 if(!manualMode())$("compass").hidden=true;
 $("cross").classList.toggle("focus",focus);
 $("cross").hidden=!!(previewPrey||locked||attack||training||route);
 $("cross").classList.toggle("lock",!!focusCandidate);
 $("aimMeter").style.setProperty("--percent",focus&&focusCandidate?Math.round(focusTime/DETECT_TIME*100)+"%":"0%");
 $("target").hidden=true;
 $("damage").style.opacity=hitFlash*.7;
 syncActions();drawRadar();updateMarkers();
}

function openModal(title,html,kind){modalKind=kind;$("modalTitle").textContent=title;$("modalBody").innerHTML=html;if(!$("modal").open)$("modal").showModal();$("modal").scrollTop=0;$("close").hidden=kind==="result"}
function closeModal(){if($("modal").open)$("modal").close()}
function home(){
 clearScene8();
 state="home";paused=false;training=false;resetGuide();resetControls();closeModal();
 $("home").hidden=false;$("playui").hidden=true;makeWorld(609,"claro",false,false);
 $("play").textContent=records.unlock?"Continuar campanha":"Iniciar campanha";
}
// Field cues never write to flight controls. Bearings use pilot coordinates.
function pilotRadar(pin){
 if(trailTarget()){pin(trailTarget(),"#84eeff",M()===10?String(1+run7.step):"R");return}
 if(mission.i===18&&courseFork[progress])pin(gates[progress]===courseFork[progress]?courseBase[progress]:courseFork[progress],"#fea877","•");
 if(mission.type==="gate"&&gates[progress+1])pin(gates[progress+1],"#87dfee","·");
 if(!huntMode())return;
 if(scout.mark){pin(scout.mark.pos,"#dbfa83","•");return}
 if(!scout.region)return;
 const a=bearing(scout.region.pos)-PI/2;
 const broad=Math.round(a/(PI/8))*PI/8,r=84;
 rad.save();
 rad.beginPath();rad.moveTo(100,100);rad.arc(100,100,r,broad-.43,broad+.43);rad.closePath();
 rad.fillStyle="rgba(255,214,76,.34)";rad.fill();
 rad.beginPath();rad.arc(100,100,r,broad-.43,broad+.43);rad.lineWidth=10;
 rad.strokeStyle="#ffdc67";rad.stroke();rad.restore()
}
function cueDirection(pos){
 const turn=bearing(pos),up=aimAngles(pos)[1]-p.pitch;
 const side=turn>0?"direita":"esquerda";
 if(Math.abs(turn)>1.55)return "Atrás à "+side;
 const x=Math.abs(turn)>.108?side:"",y=Math.abs(up)>.104?(up>0?"acima":"abaixo"):"";
 const parts=[x,y].filter(Boolean).join(" e ");
 return parts?parts[0].toUpperCase()+parts.slice(1):"À frente"
}
// Keep cues attached to the objects whose positions are used in the rules.
const fieldInk=["75f3ff","167eab","ff6145","fffed5","ffc24b","5b351e"].map(color);
function drawTasks(m){
 if(!manualMode()||state==="home"||!run7)return;
 const [ice,blue,red,white,honey,umber]=fieldInk;
 const axis=forward(p.yaw,0),side=right(p.yaw);
 const at=(v,x,y)=>add(add(v,mul(side,x)),[0,y,0]);
 const mark=(v,r,c,w)=>m.ring(v,axis,r,w,c,28);
 const trail=trailTarget();
 if(trail){
   mark(trail,11.3,blue,.72);mark(trail,11.3,ice,.41);
   mark(trail,10+.23*Math.sin(time*3),white,.12);
   if(M()===10){
     m.ball(at(trail,0,-1.8),[2.9,2.1,2.9],ice,4,10);
     for(const i of [-3,-1,1,3])m.ball(at(trail,i*1.17,Math.abs(i)>1?1.2:3.35),[1,1.4,1],ice,4,7)
   }else{
     m.tube(at(trail,0,-4),at(trail,0,1),.62,.35,white);
     for(const i of [-1,1,0])m.ball(at(trail,i*2.2,i?.9:2.8),[2.4,2.2,2.4],ice,3,7);
     m.tube(at(trail,-3.7,-4),at(trail,3.7,-4),.38,.38,ice)
   }
 }
 const bird=priorityBird();
 if(bird){
   const v=bird.pos,beat=Math.sin(time*5);
   mark(v,3.5+.18*beat,red,.33);mark(v,3.94+.18*beat,white,.105);
   for(const i of [-1,1])m.tube(at(v,i*1.8,7+.35*beat),at(v,0,5.25+.35*beat),.38,.44,red,6)
 }
 if(M()===7)for(const q of prey)if(q.pair&&q.alive&&distance(p.pos,q.pos)<62){
   const pos=mixVec(q.pos,q.pair.pos,.5);
   for(let i=0;i<2;i++){
     const y=3.7+i*1.25+.25*Math.sin(time*4);
     for(let d of [-1,1])m.tube(at(pos,d*1.25,y-.6),at(pos,0,y),.12,.2,honey,5)
   }
 }
 if(mission.type!=="build")return;
 for(const s of sticks){
   if(s.used||distance(s.pos,p.pos)>170)continue;
   const v=s.pos,big=s.thick,glow=M()!==23||big?honey:ice,t=big?.55:.24;
   m.tube(at(v,-1.95,-.7),at(v,2,.62),t,t*.68,umber,6);
   m.tube(at(v,-.15,.04),at(v,.68,1.55),t*.68,t*.35,glow,5);
   if(!carry&&goodStick(s)){mark(v,3.1,glow,.24);mark(v,3.48,white,.09)}
 }
}
function missionTip(nav,hint,green,k,r,pt){
 const n=M(),q=scout.mark;
 const secs=end=>Math.max(0,Math.ceil(end-time))+" s";
 if(trailTarget()){
   const tracker=n===10?"Rastro "+(run7.step+1)+"/2":"Refúgio";
   return [tracker+" · "+r+" m · "+cueDirection(trailTarget()),n===10?(scout.ready?"Arraste o controle até mirar na pegada.":"Passe pela pegada azul para seguir o quati."):"Passe pela árvore azul antes da entrega."]
 }
 if(n===14){
   nav="Ninho "+run7.shield+"/3 · "+secs(run7.raid)+(pt?" · "+cueDirection(pt):"");
   if(!green)hint="Intercepte a ave de halo vermelho a 16 m."
 }
 if(carry){
   if(n===24)nav="Ninho · "+secs(run7.deadline)+" · "+cueDirection(nest);
   if(n===8)hint="A carga pesa. Bata asas e busque o N.";
   return [nav,hint]
 }
 if(n===23)nav=(progress%2?"Fino azul":"Grosso dourado")+" · "+r+" m"+(pt?" · "+cueDirection(pt):"");
 if(n===5&&q)nav="Iguana · "+secs(run7.markedAt+14)+" · "+cueDirection(q.pos);
 if(k==="strike"||green||focus)return [nav,hint];
 if(q){
   if(n===4&&p.pos[1]-q.pos[1]<1)hint="Suba até ficar 1 m acima da preguiça.";
   if(n===6&&p.speed<38/3.6)hint="Bata asas. Ataque a partir de 38 km/h.";
   if(n===17&&run7.glide<2)hint="Planar sem bater asas · "+run7.glide.toFixed(1).replace(".",",")+" / 2 s";
 }else if(scout.ready){
   hint=({
     4:"Observe a preguiça e ataque por cima.",5:"Observe a iguana. Depois, ataque em 14 s.",
     6:"Observe a arara. Ataque a 38 km/h ou mais.",7:"Observe um macaco longe do bando.",
     8:"Observe e capture uma preguiça para o ninho.",11:"Observe uma espécie diferente a cada vez.",
     15:"Capture duas espécies para o filhote.",16:"Consiga alimento para aguentar 105 s.",
     17:"Observe o ouriço. Plane 2 s antes do ataque.",
     20:"Capture uma presa. Volte pelo refúgio azul.",
     23:"Comece pelo graveto grosso dourado.",24:"Cada captura inicia um prazo de 55 s.",
     25:"Observe duas espécies antes de caçar."
   })[n]||hint
 }else if(n===15&&progress)hint="Entregue outra espécie. Já foi "+species[[...run7.species][0]]?.name+".";
 else if(n===23)hint=progress%2?"Pegue um graveto fino azul.":"Pegue um graveto grosso dourado.";
 else if(n===7&&time%7<2.5)hint="Evite as duplas com sinais dourados.";
 else if(n===16&&successful)hint="Vigie a fome. Faltam "+secs(mission.goal)+".";
 return [nav,hint]
}

function pilotHUD(k){
 write("mission",pilotGoal());
 const ui=$("playui"),skill=$("skill"),dest=localTarget(),q=scout.mark,stage=mission.type;
 ui.dataset.mode="pilot";ui.dataset.extra=extraButtons?"yes":"no";ui.dataset.state=k;
 const green=k==="attack"&&strikeOK(q)||!!dest?.ready&&p.grabCd<=0;
 const aperture=focus&&focusTime>0,task={observe:"Observar",leave:"Sair do foco",attack:"Garras",strike:"Ataque",release:"Desmarcar",level:"Nivelar",pick:"Pegar",repel:"Afastar",home:"Nivelar"};
 const icon={level:"M2 12h8l2 2 2-2h8M6 7h12M6 17h12",observe:"M2 12Q12 -3 22 12Q12 27 2 12M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0",leave:"M3 4h6M3 4v6M21 4h-6M21 4v6M3 20h6M3 20v-6M21 20h-6M21 20v-6M9 12h6",attack:icons.catch,strike:icons.catch,home:icons.home,release:"M5 5l14 14M19 5L5 19",repel:icons.repel,pick:icons.pick};
 write("skillText",task[k]);$("skillIcon").setAttribute("d",icon[k]);
 skill.classList.toggle("ready",green);
 skill.classList.toggle("pulse",green);
 skill.classList.toggle("busy",k==="strike"||k==="leave");
 skill.classList.toggle("pending",!green&&(k==="attack"||k==="pick"||k==="repel"));
 const meter=clamp(focusTime/studyTime(),0,1);
 $("skillBar").hidden=!aperture;
 $("skillFill").style.width=Math.round(meter*100)+"%";
 const pt=q?.pos||dest?.pos,r=pt?Math.round(distance(p.pos,pt)):0;
 const pitch=Math.round(lookPitch*180/PI);
 const value=k==="level"||k==="home"?(pitch>0?"+":"")+pitch+"°":k==="strike"?"":aperture?Math.floor(meter*100)+"%":pt?r+" m":"";
 write("skillDistance",value);$("skillDistance").hidden=!value;
 if(extraButtons)$("focus").hidden=!huntMode()||!!q;
 const range=scout.region&&distance(p.pos,scout.region.pos);
 let nav="",hint="";
 if(trailTarget()||stage==="gate"||carry||stage==="build"||stage==="defend"){
   const tag=carry?"Ninho":stage==="gate"?"Anel":stage==="build"?"Graveto":"Intruso";
   if(pt)nav=tag+" · "+r+" m · "+cueDirection(pt);
   if(carry)hint="Leve a carga ao N do radar.";
   else if(stage==="gate"){
      hint=!scout.steered&&mission.i===0?"Arraste para a direita. Mire na pena.":gateCombo?"Série ×"+gateCombo+" · Antecipe a próxima curva.":"Cruze o dourado. O azul vem depois.";
      if(scout.steered&&Math.abs(lookPitch)>.28)hint="Nivelar interrompe a subida ou descida.";
      if(pt&&Math.abs(bearing(pt))>1.6)hint="Faça a volta. Pode cruzar pelo outro lado.";
   }else if(stage==="build")hint=green?"Pegue o graveto agora!":"Chegue a 11 m do graveto e mire nele.";
   else hint=green?"Afaste a ave agora!":"Corte a curva da ave. Alcance de 16 m.";
 }else if(k==="strike"){
   hint="Garras abertas!";
 }else if(q){
   const d=distance(p.pos,q.pos),lim=strikeRange(q);
   const noisy=scout.noise>.32&&q.key!=="ara";
   nav=q.sp.name+" · "+(noisy?"Em alerta":green?"No alcance":cueDirection(q.pos));
   if(k==="release")hint="Volte para a presa ou desmarque.";
   else if(green)hint="Use as garras agora!";
   else if(p.grabCd>0)hint="Recupere o voo e tente outra vez.";
   else if(noisy||!input.brake&&q.key!=="ara")hint="Plane em silêncio para não espantar.";
   else if(q.key==="our"&&q.alert>.7)hint="Espinhos erguidos. Dê a volta.";
   else if(q.key!=="ara"&&p.pos[1]<q.pos[1])hint="Ganhe altura para atacar por cima.";
   else if(q.key==="ara"&&d>lim)hint="Bata asas e corte a curva da arara.";
   else if(d>lim)hint="Plane por cima. Alcance de "+lim+" m.";
   else if(d<2.1)hint="Perto demais. Ganhe espaço e volte.";
   else hint="Mire um pouco à frente do animal.";
 }else{
   const candidate=scout.near||scout.region;
   if(!candidate)hint="Explore outra área da floresta.";
   else{
     const elevation=aimAngles(candidate.pos)[1]-p.pitch;
     const nearSight=scout.near&&distance(scout.near.pos,p.pos)<85;
     const area=range>95?"Distante":range>40?"Nas copas":"Por perto";
     const where=(!nearSight&&Math.abs(bearing(candidate.pos))>1.45)?"Atrás":elevation<-.1?"Abaixo":elevation>.1?"Acima":"Na sua altura";
     nav=aperture?"Identificando · "+Math.floor(meter*100)+"%":area+" · "+where;
     if(!focus)hint=range>90?"Voe para o setor dourado do radar.":"Toque em Observar. Procure movimento.";
     else if(aperture)hint="Mantenha o animal no círculo.";
     else if(!nearSight)hint="Vire para a faixa dourada do radar.";
     else if(Math.abs(bearing(candidate.pos))>.14)hint="Faça movimentos curtos no controle.";
     else if(Math.abs(elevation)>.1)hint=elevation<0?"Incline para baixo até ver o animal.":"Incline para cima até ver o animal.";
     else hint="Centralize um animal no círculo.";
     if(stage==="survive"&&successful)hint="Sobreviva até 1 min 45 s. Vigie a fome.";
   }
 }
 if(scout.ready&&!huntMode()&&mission.i!==0)hint=stage==="gate"?"Arraste para voar até o anel dourado.":stage==="defend"?"Arraste para voar. Intercepte as aves.":"Arraste para voar até um graveto.";
 if(stage==="gate")hint=courseHint()||hint;
 [nav,hint]=missionTip(nav,hint,green,k,r,pt);
 if(!green&&k!=="strike"&&msgLife>0&&!tutorMsg.endsWith("de saúde"))hint=tutorMsg;
 if(mission.type==="gate"&&gateCombo&&!msgLife&&stage==="gate")nav+=" · ×"+gateCombo;
 if(!green&&p.pos[1]<height(p.pos[0],p.pos[2])+10&&p.pitch<-.14)hint="Chão próximo! Puxe o controle para cima.";
 if(!green&&p.energy<14&&!input.brake)hint="Pouca energia. Toque em Planar.";
 if(p.lossMessage&&worldTime-p.struckAt<1.25)nav=p.lossMessage;
 write("nextStep",hint);write("compass",nav);$("compass").hidden=!nav;
 if(scout.ready){write("flight","Partida");write("readout",Math.round(p.pos[1])+" m")}
 else if(scout.wind&&Math.abs(scout.wind)>1.3)write("flight","Vento "+(scout.wind>0?"→":"←"));
 else if(focus)write("flight","Observando");
 else if(scout.noise>.45&&huntMode())write("flight","Ruído alto");
 $("aimMeter").style.setProperty("--percent",aperture?100*meter+"%":"0%");
}
function pilotMarker(){
 const marker=$("marker"),sight=$("cross");
 marker.hidden=true;$("offscreen").hidden=true;sight.hidden=!!attack;
 if(!viewproj||attack)return;
 const dest=localTarget(),q=scout.mark||scout.near;
 const pt=q?.pos||dest?.pos;
 const depth=pt?clamp(distance(p.pos,pt),3,118):48;
 const center=add(p.pos,mul(forward(p.yaw,p.pitch),depth));
 const xy=project(center);
 const w=cv.clientWidth,h=cv.clientHeight;
 const onTarget=scout.mark?strikeOK(scout.mark):dest?dest.ready:!!focusCandidate;
 const axis=transform(viewproj,center);
 const radius=focus?studyCone():scout.mark?strikeCone(scout.mark):0;
 const diameter=radius?clamp(2*Math.sin(radius)*depth*h*viewproj[5]*.5/Math.max(axis[3],1),40,Math.min(w*.52,h*.36)):27;
 if(xy){
   sight.style.left=clamp(50+50*xy[0],6,94)+"%";
   sight.style.top=clamp(50-50*xy[1],19,68)+"%";
 }
 sight.style.width=sight.style.height=diameter+"px";
 sight.classList.toggle("focus",!!radius);sight.classList.toggle("lock",!!onTarget);
 if(!pt)return;
 const screen=project(q?facePoint(q):pt);
 if(!screen||Math.abs(screen[0])>.94||Math.abs(screen[1])>.68){
   if(!scout.mark&&!carry&&!dest)return;
   const turn=bearing(pt),elev=aimAngles(pt)[1]-p.pitch;
   let dx=screen?screen[0]:(turn>0?1:-1),dy=screen?-screen[1]:clamp(-elev,-.4,.4);
   const f=1/Math.max(Math.abs(dx)/.83,Math.abs(dy)/.31,.001);
   const arrow=$("offscreen");
   arrow.hidden=false;
   arrow.style.left=(50+dx*f*50)+"%";arrow.style.top=(48+dy*f*50)+"%";
   arrow.style.transform="translate(-50%,-50%) rotate("+Math.atan2(dy*h,dx*w)+"rad)";
   return
 }
 if(mission.type==="gate"||trailTarget())return;
 const hint=q&&!scout.mark&&!focusCandidate;
 if(hint&&(depth>86||time%2.9>1.05))return;
 const size=clamp(h*(q?.key==="igu"?6:4.2)*viewproj[5]*.5/Math.max(5,distance(eye,pt)),34,Math.min(155,h*.28,w*.62));
 marker.style.left=50+screen[0]*50+"%";marker.style.top=50-screen[1]*50+"%";
 marker.style.width=(hint?40:size)+"px";marker.style.height=(hint?21:Math.max(36,size*.64))+"px";
 marker.classList.toggle("rustle",!!hint);
 marker.classList.toggle("tracked",!!onTarget);marker.hidden=false;
 const label=trailTarget()?(M()===10?"Rastro":"Refúgio"):q?q.sp.name:carry?"Ninho":mission.type==="defend"?"Intruso":"Graveto";
 write("markLabel",label);$("markLabel").hidden=!!hint||!!q&&!scout.mark||screen[1]>.35;
}
// Optional challenges are evaluated on one completed run, never combined
// across retries. A failed challenge never blocks the next mission.
function pilotGoal(){return phaseGoal()}
function challenge(){
 const t=mission.type;
 const goals=[["Termine sem sofrer danos",collisions===0&&p.health>=(mission.i===20?64:100)]];
 if(M()===25)goals.push(["Acerte de primeira a captura e a defesa",!scout.miss&&attempts===2&&successful===2]);
 else if(t==="gate")goals.push(["Colete todas as penas sem perder um anel",gateFeathers===mission.goal&&gateMisses===0]);
 else if(t==="scan")goals.push(["Identifique todos em até "+mission.goal*14+" s",time<=mission.goal*14]);
 else if(t==="build"||t==="defend")goals.push([t==="build"?"Pegue os gravetos sem errar nem soltar":"Acerte todas as investidas",!scout.miss&&successful===mission.goal]);
 else if(t==="survive")goals.push(["Consiga alimento duas vezes",successful>=2]);
 else if(t==="deliver"||t==="final")goals.push(["Entregue todas as presas sem errar o ataque",attempts===mission.goal&&successful===mission.goal]);
 else if(t==="hunt"&&mission.species==="igu")goals.push(["Capture de primeira sem alertar a iguana",!scout.scares&&attempts===1]);
 else goals.push(["Acerte um ataque preciso na primeira tentativa",scout.perfect>0&&attempts===1]);
 return goals
}
function masteryCard(done){
 if(!manualMode()||mission.i===25)return "";
 const list=challenge(),won=done&&list.every(g=>g[1]);
 return '<div class="mastery"><b>'+(won?'Maestria conquistada · +250 pts':'Desafio de maestria · +250 pts')+'</b>'+list.map(([name,ok])=>'<div class="'+(done&&ok?'earned':'')+'">'+name+'</div>').join('')+'</div>'
}


function showHelp(){
 const playing=state==="play";
 if(playing){
  paused=true;
  const gliding=input.brake;
  resetControls();input.brake=gliding;
 }
 const guided=playing&&training;
 const flight=[
  ["turn","Escolha sua direção","Arraste o círculo ou a tela para virar, subir ou descer. Ao soltar, a harpia mantém o rumo e a inclinação."],
  ["gate","Planeje a próxima curva","Atravesse o anel dourado. Pelo centro, você ganha uma pena e aumenta o bônus em série. O azul mostra o próximo trecho."],
  ["level","Ajuste a altura","Incline o voo até a altura do anel. Toque em <b>Nivelar</b> para parar de subir ou descer. Continue guiando para o centro."],
  ["fly","Ganhe impulso","Use <b>Bater asas</b> para acelerar. Guarde energia para uma subida. Perto da presa, o barulho pode assustá-la."],
  ["glide","Freie antes da curva","Ative <b>Planar</b> para desacelerar, nivelar o voo e recuperar energia. Para descer de novo, arraste para baixo."],
  ["view","Mude a visão","Toque em <b>Câmera</b>. Veja a harpia por trás, mire pelos olhos dela ou procure uma passagem do alto."],
  ["more","Experimente o mergulho","Na pausa, ative <b>Mais botões</b> para usar Foco e Mergulho. Perto do chão, deixe espaço para voltar a subir."]
 ];
 const hunt=[
  ["search","Leia o radar","O setor dourado indica uma região. Vire até ele ficar no alto do radar e procure movimento nas copas. Toque em <b>Observar</b> para reduzir a velocidade."],
  ["aim","Sustente a mira","Com movimentos curtos, mantenha o animal no círculo por cerca de um segundo. Perdeu a pista? Use <b>Sair do foco</b> e procure de novo."],
  ["approach","Chegue por cima","Ative <b>Planar</b> para reduzir a velocidade. Desça aos poucos. Corrija a direção quando a presa mudar de lado."],
  ["pounce","Escolha o instante","Antecipe o movimento da presa. Toque em <b>Garras</b> quando o botão ficar verde. Errar custa energia e pode espantar o animal."],
  ["look","Só observar?","Na missão de observação, mantenha a mira até o placar mudar. Procure outro animal. Cada indivíduo conta uma vez."],
  ["release","Troque de alvo","A presa ficou para trás? Faça uma curva para tentar de novo ou toque em <b>Desmarcar</b> e procure outra."]
 ];
 const practice=[
  ["find","Encontre a presa","Toque em <b>Buscar</b>. No treino, a harpia vira para mostrar onde está o animal."],
  ["lock","Siga o animal","Toque em <b>Seguir</b> ou no animal marcado. Aguarde enquanto a harpia se aproxima."],
  ["catch","Capture no verde","Quando o botão ficar verde, toque em <b>Capturar</b>. Na campanha, você pilota e mira durante toda a caçada."]
 ];
 const nestPages=[
  ["stick","Escolha um graveto","Procure um sinal de <b>+</b> no radar. Voe até o graveto, mire nele e toque em <b>Pegar</b> quando estiver perto."],
  ["nest","Encontre o caminho de volta","Procure o <b>N</b> no radar. Com a carga, comece a subir mais cedo. Leve a harpia até o ninho para entregar."],
  ["guard","Intercepte o invasor","Procure o <b>!</b> no radar. Corte a curva da ave em vez de segui-la por trás. De perto, mire nela e toque em <b>Afastar</b>."],
  ["more","Decida o que carregar","Na pausa, ative <b>Mais botões</b>. Comer uma presa recupera saciedade, mas você precisará caçar outra para o filhote."]
 ];
 const flyingLesson=playing&&flightSchool;
 const chapters=[{name:"Voo",pages:flyingLesson?[
    ["turn","Incline as asas","Arraste o círculo para o lado indicado. Quando a harpia fizer a curva, inverta o movimento."],
    ["fly","Ganhe impulso","Toque em <b>Bater asas</b> e veja a velocidade aumentar."],
    ["glide","Reduza a velocidade","Toque em <b>Planar</b> para frear e concluir o treino de voo."]
 ]:flight},{name:"Caça",pages:guided?practice:hunt},{name:"Ninho",pages:nestPages}];
 let group=0,step=0;
 if(playing){
   if(guided){
     group=1;
     const k=currentAction();
     step=k==="search"?0:k==="catch"||k==="strike"?2:1
   }else if(flightSchool){
     step=lessonStage<2?0:lessonStage===2?1:2
   }else if(carry||mission.type==="defend"||mission.type==="build"){
     group=2;step=carry?1:mission.type==="defend"?2:0
   }else if(mission.type==="gate"){
     step=1
   }else{
     group=1;
     const k=currentAction();
     step=k==="strike"||k==="attack"&&strikeOK(scout.mark)?3:
          k==="release"?5:k==="attack"?2:k==="leave"?1:mission.type==="scan"&&progress>0?4:0
   }
 }
 if(playing&&manualMode()&&M()<=25){
   const page=chapters[group].pages,kind=trailTarget()?"trail":page[step][0];
   const goal=M()===25?["Registre duas espécies diferentes. Use Observar e mantenha cada animal dentro do círculo.","Capture uma presa e leve-a até o N no radar para alimentar o filhote.","Intercepte a ave que ronda o ninho. A menos de 16 m, mire nela e toque em Afastar."][run7.phase]:mission.desc;
   page.unshift([kind,"Missão "+M()+" · "+phaseGoal(),goal]);step=0
 }
 // Each panel is an original vector scene. The hand shows where the next tap lands.
 const forest=`<defs><linearGradient id="guideSky" x2="0" y2="1"><stop stop-color="#98d5d9"/><stop offset=".65" stop-color="#fff5c2"/></linearGradient>
 <g id="guideTree"><path fill="#49754b" d="M-4 102L-1 0H4L6 102M0 36L-19 14L0 30L19 12Z"/><path d="M-29 0L-21-15L-6-24L8-23L26-11L31 1L25 10L6 17L-15 14Z" fill="#739b47"/><path d="M-29 0L-7 4L11-4L26-11L31 1L25 10L6 17L-15 14Z" fill="#427954"/><path d="M-21-15L-6-24L8-23L-1-11Z" fill="#a3bf58"/></g></defs>
 <path fill="url(#guideSky)" d="M0 0H320V180H0Z"/><circle cx="60" cy="42" r="24" fill="#fff4bd"/><path d="M0 73L46 64L85 68L145 54L184 65L229 50L271 56L320 38V180H0Z" fill="#a3c7a4"/><path d="M0 87L49 79L97 91L154 76L194 89L251 69L291 78L320 67V180H0Z" fill="#7eab84"/>
 <path d="M0 110L97 95L153 108L222 90L320 103V180H0Z" fill="#4f8667"/><path d="M132 180Q204 159 156 135T189 97Q134 126 196 138T207 180Z" fill="#8bd8d5"/>
 ${[[7,80,1.2],[74,104,.76],[114,110,.53],[226,100,.79],[266,116,.66],[319,78,1.44],[44,138,1.2],[110,166,1.43],[266,165,1.64],[329,129,1.24]].map(([x,y,s])=>`<use href="#guideTree" transform="translate(${x} ${y}) scale(${s})"/>`).join("")}
 <path fill="#204e42" d="M0 128L33 132L49 146L51 162L69 157L99 180H0M320 129L291 146L290 166L268 159L213 180H320Z"/>`;
 function bird(x,y,s=1,bank=false){
  const wing=`<path d="M0 1L22-10L56-11L83-3L96-1L85 3L96 7L78 8L86 13L63 12L70 18L51 14L43 18L28 13L18 15L0 9Z" fill="#1c2d39"/><path d="M6 1L22-10L56-11L83-3L51-4L26 6Z" fill="#536274"/><path d="M18 6L27 0L56-2L42 8L35 6L30 10Z" fill="#384554"/><path d="M48 6L68-2L62 7L58 5L53 11Z" fill="#f0e8d3"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><g ${bank?'class="gf-bank" transform="rotate(21)"':""}><path d="M-6 6L-15 29L0 33L15 29L6 6" fill="#1b2e34"/><path d="M-11 20L0 23L11 20M-14 27L0 30L14 27" stroke="#eeeccf" stroke-width="3"/>${wing}<g transform="scale(-1 1)">${wing}</g><ellipse rx="12" ry="16" cy="3" fill="#34424e"/><path d="M-11-4L-12-18L-5-13L0-20L6-13L12-17L10-2L0 2Z" fill="#505561"/><path d="M-10-9L1-13L10-9L10-3L1 2L-10-3Z" fill="#dbdfd8"/></g></g>`
 }
 const hand=(x,y,drag=false)=>`<g transform="translate(${x} ${y})"><g class="${drag?"gf-drag":"gf-tap"}"><circle r="15" stroke="#184339" opacity=".44" stroke-width="6"/><circle r="15" stroke="white" stroke-width="3"/><path transform="rotate(-20)" stroke="#163b31" stroke-linejoin="round" stroke-width="2.3" fill="#fffdf4" d="M-4 19V1a4 4 0 0 1 8 0v11a4 4 0 0 1 8 2a4 4 0 0 1 7 3a4 4 0 0 1 7 3v9q0 8-5 13H3l-17-18q-3-7 3-7l7 5Z"/></g></g>`;
 function action(label,x=225,y=112,green=false,width=93){
  return `<g transform="translate(${x} ${y})"><rect x="-3" y="-3" width="${width+6}" height="41" rx="13" stroke="#fff" stroke-width="2" fill="#153c33"/><rect width="${width}" height="35" rx="10" fill="${green?'#c0f680':'#ffda7c'}"/><text x="${width/2}" y="23" font-size="15" fill="#14382d" font-weight="800" text-anchor="middle">${label}</text>${hand(width-21,24)}</g>`
 }
 const sloth=`<path d="M338 17L240 33L153 30L106 36" stroke="#654832" stroke-width="10" stroke-linecap="round"/><path d="M322 15L240 31L157 28L114 33" stroke="#bc8855" stroke-width="4"/><path d="M153 30Q126 36 119 10Q145 8 153 30M240 31Q247 7 282 10Q272 31 240 31" fill="#50803f"/>
 <path d="M136 29Q122 51 150 69Q176 87 201 65Q214 48 207 30" fill="none" stroke="#604836" stroke-width="12" stroke-linecap="round"/><ellipse cx="175" cy="61" rx="28" ry="19" fill="#946f4b"/><path d="M150 60Q149 28 157 29M192 53Q185 32 191 28" stroke="#b89161" stroke-width="10" stroke-linecap="round"/><circle cx="153" cy="65" r="23" fill="#75513d"/><ellipse cx="153" cy="66" rx="19" ry="17" fill="#f3ddae"/><path d="M135 68L145 63M170 68L161 63" stroke="#704834" stroke-linecap="round" stroke-width="8"/><g fill="#21282b"><circle cx="145" cy="63" r="3"/><circle cx="161" cy="63" r="3"/><ellipse cx="153" cy="69" rx="4" ry="3"/></g><path d="M148 74Q153 78 158 74" stroke="#654737" stroke-width="1.5"/>`;
 const box=(x,y,w,h,color)=>`<path d="M${x+15} ${y}h-15v15m0 ${h-30}v15h15m${w-30} 0h15v-15m0 -${h-30}v-15h-15" fill="none" stroke="${color}" stroke-linecap="round" stroke-width="4"/>`;
 // Components for the manual flight and hunting sequences.
 const lizard=`<g transform="translate(160 55)">
  <path stroke="#654939" stroke-width="13" d="M-99 31Q-59 19 29 25L161 28" stroke-linecap="round"/>
  <path stroke="#9d8950" stroke-width="4" d="M-101 26Q-51 16 32 21L164 23" stroke-linecap="round"/>
  <path fill="#378345" d="M-74 27Q-91 30-101 12Q-82 7-74 27M67 22Q72 6 95 10Q93 23 67 22"/>
  <path stroke="#296643" stroke-width="8" stroke-linecap="round" d="M-10 5Q-37 6-58 16T-95 14"/>
  <path stroke="#fac453" stroke-width="8" stroke-dasharray="6 12" d="M-26 7Q-37 6-58 16T-85 18"/>
  <path d="M-21 2l-2-12 10 7-2-13 12 10 2-15 10 14 4-15 8 18 3-12 6 15z" fill="#ef9339"/>
  <ellipse cx="3" cy="5" rx="27" ry="13" fill="#398548"/>
  <path d="M-21-1Q-6-14 23-4L36-11Q52-9 49 3L44 7 27 8 12 4-4 8Z" fill="#b6d84b"/>
  <path d="M27 7L31 16 38 7Z" fill="#ffe48e"/>
  <path d="M-7 6L-21 12-13 20-5 20M20 4L16 14 25 21 32 20" stroke="#84b84e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="37" cy="-4" r="4.5" fill="#fdd468"/><circle cx="37" cy="-4" r="2.3" fill="#16392d"/>
  <path d="M38 3H48" stroke="#385b33" stroke-width="1.5"/>
 </g>`;
 const radar=(symbol="")=>`<g transform="translate(269 47)"><circle r="38" fill="#123833" stroke="#f2f6dc" stroke-width="2"/>
  <circle r="24" stroke="#a7cbb0" stroke-width="1" opacity=".35" />
  <path d="M-34 11Q-19 1 0 20T36 4" stroke="#55999c" stroke-width="6"/>
  ${symbol?`<circle cx="14" cy="-21" r="13" fill="${symbol==="!"?"#ffbc8f":"#d7f396"}"/><text x="14" y="-15" font-size="18" text-anchor="middle" font-weight="900" fill="#163b31">${symbol}</text>`:'<path d="M0 0L5-34Q23-32 32-13Z" fill="#ffdb6c" class="gf-beam"/>'}
  <path d="M0-10L-6 6 0 3 6 6Z" fill="#fff"/></g>`;
 const iris=`<g transform="translate(160 56)">
  <circle r="43" stroke="#183b32" stroke-width="8" opacity=".7"/>
  <circle r="43" stroke="#fff8db" stroke-width="2.2"/>
  <circle class="gf-fill" transform="rotate(-90)" r="43" stroke="#baff61" stroke-width="5.5" pathLength="100" stroke-dasharray="100" stroke-linecap="round"/>
  <path stroke="#fff" stroke-width="2.5" d="M0-48V-33M0 48V33M-48 0H-33M48 0H33"/></g>`;
 const stick=`<circle cx="56" cy="125" r="40" fill="#123d37db" stroke="#fff" stroke-width="2"/>
   <path d="M29 125H83L74 116M83 125L74 134" stroke="#e6f8ac" stroke-width="4"/>
   <g class="gf-nudge"><circle cx="44" cy="125" r="15" fill="#edffe0"/>${hand(44,125)}</g>`;
 const line=`<path d="M84 92H237" stroke="#fffde5" stroke-width="2" stroke-dasharray="8 6"/>`;
 function frame(code){
  const animal=guided&&mission.species==="igu"?lizard:sloth;
  const track=animal+box(100,14,125,82,code==="lock"?"#ffe376":"#c1ff83");
  switch(code){
   case "find":return '<g transform="translate(138 19) scale(.54)">'+animal+'</g>'+bird(113,98,.85)+action("Buscar",206);
   case "lock":return track+bird(103,140,.68)+action("Seguir",206);
   case "catch":return track+bird(108,129,.86)+action("Capturar",192,111,true,112);
   case "trail":return '<g transform="translate(204,61)"><circle r="51" fill="#1c697b" stroke="#91fbff" stroke-width="6"/><g fill="#88ffff">'+(M()===10?'<ellipse cy="11" rx="17" ry="14"/><circle cx="-24" cy="-5" r="7"/><circle cx="-9" cy="-20" r="7"/><circle cx="9" cy="-20" r="7"/><circle cx="24" cy="-5" r="7"/>':'<path d="M-4 4h8v23H-4z"/><circle r="16" cy="-15"/><circle r="15" cx="-14"/><circle r="15" cx="14"/>')+'</g></g>'+bird(125,128,.86,true)+stick;
   case "search":return '<g transform="translate(67 25) scale(.59)">'+lizard+'</g>'+radar()+bird(107,110,.86,true)+action("Observar",190,112,false,113);
   case "aim":return '<g class="gf-drift">'+lizard+'</g>'+iris+stick+bird(201,125,.78);
   case "approach":return '<g transform="translate(96 15) scale(.63)">'+lizard+'</g>'+box(151,24,86,60,"#ffdf70")+bird(111,106,.85)+action("Planar",205,113);
   case "pounce":return lizard+box(104,15,120,80,"#c1ff83")+'<g class="gf-lunge">'+bird(99,126,.79)+'</g>'+action("Garras",198,111,true,105);
   case "release":return '<g transform="translate(-22 21) scale(.63)">'+lizard+'</g>'+box(41,22,84,67,"#ffdf70")+bird(105,113,.8,true)+action("Desmarcar",185,111,false,116);
   case "look":return sloth+iris+bird(157,128,.78)+'<rect x="12" y="12" width="73" height="35" rx="10" fill="#164438"/><text fill="#d7f99a" font-weight="800" font-size="19" x="26" y="36">1 / 2</text>';
   case "turn":return bird(189,79,1.12,true)+'<path d="M170 46Q199 15 254 35L249 22M254 35L239 41" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="63" cy="122" r="47" fill="#123d37d9" stroke="#fff" stroke-width="2"/><path d="M30 122H92L83 112M92 122L83 132" stroke="#e6f8ac" stroke-width="4"/><circle cx="48" cy="122" r="17" fill="#f8f9eb"/>'+hand(46,122,true);
   case "fly":return bird(143,58,1.04)+'<path d="M101 90L85 119M130 102L113 143M172 91L157 125" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+action("Bater asas",192,113,false,112);
   case "glide":return bird(172,69,1.12)+action("Planar",98,111);
   case "gate":return `<circle cx="254" cy="45" r="24" stroke="#265476" stroke-width="7"/><circle cx="254" cy="45" r="24" stroke="#82ddff" stroke-width="5"/>
    <circle cx="166" cy="69" r="51" stroke="#975524" stroke-width="11"/><circle cx="166" cy="69" r="51" stroke="#ffda62" stroke-width="7"/>
    <circle cx="166" cy="69" r="25" fill="#3d542690" stroke="#fff7c8" stroke-dasharray="4 4" stroke-width="2"/>
    <path d="M157 79Q153 56 179 52L178 65L172 66L176 68Q170 80 157 79" fill="#ffdf5b"/>
    <path d="M152 86L171 63" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${stick}<g class="gf-lineup">${bird(191,138,.68)}</g>`;
   case "level":return line+'<g class="gf-level">'+bird(132,92,.89)+'</g>'+action("Nivelar",203,115,false,99);
   case "view":return bird(147,104,1.12)+action("Câmera",204,15);
   case "more":return bird(135,97,1.02)+'<rect x="249" y="15" width="53" height="44" rx="13" fill="#174437"/><path d="M270 26V48M281 26V48" stroke="white" stroke-width="5"/>'+hand(275,46);
   case "stick":return radar("+")+'<ellipse cx="177" cy="65" rx="44" ry="41" stroke="#bcff89" stroke-width="6"/><path d="M155 77L201 53M179 64L182 48" stroke="#6d482a" stroke-width="8" stroke-linecap="round"/>'+bird(107,118,.76)+action("Pegar",207,113,true);
   case "nest":return radar("N")+'<path d="M112 178L126 86L163 83L157 180" fill="#73563f"/><path d="M75 64L111 112L168 109L202 62" fill="#906944"/><ellipse cx="138" cy="65" rx="64" ry="22" fill="#b48c58"/><ellipse cx="138" cy="64" rx="52" ry="14" fill="#785334"/><ellipse cx="139" cy="56" rx="19" ry="16" fill="#f1eada"/><circle cx="134" cy="39" r="15" fill="#fff8e8"/><circle cx="128" cy="37" r="3" fill="#19232e"/><path d="M126 44L112 48L120 39" fill="#d79729"/>'+'<g class="gf-lunge">'+bird(106,145,.68)+'</g>';
   case "guard":return '<path d="M145 56Q172 29 193 58L235 26L214 61L188 72L157 70L120 50Z" fill="#256591"/><path d="M148 51L179 64L215 54L183 72L165 97L166 73Z" fill="#d95234"/><circle cx="181" cy="57" r="11" fill="#ec5f45"/><path d="M176 59L159 60L170 51Z" fill="#fdd364"/>'+box(115,16,121,86,"#ffdb78")+radar("!")+bird(114,124,.86)+action("Afastar",208,111,true);
  }
 }
 openModal("Como jogar",`<section id="guideSheet"><style>
 #guideSheet .gf-trials{display:flex;gap:6px}
 #guideSheet .gf-trials button{font-size:14px;background:#fff1b6}
 @media(prefers-reduced-motion:no-preference){
   @keyframes gf-nudge{0%,90%,100%{transform:translateX(0)}33%,77%{transform:translateX(23px)}}
   @keyframes gf-drift{0%,100%{transform:translateX(71px)}32%,82%{transform:translateX(0)}}
   @keyframes gf-fill{0%,32%,100%{stroke-dashoffset:100}73%,85%{stroke-dashoffset:0}}
   @keyframes gf-beam{0%,100%{opacity:.42}48%{opacity:1}}
   @keyframes gf-lunge{0%,35%,100%{transform:translate(0,0)}70%,83%{transform:translate(52px,-49px)}}
   @keyframes gf-lineup{0%,100%{transform:translate(-58px,0)}45%,72%{transform:translate(-25px,-39px)}}
   @keyframes gf-level{0%,100%{transform:translateY(-32px)}42%,80%{transform:translateY(0)}}
   .gf-nudge,.gf-drift,.gf-fill,.gf-lineup{animation:gf-nudge 2.6s ease-in-out infinite}
   .gf-drift{animation-name:gf-drift}.gf-fill{animation-name:gf-fill}.gf-lineup{animation-name:gf-lineup}
   .gf-beam{animation:gf-beam 1.35s ease-in-out infinite}
   .gf-lunge{animation:gf-lunge 1.7s ease-in-out infinite}
   .gf-level{animation:gf-level 1.7s ease-in-out infinite}
 }
 </style><nav aria-label="Temas">${chapters.map((c,i)=>`<button id="gfTab${i}">${c.name}</button>`).join("")}</nav>
 <div class="gf-page" id="gfPage" aria-live="polite" aria-atomic="true"></div>
 <div class="gf-actions"><button id="gfBack">Anterior</button><button id="gfNext"></button></div>
 ${playing?"":'<div class="gf-trials"><button id="gfFly">Treinar voo</button><button id="gfHunt">Caça guiada</button></div>'}</section>`,"help");
 function leave(){
   closeModal();
   if(playing){last=0;paused=false}
 }
 function paint(){
  const pages=chapters[group].pages,[code,head,body]=pages[step],end=step===pages.length-1;
  const mode=guided&&group===1?"Treino guiado":flyingLesson&&group===0?"Treino de voo":"Campanha";
  chapters.forEach((c,i)=>$("gfTab"+i).setAttribute("aria-pressed",String(i===group)));
  $("gfPage").innerHTML=`<svg aria-hidden="true" viewBox="0 0 320 180">${forest}${frame(code)}</svg><div><small>${mode} · ${step+1} de ${pages.length}</small><h3>${head}</h3><p>${body}</p></div>`;
  $("gfBack").textContent=step?"Anterior":playing?"Retomar":"Menu";
  $("gfNext").textContent=!end?"Próximo →":playing?"Retomar":"Entendi";
  $("gfNext").onclick=()=>{if(end)leave();else{step++;paint()}};
 }
 if(!playing){
   $("gfHunt").onclick=()=>{leave();$("training").click()};
   $("gfFly").onclick=()=>{leave();trainFlight()};
 }
 chapters.forEach((c,i)=>$("gfTab"+i).onclick=()=>{group=i;step=0;paint()});
 $("gfBack").onclick=()=>{if(step){step--;paint()}else leave()};
 paint();
}



function showStages(){
 const glyphs={
   gate:"M2 12a10 10 0 1 1 20 0 10 10 0 0 1-20 0M7 14l5-5 5 5",
   scan:"M1 12q11-16 22 0-11 16-22 0Zm7 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0",
   hunt:"M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0m7 0h2",
   defend:"M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
   deliver:"m2 12 10-9 10 9m-17-2v10h14V10M10 20v-6h4v6",
   survive:"M4 4q8-3 16 0v5q0 11-8 12-8-1-8-12zM2 12h6l2-4 4 8 2-4h6",
   build:"M4 20 19 5M7 5l13 15M8 16v-6m7-1h6M15 14l1-5",
   final:"m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"
 };
 const row=(m,i)=>{
   const current=i===records.unlock,free=i>records.unlock,pts=records.scores[i];
   const status=free?"Livre":records.mastery?.[i]?"Maestria":pts?"Concluída":current?"Campanha":"Disponível";
   return `<button data-stage="${i}" class="stage ${current?"current":""}" data-kind="${m.type}"><span class="emblem"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[m.type]}"/></svg></span><span class="brief"><span class="overline">${String(i+1).padStart(2,"0")} · ${status}${pts?" · "+pts+" pts":""}</span><b>${m.title}</b><span class="rule">${m.desc}</span></span></button>`
 };
 openModal("25 missões",`<div id="selection"><p>A campanha avança em ordem. Experimente qualquer fase livre sem mudar seu progresso.</p><div class="stagegrid">${missions.map(row).join("")}</div></div>`,"stages");
 $("modal").scrollTop=0;
 document.querySelectorAll("#selection [data-stage]").forEach(b=>b.onclick=()=>start(+b.dataset.stage,false,true))
}

function showRanking(){let list=Object.entries(records.scores).sort((a,b)=>b[1]-a[1]);openModal("Seus recordes",`<p>Melhores resultados neste navegador, por missão. ${records.free?"Voo livre: "+records.free+" pontos.":""}</p>${list.length?list.map(([i,v])=>`<div class="rankingrow"><span>${missions[i]?.title||i}</span><b>${v.toLocaleString("pt-BR")} pts</b></div>`).join(""):"<p>Nenhuma missão concluída ainda.</p>"}`,"ranking")}
function pause(){
 if(!flying())return;
 paused=true;const wasBraking=input.brake;resetControls();input.brake=wasBraking;lookPitch=p.pitch;
 openModal("Voo pausado",`<p><b>${flightSchool?"Treino de voo":mission.title}</b> · ${score} pontos</p><p>${flightSchool||training?$("nextStep").textContent:mission.desc}</p>${masteryCard(false)}
 <div class="dialogactions"><button id="resume" class="primary">Continuar voo</button><button id="reset" class="secondary">Reiniciar</button><button id="instructions" class="secondary">Guia ilustrado</button><button id="moreBtns" class="secondary" ${training||flightSchool?"hidden":""}>${extraButtons?"Menos botões":"Mais botões"}</button><button id="detailPause" class="secondary" ${training||flightSchool?"hidden":""}>Cenas de caça</button><button id="audioPause" class="secondary">${soundOn?"Desativar":"Ativar"} som</button><button id="exit" class="secondary">Menu</button></div>`,"pause");
 $("resume").onclick=()=>{paused=false;closeModal();last=0};$("reset").onclick=()=>flightSchool?trainFlight():start(mission.i,training,expedition);$("instructions").onclick=showHelp;$("exit").onclick=home;
 $("moreBtns").onclick=()=>{extraButtons=!extraButtons;syncActions();$("moreBtns").textContent=extraButtons?"Menos botões":"Mais botões"};
 $("detailPause").onclick=()=>{showHunt8();
   $("huntPlay").textContent="Continuar voo";$("huntPlay").onclick=()=>{closeModal();paused=false;last=0};
   $("huntCampaign").textContent="Voltar à pausa";$("huntCampaign").onclick=()=>{paused=false;pause()};
   $("samplePlay").hidden=true;$("samplePrey").hidden=true;$("h8demo").hidden=true
 };
 $("audioPause").onclick=()=>{toggleSound();$("audioPause").textContent=(soundOn?"Desativar":"Ativar")+" som"};
}
function toggleFocus(){
 if(manualMode()&&flying()){precisionMode();return}
 if(!flying()||training||attack)return;
 route=previewPrey=null;releaseLock();focus=!focus;focusTime=0;focusCandidate=null;lookPitch=p.pitch;
 if(focus)cancelPower();
 syncActions();tone(450,.07)
}
function toggleView(){
 if(!flying())return;
 camera=(camera+1)%3;camFlash=time+.32;
 $("viewName").textContent=views[camera];
 showNotice(["Câmera atrás da harpia","Pelos olhos da harpia","Vista do alto"][camera],1.25);
 syncActions();tone(400+camera*70,.08)
}
function toggleSound(){
 soundOn=!soundOn;const desc=soundOn?"Desativar som":"Ativar som";
 $("sound").title=desc;$("sound").setAttribute("aria-label",desc);setActive("sound",soundOn);tone(420,.12)
}
function cancelPower(){
 input.flap=input.dive=false;p.flapAnim=p.diveAnim=0;
 holds.clear();keys.Space=false;keys.ShiftLeft=false;keys.ShiftRight=false;
}
function isFlapping(){return !!(p&&(input.flap||p.flapAnim>0)&&p.energy>.5)}
function isDiving(){return !!(p&&(input.dive||p.diveAnim>0))}
function glide(){
 if(!flying()||training||attack)return;
 if(flightSchool&&lessonStage!==3)return;
 if(manualMode())scout.ready=false;
 if(route||previewPrey||locked)endAssist();cancelPower();input.brake=!input.brake;
 if(input.brake){lookPitch=manualMode()?0:p.pitch*.35;p.speed=Math.min(p.speed,13)}
 syncActions();tone(input.brake?310:455,.1)
}
function power(id,token){
 if(!flying()||training||attack)return;
 if(route||previewPrey||locked){endAssist();specificHint("Voo manual. Use o botão dourado para retomar.")}
 if(flightSchool&&(lessonStage!==2||id!=="flap"))return;
 if(id==="flap"&&p.energy<2){showNotice("Use Planar para recuperar energia.");return}
 cancelPower();releaseLock();focus=false;focusCandidate=null;focusTime=0;input.brake=false;
 input[id]=true;holds.set(token,id);
 if(id==="flap"){
   p.flapAnim=.98;p.speed=Math.min(31,p.speed+2.4);tone(210,.18)
 }else{p.diveAnim=.54;tone(180,.12)}
 syncActions();
}
function stopPower(token,cancel=false){
 const id=holds.get(token);if(!id)return;
 holds.delete(token);input[id]=false;
 if(cancel)p[id+"Anim"]=0;
 syncActions()
}
$("play").onclick=()=>start(records.unlock);$("training").onclick=()=>start(3,true);
$("stages").onclick=showStages;$("free").onclick=()=>start(25);$("ranking").onclick=showRanking;$("help").onclick=showHelp;
$("close").onclick=()=>{closeModal();if(state==="play")paused=false};
$("modal").addEventListener("cancel",e=>{if(modalKind==="result"){e.preventDefault();return}if(state==="play")paused=false});
// Use pointerdown so a second finger works while the first is steering. A
// synthetic mouse click following the touch must not toggle the action again.
function bindButton(id,action,held=false){
 const b=$(id);
 b.addEventListener("pointerdown",e=>{
  if(e.button>0||!flying())return;
  e.preventDefault();e.stopPropagation();
  if(held)b.setPointerCapture(e.pointerId);
  action(e.pointerId);
 });
 if(held){
  b.addEventListener("pointerup",e=>stopPower(e.pointerId));
  b.addEventListener("pointercancel",e=>stopPower(e.pointerId,true));
  b.addEventListener("lostpointercapture",e=>stopPower(e.pointerId));
 }
 b.addEventListener("click",e=>{
  if(e.detail!==0||!flying())return;
  action("assist");if(held)stopPower("assist")
 });
}
for(const [id,fn] of Object.entries({view:toggleView,sound:toggleSound,focus:toggleFocus,brake:glide,hint:findPrey,grab:activateSkill,skill:activateSkill,drop})){
 bindButton(id,fn)
}
$("pause").onclick=pause;$("quickHelp").onclick=showHelp;
for(const id of ["flap","dive"])bindButton(id,key=>power(id,key),true);
function steer(e){
 if(training||attack)return;
 const b=$("stick").getBoundingClientRect(),stick=steerSurface===$("stick");
 const radius=b.width*(stick?.39:.52);
 let x=(e.clientX-originTouch.x)/radius,y=(e.clientY-originTouch.y)/radius,d=Math.hypot(x,y);
 if(d*radius>6)touchMoved=true;
 if(!stick&&!touchMoved)return;
 const t=clamp((d-.105)/.895,0,1);
 const strength=(.45*t+.55*t*t)/(d||1);
 input.x=x*strength;input.y=y*strength;
 if(flightSchool&&lessonStage<2&&Math.abs(input.x)>.16&&(lessonStage===0||input.x*turnSign<0)){
    if(lessonStage===0&&heldTurn===0)turnSign=Math.sign(input.x);
    turnImpulse=Math.sign(input.x)*.82;
 }
 $("knob").style.transform="translate("+input.x*b.width*.3+"px,"+input.y*b.width*.3+"px)";
}
function releaseSteering(e){
 if(e.pointerId!==stickPointer)return;
 const select=e.type==="pointerup"&&steerSurface===cv&&!touchMoved;
 if(e.type==="pointerup"&&steerSurface===$("stick")&&manualMode()&&flying()&&!attack&&time-stickBegan<.047&&(input.x||input.y)){
   scout.ready=false;
   manualSteer(input.x,input.y,.047-(time-stickBegan),1,p.wing,false,false)
 }
 stickPointer=null;steerSurface=null;input.x=0;input.y=0;$("knob").style.transform="";
 if(select)triggerAt(e.clientX,e.clientY);
}
for(const surface of [$("stick"),cv]){
 surface.addEventListener("pointerdown",e=>{
  if(e.button>0||!flying()||stickPointer!==null||attack)return;
  e.preventDefault();stickBegan=time;stickPointer=e.pointerId;steerSurface=surface;touchMoved=false;
  const b=surface.getBoundingClientRect();
  originTouch=surface===cv?{x:e.clientX,y:e.clientY}:{x:b.left+b.width/2,y:b.top+b.height/2};
  surface.setPointerCapture(e.pointerId);steer(e);
 });
 surface.addEventListener("pointermove",e=>{if(!training&&e.pointerId===stickPointer)steer(e)});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])surface.addEventListener(ev,releaseSteering);
}
window.addEventListener("keydown",e=>{
 if(cinema8){sceneKey8(e);return}
 if(!flying()||e.altKey||e.ctrlKey||e.metaKey)return;
 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","Escape"].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if((training||flightSchool&&!["Space","KeyG","ArrowLeft","ArrowRight","KeyA","KeyD"].includes(e.code))&&!["KeyH","KeyC","KeyE","KeyP","Escape"].includes(e.code))return;
 keys[e.code]=true;
 const shortcuts={KeyC:toggleView,KeyE:activateSkill,KeyR:drop,KeyP:activateSkill,KeyH:showHelp,KeyF:toggleFocus,KeyG:glide,Escape:pause};
 if(shortcuts[e.code])shortcuts[e.code]();
 if(e.code==="Space")power("flap",e.code);
 if(e.code==="ShiftLeft"||e.code==="ShiftRight")power("dive",e.code);
});
window.addEventListener("keyup",e=>{keys[e.code]=false;stopPower(e.code)});
window.addEventListener("blur",()=>{
 if(!flying())return;
 const wasGliding=input.brake;
 resetControls();input.brake=wasGliding;syncActions()
});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&flying())pause()});
document.addEventListener("contextmenu",e=>{if(flying())e.preventDefault()});

// Portable perspective renderer for devices that expose Canvas 2D but not WebGL.
function renderSoftware(mesh,cam,at,fov,sky){
 const ctx=cpu,W=cv.width,H=cv.height,focal=H/(2*Math.tan(fov/2)),draws=[],dir=norm(sub(at,cam));
 const rgba=(c)=>"rgb("+c.map(v=>Math.round(clamp(v,0,1)*255)).join(",")+")";
 const fog=(c,d)=>c.map((v,i)=>mix(v,sky[i],clamp(1-Math.exp(-d*(worldWeather==="chuva"?.0055:.0031)),0,.88)));
 function proj(q){const a=transform(viewproj,q);if(a[3]<1.2)return null;return{x:W*(a[0]/a[3]+1)/2,y:H*(1-a[1]/a[3])/2,z:a[3],s:focal/a[3]}}
 function poly(points,fill){if(points.some(x=>!x))return;ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fill()}
 function ellipse(x,y,rx,ry,c){if(rx<.2||ry<.2)return;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,Math.min(rx,2000),Math.min(ry,1800),0,0,TAU);ctx.fill()}
 let horizon=H*.5+focal*Math.tan(Math.asin(clamp(dir[1],-.8,.8)));horizon=clamp(horizon,-H,H*2);
 const roll=horizonRoll(),pad=roll?Math.ceil(Math.abs(roll)*Math.max(W,H))+2:0;
 if(roll){ctx.save();ctx.translate(W*.5,H*.5);ctx.rotate(-roll);ctx.translate(-W*.5,-H*.5)}
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,rgba(mul(sky,.95)));grad.addColorStop(clamp(horizon/H,.01,.98),rgba(sky));grad.addColorStop(1,rgba(fog(C.ground,85)));ctx.fillStyle=grad;ctx.fillRect(-pad,-pad,W+2*pad,H+2*pad);
 if(horizon<H+pad){const top=Math.max(-pad,horizon);ctx.fillStyle=rgba(fog(C.ground,280));ctx.fillRect(-pad,top,W+2*pad,H+pad-top)}
 for(let i=0;i<13;i++){let x=W*i/12,y=horizon+Math.sin(i*1.7)*H*.013;ellipse(x,y,W*.13,H*.055,rgba(fog(color("5e826e"),380)))}
 if(roll)ctx.restore();
 if(!cinema8){
 // River and terrain are projected from the same 3D world coordinates.
 for(let z=-520;z<520;z+=18){let p1=proj([riverX(z)-24,3,z]),p2=proj([riverX(z)+24,3,z]),p3=proj([riverX(z+18)+24,3,z+18]),p4=proj([riverX(z+18)-24,3,z+18]);if(p1&&p2&&p3&&p4){let d=(p1.z+p3.z)/2;if(d<540)draws.push({d:d+4,draw:()=>poly([p1,p2,p3,p4],rgba(fog(C.river,d)))})}}
 const holes=openings();
 function solidLine(o,col){
   const A=o.a,B=o.b;
   const da=dot(sub(A,cam),dir),db=dot(sub(B,cam),dir);
   if(Math.max(da,db)<1.25)return;
   const a=proj(da<1.25?mixVec(A,B,(1.26-da)/(db-da)):A);
   const b=proj(db<1.25?mixVec(B,A,(1.26-db)/(da-db)):B);
   if(!a||!b)return;
   const d=(a.z+b.z)/2,r0=o.r*a.s,r1=(o.rEnd??o.r)*b.s;
   if(Math.min(a.x-r0,b.x-r1)>W||Math.max(a.x+r0,b.x+r1)<0||
      Math.min(a.y-r0,b.y-r1)>H||Math.max(a.y+r0,b.y+r1)<0)return;
   const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1;
   const edge=(v,r)=>({x:v.x-r*dy/n,y:v.y+r*dx/n});
   const opacity=Math.max(.5,projectedTreeOpacity(holes,W,H,(a.x+b.x)/2,a.y,b.y,Math.abs(dx)/2+r0,d));
   draws.push({d,opacity,draw:()=>{
     const ink=rgba(fog(col,d));
     poly([edge(a,r0),edge(a,-r0),edge(b,-r1),edge(b,r1)],ink);
     if(n<r0+r1)ellipse(b.x,b.y,r1,r1,ink)
   }})
 }
 for(let t of trees){if(t.handbuilt)continue;
  if(t.trunk&&Math.abs(cam[0]-t.x)<440&&Math.abs(cam[2]-t.z)<440)solidLine(t.trunk,C.bark);
  let q=proj([t.x,t.h,t.z]),mid=proj([t.x,t.h*.65,t.z]);if(!q||!mid||q.z>430||q.x<-W*.4||q.x>W*1.4||q.y<-H*.5||q.y>H*1.65)continue;let r=Math.min(420,12*q.s),bottom=proj([t.x,t.base,t.z])||{x:mid.x,y:H*2};const d=q.z;
  const opacity=projectedTreeOpacity(holes,W,H,q.x,q.y,bottom.y,1.6*r,d);
  if(opacity<.03)continue;
  draws.push({d,opacity,draw:()=>{
  const trunk=rgba(fog(C.bark,d));ctx.strokeStyle=trunk;ctx.lineCap="round";
  const leaf=t.leaf||C.leaf[1];for(let k=0;k<5;k++){let a=k*2.39+t.x*.04,xx=q.x+Math.cos(a)*r*.68,yy=q.y+Math.sin(a)*r*.28+r*.18;ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(.7,q.s*.75);ctx.beginPath();ctx.moveTo(mid.x,mid.y);ctx.lineTo(xx,yy);ctx.stroke();ellipse(xx,yy,r*.83,r*.42,rgba(fog(mul(leaf,.85+k*.055),d)))}
  ellipse(q.x,q.y-r*.12,r*.91,r*.48,rgba(fog(mul(leaf,1.13),d)));
 }})}
 // Render nearby solid branches with world positions; these are the same segments used by collisions.
 for(const o of obstacles){
   if(o.lesson||o.ledge||Math.abs(cam[0]-o.a[0])>145||Math.abs(cam[2]-o.a[2])>145)continue;
   solidLine(o,o.trunk?C.bark:o.vine?C.leaf[5]:C.branch)
 }
 }
 // Dynamic polygon mesh renders articulated wings, other animals, gates and cargo.
 const a=mesh.a;for(let i=0;i<a.length;i+=27){let p0=proj([a[i],a[i+1],a[i+2]]),p1=proj([a[i+9],a[i+10],a[i+11]]),p2=proj([a[i+18],a[i+19],a[i+20]]);if(!p0||!p1||!p2)continue;if(Math.max(p0.x,p1.x,p2.x)<0||Math.min(p0.x,p1.x,p2.x)>W||Math.max(p0.y,p1.y,p2.y)<0||Math.min(p0.y,p1.y,p2.y)>H)continue;let d=(p0.z+p1.z+p2.z)/3,l=.72+.35*Math.abs(dot([a[i+3],a[i+4],a[i+5]],[-.45,.8,.4])),col=rgba(fog(mul([a[i+6],a[i+7],a[i+8]],l),d));if(i<mesh.perchFloats&&d<6)continue;
  draws.push({d,draw:()=>poly([p0,p1,p2],col)})}
 draws.sort((a,b)=>b.d-a.d);for(const entry of draws){if(entry.opacity!=null)ctx.globalAlpha=entry.opacity;entry.draw();if(entry.opacity!=null)ctx.globalAlpha=1}
}
function loop(t){
 let remaining=last?Math.min(.14,(t-last)/1000):0;last=t;
 if(cinema8){
   if(cinema8.hold&&cinema8.frozenSize===cv.clientWidth+"x"+cv.clientHeight){requestAnimationFrame(loop);return}
   cinema8.frozenSize=cinema8.hold?cv.clientWidth+"x"+cv.clientHeight:null;
   advance8(remaining)
 }
 else if(state==="home"){homeT+=remaining;worldTime+=remaining}
 else while(remaining>0&&flying()){const dt=Math.min(remaining,.025);tickWorld(dt);remaining-=dt}
 render();
 if(flying()){
  updateMarkers();if(t-uiLast>65){updateHud();uiLast=t}
 }
 requestAnimationFrame(loop);
}
try{if(!gpu&&!cpu)throw new Error("Renderização indisponível");if(gpu)setupGL();else{staticBuffer={};dynBuffer={};}if(location.hash==="#treino")start(3,true);
 else if(location.hash==="#iguana")start(4,false,true);
 else if(/^#fase-([1-9]|1[0-9]|2[0-5])$/.test(location.hash))start(Number(location.hash.slice(6))-1,false,true);
 else if(location.hash==="#campanha")start(records.unlock);
 else if(location.hash==="#aneis")start(0);
 else if(location.hash==="#voo")trainFlight();
 else{makeWorld(609,"claro",false,false);if(location.hash==="#predacao")showHunt8();else if(location.hash==="#fases")showStages();else if(location.hash==="#guia")showHelp()}
 requestAnimationFrame(loop)}catch(e){console.error(e);$("play").disabled=true;$("free").disabled=true;$("stages").disabled=true;$("home").style.background="#f4f7e9";$("home").querySelector("p").textContent="Não foi possível iniciar o motor 3D. Tente abrir a página em um navegador com WebGL habilitado."}
