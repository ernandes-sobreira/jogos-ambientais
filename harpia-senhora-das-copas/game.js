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
function lookAt(eye,at){let z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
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
let prog,loc,staticBuffer,dynBuffer,staticCount=0,staticChunks=[],viewproj,eye;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function setupGL(){
 const vs=shader(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform vec3 eye;varying vec3 vColor;varying float depth;void main(){gl_Position=vp*vec4(p,1.);float l=.70+.35*abs(dot(normalize(n),normalize(vec3(-.45,.8,.4))));vColor=c*l;depth=distance(eye,p);}`);
 const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vColor;varying float depth;uniform vec3 fog;uniform float atmosphere;void main(){float f=clamp(1.-exp(-depth*atmosphere),0.,.91);gl_FragColor=vec4(mix(vColor,fog,f),1.);}`);
 prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);loc={};for(let a of ["p","n","c"])loc[a]=gl.getAttribLocation(prog,a);for(let a of ["vp","eye","fog","atmosphere"])loc[a]=gl.getUniformLocation(prog,a);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);staticBuffer=gl.createBuffer();dynBuffer=gl.createBuffer()
}
function bindDraw(buffer,count){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<3;i++){const a=loc[["p","n","c"][i]];gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)}gl.drawArrays(gl.TRIANGLES,0,count)}
function height(x,z){return 2.7*Math.sin(x*.022)*Math.cos(z*.015)+1.5*Math.sin(z*.033+x*.018)}
let trees=[],obstacles=[],anchors=[],worldSeed=0,worldWeather="claro",fires=[],nest=[112,56,45],den=[0,72,-280],worldTime=0;
function riverX(z){return 215+52*Math.sin(z*.008)+18*Math.sin(z*.018)}
function makeWorld(seed,weather,fragment=false,extra=false){
 const rand=rng(seed),m=new Mesh(!gpu),tiles=new Map();for(const chunk of staticChunks)gl.deleteBuffer(chunk.buffer);staticChunks=[];worldSeed=seed;worldWeather=weather;trees=[];obstacles=[];anchors=[];fires=[];
 for(let x=-540;x<540;x+=24)for(let z=-540;z<540;z+=24){let g=mul(C.ground,.91+rand()*.16);m.quad([x,height(x,z),z],[x+24,height(x+24,z),z],[x+24,height(x+24,z+24),z+24],[x,height(x,z+24),z+24],g)}
 for(let z=-540;z<540;z+=18){let a=riverX(z),b=riverX(z+18),w=23+6*Math.sin(z*.014);m.quad([a-w,3.2,z],[a+w,3.2,z],[b+w,3.2,z+18],[b-w,3.2,z+18],C.river);m.quad([a-w-7,3.3,z],[a-w,3.3,z],[b-w,3.3,z+18],[b-w-7,3.3,z+18],C.sand)}
 // A regular but jittered distribution produces contiguous canopy with navigable gaps.
 for(let x=-475;x<=475;x+=35)for(let z=-475;z<=475;z+=35){
  let tx=x+(rand()-.5)*24,tz=z+(rand()-.5)*24;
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
 if(extra){for(let i=0;i<12;i++){let z=-220+i*38,x=Math.sin(i*1.5)*27,y=53+Math.cos(i*.8)*13;const a=[x-17,y,z],b=[x+17,y+5,z+3];m.tube(a,b,1.4,.5,C.branch,8);obstacles.push({a,b,r:1.4});m.tube(a,[a[0],4,z],1.6,2.2,C.bark,7)}}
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
 ["Olhos de caçadora","Reconhecimento","scan",2,"claro","preg",0,0,"Procure preguiças nas copas. Aproxime a visão e mantenha o animal na mira por um instante."],
 ["O primeiro alimento","Caça de precisão","hunt",1,"claro","preg",0,0,"Localize uma preguiça. Mergulhe e acione GARRAS bem próximo da presa."],
 ["Refeição fugidia","Caça em movimento","hunt",1,"claro","igu",0,1,"Iguanas correm para se esconder. Aproxime-se planando antes de atacar."],
 ["Caça aérea","Perseguição","hunt",1,"claro","ara",0,0,"Persiga uma arara em voo; antecipe a curva, economize energia e acione as garras."],
 ["O bando em alerta","Defesa coletiva","hunt",1,"claro","mac",0,1,"O grupo de macacos emite alertas e foge. Ataque um animal isolado."],
 ["Carga preciosa","Transporte","deliver",1,"claro","preg",0,0,"Capture uma presa e leve-a ao ninho. Voe com cuidado: o peso reduz a velocidade e a subida."],
 ["A chuva chega","Voo na chuva","gate",6,"chuva",null,0,1,"Ventos deslocam o voo. Cruze os anéis da rota em segurança."],
 ["Caçada ao entardecer","Visibilidade reduzida","hunt",1,"tarde","qua",0,1,"Busque um quati entre as árvores; cuide de sua energia."],
 ["Território de caça","Mapeamento","scan",4,"claro",null,0,0,"Identifique quatro animais diferentes ou indivíduos distintos; nenhum será marcado antes do foco."],
 ["Invasores do território","Defesa do ninho","defend",3,"claro",null,0,0,"Afaste bandos de aves que se aproximam do ninho. Use GARRAS perto delas para intimidá-las."],
 ["Material para o ninho","Construção","build",3,"claro",null,0,1,"Pegue gravetos nos galhos marcados em verde e transporte-os até o ninho."],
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
function start(index){
 mission=index===25?FREE:missions[clamp(index,0,24)];const r=rng(151+index*97);
 makeWorld(609+Math.floor(index/3)*19,mission.weather,mission.fragment,mission.extra);
 initPrey(mission,r);initGates(mission);initSticks(r);if(mission.type==="defend")initIntruders(r);else intruders=[];
 p={pos:mission.type==="build"||mission.type==="defend"?add(nest,[0,14,-40]):[0,mission.type==="hunt"||mission.type==="scan"||mission.type==="deliver"?68:77,-280],yaw:0,pitch:0,speed:18,health:mission.i===20?64:100,energy:100,food:mission.type==="survive"?44:85,wing:mission.i===20?.57:1,collisionCd:0,grabCd:0,grabAnim:0,flapAnim:0,foodTick:0};
 if(mission.type==="build"||mission.type==="defend")p.yaw=0;
 progress=0;time=0;score=0;carry=null;attempts=0;successful=0;collisions=0;seen.clear();particles=[];focus=false;focusTime=0;focusCandidate=null;camera=0;paused=false;modalKind="";state="play";input={x:0,y:0,flap:false,dive:false,brake:false};keys={};closeModal();$("home").hidden=true;$("playui").hidden=false;$("effects").style.opacity=mission.weather==="chuva"?.6:0;$("chapter").textContent=index===25?"Voo livre":("Missão "+(index+1)+" / 25 · "+mission.subtitle);$("mission").textContent=mission.title;$("objective").textContent=mission.desc;$("focus").classList.remove("active");showNotice(mission.type==="gate"?"Siga o primeiro anel dourado.":mission.type==="build"?"Gravetos marcados: procure as copas próximas ao ninho.":"Explore: as presas não aparecem no radar.",4);updateHud();
}
function showNotice(msg,seconds=2){$("notice").textContent=msg;$("notice").classList.add("visible");noticeUntil=time+seconds}
function tone(f=350,d=.08,v=.045,type="triangle"){if(!soundOn)return;try{audio=audio||new (AudioContext||webkitAudioContext)();if(audio.state==="suspended")audio.resume();let o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,audio.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(50,f*.58),audio.currentTime+d);g.gain.setValueAtTime(v,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d+.01)}catch{}}
function hurt(n,why){if(p.collisionCd>0)return;p.collisionCd=1.3;p.health=Math.max(0,p.health-n);p.energy=Math.max(0,p.energy-n*.7);p.speed*=.65;p.wing=Math.max(.42,p.wing-n*.004);p.pitch=Math.max(p.pitch,.08);collisions++;hitFlash=1;showNotice(why);tone(115,.2,.11,"sawtooth");if(navigator.vibrate)navigator.vibrate(70);if(p.health<=0)finish(false,"A harpia se feriu demais.")}
function spawnBits(pos,kind,count=12){for(let i=0;i<count;i++)particles.push({pos:pos.slice(),v:[(Math.random()-.5)*12,Math.random()*6,(Math.random()-.5)*12],life:.5+Math.random()*.6,kind})}
function food(q){p.food=clamp(p.food+q.sp.food,0,100);p.energy=clamp(p.energy+9,0,100)}
function isAligned(q,distLimit=10,dotLimit=.67){let d=sub(q,p.pos);return len(d)<distLimit&&dot(norm(d),forward(p.yaw,p.pitch))>dotLimit}
function grab(){
 if(state!=="play"||paused||p.grabCd>0)return;
 p.grabCd=.52;p.grabAnim=.48;tone(210,.13,.04);if(carry){showNotice("Já está transportando algo. Volte ao ninho ou solte.");return}
 if(mission.type==="defend"){let q=intruders.filter(x=>x.active&&isAligned(x.pos,16,.15)).sort((a,b)=>distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];attempts++;if(q){q.active=false;successful++;score+=260;progress++;spawnBits(q.pos,"feather");showNotice("Bando afastado!",2);tone(650,.14);checkWin()}else showNotice("Aproxime-se da ave intrusa.");return}
 if(mission.type==="build"){let q=sticks.filter(x=>!x.used&&isAligned(x.pos,11,.1)).sort((a,b)=>distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];attempts++;if(q){q.used=true;carry={stick:true,mass:1.3};successful++;score+=95;showNotice("Graveto coletado. Retorne ao ninho.");tone(550,.1)}else showNotice("Chegue mais perto do graveto.");return}
 attempts++;
 let q=prey.filter(q=>q.alive&&isAligned(q.pos,11,.45)).sort((a,b)=>distance(a.pos,p.pos)-distance(b.pos,p.pos))[0];
 if(!q){p.energy=Math.max(0,p.energy-2);showNotice("Garras no vazio. Aproxime-se mais da presa.");return}
 if(q.key==="our"&&(p.speed>29||q.alert>.7)){hurt(13,"Os espinhos feriram suas garras.");q.flee=4;return}
 if(q.key==="mac"&&q.alert>.8&&p.speed>23){hurt(8,"O bando reagiu. Tente uma aproximação discreta.");q.flee=4;return}
 q.alive=false;successful++;score+=q.sp.points;spawnBits(q.pos,"feather",8);tone(700,.18,.08);
 if(mission.type==="deliver"||mission.type==="final"){carry={q,mass:q.sp.mass};showNotice(q.sp.name+" capturado. Transporte ao ninho.",3)}
 else{food(q);if(mission.type==="hunt"&&(!mission.species||q.key===mission.species))progress++;showNotice(q.sp.name+" capturado · +"+q.sp.points+" pontos",3);checkWin()}
}
function drop(){if(!carry||state!=="play"||paused)return;if(carry.q){food(carry.q);showNotice("Presa consumida. Não conta como entrega.");}else showNotice("Graveto solto.");carry=null}
function checkWin(){if(progress>=mission.goal&&mission.type!=="free")finish(true)}
function finish(win,reason=""){
 if(state!=="play")return;state="result";paused=true;let final=Math.max(0,Math.round(score+(win?250:0)+p.health*3+p.energy+Math.min(300,p.food*2)-collisions*25));const acc=attempts?Math.round(successful/attempts*100):null;
 if(win&&mission.i<25)records.unlock=Math.max(records.unlock,Math.min(24,mission.i+1));
 if(mission.i===25)records.free=Math.max(records.free,final);else if(win)records.scores[mission.i]=Math.max(records.scores[mission.i]||0,final);save();
 const ecology=["Uma harpia utiliza árvores altas e uma área de floresta extensa para se manter.","Galhos e copas formam um ambiente tridimensional: postura e trajetória importam.","Preguiças podem permanecer discretas entre a folhagem.","Capturar presas exige aproximação, precisão e energia.","Presas móveis tornam a abordagem mais difícil.","Aves podem mudar rapidamente de direção.","Alguns primatas emitem vocalizações de alerta ao detectar predadores.","O peso da presa aumenta o esforço durante o transporte.","O vento e a chuva alteram as condições de voo.","A disponibilidade de presas varia entre ambientes.","Florestas diversas oferecem vários nichos de caça.","O comportamento territorial pode proteger recursos e áreas de reprodução.","A harpia utiliza grandes galhos para nidificar.","A reprodução exige investimento contínuo dos adultos.","O filhote depende do alimento levado pelos pais.","A escassez de presas pode comprometer a condição corporal.","O manejo equivocado de presas defensivas traz risco.","A fumaça e a perda de vegetação afetam o habitat.","A fragmentação separa áreas importantes de floresta.","A perda de habitat afeta a disponibilidade de alimento.","Ferimentos podem reduzir a capacidade de voo.","Conectividade florestal facilita o deslocamento.","Árvores maduras são importantes para a reprodução.","Criar um filhote depende do sucesso repetido de caça.","A conservação de grandes extensões florestais ajuda a manter a espécie."][mission.i]||"A floresta é um habitat complexo e dinâmico.";
 openModal(win?"Missão concluída":mission.type==="free"?"Fim do voo":"Missão não concluída",`<p>${reason|| (win?"Você completou "+mission.title+".":"Tente novamente com outra trajetória.")}</p><div class="results"><div class="metric"><small>Pontuação</small><b>${final.toLocaleString("pt-BR")}</b></div><div class="metric"><small>Precisão das garras</small><b>${acc===null?"—":acc+"%"}</b></div><div class="metric"><small>Tempo</small><b>${Math.floor(time/60)}m ${Math.floor(time%60)}s</b></div><div class="metric"><small>Colisões / danos</small><b>${collisions}</b></div></div><p><b>Ecologia:</b> ${ecology}</p><div class="dialogactions">${win&&mission.i<24?'<button class="primary" id="nextMission">Próxima missão</button>':""}<button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>`,"result");
 if($("nextMission"))$("nextMission").onclick=()=>start(mission.i+1);$("retry").onclick=()=>start(mission.i);$("backhome").onclick=home;
 tone(win?850:180,.35,.09); 
}
function update(dt){
 time+=dt;worldTime+=dt;p.collisionCd=Math.max(0,p.collisionCd-dt);p.grabCd=Math.max(0,p.grabCd-dt);p.grabAnim=Math.max(0,p.grabAnim-dt);hitFlash=Math.max(0,hitFlash-dt*2);
 const sx=clamp(input.x+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1),sy=clamp(input.y+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),-1,1);
 const flap=input.flap||keys.Space,dive=input.dive||keys.ShiftLeft||keys.ShiftRight,brake=input.brake||keys.KeyG;
 const load=carry?carry.mass:0,wing=p.wing,fatigue=p.energy<18?.65:1;
 p.yaw+=sx*dt*(brake?1.5:1.15)*fatigue;
 let pitchTarget=-sy*.66+(dive?-.48:0)+(flap?.19:0);pitchTarget=clamp(pitchTarget,-.77,.70*wing);p.pitch=mix(p.pitch,pitchTarget,Math.min(1,dt*3.3));
 let speedTarget=(brake?8.8:focus?12:18)+(dive?16:0)+(flap?7:0)-load*1.2;
 speedTarget=Math.max(6, speedTarget*fatigue*(.65+.35*wing));
 p.speed=mix(p.speed,speedTarget,Math.min(1,dt*2));
 let f=forward(p.yaw,p.pitch);
 const wind=mission.weather==="chuva"?4.3:mission.weather==="fogo"?2.6:.25;
 const drift=[wind*Math.sin(time*.8+1),wind*.22*Math.cos(time*.6),wind*.45*Math.sin(time*.43)];
 p.pos=add(p.pos,mul(add(mul(f,p.speed),drift),dt));
 // Lift and sink are affected by load, injuries, and the pilot's inputs.
 p.pos[1]+=dt*((flap&&p.energy>4?1.8:0)-load*.15-(p.energy<10?.8:0));
 if(p.pos[1]>126){p.pos[1]=126;p.pitch=Math.min(0,p.pitch)}
 if(p.pos[1]<height(p.pos[0],p.pos[2])+4){p.pos[1]=height(p.pos[0],p.pos[2])+4;hurt(15,"Impacto com o solo. Recupere altitude!")}
 let bound=485;if(Math.abs(p.pos[0])>bound||Math.abs(p.pos[2])>bound){p.pos[0]=clamp(p.pos[0],-bound,bound);p.pos[2]=clamp(p.pos[2],-bound,bound);p.yaw+=dt*2.4;showNotice("Limite do território. Faça uma curva.");}
 const effort=(flap&&p.energy>0?6.3:0)+(sy<-.15?Math.abs(sy)*2.1:0)+(dive?.8:0)+load*.13+(mission.weather==="chuva"?.25:0);
 const recover=brake?2.2:(!flap&&Math.abs(sy)<.4?1.3:.4);
 p.energy=clamp(p.energy+(recover-effort)*dt,0,100);
 p.food=clamp(p.food-dt*(mission.type==="survive"?.58:.13+effort*.08),0,100);
 if(p.food<=0)p.health-=dt*1.25;if(p.energy<=0)p.health-=dt*.22;
 if(p.health<=0){finish(false,"Sem condições de continuar. Procure alimento e poupe energia.");return}
 // Trunks are physically solid. Branches and vines have their own collision segment.
 if(p.collisionCd<=0){for(const t of trees){if(Math.abs(t.x-p.pos[0])<6&&Math.abs(t.z-p.pos[2])<6&&p.pos[1]<t.h&&p.pos[1]>0&&Math.hypot(t.x-p.pos[0],t.z-p.pos[2])<t.r+1.15){hurt(13,"Colisão com tronco. Faça uma curva!");spawnBits(p.pos,"feather");break}}
 if(p.collisionCd<=0)for(const o of obstacles){if(Math.abs(o.a[0]-p.pos[0])>28||Math.abs(o.a[2]-p.pos[2])>28||Math.abs(o.a[1]-p.pos[1])>20)continue;if(closestSegment(p.pos,o.a,o.b)<o.r+1.3){hurt(9,"Galho ou cipó atingiu a asa.");spawnBits(p.pos,"feather");break}}
 }
 if(mission.weather==="fogo"&&p.collisionCd<=0){for(let fz of fires){if(Math.hypot(p.pos[0]-fz[0],p.pos[2]-fz[2])<19&&p.pos[1]<55){hurt(11,"Fumaça intensa. Suba acima das copas!");break}}}
 // Each species follows a distinct movement and detection policy.
 for(const q of prey){if(!q.alive)continue;let dist=distance(p.pos,q.pos),escape=norm(sub(q.pos,p.pos));const detect=q.sp.alert*(p.speed>22?1.25:brake?.65:1);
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
 // Focus aids recognition only after the animal enters the reticle.
 focusCandidate=null;currentTarget=null;
 let fwd=forward(p.yaw,p.pitch),nearest=Infinity;
 for(let q of prey){if(!q.alive)continue;let d=sub(q.pos,p.pos),dist=len(d),angle=dot(norm(d),fwd);
 if(dist<13&&angle>.4&&dist<nearest){currentTarget=q;nearest=dist}
 if(focus&&dist<105&&angle>.982&&(!focusCandidate||dist<distance(p.pos,focusCandidate.pos)))focusCandidate=q;
 }
 if(focusCandidate){if(focusCandidate.id!==p.focusId){p.focusId=focusCandidate.id;focusTime=0}focusTime+=dt;let q=focusCandidate;if(focusTime>.85&&!seen.has(q.id)){seen.add(q.id);q.detected=true;score+=65;if(mission.type==="scan"&&(!mission.species||q.key===mission.species)){progress++;checkWin()}showNotice(q.sp.name+" identificado!",2);tone(510,.11)}}
 else{focusTime=0;p.focusId=-1}
 if(noticeUntil<time)$("notice").classList.remove("visible");
 for(let o of particles){o.life-=dt;o.pos=add(o.pos,mul(o.v,dt));o.v[1]-=dt*5}particles=particles.filter(o=>o.life>0);
}
function mixVec(a,b,t){return a.map((v,i)=>mix(v,b[i],clamp(t,0,1)))}
function oriented(origin,yaw,pitch=0){const f=forward(yaw,pitch),r=right(yaw),u=norm(cross(r,f));return (x,y,z)=>add(origin,add(mul(r,x),add(mul(u,y),mul(f,z))))}
// Model pieces build a stylized 3D harpy with articulated feathers, crest and feet.
function harpy(m,origin,yaw,pitch,flapping,grab,scale=1,hero=false){
 const T=oriented(origin,yaw,pitch),at=(x,y,z)=>T(x*scale,y*scale,z*scale),ball=(x,y,z,s,c,lat=5,lon=8)=>m.ball(at(x,y,z),mul(s,scale),c,lat,lon,yaw);
 ball(0,0,0,[.61,.57,1.21],C.grey);ball(0,-.24,.12,[.55,.53,.95],C.white);ball(0,.21,1.0,[.46,.47,.46],C.white,6,9);
 ball(0,.10,1.37,[.26,.24,.35],C.bill,4,7);m.tube(at(0,.04,1.54),at(0,-.18,1.66),.12*scale,.01*scale,C.bill,6);
 for(let s of [-1,1]){
  ball(s*.37,.28,1.22,[.07,.075,.1],C.gold,4,6);ball(s*.41,.29,1.27,[.04,.05,.06],C.black,3,6);
  // A short crest and barred facial ruff give the harpy its distinctive silhouette.
  m.tube(at(s*.19,.53,.89),at(s*.29,.96,.58),.13*scale,.015*scale,C.grey,5);
  m.tube(at(s*.09,.58,.94),at(s*.08,1.08,.64),.12*scale,.012*scale,C.grey,5);
  const wave=flapping?Math.sin(worldTime*9)*.66:Math.sin(worldTime*2.1)*.09;
  const inner=at(s*1.27,wave*.65,.08),joint=at(s*2.3,wave*1.35,-.07),tip=at(s*3.9,wave*2.4,-.53);
  m.tri(at(s*.3,.12,.62),inner,at(s*.7,-.08,-1.23),C.black);
  m.quad(at(s*.4,.1,.69),joint,at(s*2.36,wave*1.3,-1.29),at(s*.54,0,-1.15),C.grey);
  m.tri(joint,tip,at(s*2.4,wave*1.5,-1.18),C.black);
  for(let k=0;k<8;k++){let x=.65+k*.43,y=wave*x*.61,zz= -.85+.045*k;let sweep=.28+.12*k;const a=at(s*x,y+.04,zz+.36),b=at(s*(x+.37),y+.07,zz+.25),c=at(s*(x+.27+sweep),y-.12,zz-1.02+k*.035),d=at(s*(x+.1+sweep),y-.09,zz-1.16+k*.02);m.quad(a,b,c,d,k%2===0?C.black:color("3f4642"));m.tri(a,at(s*(x+.14),y+.07,zz-.1),d,color("565d55"))}
  const legstart=at(s*.3,-.36,-.4),foot=at(s*.46,grab?-.99:-.57,grab?.55:-.82);
  m.tube(legstart,foot,.15*scale,.12*scale,C.talon,6);
  for(let i=0;i<3;i++){let toe=at(s*.46+(i-1)*.11,grab?-1.12:-.68,grab?1.02:-.95);m.tube(foot,toe,.053*scale,.045*scale,C.talon,5);m.tube(toe,add(toe,[0,-.08*scale,.08*scale]),.05*scale,.005*scale,C.black,5)}
 }
 for(let k=0;k<5;k++){let x=(k-2)*.19;m.quad(at(x-.12,.04,-.6),at(x+.12,.04,-.6),at(x*1.9+.15,.04,-2.0),at(x*1.9-.15,.04,-2.0),k%2?C.black:color("737b73"))}
 if(hero)ball(0,.06,.28,[.5,.44,.8],color("6f7f7b"));
}
function animal(m,q,origin=q.pos,scale=1){
 const T=oriented(origin,q.yaw||0),at=(x,y,z)=>T(x*scale,y*scale,z*scale),b=(x,y,z,s,c,lat=4,lon=7)=>m.ball(at(x,y,z),mul(s,scale),c,lat,lon,q.yaw||0),col=color(q.sp.color),dark=mul(col,.65),light=mul(col,1.17),k=q.key,step=Math.sin(q.phase*3.4)*.32;
 if(k==="ara"){b(0,0,0,[.55,.66,1],col);b(0,.56,.62,[.41,.45,.39],col);b(0,.52,.95,[.21,.25,.42],C.white);b(0,.44,1.2,[.18,.23,.24],C.bill);for(let s of [-1,1]){let f=Math.sin(worldTime*11+q.phase)*.9;m.quad(at(s*.25,.1,.38),at(s*2.65,f,-.08),at(s*2.25,f-.18,-.66),at(s*.3,0,-.6),color("285c9b"));m.tri(at(s*.25,.12,.15),at(s*1.7,f*.6,-.1),at(s*.48,.13,-.64),C.gold)}m.tube(at(0,0,-.6),at(0,-.12,-2.2),.23,.02,color("2a6198"),5);return}
 if(k==="igu"){b(0,.25,0,[.41,.38,1.05],col);b(0,.46,.95,[.36,.39,.45],light);m.tube(at(0,.21,-.7),at(.2,.02,-2.7),.22,.026, dark,7);for(let i=0;i<6;i++)m.tri(at(-.09,.56,-.65+i*.24),at(.09,.55,-.65+i*.24),at(0,.89,-.69+i*.24),dark);for(let s of [-1,1])for(let z of [-.5,.6]){m.tube(at(s*.2,.26,z),at(s*.62,0,z+step),.12,.055,col,5)}return}
 if(k==="preg"){b(0,-.25,0,[.71,.56,1.02],col);b(0,-.3,.84,[.5,.45,.43],light);for(let s of [-1,1]){b(s*.23,-.28,1.13,[.18,.14,.09],dark);for(let z of [-.66,.61]){m.tube(at(s*.4,-.27,z),at(s*.62,.67,z+step*.3),.2,.12,col,6);m.tube(at(s*.62,.67,z+step*.3),at(s*.39,.77,z+step*.3),.1,.025,C.white,4)}}return}
 if(k==="mac"){b(0,.47,0,[.53,.64,.8],dark);b(0,.95,.59,[.4,.4,.39],col);b(0,.96,.87,[.29,.28,.12],light);for(let s of [-1,1]){b(s*.37,.98,.59,[.13,.15,.15],col);m.tube(at(s*.37,.5,.4),at(s*.66,.03,.62+step*s),.15,.09,col,6);m.tube(at(s*.28,.39,-.52),at(s*.52,.02,-.59-step*s),.14,.09,dark,6)}m.tube(at(0,.52,-.58),at(0,.78,-1.5),.11,.09,dark,5);m.tube(at(0,.78,-1.5),at(.23,1.3,-1.84),.09,.04,dark,5);return}
 if(k==="qua"){b(0,.48,0,[.52,.58,.94],col);b(0,.54,.85,[.36,.4,.45],light);m.tube(at(0,.53,1.05),at(0,.38,1.56),.22,.07,dark,6);for(let i=0;i<5;i++)m.tube(at(0,.48+i*.29,-.65-i*.11),at(0,.48+(i+1)*.29,-.65-(i+1)*.11),.14-i*.012,.13-i*.012,i%2?dark:light,6);for(let s of [-1,1])for(let z of [-.52,.52])m.tube(at(s*.28,.38,z),at(s*.32,0,z+s*step),.13,.08,dark,6);return}
 b(0,.55,0,[.75,.65,1.0],dark);b(0,.43,.8,[.4,.37,.49],light);for(let i=0;i<20;i++){const a=i*2.399,px=Math.sin(a)*.7,pz=Math.cos(a)*.8,py=.52+Math.abs(Math.sin(i*1.51))*.55;m.tube(at(px*.8,py,pz),at(px*1.28,py+.34,pz*1.3),.065,.006,i%2?C.white:light,4)}for(let s of [-1,1])for(let z of [-.45,.45])m.tube(at(s*.38,.32,z),at(s*.42,0,z),.13,.08,dark,5);
}
let lastCamera=null;
function project(pos){const v=transform(viewproj,pos);if(v[3]<.01)return null;return [v[0]/v[3],v[1]/v[3],v[2]/v[3]]}
function render(){
 const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),dpr=Math.min(window.devicePixelRatio||1,1.45);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 gl.viewport(0,0,cv.width,cv.height);const isHome=state==="home";
 let sky=worldWeather==="chuva"?color("9aabac"):worldWeather==="tarde"?color("e5bd91"):worldWeather==="fogo"?color("b9b8a0"):color("b6d9cf"),fog=sky,at,fov=PI/3.05;
 const m=new Mesh();
 if(isHome){
  const o=[35+Math.sin(homeT*.35)*5,79+Math.sin(homeT*.6)*1.1,-145+Math.sin(homeT*.18)*11];
  eye=add(o,[9,3.7,-11]);at=add(o,[4,0,15]);harpy(m,o,-.12,-.02,true,false,1.65,true);fov=PI/3.5;
 }else{
  if(!p)return;const f=forward(p.yaw,p.pitch),r=right(p.yaw);
  let desired=(camera===1||focus)?add(p.pos,add(mul(f,1.6),[0,.65,0])):camera===2?add(p.pos,add(mul(f,-20),[0,20,0])):add(p.pos,add(mul(f,-11.8),[0,3.7,0]));
  // Smooth follow without pulling the reticle off the pilot's heading.
  eye=desired;at=(camera===1||focus)?add(eye,mul(f,75)):add(p.pos,mul(f,55));fov=focus?PI/5.7:camera===2?PI/2.8:PI/3.1;
  if(camera!==1&&!focus)harpy(m,p.pos,p.yaw,p.pitch,input.flap||keys.Space||p.speed<11,p.grabAnim>0,1.23);
  else{ // Only the feather tips and talons are visible in first-person flight.
   if(p.grabAnim>0){const T=oriented(p.pos,p.yaw,p.pitch);for(let s of [-1,1])for(let k=0;k<3;k++)m.tube(T(s*.6+(k-1)*.09,-.6,2.5),T(s*.6+(k-1)*.1,-.76,3.2),.07,.012,C.talon,5)}
  }
  if(carry){let under=add(p.pos,[0,-1.4,0]);if(carry.q)animal(m,carry.q,under,.8);else m.tube(add(under,[-1,0,0]),add(under,[1,0,.5]),.14,.1,C.branch,6)}
  for(let q of prey){if(!q.alive||distance(q.pos,p.pos)>200)continue;animal(m,q,q.pos,1.18)}
  for(let q of intruders){if(!q.active)continue;const faked={key:"ara",sp:species.ara,yaw:q.angle+PI/2,phase:q.phase};animal(m,faked,q.pos,1.35)}
  const gate=mission.type==="gate"&&gates[progress];if(gate){const pulse=1+.045*Math.sin(worldTime*3);m.ring(gate,[0,0,1],(mission.i===0?15:12)*pulse,.48,C.gold,48);m.ring(gate,[0,0,1],(mission.i===0?15:12)*pulse+.8,.13,C.white,48)}
  if(mission.type==="build"){for(let s of sticks){if(s.used||distance(s.pos,p.pos)>190)continue;m.tube(add(s.pos,[-1,0,0]),add(s.pos,[1.2,.4,.8]),.35,.12,C.branch,6);m.ring(s.pos,[0,0,1],2.8,.16,C.leaf[4],14)}}
  if(carry||mission.type==="defend"||mission.type==="build"||mission.type==="deliver"||mission.type==="final"){
    m.ring(add(nest,[0,5,0]),[0,0,1],7,.32,C.gold,32);m.ball(add(nest,[0,.9,0]),[.62,.52,.72],C.white);m.ball(add(nest,[0,1.44,.25]),[.37,.34,.37],C.white)
  }
  for(let o of particles){m.ball(o.pos,[.2,.055,.4],C.white,2,4)}
  if(worldWeather==="fogo")for(const q of fires){for(let j=0;j<5;j++){const yy=5+j*10+Math.sin(worldTime*1.3+j)*1.5;const dx=Math.sin(worldTime*.7+j)*2+j*.85;m.ball(add(q,[dx,yy,0]),[4+j*1.8,6+j*1.5,4+j*1.8],mul(color("8c8a79"),1-j*.028),3,7)}m.tube(add(q,[0,0,0]),add(q,[Math.sin(worldTime*7)*2,10,0]),5.2,.4,color("bc6c32"),7);m.tube(add(q,[0,1,0]),add(q,[Math.cos(worldTime*9),7,0]),2.9,.12,color("eaba56"),6)}
 }
 viewproj=matmul(perspective(fov,w/h,.3,950),lookAt(eye,at));if(cpu){renderSoftware(m,eye,at,fov,sky);return}gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);gl.uniformMatrix4fv(loc.vp,false,viewproj);gl.uniform3fv(loc.eye,eye);gl.uniform3fv(loc.fog,fog);gl.uniform1f(loc.atmosphere,worldWeather==="chuva"?.0058:worldWeather==="fogo"?.0047:.0036);
 bindDraw(staticBuffer,staticCount);const direction=norm(sub(at,eye));for(const chunk of staticChunks){const offset=[chunk.x-eye[0],0,chunk.z-eye[2]],dist=len(offset);if(dist<430&&dot(offset,direction)>-95)bindDraw(chunk.buffer,chunk.count)}if(m.a.length){gl.bindBuffer(gl.ARRAY_BUFFER,dynBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.a),gl.DYNAMIC_DRAW);bindDraw(dynBuffer,m.a.length/9)}
}
function bearing(target){let d=sub(target,p.pos);let a=Math.atan2(-d[0],d[2])-p.yaw;return Math.atan2(Math.sin(a),Math.cos(a))}
function drawRadar(){
 const cx=100,cy=100,r=94,scale=.45;rad.clearRect(0,0,200,200);rad.fillStyle="#173e30";rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.fill();rad.save();rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.clip();rad.strokeStyle="#7da27a55";rad.lineWidth=1;for(let a of [30,60,90]){rad.beginPath();rad.arc(cx,cy,a,0,TAU);rad.stroke()}
 const rvec=right(p.yaw),f=forward(p.yaw,0);function map(q){let d=sub(q,p.pos);return[cx+dot(d,rvec)*scale,cy-dot(d,f)*scale]}
 for(const t of trees){if(Math.abs(t.x-p.pos[0])>220||Math.abs(t.z-p.pos[2])>220)continue;let [x,y]=map([t.x,0,t.z]);rad.fillStyle="#75a96977";rad.beginPath();rad.arc(x,y,2.7,0,TAU);rad.fill()}
 rad.strokeStyle="#77b9ca";rad.lineWidth=14;rad.globalAlpha=.65;rad.beginPath();for(let j=-500;j<=500;j+=30){let [x,y]=map([riverX(j),0,j]);if(j===-500)rad.moveTo(x,y);else rad.lineTo(x,y)}rad.stroke();rad.globalAlpha=1;rad.restore();
 function pin(pos,cl,label){let [x,y]=map(pos),dist=Math.hypot(x-cx,y-cy);if(dist>r-12){x=cx+(x-cx)*(r-12)/dist;y=cy+(y-cy)*(r-12)/dist}rad.fillStyle=cl;rad.beginPath();rad.arc(x,y,7,0,TAU);rad.fill();rad.font="bold 13px system-ui";rad.textAlign="center";rad.textBaseline="middle";rad.fillStyle="#183629";rad.fillText(label,x,y)}
 if(mission.type==="gate"&&gates[progress])pin(gates[progress],"#f9d66c","•");if(carry||["build","defend","deliver","final"].includes(mission.type))pin(nest,"#d5e5a2","N");
 if(mission.type==="defend")for(let q of intruders)if(q.active)pin(q.pos,"#e8a48a","!");if(mission.type==="build")for(let s of sticks)if(!s.used&&distance(s.pos,p.pos)<105)pin(s.pos,"#9fc87f","+");
 rad.fillStyle="#fff";rad.beginPath();rad.moveTo(cx,cy-10);rad.lineTo(cx-7,cy+7);rad.lineTo(cx,cy+3);rad.lineTo(cx+7,cy+7);rad.closePath();rad.fill();rad.strokeStyle="#b8d5a2";rad.lineWidth=2;rad.beginPath();rad.arc(cx,cy,r,0,TAU);rad.stroke()
}
function updateHud(){
 if(!p||state==="home")return;
 for(let [id,n] of [["health",p.health],["energy",p.energy],["food",p.food]]){$(id+"bar").style.width=clamp(n,0,100)+"%";$(id+"num").textContent=Math.max(0,Math.round(n))}
 $("progress").style.width=mission.type==="free"?"0%":clamp(progress/mission.goal*100,0,100)+"%";
 $("progresslabel").textContent=mission.type==="survive"?Math.floor(progress)+" / "+mission.goal+" s":mission.type==="free"?"Sem limite de tempo":Math.floor(progress)+" / "+mission.goal+(carry?" · Transportando":"");
 $("clock").textContent=String(Math.floor(time/60)).padStart(2,"0")+":"+String(Math.floor(time%60)).padStart(2,"0");$("score").textContent=Math.floor(score).toLocaleString("pt-BR")+" pts";$("telemetry").textContent=Math.round(p.speed*3.6)+" km/h · "+Math.round(p.pos[1])+" m de altitude"+(carry?" · Carga "+carry.mass.toFixed(1)+" kg":"");
 let target=carry?nest:mission.type==="gate"?gates[progress]:mission.type==="defend"?nest:mission.type==="build"?nest:null;
 $("compass").textContent=target?(bearing(target)>.25?"↪ ":bearing(target)<-.25?"↩ ":"↑ ")+Math.round(distance(p.pos,target))+" m · "+(carry?"NINHO":mission.type==="gate"?"ANEL":"NINHO"):["N","NE","L","SE","S","SO","O","NO"][((Math.round(p.yaw/(PI/4))%8)+8)%8];
 let q=focusCandidate||currentTarget;const captureReady=currentTarget&&isAligned(currentTarget.pos,11,.45)&&!carry;
 if(mission.type==="build"&&!carry&&sticks.some(x=>!x.used&&isAligned(x.pos,11,.1)))$("grab").classList.add("ready");else if(mission.type==="defend"&&intruders.some(x=>x.active&&isAligned(x.pos,16,.15)))$("grab").classList.add("ready");else $("grab").classList.toggle("ready",!!captureReady);
 $("cross").classList.toggle("focus",focus);$("cross").classList.toggle("lock",!!captureReady||!!focusCandidate);
 $("target").hidden=!q;$("target").textContent=q?(q.detected?q.sp.name:focus?"Identificando…":"Presa próxima")+" · "+Math.round(distance(q.pos,p.pos))+" m":"";
 $("damage").style.opacity=hitFlash*.7;
 $("drop").disabled=!carry;drawRadar();
}
function openModal(title,html,kind){modalKind=kind;$("modalTitle").textContent=title;$("modalBody").innerHTML=html;if(!$("modal").open)$("modal").showModal();$("close").hidden=kind==="result"}
function closeModal(){if($("modal").open)$("modal").close()}
function home(){state="home";paused=false;closeModal();$("home").hidden=false;$("playui").hidden=true;makeWorld(609,"claro",false,false)}
function showHelp(){
 let inGame=state==="play";if(inGame)paused=true;
 openModal("Como jogar",`<p>Controle uma harpia em voo tridimensional. Explore, observe e ataque manualmente. No celular, prefira jogar com a tela deitada.</p><div class="instructions"><div><b>Joystick / W A S D</b>Subir, descer e virar</div><div><b>Bater asas / Espaço</b>Acelerar e ganhar sustentação</div><div><b>Mergulho / Shift</b>Descer rapidamente</div><div><b>Planar / G</b>Reduzir velocidade e recuperar energia</div><div><b>Foco / F</b>Aproximar a visão, mirar nas presas</div><div><b>Garras / E</b>Agir próximo da presa ou do objetivo</div><div><b>Soltar / R</b>Abandonar a carga ou consumir presa</div><div><b>Câmera / C</b>Terceira pessoa, visão da harpia e elevada</div></div><p>O radar mostra a rota, o ninho e alvos de missão, mas não indica presas ocultas. A energia diminui ao bater asas. Voe baixo com cuidado para não tocar em galhos.</p><p><small>Simulação estilizada: velocidades, distâncias, reprodução e comportamentos foram adaptados à jogabilidade.</small></p><button id="helpOk" class="primary">Entendi</button>`,"help");$("helpOk").onclick=()=>{closeModal();if(inGame)paused=false}
}
function showStages(){openModal("Campanha · 25 missões",`<p>Complete uma missão para liberar a seguinte.</p><div class="stagegrid">${missions.map((m,i)=>`<button data-stage="${i}" class="stage ${i===records.unlock?"current":""}" ${i>records.unlock?"disabled":""}>${String(i+1).padStart(2,"0")} · ${m.title}<small>${records.scores[i]?"Recorde: "+records.scores[i]+" pts":i>records.unlock?"Bloqueada":m.subtitle}</small></button>`).join("")}</div>`,"stages");document.querySelectorAll("[data-stage]").forEach(b=>b.onclick=()=>start(+b.dataset.stage))}
function showRanking(){let list=Object.entries(records.scores).sort((a,b)=>b[1]-a[1]);openModal("Seus recordes",`<p>Melhores resultados neste navegador, por missão. ${records.free?"Voo livre: "+records.free+" pontos.":""}</p>${list.length?list.map(([i,v])=>`<div class="rankingrow"><span>${missions[i]?.title||i}</span><b>${v.toLocaleString("pt-BR")} pts</b></div>`).join(""):"<p>Nenhuma missão concluída ainda.</p>"}`,"ranking")}
function pause(){
 if(state!=="play"||paused)return;paused=true;input={x:0,y:0,flap:false,dive:false,brake:false};keys={};$("knob").style.transform="";
 openModal("Voo pausado",`<p>${mission.title} · ${Math.floor(score)} pontos</p><div class="dialogactions"><button id="resume" class="primary">Continuar voo</button><button id="reset" class="secondary">Reiniciar</button><button id="instructions" class="secondary">Controles</button><button id="exit" class="secondary">Menu</button></div>`,"pause");
 $("resume").onclick=()=>{paused=false;closeModal()};$("reset").onclick=()=>start(mission.i);$("instructions").onclick=showHelp;$("exit").onclick=home;
}
function toggleFocus(){if(state!=="play"||paused)return;focus=!focus;focusTime=0;$("focus").classList.toggle("active",focus);tone(450,.07)}
function toggleView(){if(state!=="play"||paused)return;camera=(camera+1)%3;showNotice(["Câmera de perseguição","Visão da harpia","Visão elevada"][camera],1.2)}
function toggleSound(){soundOn=!soundOn;$("sound").textContent=soundOn?"♫":"♪";$("sound").setAttribute("aria-label",soundOn?"Desativar som":"Ativar som");tone(420,.12)}
$("play").onclick=()=>start(records.unlock);$("stages").onclick=showStages;$("free").onclick=()=>start(25);$("ranking").onclick=showRanking;$("help").onclick=showHelp;$("pause").onclick=pause;$("view").onclick=toggleView;$("sound").onclick=toggleSound;$("focus").onclick=toggleFocus;$("grab").onclick=grab;$("drop").onclick=drop;
$("close").onclick=()=>{closeModal();if(state==="play")paused=false};$("modal").addEventListener("cancel",e=>{if(modalKind==="result"){e.preventDefault();return}if(state==="play")paused=false});
let stickPointer=null;
function steer(e){const b=$("stick").getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/(b.width*.39),y=(e.clientY-b.top-b.height/2)/(b.height*.39),d=Math.hypot(x,y);if(d>1){x/=d;y/=d}input.x=x;input.y=y;$("knob").style.transform=`translate(${x*b.width*.29}px,${y*b.height*.29}px)`}
$("stick").addEventListener("pointerdown",e=>{if(stickPointer!==null)return;stickPointer=e.pointerId;$("stick").setPointerCapture(e.pointerId);steer(e)});$("stick").addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)steer(e)});function release(e){if(e.pointerId!==stickPointer)return;stickPointer=null;input.x=0;input.y=0;$("knob").style.transform=""}for(let ev of ["pointerup","pointercancel","lostpointercapture"])$("stick").addEventListener(ev,release);
for(let key of ["flap","dive","brake"]){let b=$(key);b.addEventListener("pointerdown",e=>{b.setPointerCapture(e.pointerId);input[key]=true;b.classList.add("active")});for(let ev of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(ev,()=>{input[key]=false;b.classList.remove("active")})}
window.addEventListener("keydown",e=>{if(state!=="play"||paused)return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==="KeyE")grab();if(e.code==="KeyF")toggleFocus();if(e.code==="KeyC")toggleView();if(e.code==="KeyR")drop();if(e.code==="Escape")pause()});
window.addEventListener("keyup",e=>{keys[e.code]=false});window.addEventListener("blur",()=>{keys={};input={x:0,y:0,flap:false,dive:false,brake:false}});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="play"&&!paused)pause()});
cv.addEventListener("contextmenu",e=>e.preventDefault());document.addEventListener("contextmenu",e=>{if(state==="play")e.preventDefault()});
// Portable perspective renderer for devices that expose Canvas 2D but not WebGL.
function renderSoftware(mesh,cam,at,fov,sky){
 const ctx=cpu,W=cv.width,H=cv.height,focal=H/(2*Math.tan(fov/2)),draws=[],dir=norm(sub(at,cam));
 const rgba=(c)=>"rgb("+c.map(v=>Math.round(clamp(v,0,1)*255)).join(",")+")";
 const fog=(c,d)=>c.map((v,i)=>mix(v,sky[i],clamp(1-Math.exp(-d*(worldWeather==="chuva"?.0055:.0031)),0,.88)));
 function proj(q){const a=transform(viewproj,q);if(a[3]<1.2)return null;return{x:W*(a[0]/a[3]+1)/2,y:H*(1-a[1]/a[3])/2,z:a[3],s:focal/a[3]}}
 function poly(points,fill){if(points.some(x=>!x))return;ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fill()}
 function ellipse(x,y,rx,ry,c){if(rx<.2||ry<.2)return;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,Math.min(rx,2000),Math.min(ry,1800),0,0,TAU);ctx.fill()}
 let horizon=H*.5+focal*Math.tan(Math.asin(clamp(dir[1],-.8,.8)));horizon=clamp(horizon,-H,H*2);
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,rgba(mul(sky,.95)));grad.addColorStop(clamp(horizon/H,.01,.98),rgba(sky));grad.addColorStop(1,rgba(fog(C.ground,85)));ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 if(horizon<H){ctx.fillStyle=rgba(fog(C.ground,280));ctx.fillRect(0,Math.max(0,horizon),W,H-Math.max(0,horizon))}
 for(let i=0;i<13;i++){let x=W*i/12,y=horizon+Math.sin(i*1.7)*H*.013;ellipse(x,y,W*.13,H*.055,rgba(fog(color("5e826e"),380)))}
 // River and terrain are projected from the same 3D world coordinates.
 for(let z=-520;z<520;z+=18){let p1=proj([riverX(z)-24,3,z]),p2=proj([riverX(z)+24,3,z]),p3=proj([riverX(z+18)+24,3,z+18]),p4=proj([riverX(z+18)-24,3,z+18]);if(p1&&p2&&p3&&p4){let d=(p1.z+p3.z)/2;if(d<540)draws.push({d:d+4,draw:()=>poly([p1,p2,p3,p4],rgba(fog(C.river,d)))})}}
 for(let t of trees){let q=proj([t.x,t.h,t.z]),mid=proj([t.x,t.h*.65,t.z]);if(!q||!mid||q.z>430||q.x<-W*.4||q.x>W*1.4||q.y<-H*.5||q.y>H*1.65)continue;let r=Math.min(420,12*q.s),bottom=proj([t.x,t.base,t.z])||{x:mid.x,y:H*2};const d=q.z;draws.push({d,draw:()=>{
  const trunk=rgba(fog(C.bark,d));ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(1,2*t.r*q.s);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(bottom.x,bottom.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  const leaf=t.leaf||C.leaf[1];for(let k=0;k<5;k++){let a=k*2.39+t.x*.04,xx=q.x+Math.cos(a)*r*.68,yy=q.y+Math.sin(a)*r*.28+r*.18;ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(.7,q.s*.75);ctx.beginPath();ctx.moveTo(mid.x,mid.y);ctx.lineTo(xx,yy);ctx.stroke();ellipse(xx,yy,r*.83,r*.42,rgba(fog(mul(leaf,.85+k*.055),d)))}
  ellipse(q.x,q.y-r*.12,r*.91,r*.48,rgba(fog(mul(leaf,1.13),d)));
 }})}
 // Render nearby solid branches with world positions; these are the same segments used by collisions.
 for(const o of obstacles){if(distance(cam,o.a)>150)continue;let a=proj(o.a),b=proj(o.b);if(!a||!b)continue;let d=(a.z+b.z)/2;draws.push({d,draw:()=>{ctx.strokeStyle=rgba(fog(C.branch,d));ctx.lineWidth=Math.max(.7,o.r*a.s*1.5);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}})}
 // Dynamic polygon mesh renders articulated wings, other animals, gates and cargo.
 const a=mesh.a;for(let i=0;i<a.length;i+=27){let p0=proj([a[i],a[i+1],a[i+2]]),p1=proj([a[i+9],a[i+10],a[i+11]]),p2=proj([a[i+18],a[i+19],a[i+20]]);if(!p0||!p1||!p2)continue;if(Math.max(p0.x,p1.x,p2.x)<0||Math.min(p0.x,p1.x,p2.x)>W||Math.max(p0.y,p1.y,p2.y)<0||Math.min(p0.y,p1.y,p2.y)>H)continue;let d=(p0.z+p1.z+p2.z)/3,l=.72+.35*Math.abs(dot([a[i+3],a[i+4],a[i+5]],[-.45,.8,.4])),col=rgba(fog(mul([a[i+6],a[i+7],a[i+8]],l),d));draws.push({d,draw:()=>poly([p0,p1,p2],col)})}
 draws.sort((a,b)=>b.d-a.d);for(const entry of draws)entry.draw();
}
function loop(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;if(state==="home"){homeT+=dt;worldTime+=dt}else if(state==="play"&&!paused)update(dt);render();if(t-uiLast>90&&state!=="home"){updateHud();uiLast=t}requestAnimationFrame(loop)}
try{if(!gpu&&!cpu)throw new Error("Renderização indisponível");if(gpu)setupGL();else{staticBuffer={};dynBuffer={};}makeWorld(609,"claro",false,false);requestAnimationFrame(loop)}catch(e){console.error(e);$("play").disabled=true;$("free").disabled=true;$("stages").disabled=true;$("home").style.background="#f4f7e9";$("home").querySelector("p").textContent="Não foi possível iniciar o motor 3D. Tente abrir a página em um navegador com WebGL habilitado."}
