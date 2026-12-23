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
 return camera===1&&p&&state!=="home"&&!reduceBank?.matches?p.bank*(focus?.055:.155):0;
}
function lookAt(eye,at,roll=0){
 const z=norm(sub(eye,at)),r=norm(cross([0,1,0],z)),u=cross(z,r);
 const c=Math.cos(roll),s=Math.sin(roll);
 const x=roll?sub(mul(r,c),mul(u,s)):r,y=roll?add(mul(r,s),mul(u,c)):u;
 return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function transform(m,p){const [x,y,z]=p;return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]]}
class Mesh{
 constructor(skip=false){this.a=[];this.skip=skip}
 tri(a,b,c,col){if(this.skip)return;const n=norm(cross(sub(b,a),sub(c,a)));for(const v of [a,b,c])this.a.push(...v,...n,...col)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 ball(o,s,col,lat=5,lon=8,rotation=0){const pts=[];for(let j=0;j<=lat;j++){const a=j/lat*PI,row=[];for(let i=0;i<=lon;i++){const b=i/lon*TAU;const x=Math.sin(a)*Math.cos(b)*s[0],z=Math.sin(a)*Math.sin(b)*s[2];row.push([o[0]+x*Math.cos(rotation)-z*Math.sin(rotation),o[1]+Math.cos(a)*s[1],o[2]+x*Math.sin(rotation)+z*Math.cos(rotation)])}pts.push(row)}
 for(let j=0;j<lat;j++)for(let i=0;i<lon;i++)this.quad(pts[j][i],pts[j+1][i],pts[j+1][i+1],pts[j][i+1],col)}
 tube(a,b,r1,r2,col,n=7){const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);if(len(axis)<.1)return;const A=[],B=[];for(let i=0;i<=n;i++){const ang=i/n*TAU,dir=add(mul(u,Math.cos(ang)),mul(v,Math.sin(ang)));A.push(add(a,mul(dir,r1)));B.push(add(b,mul(dir,r2)))}for(let i=0;i<n;i++){this.quad(A[i],A[i+1],B[i+1],B[i],col);this.tri(b,B[i],B[i+1],col);this.tri(a,A[i+1],A[i],col)}}
 ring(center,axis,r,th,col,n=36){const u=norm(cross(axis,[0,1,0])),v=norm(cross(axis,u));for(let i=0;i<n;i++){const get=(a,rad)=>add(center,add(mul(u,Math.cos(a)*rad),mul(v,Math.sin(a)*rad))),a=i/n*TAU,b=(i+1)/n*TAU;this.quad(get(a,r-th),get(a,r+th),get(b,r+th),get(b,r-th),col)}}
}
let terrainCount=0;
let prog,loc,staticBuffer,dynBuffer,staticCount=0,staticChunks=[],viewproj,eye;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function setupGL(){
 const vs=shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform vec3 eye;varying vec3 vColor;varying float depth;void main(){gl_Position=vp*vec4(p,1.);float l=.70+.35*abs(dot(normalize(n),normalize(vec3(-.45,.8,.4))));vColor=c*l;depth=distance(eye,p);}`);
 const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;
varying vec3 vColor;
varying float depth;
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
  const base=[tx,ty,tz],top=[tx+1,ty+th,tz-1];m.tube(base,top,r,r*.39, C.bark,6);m.tube(base,[tx-2,ty+6,tz],r*1.4,r*.55,C.branch,5);
  let count=3+Math.floor(rand()*2);
  for(let k=0;k<count;k++){const aa=rand()*TAU,span=7+rand()*10,yy=ty+th*(.64+rand()*.23),end=[tx+Math.cos(aa)*span,yy+3+rand()*5,tz+Math.sin(aa)*span];m.tube([tx,yy,tz],end,r*.49,.25,C.branch,5);if(k<2){obstacles.push({a:[tx,yy,tz],b:end,r:.7});const perch=add(end,[Math.cos(aa)*7,-2,Math.sin(aa)*7]);m.tube(end,perch,.32,.14,C.branch,5);obstacles.push({a:end,b:perch,r:.35});anchors.push({p:perch,tree:tree})}
   let sz=6+rand()*7;m.ball(add(end,[0,3.2,0]),[sz,4+rand()*4,sz*.9],mul(leaf,.9+rand()*.17),3,6,aa);
   if(rand()<.14){const v=add(end,[0,-8-rand()*7,0]);m.tube(end,v,.22,.12,C.leaf[5],4);obstacles.push({a:end,b:v,r:.36})}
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
 if(extra){for(let i=0;i<12;i++){if(isSloth()&&i<5||mission.i===4)continue;let z=-220+i*38,x=Math.sin(i*1.5)*27,y=53+Math.cos(i*.8)*13;const a=[x-17,y,z],b=[x+17,y+5,z+3];m.tube(a,b,1.4,.5,C.branch,8);obstacles.push({a,b,r:1.4});m.tube(a,[a[0],4,z],1.6,2.2,C.bark,7)}}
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
 ["Olhos de caçadora","Reconhecimento","scan",2,"claro","preg",0,0,"Toque em cada preguiça ou mantenha a mira sobre ela com Foco."],
 ["O primeiro alimento","Caça de precisão","hunt",1,"claro","preg",0,0,"Toque em Buscar e depois em Seguir. Quando ficar verde, toque em Capturar."],
 ["Refeição fugidia","Caça em movimento","hunt",1,"claro","igu",0,1,"Toque em Buscar e depois em Seguir. Quando o botão ficar verde, toque em Capturar."],
 ["Caça aérea","Perseguição","hunt",1,"claro","ara",0,0,"Persiga uma arara em voo; antecipe a curva, economize energia e acione as garras."],
 ["O bando em alerta","Defesa coletiva","hunt",1,"claro","mac",0,1,"O grupo de macacos emite alertas e foge. Ataque um animal isolado."],
 ["Carga preciosa","Transporte","deliver",1,"claro","preg",0,0,"Capture uma presa e leve-a ao ninho. Voe com cuidado: o peso reduz a velocidade e a subida."],
 ["A chuva chega","Voo na chuva","gate",6,"chuva",null,0,1,"Ventos deslocam o voo. Cruze os anéis da rota em segurança."],
 ["Caçada ao entardecer","Visibilidade reduzida","hunt",1,"tarde","qua",0,1,"Busque um quati entre as árvores; cuide de sua energia."],
 ["Território de caça","Mapeamento","scan",4,"claro",null,0,0,"Toque em Buscar e em Seguir para identificar quatro animais diferentes."],
 ["Invasores do território","Defesa do ninho","defend",3,"claro",null,0,0,"Afaste bandos de aves que se aproximam do ninho. Toque em Perseguir e, de perto, em Afastar."],
 ["Material para o ninho","Construção","build",3,"claro",null,0,1,"Use Buscar graveto e Pegar. Depois toque em Voltar ao ninho."],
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
function initGates(m){
 gates=[];for(let i=0;i<m.goal&&m.type==="gate";i++){
  let z=-200+i*(m.i>=18?82:60),x=Math.sin(i*1.21)*(m.i===0?30:48)+(m.fragment?12:0);
  const y=m.i===1?52+Math.sin(i*1.6)*7:m.weather==="fogo"?86+Math.sin(i)*10:m.i===20?66+Math.sin(i)*6:77+Math.sin(i*1.1)*13;
  if(m.i===0){gates.push([x,y,z]);continue}gates.push([x,y,z])
 }
}
function initSticks(rand){sticks=[];let list=anchors.filter(a=>Math.abs(a.p[0]-nest[0])<125&&Math.abs(a.p[2]-nest[2])<125&&distance(a.p,nest)>22);for(let i=0;i<17&&list.length;i++){let a=randChoice(list,rand);sticks.push({pos:add(a.p,[0,4,0]),used:false})}}
function initIntruders(rand){intruders=[];for(let i=0;i<mission.goal+2;i++){let a=rand()*TAU,d=30+i*9;intruders.push({pos:add(nest,[Math.cos(a)*d,9+rand()*13,Math.sin(a)*d]),angle:a,phase:rand()*TAU,active:true})}}
// Camera mode is independent of the lens. The same physical direction is used
// for steering, targeting and the on-screen reticle.
const views=["Atrás","Olhos","Do alto"],DETECT_TIME=.68;
let training=false,locked=null,guide=null,guideUntil=0,camFlash=0,lookPitch=0,tracking=false;
let stickPointer=null,steerSurface=null,originTouch=null,touchMoved=false,holds=new Map();
const isSloth=()=>mission.species==="preg";
const isLesson=()=>mission.i===2||mission.i===3;
const flying=()=>state==="play"&&!paused;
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
   const q=prey[n],[x,y,z]=positions[n],side=n%2?-1:1;
   const angle=(n%3-1)*.19+.07,dir=[Math.cos(angle),0,Math.sin(angle)];
   const middle=[x,y-.7,z];
   const along=d=>add(middle,mul(dir,d*side));
   const root=along(21),joint=along(10),tip=along(-10);
   q.limb={dir,side,angle,root,joint,tip,span:5.25,cycle:.3+n*1.73};
   q.base=[x,y,z];q.phase=n*2.64;q.alert=0;
   runIguana(q,0,60);
   obstacles.push({a:root,b:joint,r:.89,ledge:true},{a:joint,b:tip,r:.57,ledge:true});
   trees.push({x:root[0],z:root[2],r:1.3,base:0,h:y+12,handbuilt:true});
 }
 // Keep non-objective animals on their own trees, never on the same runway.
 for(const q of prey.slice(8)){
   if(q.key==="igu")q.extraIguana=true;
 }
}
function runIguana(q,dt,range){
 const a=q.limb;
 const alarm=range<25&&!previewPrey;
 a.cycle+=dt*(alarm?1.16:.57);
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
 const perches=[[1.2,64.6,-243],[-8.4,63.5,-204],[19,67,-143],[-23,64,-68]];
 for(let i=0;i<perches.length;i++){
   const q=prey[i];q.base=perches[i].slice();q.pos=q.base.slice();q.branch=true;q.yaw=PI+.32;
   const [x,y,z]=q.base,from=[x+(i%2?-13:13),y+1,z+7],joint=[x-.88,y+1.64,z+2.7],end=[x+1.35,y+1.64,z-3.6];
   q.branchPoints=[from,joint,end];
   obstacles.push({a:from,b:joint,r:.39,lesson:true},{a:joint,b:end,r:.23,lesson:true});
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
 return q.alive&&!q.extraIguana&&(!mission.species||q.key===mission.species)&&(mission.type!=="scan"||!seen.has(q.id));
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
 openModal("Treino de voo concluído",'<p>Você fez curvas para os dois lados, ganhou velocidade e voltou a planar. Na campanha, use Alinhar para apontar ao próximo anel.</p><div class="dialogactions"><button id="playNow" class="primary">'+(records.unlock?"Continuar campanha":"Iniciar campanha")+'</button><button id="retry" class="secondary">Repetir</button><button class="secondary" id="backhome">Menu</button></div>',"result");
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
let previewElapsed=0,previewPrey=null,route=null,attack=null,hadChance=false,slowFor=0,seekTime=0,extraButtons=false;
let tutorMsg="",msgLife=0,still=0,prep=0;
const scanOnly=()=>mission.type==="scan";
const huntMode=()=>["scan","hunt","deliver","survive","final","free"].includes(mission.type)&&!carry;
function resetGuide(){
 flightSchool=false;
 previewPrey=route=attack=null;slowFor=seekTime=msgLife=still=prep=0;hadChance=false;tutorMsg="";
}
function specificHint(msg,seconds=2.5){tutorMsg=msg;msgLife=seconds}
function endAssist(){
 previewPrey=route=null;releaseLock();guide=null;guideUntil=0;focus=false;focusCandidate=null;focusTime=0;
 p.focusId=-1;lookPitch=p.pitch;seekTime=0;slowFor=0;hadChance=false;
}
function homeIn(pos,dt){
 const [turn,elev]=aimAngles(pos);
 p.yaw+=clamp(turn,-dt*2.55,dt*2.55);
 p.pitch=lookPitch=mix(p.pitch,clamp(elev,-1.28,1.23),1-Math.exp(-dt*9));
}
function findPrey(){
 if(p.recoverLift>0){p.recoverLift=0;p.flapAnim=0}
 const q=suggested();
 if(!q){specificHint("Voe até outra parte da floresta.");return}
 endAssist();cancelPower();input.brake=true;
 previewElapsed=0;previewPrey=guide=q;guideUntil=time+90;prep=distance(p.pos,q.pos);
 p.speed=Math.min(8,p.speed);msgLife=0;tone(550,.12);
}
function lockPrey(q){
 if(!q||!eligible(q))return;
 input.x=input.y=0;previewPrey=null;route=null;hadChance=false;slowFor=seekTime=msgLife=0;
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
function canStrike(q){
 if(!q||!eligible(q))return false;
 const d=distance(q.pos,p.pos);
 // Inside the reach of the claws a rapidly turning bearing is unstable.
 return d<=3.6||d<11&&(q===locked||isAligned(q.pos,11,.45));
}
function readyPrey(){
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
 if(carry)return{pos:nest,mode:"home"};
 if(t==="gate")return{pos:gates[progress],mode:"gate"};
 if(t==="build"||t==="defend"){
  const build=t==="build",items=build?sticks:intruders,ok=build?q=>!q.used:q=>q.active;
  const next=preferredTarget(items,ok,build?11:16,build?.1:.15);
  const obj=next||(route?.obj&&ok(route.obj)?route.obj:preferredTarget(items,ok));
  if(obj)return{obj,pos:obj.pos,mode:t,ready:!!next}
 }
 return null
}
function goTo(goal){
 if(!goal?.pos)return;
 endAssist();cancelPower();input.brake=false;route=goal;prep=distance(p.pos,goal.pos);msgLife=0;p.speed=Math.min(p.speed,14);tone(460,.095)
}
function routePoint(){
 return route?.obj?route.obj.pos:route?.pos
}
function approaching(){
 return tracking&&locked&&eligible(locked)
}
function currentAction(){
 if(attack)return "strike";
 const dest=localTarget();
 if(dest){
   if(dest.ready)return dest.mode==="build"?"pick":"repel";
   if(route)return "sailing";
   return dest.mode;
 }
 if(readyPrey())return "catch";
 if(approaching())return "follow";
 if(previewPrey&&eligible(previewPrey))return "track";
 return "search"
}
function activateSkill(){
 if(!flying()||attack||flightSchool)return;
 const k=currentAction();
 if(!["follow","sailing"].includes(k)){const glideOn=input.brake;resetControls();input.brake=glideOn;}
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
 else if(k==="repel"||k==="pick"){route=null;grab();if(carry){input.brake=true;focus=false}}
 else if(k==="sailing")specificHint("Arraste para pilotar por conta própria.",1.6);
 else goTo(localTarget());
 updateHud()
}
function cleanMiss(){
 endAssist();input.brake=true;slowFor=0;hadChance=false;
 if(mission.i===4){p.recoverLift=1.62;p.flapAnim=0;p.collisionCd=Math.max(1.65,p.collisionCd)}
 specificHint("A presa escapou. Toque em Buscar para tentar de novo.",3.2)
}
function tickWorld(dt){
 if(!flying())return;
 if(flightSchool){tickFlight(dt);return}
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
      grab(a.q);if(flying()&&carry)specificHint("Presa segura. Toque em Voltar ao ninho.",3);
   }
   return
 }
 const manual=!training&&(Math.abs(input.x)>.08||Math.abs(input.y)>.08||keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown||keys.KeyW||keys.KeyA||keys.KeyD||keys.KeyS);
 if(p.recoverLift>0){
   if(manual||locked||previewPrey||input.flap||input.dive||p.flapAnim>.12||isDiving()){p.recoverLift=0}
   else{
     p.recoverLift=Math.max(0,p.recoverLift-dt);
     p.pitch=lookPitch=mix(p.pitch,.83,1-Math.exp(-dt*7));
     p.speed=mix(p.speed,14,1-Math.exp(-dt*6));
     p.pos=add(p.pos,mul(forward(p.yaw,p.pitch),p.speed*dt));
     p.pos[1]=Math.min(115,p.pos[1]+dt*3);
     p.flapAnim=.07;time+=dt;worldTime+=dt;updateBank(dt);
     if(!p.recoverLift){p.flapAnim=0;p.pitch=lookPitch=0}
     return
   }
 }
 if(manual){
   if(route||previewPrey||locked)endAssist();
   still=0
 }
 if(previewPrey&&eligible(previewPrey)&&!readyPrey()){
   const aim=aimAngles(previewPrey.pos);aim[1]=clamp(aim[1],-1.28,1.23);
   if(Math.abs(aim[0])>.02||Math.abs(aim[1]-p.pitch)>.03){
      homeIn(previewPrey.pos,dt*1.55);worldTime+=dt;updateBank(dt);return
   }
 }
 if(training){
   // While a lesson is waiting for input, no airborne timers, energy,
   // animals or distance advance. The bird remains alive in the scene.
   if(!approaching()||readyPrey()){
      worldTime+=dt*.24;updateBank(dt);return
   }
 }
 if(previewPrey){
   if(!eligible(previewPrey)){previewPrey=null}
   else if(!previewPrey.limb&&previewElapsed<.5&&!readyPrey()){
     previewElapsed+=dt;aimAt(previewPrey);dt*=.23
   }else if(!readyPrey()){
     // Selecting pauses forward movement until the pilot explicitly follows.
     // Moving the stick or using a flight button still hands control back.
     if(previewPrey.limb)runIguana(previewPrey,dt*.55,distance(p.pos,previewPrey.pos));
     aimAt(previewPrey);worldTime+=dt*.5;updateBank(dt);return
   }
 }
 if(approaching()){
    seekTime+=dt;
    if(seekTime>45&&!training){cleanMiss();return}
 }
 if(route){
   const dest=localTarget();
   if(!dest||dest.mode!==route.mode||!dest.obj&&route.pos!==dest.pos){route=null}
   else if(dest.ready){dt*=.15}
 }
 const can=readyPrey();
 if(can&&(approaching()||can===previewPrey||mission.i===4&&!manual&&!isFlapping()&&!isDiving())){
   if(can===previewPrey){previewPrey=null;locked=guide=can;tracking=true;focus=true;input.brake=true}
   if(!locked&&mission.i===4){locked=guide=can;tracking=true;focus=true;input.brake=true}
   if(!hadChance){hadChance=true;slowFor=mission.i===4?6:mission.i<=7?4.8:3.25;tone(690,.12)}
   if(slowFor>0){
      slowFor=Math.max(0,slowFor-dt);
      if(distance(p.pos,can.pos)<5){worldTime+=dt*.15;updateBank(dt);return}
      dt*=mission.i===4?.025:.036
   }else if(mission.i===4||distance(can.pos,p.pos)<4.5){
      cleanMiss();return
   }
 }else if(hadChance&&!can){cleanMiss();return}
 const prev=progress,wasCarrying=!!carry,wasFollowing=!!locked,prevRoute=route;
 update(dt);
 if(!flying())return;
 if(prev!==progress||wasCarrying!==!!carry){
   if(mission.type!=="survive"){
    endAssist();input.brake=true;msgLife=0;
    if(scanOnly())specificHint("Identificação feita. Busque outro animal.",2.6);
    if(mission.type==="gate")specificHint("Anel atravessado. Alinhe o próximo.",1.6);
    if(wasCarrying)specificHint(mission.type==="build"?"Graveto entregue. Busque o próximo.":"Alimento entregue. Busque outra presa.",2.3);
   }
 }else if(wasFollowing&&!locked&&!manual)cleanMiss();
 if(prevRoute&&route&&route.obj&&(route.obj.used||route.obj.active===false))route=null
}
function triggerAt(x,y){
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
 if(!training)selectInScene(x,y)
}

function chooseAnimal(q){
 if(!q||!q.alive||!flying())return;
 if(mission.type==="scan"&&seen.has(q.id)){showNotice("Já observada. Procure outra.",1.8);return}
 if(mission.species&&q.key!==mission.species){showNotice("Procure "+species[mission.species].name.toLowerCase()+" nesta missão.",1.9);return}
 cancelPower();focus=true;input.brake=true;locked=q;tracking=true;guide=q;guideUntil=time+10;
 aimAt(q);focusTime=0;p.focusId=q.id;focusCandidate=q;syncActions();tone(455,.07)
}
function selectInScene(x,y){
 if(!flying()||carry||!viewproj||["gate","build","defend"].includes(mission.type))return;
 const b=cv.getBoundingClientRect();let pick=null,min=Infinity;
 for(const q of prey){
   if(!eligible(q)||distance(q.pos,p.pos)>125)continue;
   const xy=project(facePoint(q));if(!xy||Math.abs(xy[0])>1.05||Math.abs(xy[1])>1.05)continue;
   const d=Math.hypot(x-b.left-(xy[0]+1)*b.width/2,y-b.top-(1-xy[1])*b.height/2);
   const radius=clamp(b.height*1.6/Math.max(7,distance(eye,q.pos)),isSloth()?33:24,75);
   if(d<=radius&&d<min){pick=q;min=d}
 }
 if(pick)lockPrey(pick);
}
function start(index,practice=false){
 resetGuide();training=practice;mission=index===25?FREE:missions[clamp(index,0,24)];const r=rng(151+index*97);
 resetControls();releaseLock();guide=null;guideUntil=0;lookPitch=0;camFlash=0;
 makeWorld(609+Math.floor(index/3)*19,mission.weather,mission.fragment,mission.extra);
 initPrey(mission,r);prepareLesson();initGates(mission);initSticks(r);if(mission.type==="defend")initIntruders(r);else intruders=[];
 p={pos:mission.type==="build"||mission.type==="defend"?add(nest,[0,14,-40]):[0,["hunt","scan","deliver"].includes(mission.type)?68:77,-280],yaw:0,pitch:0,bank:0,lastYaw:0,speed:isLesson()?4.2:18,health:mission.i===20?64:100,energy:100,food:mission.type==="survive"?44:85,wing:mission.i===20?.57:1,collisionCd:0,grabCd:0,grabAnim:0,flapAnim:0,diveAnim:0,focusId:-1};
 progress=0;time=0;score=0;carry=null;attempts=0;successful=0;collisions=0;seen.clear();particles=[];
 focus=false;focusTime=0;focusCandidate=null;currentTarget=null;camera=0;paused=false;modalKind="";state="play";
 closeModal();$("home").hidden=true;$("playui").hidden=false;$("effects").style.opacity=mission.weather==="chuva"?.6:0;
 $("chapter").textContent=training?"Treino de caça":index===25?"Exploração":"Missão "+(index+1)+" de 25";
 $("mission").textContent=index===2?"Observe 2 preguiças":index===3?"Capture a preguiça":index===4?"Capture a iguana":mission.title;
 $("objective").textContent=mission.desc;
 input.brake=isLesson()||huntMode()||training;hitFlash=0;last=0;
 $("notice").classList.remove("visible");noticeUntil=0;
 syncActions();updateHud()
}

function showNotice(msg,seconds=2){if(flying()&&!training)specificHint(msg,seconds);$("notice").textContent=msg;$("notice").classList.add("visible");noticeUntil=time+seconds}
function tone(f=350,d=.08,v=.045,type="triangle"){if(!soundOn)return;try{audio=audio||new (AudioContext||webkitAudioContext)();if(audio.state==="suspended")audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(50,f*.58),audio.currentTime+d);g.gain.setValueAtTime(v,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d+.01)}catch{}}
function hurt(n,why){if(p.collisionCd>0)return;p.collisionCd=1.3;p.health=Math.max(0,p.health-n);p.energy=Math.max(0,p.energy-n*.7);p.speed*=.65;p.wing=Math.max(.42,p.wing-n*.004);p.pitch=Math.max(p.pitch,.08);collisions++;hitFlash=1;showNotice(why);tone(115,.2,.11,"sawtooth");if(navigator.vibrate)navigator.vibrate(70);if(p.health<=0)finish(false,"A harpia se feriu demais.")}
function spawnBits(pos,kind,count=12){for(let i=0;i<count;i++)particles.push({pos:pos.slice(),v:[(Math.random()-.5)*12,Math.random()*6,(Math.random()-.5)*12],life:.5+Math.random()*.6,kind})}
function food(q){p.food=clamp(p.food+q.sp.food,0,100);p.energy=clamp(p.energy+9,0,100)}
function isAligned(q,distLimit=10,dotLimit=.67){let d=sub(q,p.pos);return len(d)<distLimit&&dot(norm(d),forward(p.yaw,p.pitch))>dotLimit}
function grab(picked=null){
 if(state!=="play"||paused||p.grabCd>0&&!picked)return;
 if(mission.type==="scan"||training&&!picked)return;
 p.grabCd=.52;p.grabAnim=.48;tone(210,.13,.04);if(carry){showNotice("Já está transportando algo. Volte ao ninho ou solte.");return}
 if(mission.type==="defend"){let q=intruders.filter(x=>x.active&&isAligned(x.pos,16,.15)).sort((a,b)=>distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];attempts++;if(q){q.active=false;successful++;score+=260;progress++;spawnBits(q.pos,"feather");showNotice("Bando afastado!",2);tone(650,.14);checkWin()}else showNotice("Aproxime-se da ave intrusa.");return}
 if(mission.type==="build"){let q=sticks.filter(x=>!x.used&&isAligned(x.pos,11,.1)).sort((a,b)=>distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];attempts++;if(q){q.used=true;carry={stick:true,mass:1.3};successful++;score+=95;showNotice("Graveto coletado. Retorne ao ninho.");tone(550,.1)}else showNotice("Chegue mais perto do graveto.");return}
 attempts++;
 let q=picked||prey.filter(q=>q.alive&&isAligned(q.pos,11,.45)).sort((a,b)=>Number(eligible(b))-Number(eligible(a))||distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];
 if(!q){p.energy=Math.max(0,p.energy-2);showNotice("Garras no vazio. Aproxime-se mais da presa.");return}
 if(q.key==="our"&&(p.speed>29||q.alert>.7)){hurt(13,"Os espinhos feriram suas garras.");q.flee=4;return}
 if(q.key==="mac"&&q.alert>.8&&p.speed>23){hurt(8,"O bando reagiu. Tente uma aproximação discreta.");q.flee=4;return}
 if(locked===q)releaseLock();if(guide===q)guide=null;focusCandidate=currentTarget=null;
 q.alive=false;successful++;score+=q.sp.points;spawnBits(q.pos,"feather",8);tone(700,.18,.08);
 if(mission.type==="deliver"||mission.type==="final"){carry={q,mass:q.sp.mass};showNotice(q.sp.name+" · Leve ao ninho.",3)}
 else{food(q);if(mission.type==="hunt"&&(!mission.species||q.key===mission.species))progress++;showNotice(q.sp.name+" · +"+q.sp.points+" pontos",3);checkWin()}
}
function drop(){if(!carry||state!=="play"||paused||training)return;endAssist();if(carry.q){food(carry.q);showNotice("Presa consumida. Não conta como entrega.");}else showNotice("Graveto solto.");carry=null}
function checkWin(){if(progress>=mission.goal&&mission.type!=="free")finish(true)}
function finish(win,reason=""){
 if(state!=="play")return;state="result";paused=true;let final=Math.max(0,Math.round(score+(win?250:0)+p.health*3+p.energy+Math.min(300,p.food*2)-collisions*25));const acc=attempts?Math.round(successful/attempts*100):null;
 if(training&&win){
  const name=mission.species==="igu"?"a iguana":"a preguiça";
  openModal("Você capturou "+name+"!",`<div class="prize"><span>Treino concluído</span><strong>+ ${final.toLocaleString("pt-BR")} pontos</strong></div>
  <p>Na campanha, use a mesma sequência. Busque a presa, siga o animal e capture quando o botão ficar verde.</p>
  <div class="dialogactions"><button id="playNow" class="primary">${records.unlock?"Continuar campanha":"Iniciar campanha"}</button><button id="again" class="secondary">${mission.i===3?"Treinar com iguana":"Treinar com preguiça"}</button><button class="secondary" id="practiceFly">Treinar voo</button><button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>`,"result");
  $("practiceFly").onclick=trainFlight;$("playNow").onclick=()=>start(records.unlock);$("again").onclick=()=>start(mission.i===3?4:3,true);
  $("retry").onclick=()=>start(mission.i,true);$("backhome").onclick=home;tone(850,.25);return
 }
 if(!training){if(win&&mission.i<25)records.unlock=Math.max(records.unlock,Math.min(24,mission.i+1));
 if(mission.i===25)records.free=Math.max(records.free,final);else if(win)records.scores[mission.i]=Math.max(records.scores[mission.i]||0,final);save()}
 const ecology=["Uma harpia utiliza árvores altas e uma área de floresta extensa para se manter.","Galhos e copas formam um ambiente tridimensional: postura e trajetória importam.","Preguiças podem permanecer discretas entre a folhagem.","Capturar presas exige aproximação, precisão e energia.","Presas móveis tornam a abordagem mais difícil.","Aves podem mudar rapidamente de direção.","Alguns primatas emitem vocalizações de alerta ao detectar predadores.","O peso da presa aumenta o esforço durante o transporte.","O vento e a chuva alteram as condições de voo.","A disponibilidade de presas varia entre ambientes.","Florestas diversas oferecem vários nichos de caça.","O comportamento territorial pode proteger recursos e áreas de reprodução.","A harpia utiliza grandes galhos para nidificar.","A reprodução exige investimento contínuo dos adultos.","O filhote depende do alimento levado pelos pais.","A escassez de presas pode comprometer a condição corporal.","O manejo equivocado de presas defensivas traz risco.","A fumaça e a perda de vegetação afetam o habitat.","A fragmentação separa áreas importantes de floresta.","A perda de habitat afeta a disponibilidade de alimento.","Ferimentos podem reduzir a capacidade de voo.","Conectividade florestal facilita o deslocamento.","Árvores maduras são importantes para a reprodução.","Criar um filhote depende do sucesso repetido de caça.","A conservação de grandes extensões florestais ajuda a manter a espécie."][mission.i]||"A floresta é um habitat complexo e dinâmico.";
 openModal(win?(training?"Treino concluído":"Missão concluída"):mission.type==="free"?"Fim do voo":"Missão não concluída",`<p>${reason|| (win?"Você completou "+mission.title+".":"Tente novamente com outra trajetória.")}</p><div class="results"><div class="metric"><small>Pontuação</small><b>${final.toLocaleString("pt-BR")}</b></div><div class="metric"><small>Precisão das garras</small><b>${acc===null?"—":acc+"%"}</b></div><div class="metric"><small>Tempo</small><b>${Math.floor(time/60)}m ${Math.floor(time%60)}s</b></div><div class="metric"><small>Colisões / danos</small><b>${collisions}</b></div></div><p><b>Ecologia:</b> ${ecology}</p><div class="dialogactions">${win&&(training?mission.i===2:mission.i<24)?'<button class="primary" id="nextMission">'+(training?"Praticar captura":"Próxima missão")+'</button>':""}<button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>`,"result");
 if($("nextMission"))$("nextMission").onclick=()=>start(mission.i+1,training);$("retry").onclick=()=>start(mission.i,training);$("backhome").onclick=home;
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
 time+=dt;worldTime+=dt;p.collisionCd=Math.max(0,p.collisionCd-dt);p.grabCd=Math.max(0,p.grabCd-dt);p.grabAnim=Math.max(0,p.grabAnim-dt);hitFlash=Math.max(0,hitFlash-dt*2);
 const sx=clamp(input.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),sy=clamp(input.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),-1,1);
 const flap=isFlapping(),dive=isDiving(),brake=input.brake;
 p.flapAnim=Math.max(0,p.flapAnim-dt);p.diveAnim=Math.max(0,p.diveAnim-dt);
 const load=carry?carry.mass:0,wing=p.wing,fatigue=p.energy<18?.65:1;
 if(sx||sy||dive||flap||!locked?.alive)releaseLock();
 
 if(locked&&tracking)aimAt(locked);
 else if(route)homeIn(routePoint(),dt);
 else{
   const sensitivity=focus?1.04:brake?1.86:1.44;
   p.yaw+=sx*dt*sensitivity*fatigue;
   if(focus){
     lookPitch=clamp(lookPitch-sy*dt*.94,-1.11,.91*wing);
   }else if(Math.abs(sy)>.01||flap||dive||!brake||guideUntil<time){
     lookPitch=clamp(-sy*.78+(dive?-.53:0)+(flap?.22:0),-.93,.78*wing);
   }
   p.pitch=mix(p.pitch,lookPitch,1-Math.exp(-dt*(focus?12:7)));
 }
 const approach=suggested(),near=approach&&distance(p.pos,approach.pos)<19;
 let speedTarget=brake?(isSloth()&&!carry?4.8:7.2):18;
 if(focus)speedTarget=brake?2.2:4.3;
 if(isSloth()&&!carry&&near&&(brake||focus))speedTarget=Math.min(speedTarget,mission.type==="scan"?1.1:2.65);
 if(isSloth()&&near&&mission.type!=="scan"&&(focus||brake)&&distance(approach.pos,p.pos)<11)speedTarget=1.15;
 if(locked&&tracking){
   const gap=distance(locked.pos,p.pos);
   speedTarget=scanOnly()?(gap>95?19:2.5):gap>65?23:gap>27?15:gap>14?9:gap>10?5:2.8;
   if(locked.key==="ara"&&gap>11)speedTarget=gap>24?29:21;
   if(locked.key==="mac"&&gap<32)speedTarget=12;
 }
 if(route){
   const toward=routePoint(),off=Math.abs(bearing(toward)),dist=distance(toward,p.pos);
   speedTarget=off>.5?4:route.mode==="defend"?20:dist>70?21:dist>24?16:route.mode==="gate"?14:6;
 }
 if(dive)speedTarget=32;
 if(flap)speedTarget=27;
 speedTarget=Math.max(1,speedTarget*fatigue*(.65+.35*wing)-load*.72);
 p.speed=mix(p.speed,speedTarget,1-Math.exp(-dt*(brake||focus?6:4)));
 const f=forward(p.yaw,p.pitch);
 const wind=mission.weather==="chuva"?4.3:mission.weather==="fogo"?2.6:.16;
 const drift=[wind*Math.sin(time*.8+1),wind*.22*Math.cos(time*.6),wind*.45*Math.sin(time*.43)];
 p.pos=add(p.pos,mul(add(mul(f,p.speed),drift),dt));
 p.pos[1]+=dt*((flap?2.3:0)-load*.15-(p.energy<10?.8:0));

 if(p.pos[1]>126){p.pos[1]=126;p.pitch=Math.min(0,p.pitch)}
 if(p.pos[1]<height(p.pos[0],p.pos[2])+4){p.pos[1]=height(p.pos[0],p.pos[2])+4;hurt(15,"Impacto com o solo. Recupere altitude!")}
 let bound=485;if(Math.abs(p.pos[0])>bound||Math.abs(p.pos[2])>bound){p.pos[0]=clamp(p.pos[0],-bound,bound);p.pos[2]=clamp(p.pos[2],-bound,bound);p.yaw+=dt*2.4;if(!route&&!locked)showNotice("Limite do território. Faça uma curva.");}
 updateBank(dt);
 const effort=(flap&&p.energy>0?6.3:0)+(sy<-.15?Math.abs(sy)*2.1:0)+(dive?.8:0)+load*.13+(mission.weather==="chuva"?.25:0);
 const recover=brake?5.5:(!flap&&Math.abs(sy)<.4?1.3:.4);
 p.energy=clamp(p.energy+(recover-effort)*dt,0,100);
 p.food=clamp(p.food-dt*(mission.type==="survive"?.58:.13+effort*.08),0,100);
 if(p.food<=0)p.health-=dt*1.25;if(p.energy<=0)p.health-=dt*.22;
 if(p.health<=0){finish(false,"Sem condições de continuar. Procure alimento e poupe energia.");return}
 // Trunks are physically solid. Branches and vines have their own collision segment.
 if(!training&&p.collisionCd<=0){for(const t of trees){if(Math.abs(t.x-p.pos[0])<6&&Math.abs(t.z-p.pos[2])<6&&p.pos[1]<t.h&&p.pos[1]>0&&Math.hypot(t.x-p.pos[0],t.z-p.pos[2])<t.r+1.15){hurt(13,"Colisão com tronco. Faça uma curva!");spawnBits(p.pos,"feather");break}}
 if(p.collisionCd<=0)for(const o of obstacles){if(o.lesson&&(training||mission.type==="scan"))continue;if(Math.abs(o.a[0]-p.pos[0])>28||Math.abs(o.a[2]-p.pos[2])>28||Math.abs(o.a[1]-p.pos[1])>20)continue;if(closestSegment(p.pos,o.a,o.b)<o.r+1.3){hurt(9,"Galho ou cipó atingiu a asa.");spawnBits(p.pos,"feather");break}}
 }
 if(mission.weather==="fogo"&&p.collisionCd<=0){for(let fz of fires){if(Math.hypot(p.pos[0]-fz[0],p.pos[2]-fz[2])<19&&p.pos[1]<55){hurt(11,"Fumaça intensa. Suba acima das copas!");break}}}
 // Each species follows a distinct movement and detection policy.
 for(const q of prey){if(!q.alive)continue;if(q.limb){runIguana(q,dt,distance(q.pos,p.pos));continue}if(q.branch){q.phase+=dt*.53;q.yaw=PI+.32+.16*Math.sin(q.phase);q.pos=add(q.base,[Math.sin(q.phase)*.32,Math.sin(q.phase*1.5)*.07,-Math.sin(q.phase)*.82]);continue}let dist=distance(p.pos,q.pos),escape=norm(sub(q.pos,p.pos));const detect=q.sp.alert*(p.speed>22?1.25:brake?.65:1);
 if(dist<detect){q.alert=clamp(q.alert+dt*(p.speed>22?1.3:.55),0,1);if(q.alert>.35)q.flee=1.5}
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
 }
 // Nearby macaws form an alerting flock and can harass a fast approach.
 if(mission.type==="defend"){for(const q of intruders){if(!q.active)continue;q.phase+=dt;q.angle+=dt*.42;let r=27+Math.sin(q.phase*.7)*8;q.pos=mixVec(q.pos,add(nest,[Math.cos(q.angle)*r,13+Math.sin(q.phase*2)*4,Math.sin(q.angle)*r]),dt*1.5);if(distance(p.pos,q.pos)<3.2&&p.collisionCd<=0)hurt(4,"Uma ave intrusa passou muito perto.")}}
 if(mission.type==="gate"){let g=gates[progress];if(g&&distance(p.pos,g)<(mission.i===0?18:14)){progress++;score+=150+Math.round(p.energy*.3);p.energy=clamp(p.energy+5,0,100);showNotice("Anel atravessado · +150 pontos");tone(800,.12,.045);checkWin()}}
 if(carry&&distance(p.pos,nest)<13){let c=carry;carry=null;progress++;score+=c.stick?180:420;p.energy=clamp(p.energy+13,0,100);if(c.q)p.food=clamp(p.food+8,0,100);showNotice(c.stick?"Graveto no ninho.":"Alimento entregue ao filhote.",3);tone(920,.2,.08);checkWin()}
 if(mission.type==="survive"){progress=Math.min(time,mission.goal-(successful>0?0:1));if(time>=mission.goal&&successful===0&&Math.floor(time)%8===0)showNotice("Ainda falta conseguir alimento.");checkWin()}
 if(state!=="play")return;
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

 if(noticeUntil<time)$("notice").classList.remove("visible");
 for(let o of particles){o.life-=dt;o.pos=add(o.pos,mul(o.v,dt));o.v[1]-=dt*5}particles=particles.filter(o=>o.life>0);
}
function mixVec(a,b,t){return a.map((v,i)=>mix(v,b[i],clamp(t,0,1)))}
function oriented(origin,yaw,pitch=0){const f=forward(yaw,pitch),r=right(yaw),u=norm(cross(r,f));return (x,y,z)=>add(origin,add(mul(r,x),add(mul(u,y),mul(f,z))))}
// Model pieces build a stylized 3D harpy with articulated feathers, crest and feet.
function harpy(m,origin,yaw,pitch,flapping,grab,scale=1,hero=false){
 // The wrist follows the shoulder. The outer flight feathers flex on the upstroke.
 const clock=worldTime,active=flapping?1:0;
 let anim=harpy.motion;
 if(!anim||anim.hero!==hero||clock<anim.t||clock-anim.t>.4){
   anim=harpy.motion={t:clock,hero,amplitude:active,beat:0};
 }
 const dt=Math.max(0,clock-anim.t);anim.t=clock;
 if(active&&anim.amplitude<.08)anim.beat=0;
 anim.amplitude+=(active-anim.amplitude)*(1-Math.exp(-dt*(active?23:11)));
 anim.beat+=dt*(hero?5.1:8.8);
 const drive=anim.amplitude,beat=anim.beat,bob=Math.sin(clock*1.7)*.014-drive*.055*Math.sin(beat);
 const bank=hero?0:(p?.bank||0),lean=Math.sin(bank),level=Math.cos(bank);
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
 const lift=.075+.023*Math.sin(clock*2.2)+drive*(.53*Math.sin(beat)+.035),
       bend=-.055+drive*(.66*Math.sin(beat-.72)-.035),
       flex=-.08+drive*.72*Math.sin(beat-1.08),
       sweep=drive*Math.max(0,Math.cos(beat))*.34;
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
   const ankle=grab?at(side*.37,-.87,.35):at(side*.24,-.305,-.74);
   scaleTube(at(side*.23,-.19,-.12),ankle,.145,.085,grab?footColor:pearl,5);
   for(let i=-1;i<=1;i++){
     const toe=grab?at(side*.38+i*.15,-1.02,.67-Math.abs(i)*.065):at(side*.24+i*.055,-.35,-.89);
     const hook=grab?at(side*.36+i*.135,-1.22,.61):at(side*.24+i*.05,-.33,-.966);
     scaleTube(ankle,toe,.052,.042,footColor,3);scaleTube(toe,hook,.045,.004,ink,3);
   }
   if(grab)scaleTube(ankle,at(side*.33,-1.19,.14),.072,.008,ink,4);
 }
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
 const subject=target?screenWindow(facePoint(target),target.key==="igu"?5:3.9,.17,1.8):[0,0,0,0];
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


function render(){
 const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),dpr=Math.min(window.devicePixelRatio||1,gpu?1.45:1.12,Math.sqrt(2200000/(w*h)));
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 gl.viewport(0,0,cv.width,cv.height);const isHome=state==="home";
 let sky=worldWeather==="chuva"?color("9aabac"):worldWeather==="tarde"?color("e5bd91"):worldWeather==="fogo"?color("b9b8a0"):color("b8dfdc"),fog=sky,at,fov=PI/3.05;
 const m=new Mesh();
 if(isHome){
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
  if(camera!==1&&!tooClose)harpy(m,p.pos,p.yaw,p.pitch,isFlapping(),p.grabAnim>0,1.12);
  else if(p.grabAnim>0){
   const T=oriented(p.pos,p.yaw,p.pitch);
   for(let s of [-1,1])for(let k=0;k<3;k++)m.tube(T(s*.6+(k-1)*.09,-.6,2.8),T(s*.6+(k-1)*.1,-.76,3.6),.07,.012,C.talon,5);
  }

  if(carry){let under=add(p.pos,[0,-1.4,0]);if(carry.q)animal(m,carry.q,under,.8);else m.tube(add(under,[-1,0,0]),add(under,[1,0,.5]),.14,.1,C.branch,6)}
  for(let q of prey){
   if(q!==locked&&q!==previewPrey&&distance(q.pos,p.pos)>(cpu?145:200))continue;
   if(!q.alive||q.extraIguana)continue;
   const xy=sub(q.pos,eye),z=dot(xy,norm(sub(at,eye)));
   if(z<0||!q.branch&&z<len(xy)*.42)continue;
   animal(m,q,q.pos,q.branch?2.04:q.limb?1.56:q===locked||q===previewPrey?1.48:1.18)
  }
  for(let q of intruders){if(!q.active)continue;const faked={key:"ara",sp:species.ara,yaw:q.angle+PI/2,phase:q.phase};animal(m,faked,q.pos,1.35)}
  const gate=mission.type==="gate"&&gates[progress];if(gate){const pulse=1+.045*Math.sin(worldTime*3);m.ring(gate,[0,0,1],(mission.i===0?15:12)*pulse,.48,C.gold,48);m.ring(gate,[0,0,1],(mission.i===0?15:12)*pulse+.8,.13,C.white,48)}
  if(mission.type==="build"){for(let s of sticks){if(s.used||distance(s.pos,p.pos)>190)continue;m.tube(add(s.pos,[-1,0,0]),add(s.pos,[1.2,.4,.8]),.35,.12,C.branch,6);m.ring(s.pos,[0,0,1],2.8,.16,C.leaf[4],14)}}
  if(carry||mission.type==="defend"||mission.type==="build"||mission.type==="deliver"||mission.type==="final"){
    m.ring(add(nest,[0,5,0]),[0,0,1],7,.32,C.gold,32);m.ball(add(nest,[0,.9,0]),[.62,.52,.72],C.white);m.ball(add(nest,[0,1.44,.25]),[.37,.34,.37],C.white)
  }
  for(let o of particles){m.ball(o.pos,[.2,.055,.4],C.white,2,4)}
  if(worldWeather==="fogo")for(const q of fires){for(let j=0;j<5;j++){const yy=5+j*10+Math.sin(worldTime*1.3+j)*1.5;const dx=Math.sin(worldTime*.7+j)*2+j*.85;m.ball(add(q,[dx,yy,0]),[4+j*1.8,6+j*1.5,4+j*1.8],mul(color("8c8a79"),1-j*.028),3,7)}m.tube(add(q,[0,0,0]),add(q,[Math.sin(worldTime*7)*2,10,0]),5.2,.4,color("bc6c32"),7);m.tube(add(q,[0,1,0]),add(q,[Math.cos(worldTime*9),7,0]),2.9,.12,color("eaba56"),6)}
 }
 viewproj=matmul(perspective(fov,w/h,.3,950),lookAt(eye,at,horizonRoll()));if(cpu){renderSoftware(m,eye,at,fov,sky);return}gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);gl.uniformMatrix4fv(loc.vp,false,viewproj);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.fog,fog);gl.uniform1f(loc.atmosphere,worldWeather==="chuva"?.0058:worldWeather==="fogo"?.0047:.0036);
 cameraUniforms();
 gl.uniform1f(loc.cut,0);bindDraw(staticBuffer,terrainCount);
 gl.uniform1f(loc.cut,isHome?0:1);
 bindDraw(staticBuffer,staticCount-terrainCount,terrainCount);
 const direction=norm(sub(at,eye));
 for(const chunk of staticChunks){
   const offset=[chunk.x-eye[0],0,chunk.z-eye[2]],dist=len(offset);
   if(dist<430&&dot(offset,direction)>-95)bindDraw(chunk.buffer,chunk.count);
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
 const q=suggested();
 if(q&&(q===guide&&time<guideUntil||q===locked))pin(q.pos,"#ffdb75","?");
 if(mission.type==="gate"&&gates[progress])pin(gates[progress],"#f9d66c","•");if(carry||["build","defend","deliver","final"].includes(mission.type))pin(nest,"#d5e5a2","N");
 if(mission.type==="defend")for(let q of intruders)if(q.active)pin(q.pos,"#e8a48a","!");if(mission.type==="build")for(let s of sticks)if(!s.used&&distance(s.pos,p.pos)<105)pin(s.pos,"#9fc87f","+");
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
const verbs={search:"Buscar",track:"Seguir",follow:"Aproximando",catch:"Capturar",strike:"Atacando",home:"Voltar ao ninho",gate:"Alinhar",build:"Buscar graveto",defend:"Perseguir",pick:"Pegar",repel:"Afastar",sailing:"A caminho"};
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
 else if(k==="gate")hint=mission.i===0&&!progress?"Arraste o círculo ou toque em Alinhar.":"Passe pelo anel. Alinhar ajuda na curva.";
 else if(k==="home")hint="Toque em Voltar ao ninho para entregar.";
 else if(k==="build")hint="Toque em Buscar graveto. Depois, em Pegar.";
 else if(k==="defend")hint="Toque em Perseguir para defender o ninho.";
 else if(k==="sailing")hint=route.mode==="gate"?"A harpia está alinhada. Aguarde a passagem.":route.mode==="home"?"A harpia está voltando ao ninho.":"Espere o botão verde.";
 else if(k==="pick"||k==="repel")hint="Toque em "+label+" agora!";
 else if(k==="strike")hint="Garras abertas!";
 if(msgLife>0&&!reached&&k!=="strike")hint=tutorMsg;
 if(!training&&noticeUntil>time&&hitFlash>0&&!reached&&!previewPrey)hint=$("notice").textContent;
 if(!training&&k==="search"&&p.energy<18)hint="Pouca energia. Toque em Planar.";
 if(!training&&k==="search"&&mission.type==="survive"&&successful&&msgLife<=0)hint="Sobreviva até o fim do tempo. Cace se tiver fome.";
 write("nextStep",hint);
 const bar=$("skillFill"),timed=k==="catch"&&mission.i===4&&!training&&hadChance&&slowFor>0;
 const portion=reached||k==="strike"?1:wait?clamp(scanOnly()&&focusCandidate?focusTime/DETECT_TIME:1-Math.max(0,range-11)/Math.max(30,prep-11),.035,1):0;
 bar.style.width=portion*100+"%";
 $("skillBar").hidden=!wait&&!reached;
 $("skillDistance").hidden=!point||k==="strike"||reached&&!timed;
 if(point)write("skillDistance",timed?Math.ceil(slowFor)+" s":range+" m");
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
 if(flightSchool)flightScreen();else renderSteps(k);
}
function updateMarkers(){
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

function pilotCue(pos,label){
 const [turn,elev]=aimAngles(pos),dist=Math.round(distance(pos,p.pos));
 const horizontal=Math.abs(turn)>2.42?"Atrás":turn>.18?"Direita":turn<-.18?"Esquerda":"À frente";
 const vertical=pos[1]-p.pos[1];
 return label+" · "+dist+" m · "+horizontal+(Math.abs(vertical)>5?(vertical>0?" · Suba":" · Desça"):"");
}

function updateHud(){
 if(!p||state==="home")return;
 for(let [id,n] of [["health",p.health],["energy",p.energy],["food",p.food]]){$(id+"bar").style.width=clamp(n,0,100)+"%";$(id+"num").textContent=Math.max(0,Math.round(n))}
 $("progress").style.width=mission.type==="free"?"0%":clamp(progress/mission.goal*100,0,100)+"%";
 $("progresslabel").textContent=mission.type==="free"?"":Math.floor(progress)+" / "+mission.goal+(mission.type==="survive"?" s":"");
 $("clock").textContent=String(Math.floor(time/60)).padStart(2,"0")+":"+String(Math.floor(time%60)).padStart(2,"0");
 $("score").textContent=Math.floor(score).toLocaleString("pt-BR")+" pts";
 $("readout").textContent=(previewPrey?"":Math.round(p.speed*3.6)+" km/h · ")+Math.round(p.pos[1])+" m"+(carry?" · "+carry.mass.toFixed(1)+" kg":"");
 const target=localTarget(),dest=target?.pos;
 const cue=dest&&!route&&target.mode==="gate"?pilotCue(dest,"Anel"):"";
 write("compass",cue);$("compass").hidden=!cue;
 $("cross").classList.toggle("focus",focus);
 $("cross").hidden=!!(previewPrey||locked||attack||training||route);
 $("cross").classList.toggle("lock",!!focusCandidate);
 $("aimMeter").style.setProperty("--percent",focus&&focusCandidate?Math.round(focusTime/DETECT_TIME*100)+"%":"0%");
 $("target").hidden=true;
 $("damage").style.opacity=hitFlash*.7;
 syncActions();drawRadar();updateMarkers();
}

function openModal(title,html,kind){modalKind=kind;$("modalTitle").textContent=title;$("modalBody").innerHTML=html;if(!$("modal").open)$("modal").showModal();$("close").hidden=kind==="result"}
function closeModal(){if($("modal").open)$("modal").close()}
function home(){
 state="home";paused=false;training=false;resetGuide();resetControls();closeModal();
 $("home").hidden=false;$("playui").hidden=true;makeWorld(609,"claro",false,false);
 $("play").textContent=records.unlock?"Continuar campanha":"Iniciar campanha";
}
function showHelp(){
 const playing=state==="play";
 if(playing){
  paused=true;
  const gliding=input.brake;
  resetControls();input.brake=gliding;
 }
 const chapters=[
  {name:"Caça",pages:[
   ["find","Encontre a presa","Toque em <b>Buscar</b>. A harpia vira para o animal e mostra onde ele está."],
   ["lock","Siga o animal","Toque em <b>Seguir</b> ou no animal marcado. Solte o controle e espere a harpia chegar perto."],
   ["catch","Capture no verde","Quando o botão ficar verde, toque em <b>Capturar</b>. A presa escapou? Use <b>Buscar</b> de novo."],
   ["look","Só observar?","Em missões de observação, toque em <b>Seguir</b>. Espere a contagem subir e procure outro animal."]
  ]},
  {name:"Voo",pages:[
   ["turn","Faça uma curva","Arraste o círculo da esquerda para o lado. Solte para seguir reto. Arraste para cima ou para baixo para mudar de altura."],
   ["fly","Ganhe impulso","Toque em <b>Bater asas</b> para acelerar. Segure para subir mais. A barra amarela indica sua energia."],
   ["glide","Reduza a velocidade","Toque em <b>Planar</b> para recuperar energia. Solte o dedo. A harpia continua planando."],
   ["gate","Passe pelo anel","Toque em <b>Alinhar</b> para mirar no próximo anel dourado. Voe pelo centro e repita."],
   ["view","Mude a visão","Toque em <b>Câmera</b> para alternar entre a vista de trás, os olhos da harpia e a vista do alto."],
   ["more","Explore os comandos","Na pausa, ative <b>Mais botões</b> para usar Foco e Mergulho. Ao carregar algo, você também pode comer a presa ou soltar o graveto."]
  ]},
  {name:"Ninho",pages:[
   ["stick","Recolha gravetos","Toque em <b>Buscar graveto</b>. Quando a harpia se aproximar, toque em <b>Pegar</b>."],
   ["nest","Faça a entrega","Com a presa ou o graveto, toque em <b>Voltar ao ninho</b>. A entrega acontece quando você chega."],
   ["guard","Proteja o filhote","Toque em <b>Perseguir</b> e, de perto, em <b>Afastar</b>. Repita até o ninho ficar seguro."]
  ]}
 ];
 let group=0,step=0;
 if(playing){
   if(carry||mission.type==="defend"||mission.type==="build"){group=2;step=carry?1:mission.type==="defend"?2:0}
   else if(flightSchool){group=1;step=lessonStage<2?0:lessonStage===2?1:2}
   else if(mission.type==="gate"||mission.type==="free"){group=1;step=mission.type==="gate"?3:0}
   else if(mission.type==="scan")step=3;else if(readyPrey())step=2;else if(previewPrey||locked)step=1;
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
 function frame(code){
  const track=sloth+box(111,15,112,83,code==="lock"?"#ffe376":"#c1ff83");
  const path=`<path stroke="#fffcea" stroke-width="4" stroke-dasharray="7 7" d="M145 149Q132 113 170 83"/>`;
  switch(code){
   case "find":return '<g transform="translate(138 19) scale(.54)">'+sloth+'</g>'+bird(113,98,.85)+action("Buscar",206);
   case "lock":return track+bird(103,140,.68)+action("Seguir",206);
   case "catch":return track+bird(108,129,.86)+action("Capturar",192,111,true,112);
   case "look":return track+bird(108,129,.72)+hand(164,67)+'<rect x="12" y="12" width="73" height="35" rx="10" fill="#164438"/><text fill="#d7f99a" font-weight="800" font-size="19" x="26" y="36">1 / 2</text>';
   case "turn":return bird(189,79,1.12,true)+'<path d="M170 46Q199 15 254 35L249 22M254 35L239 41" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="63" cy="122" r="47" fill="#123d37d9" stroke="#fff" stroke-width="2"/><path d="M30 122H92L83 112M92 122L83 132" stroke="#e6f8ac" stroke-width="4"/><circle cx="48" cy="122" r="17" fill="#f8f9eb"/>'+hand(46,122,true);
   case "fly":return bird(143,58,1.04)+'<path d="M101 90L85 119M130 102L113 143M172 91L157 125" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+action("Bater asas",192,113,false,112);
   case "glide":return bird(172,69,1.12)+action("Planar",98,111);
   case "gate":return '<circle cx="166" cy="70" r="43" stroke="#af7135" stroke-width="11"/><circle cx="166" cy="70" r="43" stroke="#ffda62" stroke-width="8"/>'+path+bird(114,128,.78)+action("Alinhar",208);
   case "view":return bird(147,104,1.12)+action("Câmera",204,15);
   case "more":return bird(135,97,1.02)+'<rect x="249" y="15" width="53" height="44" rx="13" fill="#174437"/><path d="M270 26V48M281 26V48" stroke="white" stroke-width="5"/>'+hand(275,46);
   case "stick":return '<ellipse cx="177" cy="65" rx="44" ry="41" stroke="#bcff89" stroke-width="6"/><path d="M155 77L201 53M179 64L182 48" stroke="#6d482a" stroke-width="8" stroke-linecap="round"/>'+bird(107,118,.76)+action("Pegar",207);
   case "nest":return '<path d="M112 178L126 86L163 83L157 180" fill="#73563f"/><path d="M75 64L111 112L168 109L202 62" fill="#906944"/><ellipse cx="138" cy="65" rx="64" ry="22" fill="#b48c58"/><ellipse cx="138" cy="64" rx="52" ry="14" fill="#785334"/><ellipse cx="139" cy="56" rx="19" ry="16" fill="#f1eada"/><circle cx="134" cy="39" r="15" fill="#fff8e8"/><circle cx="128" cy="37" r="3" fill="#19232e"/><path d="M126 44L112 48L120 39" fill="#d79729"/>'+action("Voltar ao ninho",148,110,false,155);
   case "guard":return '<path d="M145 56Q172 29 193 58L235 26L214 61L188 72L157 70L120 50Z" fill="#256591"/><path d="M148 51L179 64L215 54L183 72L165 97L166 73Z" fill="#d95234"/><circle cx="181" cy="57" r="11" fill="#ec5f45"/><path d="M176 59L159 60L170 51Z" fill="#fdd364"/>'+box(115,16,121,86,"#ffdb78")+bird(114,124,.86)+action("Afastar",208);
  }
 }
 openModal("Como jogar",`<section id="guideSheet"><nav aria-label="Temas">${chapters.map((c,i)=>`<button id="gfTab${i}">${c.name}</button>`).join("")}</nav>
 <div class="gf-page" id="gfPage" aria-live="polite" aria-atomic="true"></div>
 <div class="gf-actions"><button id="gfBack">Anterior</button><button id="gfNext"></button></div></section>`,"help");
 function paint(){
  const pages=chapters[group].pages,[code,head,body]=pages[step],end=step===pages.length-1;
  chapters.forEach((c,i)=>$("gfTab"+i).setAttribute("aria-pressed",String(i===group)));
  $("gfPage").innerHTML=`<svg aria-hidden="true" viewBox="0 0 320 180">${forest}${frame(code)}</svg><div><small>Passo ${step+1} de ${pages.length}</small><h3>${head}</h3><p>${body}</p></div>`;
  $("gfBack").disabled=!step;
  $("gfNext").textContent=!end?"Próximo →":playing?"Voltar ao jogo":group===0?"Praticar caça":group===1?"Praticar voo":"Entendi";
  $("gfNext").onclick=()=>{
    if(!end){step++;paint();return}
    closeModal();
    if(playing){last=0;paused=false}
    else if(group===0)$("training").click();else if(group===1)trainFlight();
  };
 }
 chapters.forEach((c,i)=>$("gfTab"+i).onclick=()=>{group=i;step=0;paint()});
 $("gfBack").onclick=()=>{if(step){step--;paint()}};
 paint();
}

function showStages(){openModal("Campanha · 25 missões",`<p>Complete uma missão para liberar a seguinte.</p><div class="stagegrid">${missions.map((m,i)=>`<button data-stage="${i}" class="stage ${i===records.unlock?"current":""}" ${i>records.unlock?"disabled":""}>${String(i+1).padStart(2,"0")} · ${m.title}<small>${records.scores[i]?"Recorde: "+records.scores[i]+" pts":i>records.unlock?"Bloqueada":m.subtitle}</small></button>`).join("")}</div>`,"stages");document.querySelectorAll("[data-stage]").forEach(b=>b.onclick=()=>start(+b.dataset.stage))}
function showRanking(){let list=Object.entries(records.scores).sort((a,b)=>b[1]-a[1]);openModal("Seus recordes",`<p>Melhores resultados neste navegador, por missão. ${records.free?"Voo livre: "+records.free+" pontos.":""}</p>${list.length?list.map(([i,v])=>`<div class="rankingrow"><span>${missions[i]?.title||i}</span><b>${v.toLocaleString("pt-BR")} pts</b></div>`).join(""):"<p>Nenhuma missão concluída ainda.</p>"}`,"ranking")}
function pause(){
 if(!flying())return;
 paused=true;const wasBraking=input.brake;resetControls();input.brake=wasBraking;lookPitch=p.pitch;
 openModal("Voo pausado",`<p><b>${flightSchool?"Treino de voo":mission.title}</b> · ${score} pontos</p><p>${flightSchool||training?$("nextStep").textContent:mission.desc}</p>
 <div class="dialogactions"><button id="resume" class="primary">Continuar voo</button><button id="reset" class="secondary">Reiniciar</button><button id="instructions" class="secondary">Guia ilustrado</button><button id="moreBtns" class="secondary" ${training||flightSchool?"hidden":""}>${extraButtons?"Menos botões":"Mais botões"}</button><button id="audioPause" class="secondary">${soundOn?"Desativar":"Ativar"} som</button><button id="exit" class="secondary">Menu</button></div>`,"pause");
 $("resume").onclick=()=>{paused=false;closeModal();last=0};$("reset").onclick=()=>flightSchool?trainFlight():start(mission.i,training);$("instructions").onclick=showHelp;$("exit").onclick=home;
 $("moreBtns").onclick=()=>{extraButtons=!extraButtons;syncActions();$("moreBtns").textContent=extraButtons?"Menos botões":"Mais botões"};
 $("audioPause").onclick=()=>{toggleSound();$("audioPause").textContent=(soundOn?"Desativar":"Ativar")+" som"};
}
function toggleFocus(){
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
 if(route||previewPrey||locked)endAssist();cancelPower();input.brake=!input.brake;
 if(input.brake){lookPitch=p.pitch*.35;p.speed=Math.min(p.speed,13)}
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
 stickPointer=null;steerSurface=null;input.x=0;input.y=0;$("knob").style.transform="";
 if(select)triggerAt(e.clientX,e.clientY);
}
for(const surface of [$("stick"),cv]){
 surface.addEventListener("pointerdown",e=>{
  if(e.button>0||!flying()||stickPointer!==null||attack)return;
  e.preventDefault();stickPointer=e.pointerId;steerSurface=surface;touchMoved=false;
  const b=surface.getBoundingClientRect();
  originTouch=surface===cv?{x:e.clientX,y:e.clientY}:{x:b.left+b.width/2,y:b.top+b.height/2};
  surface.setPointerCapture(e.pointerId);steer(e);
 });
 surface.addEventListener("pointermove",e=>{if(!training&&e.pointerId===stickPointer)steer(e)});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])surface.addEventListener(ev,releaseSteering);
}
window.addEventListener("keydown",e=>{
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
 // River and terrain are projected from the same 3D world coordinates.
 for(let z=-520;z<520;z+=18){let p1=proj([riverX(z)-24,3,z]),p2=proj([riverX(z)+24,3,z]),p3=proj([riverX(z+18)+24,3,z+18]),p4=proj([riverX(z+18)-24,3,z+18]);if(p1&&p2&&p3&&p4){let d=(p1.z+p3.z)/2;if(d<540)draws.push({d:d+4,draw:()=>poly([p1,p2,p3,p4],rgba(fog(C.river,d)))})}}
 const holes=openings();
 for(let t of trees){if(t.handbuilt)continue;let q=proj([t.x,t.h,t.z]),mid=proj([t.x,t.h*.65,t.z]);if(!q||!mid||q.z>430||q.x<-W*.4||q.x>W*1.4||q.y<-H*.5||q.y>H*1.65)continue;let r=Math.min(420,12*q.s),bottom=proj([t.x,t.base,t.z])||{x:mid.x,y:H*2};const d=q.z;
  const opacity=projectedTreeOpacity(holes,W,H,q.x,q.y,bottom.y,1.6*r,d);
  if(opacity<.03)continue;
  draws.push({d,opacity,draw:()=>{
  const trunk=rgba(fog(C.bark,d));ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(1,2*t.r*q.s);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(bottom.x,bottom.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  const leaf=t.leaf||C.leaf[1];for(let k=0;k<5;k++){let a=k*2.39+t.x*.04,xx=q.x+Math.cos(a)*r*.68,yy=q.y+Math.sin(a)*r*.28+r*.18;ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(.7,q.s*.75);ctx.beginPath();ctx.moveTo(mid.x,mid.y);ctx.lineTo(xx,yy);ctx.stroke();ellipse(xx,yy,r*.83,r*.42,rgba(fog(mul(leaf,.85+k*.055),d)))}
  ellipse(q.x,q.y-r*.12,r*.91,r*.48,rgba(fog(mul(leaf,1.13),d)));
 }})}
 // Render nearby solid branches with world positions; these are the same segments used by collisions.
 for(const o of obstacles){if(o.lesson||o.ledge||Math.abs(cam[0]-o.a[0])>145||Math.abs(cam[2]-o.a[2])>145||distance(cam,o.a)>145)continue;let a=proj(o.a),b=proj(o.b);if(!a||!b)continue;let d=(a.z+b.z)/2;
  const opacity=projectedTreeOpacity(holes,W,H,(a.x+b.x)/2,a.y,b.y,Math.abs(a.x-b.x)/2+o.r*a.s,d);
  if(opacity<.03)continue;
  draws.push({d,opacity,draw:()=>{ctx.strokeStyle=rgba(fog(C.branch,d));ctx.lineWidth=Math.max(.7,o.r*a.s*1.5);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}})}
 // Dynamic polygon mesh renders articulated wings, other animals, gates and cargo.
 const a=mesh.a;for(let i=0;i<a.length;i+=27){let p0=proj([a[i],a[i+1],a[i+2]]),p1=proj([a[i+9],a[i+10],a[i+11]]),p2=proj([a[i+18],a[i+19],a[i+20]]);if(!p0||!p1||!p2)continue;if(Math.max(p0.x,p1.x,p2.x)<0||Math.min(p0.x,p1.x,p2.x)>W||Math.max(p0.y,p1.y,p2.y)<0||Math.min(p0.y,p1.y,p2.y)>H)continue;let d=(p0.z+p1.z+p2.z)/3,l=.72+.35*Math.abs(dot([a[i+3],a[i+4],a[i+5]],[-.45,.8,.4])),col=rgba(fog(mul([a[i+6],a[i+7],a[i+8]],l),d));if(i<mesh.perchFloats&&d<6)continue;
  draws.push({d,draw:()=>poly([p0,p1,p2],col)})}
 draws.sort((a,b)=>b.d-a.d);for(const entry of draws){if(entry.opacity!=null)ctx.globalAlpha=entry.opacity;entry.draw();if(entry.opacity!=null)ctx.globalAlpha=1}
}
function loop(t){
 let remaining=last?Math.min(.14,(t-last)/1000):0;last=t;
 if(state==="home"){homeT+=remaining;worldTime+=remaining}
 else while(remaining>0&&flying()){const dt=Math.min(remaining,.025);tickWorld(dt);remaining-=dt}
 render();
 if(flying()){
  updateMarkers();if(t-uiLast>65){updateHud();uiLast=t}
 }
 requestAnimationFrame(loop);
}
try{if(!gpu&&!cpu)throw new Error("Renderização indisponível");if(gpu)setupGL();else{staticBuffer={};dynBuffer={};}if(location.hash==="#treino")start(3,true);
 else if(location.hash==="#iguana")start(4,records.unlock<4);
 else if(location.hash==="#voo")trainFlight();
 else{makeWorld(609,"claro",false,false);if(location.hash==="#guia")showHelp()}
 requestAnimationFrame(loop)}catch(e){console.error(e);$("play").disabled=true;$("free").disabled=true;$("stages").disabled=true;$("home").style.background="#f4f7e9";$("home").querySelector("p").textContent="Não foi possível iniciar o motor 3D. Tente abrir a página em um navegador com WebGL habilitado."}
