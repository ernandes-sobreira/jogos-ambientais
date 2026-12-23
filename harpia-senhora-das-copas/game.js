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
// The burn front and the logging strip are distinct landscapes. Their layout
// uses a separate seed and never consumes the random stream for animals.
const mata9=["352927","553e2a","764d31","b57843","d49955","ffd68a","ffe4a6","994d2f","b46638","cb8852","dfab71","b37245","814e34","322d2a","1a2225","385162","96d5d6","f49b19","ffcc30","ffe77a","a72b1e","d9451e","efdfb9","21282c","578535","2c5831","7fa94c","c1a95b","a0a25e","a8a151","35302e","48362d","5e4635","241e1d","7f3020","a83719","d7431d","ff7418","ffd32c","ffef8b","655a53","88766a","a59389","736762"].map(color);
const via9=z=>17*Math.sin((z+48)*.019);
const largura9=z=>83+14*Math.sin(z*.051)+5*Math.sin(z*.094);
function clareira9(x,z){
 return (M()===18||M()===19)&&z>-298&&z<359&&Math.abs(x-via9(z))<largura9(z)+7
}
let plano9=[];
function terreno9(mesh){
 plano9=[];
 const stage=M();
 if(stage<18||stage>20)return;
 const m=gpu?mesh:new Mesh(),unlit=stage===18,low=!gpu;
 const rand=rng(8251+stage),ink=mata9,Y=(x,z,h=0)=>[x,height(x,z)+.7+h,z];
 // Keep the strip on the terrain. A narrow pair of ruts follows its curves.
 function ribbon(z0,z1,step,bounds,palette){
   let prev;
   for(let z=z0;z<=z1;z+=step){
     const row=bounds(z).map(x=>Y(x,z));
     if(prev)for(let i=1;i<row.length;i++){
       const col=ink[palette[i-1]];
       m.quad(prev[i-1],prev[i],row[i],row[i-1],mul(col,.935+rand()*.122))
     }
     prev=row
   }
 }
 function spot(x,z,rx,rz,col,dy=.23,n=7){
   const c=Y(x,z,dy);let prev;
   for(let i=0;i<=n;i++){
     const a=TAU*i/n,row=Y(x+rx*Math.cos(a),z+rz*Math.sin(a),dy);
     if(prev)m.tri(c,prev,row,ink[col]);prev=row
   }
 }
 function stash(x,z,dir,n){
   const co=Math.cos(dir),si=Math.sin(dir);
   const L=31,R=2.18;
   const point=(u,v,w)=>add(Y(x,z),[co*u+si*w,v,si*u-co*w]);
   spot(x,z,17,9,12);
   for(let k=0;k<n;k++){
     const bottom=n===6?3:2,i=k<bottom?k:k<bottom*2-1?k-bottom:0;
     const row=k<bottom?0:k<bottom*2-1?1:2;
     const rise=R*(1+row*1.7),side=(2*i-bottom+1+row)*R;
     const a=point(-L/2-rand()*3,rise,side),b=point(L/2+rand()*3,rise,side);
     log(a,b,R,k)
   }
 }
 function log(a,b,r,k){
   const d=mul(norm(sub(b,a)),.17);
   m.tube(a,b,r,r*.96,ink[1+k%3],6);
   m.tube(sub(a,d),a,r*.82,r*.82,ink[5],6);
   m.tube(b,add(b,d),r*.81,r*.81,ink[6],6);
 }
 function stump(x,z,scale){
   const r=scale,H=r*(.93+rand()*1.4),o=Y(x,z,-1),tip=Y(x,z,H);
   spot(x+1.2,z+.3,1.9*r,1.32*r,unlit?33:12,.22,5);
   m.tube(o,tip,r*1.21,r*.9,ink[unlit?33:2],6);
   m.tube(tip,add(tip,[0,.18,0]),r*.79,r*.78,ink[unlit?32:5],6);
   if(!low&&!unlit)m.tube(add(tip,[0,.18,0]),add(tip,[0,.25,0]),r*.48,r*.47,ink[4],6);
   for(let s=0;s<3;s++){
     const a=s*2.09+x;
     const root=Y(x+Math.cos(a)*r*2.1,z+Math.sin(a)*r*2.1,.11);
     m.tube(root,add(tip,[0,-H*.41,0]),.21,r*.54,ink[unlit?30:1],3)
   }
 }
 // A tracked excavator or a logging truck, seen from above and from the side.
 function vehicle(x,z,yaw,loader){
   const co=Math.cos(yaw),si=Math.sin(yaw),base=Y(x,z,.22);
   const P=(u,v,w)=>add(base,[u*co+w*si,v,w*co-u*si]);
   const box=(u,v,w,X,H,Z,c)=>{
     const pt=(i,j,k)=>P(u+i*X*.5,v+j*H*.5,w+k*Z*.5);
     const a=pt(-1,-1,-1),b=pt(1,-1,-1),d=pt(-1,-1,1),f=pt(1,-1,1);
     const A=pt(-1,1,-1),B=pt(1,1,-1),D=pt(-1,1,1),F=pt(1,1,1);
     m.quad(A,B,F,D,ink[c]);m.quad(a,b,B,A,ink[c]);m.quad(b,f,F,B,ink[c]);
     m.quad(f,d,D,F,ink[c]);m.quad(d,a,A,D,ink[c])
   };
   const stroke=(a,b,c,r)=>m.tube(P(...a),P(...b),r,r,ink[c],4);
   spot(x,z,13,15,12,.17);
   if(loader){
     for(let s of [-1,1]){
       box(s*5,2.1,0,4,4.4,19,14);
       box(s*7,2.2,0,.45,2.7,14.6,15);
       if(!low)for(let k=-4;k<=4;k++)box(s*5,4.4,k*2,4.1,.33,.48,13)
     }
     box(0,5.7,0,12,2.8,16,17);
     box(0,8,-5.4,12.7,3,6,18);
     box(0,9.7,-5,7,.3,3.4,14);
     box(-3.7,10.1,2.4,5.2,6.2,8,15);
     box(-3.7,10.5,6.59,4.4,4.2,.35,16);
     box(-3.7,13.36,2.4,6,.55,8.6,19);
     box(4.4,8.3,-1,1.04,3.3,1.04,14);
     const a=[1.5,7,1],j=[1.5,23,11],k=[1.5,11,20],tip=[1.5,3,23];
     stroke(a,j,17,2.35);stroke(j,k,18,1.94);stroke(k,tip,17,1.51);
     stroke([-.1,8,5],[0,20,10],14,.48);stroke(j,[1.5,14,23],13,.44);
     for(const pt of [j,k]){
       const [u,v,w]=pt;stroke([u-2,v,w],[u+2,v,w],14,.89)
     }
     box(1.5,3.2,22,8,5.6,4.5,13);box(1.5,1.8,18,7.9,1.6,5.4,14)
   }else{
     box(0,3.9,0,10,2.1,36,13);
     for(let s of [-1,1])for(let k of [-13,-7,10]){
       stroke([s*4,2.3,k],[s*6.4,2.3,k],14,2.48)
     }
     box(0,7,-12,10,7.5,9.5,21);
     box(0,8.9,-16.9,9,2.4,.3,15);
     box(0,11.1,-12,10.25,.7,10.2,22);
     box(0,5.3,-17,10.6,.88,1,14);
     for(let s of [-1,1]){
       box(s*5,8.9,-13,.24,2.7,5,15);box(s*3.7,6.7,-17,1.64,.9,.63,6);
       for(let k of [-4,6,15])box(s*5.11,7.3,k,.5,8,.6,17);
     }
     for(let i=0;i<5;i++)log(P(i<3?i*3.3-3.3:(i-3.5)*3.3,i<3?6.61:9.42,-6),P(i<3?i*3.3-3.3:(i-3.5)*3.3,i<3?6.61:9.42,17+rand()*2),1.61,i)
   }
 }
 if(stage===20){
   const islands=trees.filter(t=>Math.abs(t.z-35)<77&&Math.abs(t.x)<156);
   let previous;
   for(let x=-200;x<=144;x+=16){
     const row=[-39,-15,3,15,36,64,87,109].map((z,i)=>Y(x,z+Math.sin(x*.043)*(i===2||i===3?8:5)));
     if(previous)for(let i=1;i<row.length;i++)m.quad(previous[i-1],previous[i],row[i],row[i-1],ink[[28,29,10,29,27,28,29][i-1]]);
     previous=row
   }
   for(const t of islands){
     spot(t.x,t.z,21,16,24,.5,9);
     spot(t.x,t.z,15,13,25,.92,9);
     for(let i=0;i<5;i++){
       const a=i*TAU/5,r=6+rand()*7;
       const v=Y(t.x+Math.cos(a)*r,t.z+Math.sin(a)*r,4);
       m.ball(v,[7,5+rand()*5,8],ink[24+i%3],3,6)
     }
   }
 }else{
   ribbon(-300,360,15,z=>{
      const x=via9(z),w=largura9(z);
      return (unlit?[-w,-w*.62,-w*.28,0,w*.36,w*.66,w]:[-w,-w*.64,-w*.27,-11,-7,-4,4,7,11,w*.27,w*.64,w]).map(dx=>x+dx)
   },unlit?[32,31,30,30,31,32]:[8,9,8,10,11,10,11,10,8,9,8]);
   if(unlit){
     // Scorched forks use the exact same trunks as the collision course.
     // Do not add wood above the existing silhouette.
     for(const o of obstacles){
       if(!o.trunk||Math.abs(o.a[0])>50||Math.abs(o.a[2])>248)continue;
       const a=o.a,b=o.b,dy=a[1]-b[1];
       if(!low){
         m.tube(b,a,2.38,1.74,ink[33],7);
         m.tube(a,add(a,[34,5,3]),1.54,.58,ink[33],7)
       }
       for(let k=0;k<4;k++){
         const j=Math.sin(a[2]+k*.51);
         const middle=add(a,[0,-dy*(.19+k*.13),0]);
         const tip=add(middle,[(k%2?-1:1)*(7+j*4),6+j*2,4*Math.cos(k)]);
         m.tube(middle,tip,.94,.47,ink[33],4);
         m.tube(tip,add(tip,[j*3,3+j*2,-2]),.52,.11,ink[33],4)
       }
     }
     const xs=[-20,-56,-12,46,21,-46];
     for(let i=0;i<6;i++){
       const z=-198+82*i;
       for(let j=-2;j<=2;j++){
         const x=xs[i]+j*24,Z=z+Math.sin(i*4+j)*7;
         const v=Y(x,Z,0);
         fires.push(v);
         spot(x,Z,18,14,34,.39);
         spot(x,Z,13,9,35,.68);
         if(Math.abs(j)>0){
           const h=23+rand()*22;
           const b=Y(x+4,Z+1,-2),tip=add(b,[1,h,3]);
           m.tube(b,tip,2.2,1.1,ink[33],6);
           for(let k=0;k<4;k++){
              const a=k*2.1+i;
              const start=add(b,[0,h*(.48+k*.1),1.5]);
              m.tube(start,add(start,[10*Math.sin(a),10+k,10*Math.cos(a)]),1.03,.26,ink[33],4)
           }
         }
       }
     }
   }else{
      for(let j=0;j<7;j++){
        const z=-187+86*j,s=j%2===0?1:-1,x=via9(z);
        vehicle(x+27*s,z,.76*s+.3,true);
        vehicle(x,z+32,Math.atan((via9(z+41)-via9(z+23))/18),false);
        stash(x-33*s,z+.2,s*.39,6);
        stash(x+43*s,z+43,-s*.74,3)
      }
   }
   for(let j=0;j<(low?32:61);j++){
     const s=j%2?1:-1,z=-267+j*(low?19:10)+rand()*8;
     const x=via9(z)+s*(52+rand()*22);
     stump(x,z,1.99+rand()*1.43)
   }
 }
 if(low)plano9=m.a;
}
function ambiente9(m){
 const stage=M();
 if(stage<18||stage>20||!p)return;
 const x=p.pos[0],z=p.pos[2],t=worldTime*(reduceBank?.matches ? .34 : 1),ink=mata9;
 if(cpu&&plano9.length){
   // Reuse the same geometry in the software renderer. Cull distant faces
   // here before sorting them with nearby trees and animals.
   const a=plano9,f=forward(p.yaw,0),width=.83*cv.width/Math.max(1,cv.height);
   for(let i=0;i<a.length;i+=27){
      const dx=a[i]-x,dz=a[i+2]-z;
      const depth=dx*f[0]+dz*f[2],lateral=Math.abs(dx*f[2]-dz*f[0]);
      if(dx*dx+dz*dz>240*240||depth< -48||lateral>width*(Math.max(0,depth)+60)+39)continue;
      if(depth<0&&lateral<13&&a[i+1]>p.pos[1]-3)continue;
      for(let j=i;j<i+27;j++)m.a.push(a[j])
   }
 }
 if(stage!==18)return;
 const side=right(p.yaw),front=forward(p.yaw,0);
 const near=Math.min(1,Math.max(0,(p.pos[1]-5)/39));
 for(let i=0;i<fires.length;i++){
    const pos=fires[i],dx=pos[0]-x,dz=pos[2]-z,depth=dx*front[0]+dz*front[2];
    const d2=dx*dx+dz*dz;
    if(depth< -55||d2>(cpu?260*260:375*375))continue;
    if(p.pos[1]<55&&depth<7&&d2<50*50)continue;
    const far=d2>187*187,phase=i*2.16;
    const local=(a,b,c=0)=>[pos[0]+side[0]*a+front[0]*c,pos[1]+b,pos[2]+side[2]*a+front[2]*c];
    const torch=(u,v,h,w,baseIndex)=>{
       const sway=Math.sin(t*3.8+phase+u*2)*w*.39;
       const A=local(u-w,1,v),B=local(u+w,1,v),K=local(u+sway,h*.47,v-w*.55);
       const R=local(u+.73*w+sway,h*.53,v),L=local(u-.8*w+sway,h*.4,v);
       const tip=local(u+2*sway+w*.35,h,v+w*.1);
       m.quad(A,B,R,L,ink[baseIndex]);m.tri(L,R,tip,ink[baseIndex]);
       m.tri(A,B,K,ink[baseIndex+2]);m.tri(A,K,L,ink[baseIndex+1]);m.tri(K,B,R,ink[baseIndex+1]);
       m.tri(K,tip,R,ink[baseIndex+1]);m.tri(K,L,tip,ink[baseIndex+1])
    };
    const H=22+4*Math.sin(i*7+t*4.7)+4.2*Math.sin(i*4+t*5.93);
    torch(0,0,H*1.45,9.6,36);
    torch(-8,-1,H*.89,7,36);
    torch(7,-3,H*.76,7,36);
    if(!far)torch(0,-4,H*.67,5.5,37);
    if(near<.5&&d2<1200)continue;
    if(!far){
       for(let j=0;j<6;j++){
          const u=(t*.73+phase+j*.391)%1;
          const a=local((j-2.6)*4+Math.sin(t*4+j)*2,u*38+10,-2);
          m.tri(a,add(a,mul(side,.54)),add(a,[.63,1.64,0]),ink[j%2?39:38])
       }
    }
    // Smoke rolls away from the flight line, well below the safety marker.
    if(i%5===2||i%7===4||depth<8&&d2<3200)continue;
    for(let j=0;j<(far?1:cpu?2:3);j++){
       const drift=Math.sin(phase+j+t*.96);
       const h=25+j*9+drift*4;
       const c=add(pos,[.35*h+drift*3,h,6]);
       const scale=4.8+j*1.55+Math.sin(t*1.6+j+i);
       m.ball(c,[scale*1.45,scale*1.26,scale],ink[40+j],3,far?4:6,t*.075+i)
    }
 }
 if(p.pos[1]>49&&camera!==2)for(let j=0;j<23;j++){
    const u=(t*.28+.781*j)%1,a=21*Math.sin(j*82+t*.19),b=22*(u-.55);
    if(Math.abs(a)<4&&Math.abs(b)<5)continue;
    const v=add(p.pos,add(mul(side,a),add([0,b,0],mul(front,17+j%8))));
    m.tri(v,add(v,mul(side,.107)),add(v,[.09,.16,.03]),ink[j%5?43:39])
 }
}

function makeWorld(seed,weather,fragment=false,extra=false){
 const rand=rng(seed),m=new Mesh(!gpu),tiles=new Map();for(const chunk of staticChunks)gl.deleteBuffer(chunk.buffer);staticChunks=[];worldSeed=seed;worldWeather=weather;trees=[];obstacles=[];anchors=[];fires=[];
 for(let x=-540;x<540;x+=24)for(let z=-540;z<540;z+=24){let g=mul(C.ground,.91+rand()*.16);m.quad([x,height(x,z),z],[x+24,height(x+24,z),z],[x+24,height(x+24,z+24),z+24],[x,height(x,z+24),z+24],g)}
 for(let z=-540;z<540;z+=18){let a=riverX(z),b=riverX(z+18),w=23+6*Math.sin(z*.014);m.quad([a-w,3.2,z],[a+w,3.2,z],[b+w,3.2,z+18],[b-w,3.2,z+18],C.river);m.quad([a-w-7,3.3,z],[a-w,3.3,z],[b-w,3.3,z+18],[b-w-7,3.3,z+18],C.sand)}
 terrainCount=m.a.length/9;
 // A regular but jittered distribution produces contiguous canopy with navigable gaps.
 for(let x=-475;x<=475;x+=35)for(let z=-475;z<=475;z+=35){
  let tx=x+(rand()-.5)*24,tz=z+(rand()-.5)*24;
  if(fragment&&clareira9(tx,tz))continue;
  if(clear9(tx,tz)||trilhaLivre11(tx,tz))continue;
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
 let nTree=trees.reduce((a,t)=>Math.hypot(t.x-105,t.z-45)<Math.hypot(a.x-105,a.z-45)?t:a,trees[0]);nest=[nTree.x+2,nTree.h+10,nTree.z+2];if(doCasal9())nest=forquilha9.slice();else{m.tube([nTree.x,0,nTree.z],add(nest,[0,-2,0]),2.1,.65,C.bark,8);
 m.ball(add(nest,[0,-1.2,0]),[5.2,1.3,4.7],color("92774c"),4,12);
 for(let k=0;k<25;k++){const a=k*.91,r=2.8+rand()*2.8;let p=add(nest,[Math.cos(a)*r,-.4,Math.sin(a)*r]),q=add(nest,[Math.cos(a+1.4)*r,-.9,Math.sin(a+1.4)*r]);m.tube(p,q,.14,.11,C.branch,4)}
 }
 // Low, distant ridge provides depth and a stable horizon.
 for(let i=0;i<24;i++){const a=i/24*TAU;let d=618+rand()*80;m.ball([Math.cos(a)*d,0,Math.sin(a)*d],[70+rand()*70,25+rand()*56,70+rand()*70],color("648777"),4,7)}
 if(weather==="fogo"&&M()!==18){for(let i=0;i<10;i++){let x=rand()*220-110,z=10+rand()*130;fires.push([x,4,z]);m.ball([x,1,z],[16,1.8,15],color("514735"),3,9);m.tube([x,3,z],[x+13,6,z+8],1.8,1,color("493831"),6)}}
 if(extra){for(let i=0;i<12;i++){if(isSloth()&&i<5||mission.i===4)continue;let z=-220+i*38,x=Math.sin(i*1.5)*27,y=53+Math.cos(i*.8)*13;const a=[x-17,y,z],b=[x+17,y+5,z+3];m.tube(a,b,1.4,.5,C.branch,8);obstacles.push({a,b,r:1.4,rEnd:.5},{a,b:[a[0],4,z],r:1.6,rEnd:2.2,trunk:true});m.tube(a,[a[0],4,z],1.6,2.2,C.bark,7)}}
 if(fragment)terreno9(m);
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
function gateRadius(){return mission.lesson11===3?14:mission.i===0?15:mission.i===1?13:mission.i===20?12:mission.i<18?11.5:10.5}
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
function courseObjective(m=mission){return m.lesson11?m.short:flightTasks[m.i]?.[0]||m.title}
function courseDescription(m=mission){return m.lesson11?m.desc:flightTasks[m.i]?.[1]||m.desc}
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
 if(m.lesson11){rota11(m);return}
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
 hoop(g,r,mergulho11()&&progress===1&&(input.dive||infoQueda11().verde)?lime:mission.i===20?planeReady()?lime:amber:mission.i===21&&courseClock?lime:amber);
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
 if(argolas11())run7.queda11.erro=msg.replace(". Faça a curva e volte pelo anel.",". Repita este trecho.");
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
   if(mergulho11()&&progress===1&&!input.dive){missCourse("Segure Mergulhar até cruzar o anel baixo.");return}
   if(mergulho11()&&progress===2&&!planeReady()){missCourse("Faltou ativar Planar na saída.");return}
   const vertical=Math.abs(hit[1]-g[1])>Math.abs(hit[0]-g[0]);
   const where=vertical?(hit[1]>g[1]?"Passou acima":"Passou abaixo"):"Passou ao lado";
   missCourse(where+". Faça a curva e volte pelo anel.");return
 }
 const motivo11=falha11(before,hit);if(motivo11){missCourse(motivo11);return}
 const feather=d<=gateCore();
 if(needFeather()&&!feather){missCourse("Faltou a pena. Volte pelo centro verde.");return}
 if(mission.i===17&&hit[1]<=g[1]-4){missCourse("Cruzou na fumaça. Volte acima da faixa.");return}
 if(mission.i===20&&!planeReady()){missCourse("Ative Planar e tente o anel de novo.");return}
 gateCombo=feather?gateCombo+1:0;
 if(feather)gateFeathers++;
 if(short)courseShort++;
 const gain=150+(short?100:0)+(feather?75+25*Math.min(5,gateCombo-1):0);
 score+=gain;progress++;
 if(argolas11())run7.queda11.erro="";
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
// Real-time encounters. Fieldwork uses an observer camera, separate
// from the bird's hunting controls. No camera event steers the player.
const forquilha9=[-22,65,-184];
const postos9=[[15,62,-209],[-36,54,-113],[23,58,-16]];
const provas9=["Ovos","Filhote","Amostras"];
const alvos9=()=>mission.type==="pair"||mission.type==="watch";
const doCasal9=()=>mission.type==="pair"||M()===13||M()===14;
const ramo9=["Base","Trama","Forro"];
const tipo9=["Galho grosso","Graveto fino","Ramo verde"];
const paleta9=["ffb83c","7fe6ff","a9ef5b","ffedd6","166555","f17746","713e24","dda55b","4b321d","265439"].map(color);
const paletaWeb9=["#ffcb54","#81efff","#b6f777"];
const anteriores9={12:{...missions[11]},22:{...missions[21]}};
function define9(n,fields){Object.assign(missions[n-1],fields)}
define9(12,{type:"pair",title:"O encontro do casal",short:"Responda ao chamado",goal:2,desc:"Encontre outra harpia na forquilha. Plane de frente e responda quando os círculos pulsarem, entre 24 e 65 m. Depois, pouse perto dela para o acasalamento."});
define9(13,{title:"Construção do ninho",short:"Monte a base",extra:false,desc:"Pegue um galho grosso para a base, um graveto fino para a trama e um ramo verde para o forro. Leve cada peça ao N do radar."});
define9(14,{title:"A espera no ninho",desc:"Proteja o ovo. Intercepte a ave com o halo vermelho antes de cada investida. Se os três pontos de proteção acabarem, o ninho fica exposto."});
define9(18,{title:"Queimadas na floresta",desc:"Atravesse a frente de fogo. Passe pelos seis anéis acima da faixa vermelha e evite a fumaça junto às árvores."});
define9(19,{title:"O avanço do desmatamento",desc:"Passe pelas sete clareiras. O arco alto dá mais margem de manobra. A rota estreita, perto das máquinas, vale mais 100 pontos."});
define9(20,{title:"O último corredor",desc:"Com a presa nas garras, alcance a ilha de mata marcada em azul. Só depois cruze o trecho aberto rumo ao ninho."});
define9(22,{type:"watch",title:"Biopirataria nas copas",short:"Registre as pistas",goal:3,desc:"A câmera do projeto acompanha seu voo. Há suspeita de venda de aves e uso comercial de material genético sem autorização. Plane, enquadre cada pista a 18–60 m e toque em Registrar. Você tem 115 s. A fiscalização faz a abordagem."});
define9(23,{title:"Reparo após a tempestade",desc:"Recupere o ninho antigo. Faça quatro entregas alternando gravetos grossos dourados e finos azuis. Comece pelo grosso."});
function init9(){
 run7.charge9=0;run7.signal9=-1;run7.attempt9=0;run7.clue9=-1;
 if(mission.type==="watch")run7.points9=postos9.map((pos,i)=>({pos,done:false,i}));
 if(M()===13){
   const locs=[[11,0,-25],[-39,-7,-19],[27,-16,36],[-45,-10,43],[36,-13,6],[-24,-4,-50]];
   sticks=locs.map((pt,i)=>({used:false,material:i%3,thick:i%3===0,pos:add(nest,pt)}))
 }
}
function clear9(x,z){
 if(mission.type==="watch")return postos9.some(q=>Math.hypot(x-q[0],z-q[2])<21);
 if(doCasal9())return Math.hypot(x-forquilha9[0],z-forquilha9[2])<26||M()===13&&Math.hypot(x-forquilha9[0],z-forquilha9[2])<59;
 return false
}
function destination9(){
 const pair=mission.type==="pair",land=pair&&progress===1;
 const q=pair?null:run7.points9[progress];
 if(!pair&&!q)return null;
 const pos=pair?add(nest,[land?0:2,land?2:3,0]):add(q.pos,[0,2.5,0]);
 const d=distance(p.pos,pos),angle=angleTo(pos),min=land?0:pair?24:18,max=land?18:pair?65:60;
 const slow=input.brake&&!isFlapping()&&!isDiving()&&p.speed<13.3;
 const aim=d<=max&&d>=min&&angle<=(land?.67:pair?.32:.238);
 const signal=pair&&!land&&(time+.55)%4.1<3.15;
 const ready=slow&&aim&&(pair?(land||signal):run7.charge9>=1);
 return{pos,obj:q,d,min,max,angle,aim,slow,signal,ready,mode:mission.type}
}
function tick9(dt){
 if(!alvos9())return;
 const dest=destination9();if(!dest)return;
 const {slow,aim}=dest;
 if(mission.type==="watch"){
   run7.charge9=clamp(run7.charge9+(aim&&slow?dt/.94:-dt*1.7),0,1);
   if(time>=115&&progress<3){finish(false,"A equipe perdeu a pista. Aproxime-se planando e fotografe os três pontos em até 115 s.");return}
 }else if(!progress){
   const call=Math.floor((time+.55)/4.1);
   if(call!==run7.signal9){run7.signal9=call;tone(1260,.29,.026,"sine")}
 }
}
function advice9(dest){
 if(!dest)return "";
 const pair=mission.type==="pair",landing=pair&&progress===1;
 if(dest.d<dest.min)return "Perto demais. Faça a volta e ganhe espaço.";
 if(scout.ready)return pair?"Voe até a harpia. Responda a 24–65 m.":"Arraste para voar. Plane e mire a 18–60 m.";
 if(dest.d>dest.max)return landing?"Voe até a forquilha e pouse a até 18 m.":pair?"Plane de frente e responda a 24–65 m.":"Enquadre a pista de longe, entre 18 e 60 m.";
 if(!dest.slow)return "Ative Planar e espere o voo estabilizar.";
 if(!dest.aim)return landing?"Vire de frente para a forquilha.":pair?"Mire na harpia que está no galho.":"Mantenha a marca no centro da mira.";
 if(pair&&!landing&&!dest.signal)return "Aguarde o próximo chamado na mira.";
 if(!pair&&run7.charge9<1)return "Segure a mira até a barra encher.";
 return landing?"Toque em Pousar agora!":pair?"Responda agora ao chamado!":"Registre a pista agora!"
}
function action9(){
 if(p.grabCd>0)return;
 const dest=destination9();if(!dest)return;
 if(!dest.ready){
   run7.attempt9++;p.grabCd=.36;
   specificHint(advice9(dest),1.25);tone(218,.09,.023);return
 }
 progress++;score+=170;msgLife=0;p.grabCd=.43;
 if(mission.type==="pair"){
   if(progress===1){tone(1560,.35,.045);specificHint("Ela respondeu! Aproxime-se planando.",1.65)}
   else{score+=280;beginScene8("pair",{key:"harpia",sp:{name:"Casal de harpias"}},"pair")}
   return
 }
 dest.obj.done=true;run7.charge9=0;
 tone(1170,.09,.035);score+=50;
 specificHint(["Ovos à venda. A equipe recebeu a imagem.","Filhote localizado. Procure as amostras.","A equipe localizou os coletores."][progress-1],2);
 checkWin()
}
function encounterHUD9(dest){
 if(!dest)return ["",""];
 const {d,pos,signal,ready}=dest;
 const pair=mission.type==="pair",name=pair?(progress?"Forquilha":signal?"Chamado":"Silêncio"):provas9[progress];
 let nav=name+" · "+Math.round(d)+" m · "+cueDirection(pos);
 if(!pair)nav+=" · "+Math.max(0,Math.ceil(115-time))+" s";
 return [nav,advice9(dest)]
}
function woodAtSite9(){
 const list=[],at=(x,y,z)=>add(nest,[x,y,z]),wood=paleta9[6];
 function beam(a,b,r,rEnd,col,n=6,trunk=false){list.push({a,b,r,rEnd,col,n,trunk})}
 if(doCasal9()){
   beam(at(0,-65,2),at(0,-3,1),2.66,1.18,C.bark,9,true);
   for(const s of [-1,1]){
     beam(at(0,-7,1),at(s*6,-.68,1),1.32,.91,wood,7);
     beam(at(s*6,-.68,1),at(s*12,8,3),.93,.42,wood,7);
     beam(at(s*9,3.64,2),at(s*16,4,.5),.69,.18,C.branch,5)
   }
   beam(at(-8,-.52,1),at(8,-.46,1),.75,.64,C.branch,8);
   if(M()===13)for(const item of sticks){
     const base=add(item.pos,[0,-3,0]),top=add(base,[2,-10,2]);
     beam([top[0],height(top[0],top[2]),top[2]],top,1.2,.56,C.bark,6,true);
     beam(top,base,.72,.45,C.branch);
     beam(add(base,[-3,.5,0]),add(base,[4,1,0]),.45,.21,C.branch)
   }
 }
 return list
}
function drawSite9(m){
 if(mission.type==="watch"){
   trafico9(m,run7.points9,time);
   const dest=destination9();if(!dest)return;
   const axis=forward(p.yaw,0),c=dest.ready?paleta9[2]:dest.aim?paleta9[1]:paleta9[0];
   m.ring(dest.pos,axis,5.8,.21,c,26);
   m.ring(dest.pos,axis,6.25,.09,paleta9[3],26);
   return
 }
 if(!doCasal9())return;
 const pair=mission.type==="pair",stage=pair?1:M()===13?progress:3;
 const at=(x,y,z)=>add(nest,[x,y,z]);
 const wood=paleta9[6];
 // The same fork goes from bare support to lining to occupied nest.
 for(const o of run7.wood9)m.tube(o.a,o.b,o.r,o.rEnd,o.col,o.n);
 for(const s of [-1,1]){
   for(let j=0;j<4;j++)m.ball(at(s*(12+j*2),8-j,6+j*.7),[4.2,2.9,3.7],C.leaf[j+1],3,7)
 }

 for(let j=0;j<11;j++){
   if((pair||stage===0)&&j%3!==0)continue;
   const x=-4.6+.91*j;
   m.tube(at(x,-.33,-3.8),at(x+.5,-.18,3.6),.45,.25,j%2?C.branch:wood,6)
 }
 if(stage>=2)for(let j=0;j<31;j++){
   const a=j*2.4;
   const strut=b=>at(4.51*Math.cos(b),.17+j%4*.18,3.61*Math.sin(b));
   m.tube(strut(a),strut(a+.91),.26,.12,j%2?wood:paleta9[7],4)
 }
 if(stage>=3)for(let k=0;k<24;k++){
   const a=k*2.4,r=1+k%4*.62;
   m.ball(at(r*Math.cos(a),.12,r*Math.sin(a)),[1,.14,.63],paleta9[2+k%2*2],3,6,a)
 }
 if(pair){
   const dest=destination9(),f=forward(p.yaw,0),s=(time+.55)%4.1;
   parceiro9(m,at(2,.15,0),Math.PI-.08,worldTime,2.3);
   if(!progress&&dest.signal){
     for(let j=0;j<2;j++){
        const r=4.6+((s*2.3+j*2.1)%4.2);
        m.ring(dest.pos,f,r,.14,j?paleta9[3]:paleta9[0],38)
     }
   }else if(progress||!dest.signal)m.ring(dest.pos,f,5,.21,progress?paleta9[2]:paleta9[7],34)
 }else if(M()===13){
   for(const item of sticks){
     const v=item.pos;
     const base=add(v,[0,-3,0]);
     m.ball(add(base,[1,-3,-.7]),[5.8,2.4,5],C.leaf[1+item.material],3,7)
   }
 }
}
function drawLeaf9(m,v,xaxis){
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const pos=add(add(v,mul(xaxis,-.36+.66*i)),[0,.55*side+.05,.15]);
   m.ball(pos,[.56,.41,.4],i%2?paleta9[2]:paleta9[4],3,6)
 }
}
// Shared rig for an adult on a branch and the two birds in the pairing shot.
// The local X axis points along the bill. The foot contacts stay fixed to
// the bark while the hips, mantle, crest and head rotate independently.
function adultoCasal9(mesh,origin,yaw,scale,t,pose){
 const {bow,look,nod,spread,stroke,back,call,low,small}=pose;
 const S=Math.sin,C=Math.cos;
 const [coal,ink,slate,ash,grey,silver,ivory,cream,gold,ochre,bill,gloss,iris,pupil,glint]=penas8;
 const cy=C(yaw),sy=S(yaw);
 const m=localMesh8(mesh,(x,y,z)=>[origin[0]-scale*(x*sy+z*cy),origin[1]+scale*y,origin[2]+scale*(x*cy-z*sy)]);
 const dot=(where,r,c,n=3,k=6)=>m.ball(where,r,c,small?2:n,small?5:k);
 const seg=(p,q,r,h,col,n=5)=>m.tube(p,q,r,h,col,small?3:n);
 const breathe=.014*S(t*3.67-.3);
 const lean=.157+1.083*bow;
 const pitch=C(lean),reach=S(lean);
 const hip=[-.132-.319*bow,.755-.228*bow-.146*low+breathe,0];
 const B=(x,y,z)=>[hip[0]+x*pitch+y*reach,hip[1]+y*pitch-x*reach,z];
 function loft(T,rows,n,along,paint){
   let prev;
   for(let j=0;j<rows.length;j++){
     const [x,y,w,h]=rows[j],ring=[];
     for(let i=0;i<n;i++){
       const a=TAU*i/n;
       ring.push(along?T(x+w*C(a),y,h*S(a)):T(x,y+w*C(a),h*S(a)))
     }
     if(prev)for(let k=0;k<n;k++){
       const v=(k+1)%n;m.quad(prev[k],prev[v],ring[v],ring[k],paint(j,k/n))
     }
     prev=ring
   }
 }
 loft(B,[[0,-.447,.09,.07],[0,-.245,.345,.297],[.014,.08,.489,.421],[.029,.322,.493,.46],[.021,.463,.488,.448],[0,.717,.434,.413],[0,.883,.315,.339],[0,.96,.125,.13]],small?8:12,true,
    (j,r)=>j<=4?(r<.26||r>=.74?ivory:r<.34||r>=.66?silver:slate):(r<.26||r>=.74?ink:slate));
 for(let i=-2;i<=2;i++){
   const tail=(u,v)=>{
     const flex=bow*1.07-.981*back;
     return [hip[0]-.18-.115*v-1.07*v*C(.65-flex)+u*.15,hip[1]+.05-1.072*v*S(.65-flex)-.08*v-.23*v*back, i*(.062+.083*v)+u+(.24*bow-.49*back)*v]
   };
   let l=tail(-.078,0),r=tail(.078,0);
   for(const [v,shade] of [[.32,coal],[.452,ivory],[.719,ink],[.853,silver],[1-.023*Math.abs(i),coal]]){
     const a=tail(-.078,v),b=tail(.078,v);
     m.quad(l,r,b,a,shade);l=a;r=b
   }
 }
 for(const s of [-1,1]){
   const foot=[.026*s,.029,s*(.217-.035*back)];
   const ankle=[-.244-.078*bow,.287-.095*bow-.04*low,.242*s];
   const knee=[hip[0]+.191,.691-.22*bow-.08*low,.237*s];
   if(!small)seg(B(-.01,.175,.179*s),knee,.208,.174,ivory);
   let p=knee;
   for(let j=1;j<=5;j++){
     const q=mixVec(knee,ankle,j*.2);
     seg(p,q,.209-j*.019,.19-j*.019,j%2?ivory:ash,6);p=q
   }
   seg(ankle,foot,.107,.078,gold,6);
   dot(foot,[.104,.054,.09],gold);
   for(let i=-1;i<3;i++){
     const rear=i===2,z=rear?-.055*s:i*.095;
     const a=add(foot,[rear?-.121:.162-Math.abs(i)*.035,.016,z]),b=add(a,[rear?-.048:.052,-.039,z*.19]);
     const c=add(b,[rear?.033:-.024,-.084+.051*back,z*.12]);
     seg(foot,a,.055,.045,gold);seg(a,b,.045,.03,ink);seg(b,c,.031,.0015,coal)
   }
   if(!small)for(let i=1;i<=3;i++)seg(mixVec(ankle,foot,.2*i),mixVec(ankle,foot,.2*i+.054),.106-.006*i,.103-.006*i,ochre);
   // The primaries fan along the wrist, then lag behind the arm stroke.
   const shoulder=B(-.095,.716,.31*s);
   const sweep=spread*(.17+.155*S(t*8.5));
   function wing(u,v,h){
     const fold=1-spread,distal=Math.max(0,v-.58);
     const length=1.34*v;
     const x0=(u-.14*v)*pitch-length*reach,y0=-length*pitch-(u-.14*v)*reach;
     const z0=.182+.021*S(t*2.1)+.087*S(PI*v);
     const x1=u*1.45-.19*v-.63*distal-sweep*v;
     const y1=.136+v*(1.16+.96*stroke)+distal*(.64*S(8.5*t-.8)-.8)-u*1.283;
     const z1=.027+v*2.38+.66*distal-.25*v*stroke;
     return [shoulder[0]+x0*fold+x1*spread,shoulder[1]+y0*fold+y1*spread,shoulder[2]+s*((z0+h)*fold+z1*spread)+h*spread]
   }
   dot(wing(-.012,.175,-.13),[.374,.337,.183],slate,3,7);
   let prev;
   for(const [v,w] of [[-.015,.229],[.129,.345],[.32,.368],[.57,.307],[.739,.197],[.824,.061]]){
      const edge=-.26*(1-spread)*(1-v*.74);
      const row=[wing(-w,v,0),wing(0,v,.05),wing(w,v,0),wing(w*.57,v,edge),wing(-w*.57,v,edge)];
      if(prev)for(let i=0;i<5;i++){
         const k=(i+1)%5;
         m.quad(prev[i],prev[k],row[k],row[i],i===1?slate:ink)
      }
      prev=row
   }
   for(let j=0;j<(small?2:3);j++){
      const count=(small?5:8)-j;
      for(let i=0;i<count;i++){
        const a=i/(count-1),x=(a-.5)*.65;
        const root=.35-.181*j+.04*Math.sin(a*PI);
        const end=.833+.207*Math.sin(a*PI*.815)-.236*j;
        const Q=(u,r,h=0)=>wing(x+u+(a-.47)*spread*r*.42,root+(end-root)*r,.035+.027*j+h);
        const col=j===0?(i%2?ink:coal):j===1?(i%2?slate:ink):(i%2?ash:slate);
        const w=small?.099:.072,l=Q(-w*.71,.82),r=Q(w*.71,.82),tip=Q(0,1);
        m.quad(Q(-w,0),Q(w,0),r,l,col);m.tri(l,r,tip,j===0?coal:col);
        if(!small)m.tri(Q(-.041,.08,.008),Q(.004,.24,.007),tip,j===2?grey:slate)
      }
   }
 }
 const shoulder=B(.055,.788,0);
 const head=add(shoulder,[.093+.16*bow,.355-.104*bow+.052*S(2.15*t)-.048*nod,.031*S(look)]);
 const pitchHead=-.087-.34*nod+.027*S(3.46*t),cp=C(pitchHead),sp=S(pitchHead),ca=C(look),sa=S(look);
 const H=(x,y,z=0)=>{
   const u=x*cp-y*sp;
   return [head[0]+u*ca-z*sa,head[1]+x*sp+y*cp,head[2]+u*sa+z*ca]
 };
 const mid=mixVec(shoulder,head,.54);
 seg(shoulder,mid,.367,.314,slate,8);
 seg(mid,head,.315,.28,grey,8);
 dot(mid,[.339,.309,.323],ash,4,7);
 loft(H,[[-.35,0,.096,.103],[-.24,.017,.279,.271],[-.052,.006,.338,.34],[.1,.006,.35,.341],[.26,.007,.288,.294],[.359,-.008,.141,.168],[.396,-.019,0,0]],small?8:12,false,(j,r)=>r>.265&&r<.75?ivory:j<3||r<.1||r>.89?grey:silver);
 const blink=Math.pow(Math.max(0,C(2.6*t+1.6)),89);
 for(const s of [-1,1]){
   for(let i=0;i<4;i++){
     const root=H(-.172,.169,s*(.027+i*.059)),edge=H(.058,.217,s*(.081+i*.06));
     const height=.645-.065*i+.042*nod+.019*S(6*t+i*.5),width=s*(.142+i*.066);
     const r=H(-.117-.069*i,height-.083,width),l=H(-.267-.061*i,height-.118,width);
     const tip=H(-.252-.079*i,height,width+s*.024);
     m.quad(root,edge,r,l,i%2?ash:slate);
     m.tri(l,r,tip,i%2?slate:ink);
     const lateral=H(-.198-i*.06,height-.137,width+s*.065);
     m.tri(root,lateral,tip,i%2?ash:slate);
     m.tri(root,H(-.159,.225,s*(.062+i*.049)),tip,grey)
   }
   for(let j=0;j<3;j++)m.tri(H(.12-j*.056,-.024*j,s*.317),H(.215-j*.049,-.107-.022*j,s*.281),H(-.13-.067*j,-.18-.039*j,s*.306),j%2?silver:grey);
   const orb=(x,z,r,h,c)=>dot(H(x,.093,s*z),[r,h,r],c,3,7);
   orb(.222,.263,.109,.103-.086*blink,ink);
   if(blink<.89){
     orb(.237,.293,.094,.083*(1-blink),iris);
     orb(.264,.344,.047,.044*(1-blink),pupil);
     if(!small)dot(H(.273,.123,s*.376),[.015,.015,.015],glint,2,4)
   }
   m.tri(H(.067,.25,s*.294),H(.351,.133,s*.195),H(.236,.132,s*.366),slate);
   m.tri(H(-.018,.252,s*.271),H(.236,.132,s*.366),H(.127,.197,s*.35),grey)
 }
 loft(H,[[.251,-.013,.123,.139],[.372,-.009,.139,.134],[.495,-.011,.121,.105],[.587,-.037,.076,.066],[.637,-.108,.05,.049],[.625,-.201,0,0]],8,false,(j,r)=>j===1?gloss:r<.28||r>=.76?bill:coal);
 loft(H,[[.29,-.128,.047,.122],[.404,-.144-.042*call,.043,.107],[.546,-.141-.122*call,.027,.052],[.587,-.137-.148*call,0,0]],6,false,(j,r)=>call>.22&&r<.25?ochre:j<2?gloss:bill);
 for(const s of [-1,1])dot(H(.395,.057,s*.115),[.027,.016,.017],coal,2,4)
}
function parceiro9(m,origin,yaw,t,scale=1){
 adultoCasal9(m,origin,yaw,scale,t,{bow:.035,look:.34*Math.sin(t*1.43),nod:.17+.21*Math.sin(2.4*t),spread:0,stroke:0,back:0,call:Math.pow(Math.max(0,Math.cos(3.37*t)),11),low:0,small:true})
}
function poleiroCasal9(m){
 const bark=wood8,deep=color("513a2d"),moss=color("617330"),pale=color("d4a469");
 const limb=(a,b,x,y,c)=>m.tube(a,b,x,y,c,10);
 const split=[-1.15,-2.71,-.43];
 limb([-.62,-9,-.83],split,1.23,.861,deep);
 limb(split,[-2.82,-.576,-.12],.82,.56,bark[2]);
 limb(split,[1.84,-.605,-.11],.7,.478,bark[2]);
 limb([-2.71,-.468,0],[2.26,-.468,0],.531,.507,bark[3]);
 limb([2.02,-.478,0],[7.9,.58,-.48],.502,.304,bark[3]);
 limb([-2.47,-.515,0],[-7.93,1.45,-.72],.51,.265,bark[2]);
 limb([-2.37,-.62,-.3],[-4.18,1.29,-1.51],.341,.112,bark[2]);
 limb([2.45,-.674,-.23],[4.35,2.16,-1.41],.287,.08,bark[2]);
 const rand=rng(1543);
 for(let i=0;i<80;i++){
   const a=rand()*2.47+.17,x=-2.7+rand()*4.42,d=.516-rand()*.012;
   const start=[x,-.468+Math.cos(a)*d,Math.sin(a)*d];
   const col=i%5===0?moss:i%4?bark[2]:bark[4];
   m.tube(start,add(start,[.104+rand()*.56,.015*rand(),.024*rand()]),.012+.019*rand(),.011,col,4)
 }
 for(const s of [-1,1]){
   for(let i=0;i<3;i++){
     const stem=[s*(1.88+.59*i),-.38+i*.055,.354-i*.17];
     for(let j=0;j<7;j++)leaf8(m,stem,.46*j+.14*rand(),.38+.51*rand(),j+i);
     if(i===0)for(let j=0;j<5;j++)leaf8(m,add(stem,[0,.085,.051]),.436*j+.49,.197+.16*rand(),j);
   }
   for(let i=0;i<2;i++){
      let a=[s*(1.72+i*.47),-.4,.391];
      for(let j=0;j<14;j++){
        const b=add(a,[s*.039*Math.sin(j*.55+i),-.242,.017*Math.cos(j*.8)]);
        m.tube(a,b,.029,.023,forest8[1],4);
        if(j%2)leaf8(m,b,4.74+Math.sin(i+j)*1.1,.214+rand()*.209,j+i);
        a=b
      }
   }
   for(let i=0;i<8;i++)leaf8(m,[s*1.24,-2.54,1.34],i*.68,.813+.32*rand(),i);
 }
 for(let i=0;i<14;i++){
   const u=rand()*.66,stem=mixVec(split,[-.62,-9,-.83],u);
   const a=rand()*1.67-.835,r=.847+u*.38;
   const root=add(stem,[Math.sin(a)*r,0,Math.cos(a)*r]);
   const end=add(root,[.035,-.36-.66*rand(),-.056]);
   m.tube(root,end,.048,.024,i%3?bark[1]:bark[4],4)
 }
 const sun=[-2.81,6.89,-17.7];
 m.ball(sun,[1.92,1.92,.038],color("fffde4"),4,24);
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const base=[s*(2.49+.31*i),2.58+.14*i,-.67-i*.71];
   m.tube(base,add(base,[s*1.96,1.41,-.32]),.058,.213,forest8[0],4);
   for(let j=0;j<6;j++)leaf8(m,base,1.44+j*.81+i,.52+.47*rand(),j+i)
 }
 for(const s of [-1,1]){
   const here=[s*1.975,-.146,.317];
   const shades=["ee8640","f0ad32","ad3724"].map(color);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     const mid=add(here,[.081*Math.cos(a),.18+.066*Math.sin(a),.012*j]);
     const tip=add(here,[.171*Math.cos(a),.346+.154*Math.sin(a),.057]);
     m.tri(here,add(mid,[.046,0,.02]),tip,shades[j%3]);
     m.tri(here,add(mid,[-.031,0,.01]),tip,shades[(j+1)%3])
   }
 }
}
function casal9(m,ratio,t){
 // Quiet approach to a shared perch. Contact occurs on the branch used for
 // nesting, with lateral balance provided by the smaller bird's wings.
 t=clamp(t,0,8.5);
 const S=(a,b)=>smooth8(a,b,t),pulse=(a,b,c,d)=>S(a,b)*(1-S(c,d));
 const up=pulse(1.98,2.92,5.64,6.67),rise=pulse(1.98,2.56,5.64,6.67);
 const open=pulse(1.62,2.36,6.54,7.21);
 const leap=pulse(1.98,2.49,2.5,2.92)+pulse(5.64,6.02,6.03,6.67);
 const brace=pulse(1.45,2.52,6.07,7);
 const female=[.816,0,0],male=[mix(-.966,.564,up),.979*rise+.536*leap,-.12*leap-.086*up];
 const shadow=[-.925,.052,.021];
 const isShot=typeof cinema8!=="undefined"&&cinema8;
 if(isShot?.casalForest)m.a=isShot.casalForest.slice();
 else{
    forestScene8(m,false,.37);poleiroCasal9(m);
    if(isShot)isShot.casalForest=m.a.slice()
 }
 m.ball([.811,.043,.028],[.577,.023,.174],wood8[2],2,8);
 if(up<.82)m.ball(shadow,[.468*(1-up),.024,.149*(1-up)],wood8[2],2,8);
 adultoCasal9(m,female,-1.04-.163*brace,1,t,{
   bow:brace,look:1.92*pulse(.12,.69,1.08,1.89)+1.82*pulse(6.84,7.78,8.04,8.92)+.091*Math.sin(t*2.24),
   nod:.211+.412*brace+.179*Math.sin(3.71*t),spread:0,stroke:0,back:0,
   call:pulse(.69,.84,1.06,1.19),low:.2*brace
 });
 adultoCasal9(m,male,-1.17+.489*up,.824,t+.53,{
   bow:.076+.777*up+.137*pulse(1.52,1.89,2.29,2.53),
   look:-.27+.184*Math.sin(2.57*t)-.245*up,
   nod:.255+.53*pulse(2.57,3.41,4.98,5.95)+.15*Math.sin(t*3.14),
   spread:open*(.845+.132*leap),stroke:Math.sin(8.4*t+2.24)*(.703+.29*leap),
   back:up,call:pulse(7.21,7.43,7.56,7.81),
   low:1.04*up+.76*pulse(1.66,1.91,1.92,2.07)+pulse(6.57,6.69,6.73,7.01)
 });
 const calm=reduceBank?.matches,cam=calm?.5:smooth8(.09,8.49,t),drift=calm?1:open;
 const at=[.038+drift*.284,1.15+drift*.449,0];
 const width=Math.max(4.87+drift*1.21,ratio*(3.76+drift*1.18));
 const range=8.68,y=.855+.337*cam,side=-.708+cam*1.944;
 const eye=add(at,[side,y,Math.sqrt(range*range-y*y-side*side)]);
 return {eye,at,fov:2*Math.atan(width/(2*ratio*range)),sky:color("fff1be")}
}
// Three tree-top encounters. All dimensions are relative to the branch
// underneath the climber. No positioning or steering is done here.
const traficoInk9=["4a392a","815735","be8852","e7ba71","f2d899","314d2d","74a93b","aec844","e6f6ba","212d38","335182","ec5934","f9a929","9c251c","cb8352","7c4426","fff4da","a8e6db","d8ebe8","00a478","34272b","263950","fdcb3e","c03520","ff8130"].map(color);
function trafico9(m,alvos,t){
 const [bark,wood,tan,straw,dry,darkLeaf,leaf,tip,light,ink,denim,red,ochre,rust,skin,shade,white,shell,steel,emerald,boot,blue,gold,ruby,orange]=traficoInk9;
 const {sin,cos}=Math;
 for(let i=0;i<alvos.length;i++){
   const q=alvos[i],origin=q.pos;
   const d=eye?distance(eye,origin):35;
   if(d>212||d<10)continue;
   if(eye&&p&&d>30&&distance(eye,p.pos)>8&&dot(sub(origin,eye),sub(p.pos,eye))<0)continue;
   if(eye&&p&&distance(p.pos,origin)<9&&d<34)continue;
   const near=d<67,far=d>119;
   const yaw=[-.14,.43,-.42][i]||0,c=cos(yaw),s=sin(yaw);
   const mirror=i===1?-1:1;
   const xyz=(x,y,z)=>[origin[0]-x*mirror*c+z*s,origin[1]+y,origin[2]-x*mirror*s-z*c];
   const dot3=(x,y,z,a,b,e,col,hi=false)=>m.ball(xyz(x,y,z),[a,b,e],col,hi&&near?5:3,hi&&near?8:6,yaw);
   function rod(a,b,r,R,col,n=5){m.tube(xyz(...a),xyz(...b),r,R,col,n)}
   function box(x,y,z,a,b,e,col){
     const X=a*.5,Y=b*.5,Z=e*.5;
     const corners=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]];
     const bottom=corners.map(([u,v])=>xyz(x+u,y-Y,z+v));
     const top=corners.map(([u,v])=>xyz(x+u,y+Y,z+v));
     m.quad(...bottom,col);m.quad(...top,col);
     for(let j=0;j<4;j++){const l=(j+1)%4;m.quad(bottom[j],bottom[l],top[l],top[j],col)}
   }
   function twig(x,y,z,a,h){
     const r=h*.23,dx=cos(a),dy=sin(a);
     const base=xyz(x,y,z),end=xyz(x+dx*h,y+dy*h,z+.16),ridge=xyz(x+dx*h*.4,y+dy*h*.4,z+r);
     for(const sign of [-1,1]){
       const mid=xyz(x+dx*h*.42-sign*dy*r,y+dy*h*.42+sign*dx*r,z+.01);
       m.tri(base,mid,ridge,sign>0?tip:darkLeaf);m.tri(ridge,mid,end,sign>0?leaf:darkLeaf)
     }
   }
   const phase=t*(i===0?1.87:2.22)+i*2.1;
   const Y=-origin[1]+height(origin[0],origin[2])-4;
   const trunk=-4.75;
   rod([trunk+.4,Y,-2],[trunk,-1,-1.9],2,1.21,bark,7);
   rod([trunk,-2.5,-1.9],[trunk-.5,3.4,-2],1.24,.91,wood,6);
   rod([trunk-.5,3,-2],[trunk-3.1,6.4,-2],.92,.48,wood);
   rod([trunk,-7,-1.84],[3.95,-.72,-.15],.99,.5,wood);
   rod([trunk,-1.13,-1.6],[6.4,-.29,-.02],1.03,.4,tan,7);
   rod([trunk,-1.36,-1.32],[-6.72,-.71,.4],1.01,.46,wood);
   if(!far){
     dot3(trunk-4,6.77,-2.5,3.2,1.73,2.6,darkLeaf);
     dot3(trunk-2,7.8,-2.75,3.59,1.69,2.35,leaf);
     dot3(7,-1.2,-1.52,2.33,1.41,2.12,darkLeaf);
     for(const side of [1,-1])for(let j=0;j<5;j++)twig(5.4*side,-.6,.16,(side>0?.17:2.94)+j*.81,1.85+.56*sin(j*8));
     for(let j=0;j<4;j++)twig(-6,4.5,-1.6,j*.97,1.8+.5*sin(j*3));
   }
   // A nest at the crown. The first site has eggs, the later ones young birds.
   const nestX=2.32;
   dot3(nestX,.23,0,2.57,.97,1.98,wood,true);
   dot3(nestX,.76,0,2.45,.49,1.85,straw);
   if(near){
     const edge=a=>[nestX+2.38*cos(a),.83+.15*sin(7*a),1.64*sin(a)];
     for(let j=0;j<14;j++)rod(edge(j*.45),edge(j*.45+.72),.145,.074,j%3===0?wood:j%3===1?dry:tan,4)
   }
   function egg(x,y,z){
     dot3(x,y,z,.59,.83,.56,white,true);
     if(near)for(const [dx,dy] of [[-.18,.31],[.14,-.36],[.28,.13]])dot3(x+dx,y+dy,z+.48,.072,.081,.044,tan)
   }
   function chick(x,y,z,small,off){
     const h=small?.73:1,u=.58+.42*sin(t*4.65+off);
     const body=i===1?white:ruby,head=i===1?dry:red;
     const hy=y+h*(.59+.27*u),hx=x-.16*h;
     dot3(x,y,z,.66*h,.72*h,.59*h,body,true);
     for(const sign of [-1,1]){
       const X=x+sign*h*.43;
       rod([X,y+.18*h,z],[X+sign*h*(.33+.24*u),y+h*(.45*u-.54),z+.12],.29*h,.08*h,i===1?steel:denim,5)
     }
     dot3(hx,hy,z+.07,.593*h,.53*h,.53*h,head,true);
     for(const a of [-1,1])dot3(hx+h*(a*.25-.092),hy+.089*h,z+.475*h,.091*h,.109*h,.1*h,ink);
     rod([hx-.1*h,hy-.08*h,z+.39*h],[hx-.3*h,hy+h*(-.11+.13*u),z+1.01*h],.231*h,.032*h,gold);
     if(near)rod([hx-.1*h,hy-.2*h,z+.39*h],[hx-.29*h,hy-h*(.19+.12*u),z+.93*h],.15*h,.032*h,orange)
   }
   if(i===0){
     egg(2.85,1.78,-.03);
     if(q.done)egg(1.64,1.74,.33)
   }else{
     chick(i===1?2.65:2.85,1.7,0,false,i);
     if(i===2||q.done)chick(1.46,1.62,.17,true,2.17)
   }
   if(q.done){
     for(let j=0;j<4;j++)twig(-1.88,.12,0,j*1.04,1.17+.28*sin(j+.3));
     continue
   }
   const skinTone=i===2?shade:skin,shirt=i===1?ochre:i===2?red:orange;
   const dx=.249*sin(phase),b=.2*sin(phase+.5),lean=.19+.15*sin(phase);
   // The bright clothes and hard-edged equipment break the canopy silhouette.
   const belt=[-1.57+lean,2.36-b,-.24],neck=[-1+lean+dx,4.22-b,-.17];
   const x=neck[0],y=neck[1];
   for(const side of [-1,1]){
     const hip=add(belt,[.374*side,0,0]),knee=[-1.5+.58*side,1.24-b*.51,.17+.33*side];
     const ankle=[-1.49+.73*side,.26,.22*side];
     rod(hip,knee,.397,.32,denim,6);
     rod(knee,ankle,.33,.25,blue,5);
     box(ankle[0]+.163,.18,ankle[2],.86,.39,.73,boot)
   }
   rod(belt,neck,.72,.95,shirt,8);
   rod(belt,add(belt,[.02,.32,.015]),.777,.78,ink,7);
   box(belt[0],belt[1]+.14,.49,.36,.26,.117,tan);
   // Backpack and harness.
   box(x-.96,y-.72,-.89,1.57,1.94,1.16,i===1?rust:blue);
   box(x-1.03,y-.08,-.88,1.69,.44,1.27,i===1?red:rust);
   for(const sign of [-1,1])rod([x+.56*sign,y+.09,.34],[belt[0]+.29*sign,belt[1]+.24,.48],.136,.106,ink,4);
   if(!far){
     rod([-6.68,5.74,-1.85],[x-1.11,y+.47,-.55],.075,.075,gold,4);
     rod([x-1.11,y+.47,-.55],[-3.57,-7.94+.41*sin(phase),.1],.077,.064,gold,4)
   }
   rod([x,y,-.14],[x+.18,y+.36,.04],.377,.36,skinTone);
   dot3(x+.202,y+.77,.065,.68,.81,.67,skinTone,true);
   dot3(x+.09,y+1.15,-.13,.756,.586,.81,ink);
   const cap=i===1?blue:i===0?rust:gold;
   dot3(x+.172,y+1.307,.06,.777,.456,.77,cap,true);
   dot3(x+.54,y+1.216,.29,.86,.113,.768,cap);
   if(near){
     dot3(x+.677,y+.744,.47,.151,.181,.165,skinTone);
     dot3(x+.353,y+.888,.682,.107,.087,.074,ink);
     dot3(x+.802,y+.858,.239,.068,.058,.092,ink);
     dot3(x-.238,y+.73,.494,.142,.226,.133,skinTone)
   }
   const held=[.84+.22*sin(phase),2.55+.36*cos(phase),.66];
   for(const side of [-1,1]){
     const shoulder=[x+.33*side,y-.24,-.14-.63*side];
     const elbow=[x+.37+.57*side,y-1.35,.42-.65*side];
     const hand=add(held,[.21*side,.08*side,-.38*side]);
     rod(shoulder,elbow,.331,.27,shirt,6);
     rod(elbow,hand,.241,.18,skinTone,5);
     dot3(...hand,.224,.23,.223,boot)
   }
   function vial(x,y,z,cap){
     rod([x,y,z],[x,y+.68,z],.28,.28,shell,7);
     rod([x,y+.16,z],[x,y+.46,z],.289,.289,white,7);
     rod([x,y+.68,z],[x,y+.89,z],.175,.175,steel,7);
     rod([x,y+.86,z],[x,y+1.12,z],.25,.25,cap,7)
   }
   if(i===0)egg(held[0],held[1]+.39,held[2]+.1);
   else if(i===2)vial(held[0],held[1]-.18,held[2]+.11,emerald);
   else box(held[0],held[1]+.22,held[2],.77,.95,.56,steel);
   // Different containers distinguish egg collection, a caged chick and a carrier.
   if(i===1){
     const X=5.82+.17*sin(phase),Y=-3.09;
     rod([5.89,-.18,.06],[X,Y+1.9,.34],.079,.068,tan);
     box(X,Y-.73,.34,2.52,.34,1.83,rust);
     box(X,Y+1.64,.34,2.52,.31,1.83,red);
     chick(X,Y+.036,.34,true,2.6);
     for(const a of [-1,1])for(let n=0;n<5;n++)
       rod([X-1.1+n*.55,Y-.55,.34+a*.83],[X-1.1+n*.55,Y+1.49,.34+a*.83],.059,.061,steel,4)
   }else if(i===0){
     const X=-3.94;
     box(X,.67,.35,2.36,1.43,1.89,ochre);
     box(X,1.41,.35,2.49,.253,1.95,gold);
     for(const u of [-.65,0,.65])box(X+u,.79,1.331,.29,.37,.078,ink)
   }else{
     const X=-4.04;
     box(X,.84,.39,2.89,1.78,1.97,blue);
     box(X,1.72,.39,2.97,.21,2.05,emerald);
     box(X,1.84,.39,2.6,.08,1.7,ink);
     for(const u of [-.84,0,.84])vial(X+u,1.84,.71,u===0?emerald:orange);
     // Large double helix printed on the sample case.
     if(!far){
       const strand=(j,sign)=>[X+(j-6)*.2,.84+.55*sign*cos(j*PI/6),1.466];
       for(let j=0;j<=12;j++){
         if(j%2===0)rod(strand(j,-1),strand(j,1),.044,.044,shell,4);
         if(j<12)for(const sign of [-1,1])
           rod(strand(j,sign),strand(j+1,sign),.091,.091,sign>0?light:white,4)
       }
     }
   }
 }
}

// Small landscape plates for the field journal. All shapes stay local to their
// SVG, so the same plate can appear in the journal and the ending together.
function vinheta9(n){
 const p=(c,d)=>'<path fill="#'+c+'" d="'+d+'"/>',
 e=(c,x,y,r,h=r)=>'<ellipse fill="#'+c+'" cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'"/>',
 line=(c,w,d)=>'<path fill="none" stroke="#'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>',
 g=(x,y,s,q,a=0,r=s)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+' '+r+')">'+q+'</g>',
 plane=c=>p(c,'M0 0H180V96H0Z'),
 repeat=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join(''),
 ink='15202a',shadow='233444',feather='445969',ash='96a9b2',snow='fff8dd',gold='ffc848';
 const canopy='M-8 50Q-5 45 2 45Q7 36 15 41Q18 37 27 41Q28 33 39 37Q45 31 55 38Q66 36 69 43Q76 38 83 43Q88 40 97 44Q99 37 110 39Q120 33 127 40Q132 37 139 42Q144 33 154 37Q165 29 172 37Q182 34 189 42V122H-8Z';
 function forest(x,y,hot=false){
   const b=hot?['ffc577','ffe8a7','ed9953','c0773c','8e5b36','545c34']:['a3d8c3','fff3ab','80bb96','508f71','296755','164939'];
   return plane(b[0])+e(b[1],x,y,25)+
    p(b[1],'M0 27Q25 25 32 27L50 28H0ZM89 12L140 11Q153 9 168 12ZM100 23L180 21V23Z')+
    p(b[2],'M0 40L24 28L41 36L57 30L78 41L103 33L116 36L145 28L168 34L180 31V99H0Z')+
    g(0,0,1,p(b[3],canopy))+g(180,9,-1,p(b[4],canopy),0,1)+g(0,22,1,p(b[5],canopy));
 }
 function spray(x,y,k,a,c='297454',light='80b841'){
   const leaf=p(c,'M0 0Q0 -12 24 -7Q13 5 0 0')+p(light,'M0 0Q0 -12 24 -7Q10 -6 0 0');
   return g(x,y,k,line(c,1.8,'M0 0Q13 -14 30 -15')+g(6,-5,.92,leaf,-63)+g(14,-12,.81,leaf,-32)+g(9,-7,.81,leaf,32)+g(21,-14,.73,leaf,12)+g(24,-15,.72,leaf,-9),a);
 }
 function framing(){
   return p('133d36','M-2 6Q10 19 8 46Q5 62 0 71V101H29Q6 74 16 42Q22 20 16 -2H-2ZM180 -2H172Q178 23 150 44Q176 35 182 17Z')+
    spray(-6,13,1.55,36,'235943','77a33c')+spray(187,6,1.45,180,'24674a','45864a')+
    spray(-7,101,1.53,-16,'1b543b','7eaf3b')+spray(188,98,1.39,187,'236343','6fa438')+spray(3,107,1.47,16,'124736','237144');
 }
 // The double crest, slate bib, barred trousers and massive bill identify the adults.
 function adult(full=true,flying=false){
    let body=full?
      p(ink,'M7 70L-7 136L24 137L53 86Z')+p('c5cec9','M4 98L32 105L29 110L1 104ZM-2 116L22 122L18 127L-3 122Z')+
      p('d2dbd4','M9 62Q59 48 72 80Q74 97 59 114L45 118L40 112Q14 113 9 62')+
      p(snow,'M49 80L71 79Q74 98 59 114H49Q43 104 49 80')+
      line(feather,3,'M50 103L63 108M47 108L59 113M33 103L45 109M34 109L42 113')+
      line('dc8d28',7,'M37 113L34 122L49 122M55 115L57 122L72 122')+
      line(gold,4,'M54 115L55 120L72 122M36 116L36 120L47 121')+
      line(ink,3.4,'M72 122Q76 123 75 128M48 122Q53 123 51 129M34 123L32 128'):
      p('eae7d6','M2 45L68 64Q89 82 91 99H-7Z');
    body=flying?'':body;
    return body+
     p(ink,'M-1 25L38 39Q11 26 8 4Q33 6 46 34Q28 10 34 0Q54 7 56 30L53 10Q68 16 61 45L25 55Q5 45 -1 25')+
     p(feather,'M8 4Q28 9 41 33L24 20ZM34 0Q45 4 53 24L42 16ZM-1 25L28 39L13 38Z')+
     p(shadow,'M2 74Q13 54 29 48L63 53Q80 64 75 83Q45 94 20 76Z')+
     p(ink,'M16 55L37 59L66 75L76 76L76 84Q44 94 20 76Z')+
     p('b3c1c2','M9 53L21 40Q26 26 47 25Q68 21 79 44L75 53L69 62L59 73L52 70L52 75L35 67L27 66L30 60L14 64L21 55Z')+
     p('758b9a','M9 53L23 38L47 27L34 42L44 38L34 51L42 49L49 68L30 59L14 64L21 55Z')+
     p('e5e6d8','M45 47L66 49L75 45L70 57L61 61L64 64L56 70L42 59L50 60L40 50ZM37 30Q61 15 79 43L67 38L53 36L58 33Z')+
     p(ink,'M49 40L71 43L74 47L69 47Q60 57 54 45Z')+
     e('ffca44',61.5,45,5.4)+e(ink,62.8,45,3.3)+e('ffffff',63.6,43.1,1.15)+
     p(shadow,'M45 35L68 40L79 44L69 45L51 40Z')+
     p(ash,'M44 32L55 32L72 40L56 37Z')+
     p(ink,'M71 44Q98 44 86 69Q83 59 76 60L66 58L72 52L66 50Z')+
     p(feather,'M72 44Q88 43 89 56Q84 50 71 51L67 50Z')+
     p('9bb0b6','M73 44Q85 44 88 51L82 48L73 47Z')+e(ink,75,48.6,2.1,1.16)+(flying?'':
     p(shadow,'M6 57Q31 54 37 80L36 89L31 83L32 96L25 90L23 106L18 102L1 120Q-3 86 6 57')+
     p(feather,'M6 57Q31 54 37 80L24 69L28 78L18 69L19 76L10 70L7 85Z')+
     p('667d8a','M7 59Q23 56 32 68L19 63L21 66Z'));
 }
 function branch(){
   return p('482e25','M0 74L53 69L85 71L135 68L180 57V69L140 82L111 97H82L50 83L0 88Z')+
     p('955b32','M0 74L53 69L85 71L135 68L180 57V63L139 75L89 83L104 77L46 75L0 81Z')+
     p('cad263','M0 73L38 69L79 70L37 73L12 76ZM103 70L134 67L180 56L166 62L131 70Z')+
     line('663c2a',2,'M11 85L34 79L68 78M73 83L92 90L113 84M137 78L163 68');
 }
 function fork(){
   return p('472c27','M71 101Q66 78 45 65L4 41L0 23L22 42L51 55L35 25L64 54L88 70L111 57L146 36L132 57L155 51L183 29L183 45L124 75L111 96L109 101Z')+
     p('9b5730','M76 101Q76 78 22 53L0 34L0 24L22 42L51 55L38 28L64 54L88 70L85 99Z M92 101L95 72L125 56L144 38L130 58L161 48L125 70L100 99Z')+
     p('d38943','M0 24L20 42L55 57L63 64L20 46ZM78 96L68 74L80 80Z M109 73L149 54L118 71L105 88Z')+
     line('693526',3,'M30 52L65 71L77 89M94 95L104 76M111 77L139 63');
 }
 function nest(front){
   const twigs=['643720','a86231','db9d50','402824','834923','efbc66'];
   if(!front)return e('6b3923',90,56,54,20)+e('362826',90,52,47,12)+
     repeat(19,i=>g(40+i*5.6,54-12*Math.sin(i*.175),1,line(twigs[(i*5)%6],2.4,'M-11 0L-5 -2L9 1'),(i%4-1)*14));
   return p('522d24','M34 51Q91 75 146 51L126 73L105 81L66 79L46 68Z')+
     repeat(31,i=>{
       const x=39+(i*37)%104,b=1-Math.abs(x-91)/56;
       return g(x,54+b*(9+i%11),1,line(twigs[(i*7)%6],2+(i%3)*.56,'M-16 0L3 1L17 -1M3 1L10 -4'),(91-x)*.34+(i%4-2)*7)
     })+
     line('e6b059',2.5,'M38 55L76 64L120 61L150 52M52 69L102 76L133 68')+
     spray(54,62,.98,175,'20563a','91bb39')+spray(103,68,.98,23,'488f33','b2d642')+
     spray(127,57,1.01,-9,'2c7839','afd03d')+spray(62,65,.93,53,'125b3d','589933');
 }
 function chick(){
   return p('d1d6ce','M0 39Q0 26 8 20Q3 14 8 7L6 3L13 5L17 0L20 4Q35 3 35 20L29 28L39 41Z')+
     p('fffce4','M7 14L10 9L8 4L14 6L17 1L20 4Q34 4 35 20L26 26Q33 29 35 38L21 42L23 34L17 37L21 28L11 23Z')+
     e(ink,24,14,3.45)+e(snow,25,13,1)+p(shadow,'M29 15Q41 10 40 23L36 20L28 21Z');
 }
 function fire(x,y,s,a=0){
   return g(x,y,s,p('e03618','M-19 0Q-27 -12 -15 -29Q-16 -15 -9 -18Q2 -30 -8 -61Q9 -50 7 -28Q8 -18 16 -36Q13 -23 22 -17Q28 -7 19 0Z')+
    p('ff8316','M-15 0Q-20 -10 -16 -16L-11 -9Q3 -20 0 -46Q8 -38 4 -22Q1 -13 13 -21Q12 -17 17 -10L21 0Z')+
    p('ffe057','M-12 0Q-9 -7 0 -13L3 -26Q3 -18 9 -12L14 0Z')+
    p('fff7a8','M-6 0L2 -11L8 0Z'),a)
 }
 function log(x,y,s,a){
   return g(x,y,s,p('60331f','M0 -12L58 -13L58 11L0 12Z')+
    p('bd6b34','M0 -12H58V-6L8 -3ZM8 1L55 -3L44 1Z')+
    line('402620',2,'M9 6L40 5L52 3M29 -7L55 -9')+e('382620',0,0,11,13)+e('efae5a',0,0,9,11)+e('ae5f30',0,0,6,8)+e('ffd883',0,0,4.6,6)+e('aa5731',0,0,1.5),a)
 }
 let art;
 if(n===1){
   art=forest(124,29)+framing()+g(19,2,1.27,adult(false))+
    spray(184,101,1.42,192,'15573d','78a83a')+spray(184,88,1.12,217,'216b41','99c344')+
    spray(-8,99,1.1,-6,'0c422d','32834a');
 }else if(n===12){
   art=forest(92,27)+framing()+branch()+g(34,11,.485,adult())+g(146,3,-.53,adult(),0,.53)+
    spray(13,83,.94,79)+spray(173,70,1.14,175)+spray(129,104,1.23,19,'103e32','247649');
 }else if(n===13||n===15){
   art=forest(91,20)+framing()+fork()+nest(false)+
    (n===13?spray(72,54,1.48,-8,'358d3a','a8d549')+spray(98,52,1.05,199,'6ba62f','d2db44')+spray(80,54,.88,-67,'207547','aeda46')
      :g(39,1,.57,adult(false),3)+g(137,23,-.92,chick(),0,.92))+
    nest(true)+spray(-7,102,1.52,-10,'124536','4a9043')+spray(185,95,1.27,188,'215b37','90ad42');
 }else if(n===18){
   art=plane('a83427')+p('f86d22','M0 39Q17 27 43 33Q61 15 84 19Q92 6 122 7Q136 2 180 18V98H0Z')+
    e('ffda71',119,32,19)+p('74312a','M0 0H180V17Q151 24 137 11Q121 18 106 11Q103 18 73 17Q60 33 29 26Q11 44 0 41Z')+
    p('58292a','M0 0H136Q126 12 95 8Q67 21 49 15Q26 30 9 23L0 33Z')+
    g(0,7,1,p('762923',canopy))+g(180,13,-1,p('472226',canopy),0,1)+
    repeat(9,i=>fire(3+i*22,83,.57+(i*17)%4*.15,7))+
    p('321c23','M12 93L21 47L6 18L21 36L22 20L26 30L26 40L43 22L32 41L30 57L40 49L28 68L29 98ZM139 86L144 41L128 13L147 34L149 -1H158L151 36L174 11L151 46L154 79Z')+
    fire(53,91,1.24,11)+fire(96,97,1.07,12)+fire(160,99,.99,16)+fire(15,98,.8,4)+
    p('311e22','M-2 73L29 85L51 83L78 92L114 84L143 91L183 74V99H-2Z')+
    p('131a23','M0 0H10L3 45L28 81L93 96H0ZM180 2L171 49L161 65L172 57L163 82L134 96H180Z')+
    repeat(23,i=>g(10+(i*27)%161,11+(i*41)%79,.64+(i%3)*.32,p(i%2?'ffc632':'ff9533','M0 1L3 -4L2 1L0 3Z')));
 }else if(n===19){
   art=forest(80,20,true)+p('c7783c','M0 68L63 56L105 62L180 55V99H0Z')+
    p('97522f','M0 76L112 70L86 74L180 76L180 83L98 79L33 89L0 82Z')+
    e('6e4028',84,76,60,5)+
    line(ink,17,'M70 69H123')+line('56504a',12,'M70 69H123')+
    repeat(6,i=>e(ink,70+10.6*i,69,4)+e('a08a65',70+10.6*i,69,1.7))+
    p('28242a','M69 57V34L74 29H106V51H130V65H72Z')+
    p('ffc430','M72 52V32L76 29H103V50H133V61H67V52Z')+
    p(ink,'M74 34H88V50H71ZM91 34H100V49H91ZM105 45H126L135 49V55H105Z')+
    p('6ba7ad','M75 35H87L73 47ZM92 35H99L92 43Z')+
    line(ink,3,'M120 47V39L117 37M82 61L48 9L24 56')+
    line('683416',12,'M79 58L51 15L24 56')+line('ffc128',9,'M80 56L51 15L23 54')+
    line('ffea72',2,'M79 52L51 11L21 53M73 31H104M107 56H132')+
    line(ink,3,'M62 50L53 30L29 53')+line('bbb7a7',1.6,'M60 46L53 30')+
    e('a75920',51,15,4)+e(ink,51,15,2)+
    p('31282a','M22 49L33 55L31 61L42 65L36 71L21 69L15 62Z')+
    p('78503a','M22 50L21 61L36 69L20 67L15 61Z')+
    log(152,70,.95,-12)+log(132,87,1.1,-11)+log(115,97,.77,-8)+
    g(31,89,-1.04,log(0,0,1,-3),0,1.04)+
    spray(-1,107,.86,-4,'41492a','778837');
 }else if(n===22){
   const vial=p('162f38','M-9 0H9V36Q8 44 0 44Q-8 44 -9 36Z')+
    p('d7f5e9','M-7 0H7V36Q5 42 0 42Q-6 42 -7 36Z')+
    p('2db4af','M-6 19Q0 14 6 18V35Q4 41 0 41Q-6 41 -6 35Z')+
    line('fffbe7',2,'M-4 5V29')+p('bf432a','M-10 -7H10V3H-10Z')+p('ff9555','M-9 -7H4V1H-9Z');
   function egg(x,y,s,a){
    return g(x,y,s,p('d7bc89','M0 -20C12 -20 25 16 0 16C-25 16 -12 -20 0 -20')+p('fff9dc','M0 -20C10 -20 20 7 1 11C-22 15 -12 -20 0 -20')+e('ffffff',-5,-8,3,5),a)
   }
   art=forest(72,19)+framing()+p('112f32','M3 96L7 52Q12 39 36 35L39 31L37 21L22 19L28 16L33 16L39 5H62L69 16L76 17L82 21L66 22L64 25L68 30L63 31L60 36L76 39L98 63L123 61L130 75L89 81L76 70L79 98Z')+
    p('205057','M8 52L19 42L47 37L19 47ZM54 24L66 22L62 28L58 30ZM32 16H69L69 13H35Z')+
    p('222125','M0 62L67 51L142 65L180 56V97H0Z')+
    p('884a26','M0 70L74 66L107 76L180 66V97H0Z')+
    egg(28,64,.97,-23)+egg(59,59,1.07,9)+egg(84,75,.9,43)+
    g(107,43,1.03,vial,-8)+g(136,39,1.12,vial,5)+
    p('603c28','M0 81L87 77L97 84L180 78V98H0Z')+
    line('d7984b',4,'M0 82L88 77L96 84L180 78')+
    p('123940','M126 0H180V76L147 79L154 29Z')+
    repeat(8,i=>{const y=10+7*i,r=Math.round(11*Math.abs(Math.cos(Math.PI*(y-6)/30)));return line('66b99e',1.8,'M'+(160-r)+' '+y+'H'+(160+r))})+
    line('ffc84d',3.8,'M147 6C147 22 173 19 173 35S147 48 147 66')+
    line('faf6d7',3.8,'M173 6C173 22 147 19 147 35S173 48 173 66');
 }else{
   art=forest(116,29)+p('24715f','M0 52Q61 40 86 50L180 41V99H0Z')+
     p('69d6d6','M89 44Q52 50 100 54C167 59 111 61 81 63C11 70 105 84 111 96H151C141 80 37 72 100 66C180 59 130 54 95 52Q59 49 89 44')+
     p('f6e796','M73 47Q54 53 105 55L81 54Q61 52 73 47ZM81 65Q31 72 113 87L87 85Q32 67 81 65Z')+
     p('175640','M-1 57Q5 52 13 54Q18 49 25 52Q31 49 39 56Q45 53 48 59Q60 56 68 61Q46 65 62 75L85 89L80 99H-1Z M181 51Q175 49 166 55Q156 50 152 56Q141 54 138 61Q128 63 128 72L159 99H181Z')+
     p('2d8257','M0 60Q9 56 14 59Q22 54 30 60Q34 57 38 61L30 61Q26 58 23 61Q19 59 15 62L9 60ZM150 58Q159 53 162 57Q169 54 179 56L169 57L163 60Q159 56 150 58ZM126 72Q133 65 138 67Q143 63 153 68L140 68L134 70Z')+
     p('103d36','M-2 68Q9 66 18 70Q26 64 37 71Q48 68 52 77Q62 74 65 82Q78 81 80 90Q92 87 96 98H-2ZM181 66Q173 64 166 73Q154 68 146 76Q143 72 137 76Q146 81 139 86Q154 90 156 99H181Z')+
     spray(1,105,.93,-9,'154731','447e3c')+spray(182,102,1,208,'164634','65a53b');
   const wing=p(ink,'M89 31Q58 2 27 16L4 5Q5 12 18 19L0 15Q0 22 16 26L1 26Q3 33 19 34L5 38Q11 43 24 40L14 46Q16 49 32 46L25 51Q31 55 40 49Q49 48 57 51L61 49L73 54L90 46Z')+
    p(feather,'M84 31Q57 6 28 17L18 15L34 26L21 23L33 30L22 31L40 35L32 39L50 37L48 40L63 40L75 45L75 42L86 48Z')+
    p('758997','M80 29Q57 8 30 17L47 19L43 22L64 24L60 26Z')+
    p('273946','M35 20L60 29L46 27L55 32L39 28L45 33L33 29L48 37L66 36L78 43L75 36L63 31Z');
   art+=g(-1,8,1,g(4,2,.965,wing)+g(176,2,-.965,wing,0,.965)+
    p(ink,'M84 39L68 63Q88 74 111 63L96 40Z')+
    p('c6d4ce','M78 49Q91 55 102 49L105 54Q91 59 75 54ZM73 59Q88 65 106 59L109 62Q92 69 71 62Z')+
    p('e6ebdb','M77 34L103 33Q101 59 88 57Q78 53 77 34Z')+
    p(ink,'M74 29H104L100 43Q87 49 77 42Z')+
    g(76,8,.39,adult(false,true)),-4);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+art+'</svg>';
}

// Clues, stories and their sources. Distances and timers are game mechanics.
const fontes9={
 raro:["Diversidade genética da harpia no Brasil","https://pmc.ncbi.nlm.nih.gov/articles/PMC4752245/"],
 harpia:["The Peregrine Fund · Harpia","https://peregrinefund.org/explore-raptors-species/eagles/harpy-eagle"],
 guiana:["N. Rettig · Um casal na Guiana (1978)","https://doi.org/10.1093/auk/95.4.629"],
 xingu:["Aguiar-Silva e equipe · Presas do Xingu (2015)","https://pubmed.ncbi.nlm.nih.gov/26691092/"],
 copa:["Árvores de nidificação e corte seletivo","https://www.sciencedirect.com/science/article/pii/S0006320720308120"],
 mata:["Dieta na Mata Atlântica · Scientific Reports (2023)","https://www.nature.com/articles/s41598-023-44014-9"],
 reproducao:["Zoológico de Brasília · Reprodução da harpia","https://zoo.df.gov.br/harpia"],
 k:["OpenStax · Modelo clássico de seleção r/K","https://openstax.org/books/biology/pages/45-4-population-dynamics-and-regulation"],
 fogo:["ICMBio · Incêndios na floresta amazônica","https://www.gov.br/icmbio/pt-br/assuntos/noticias/icmbio-mobiliza-equipes-para-combater-incendios-no-refugio-de-vida-silvestre-sauim-de-coleira-no-amazonas/"],
 mt:["Miranda e equipe · Desmatamento e reprodução (2021)","https://pubmed.ncbi.nlm.nih.gov/34193882/"],
 ovos:["Ibama · Apreensão de ovos de aves","https://www.gov.br/ibama/pt-br/assuntos/noticias/2026/ibama-e-pf-interceptam-transporte-clandestino-de-16-ovos-de-psitacideos-no-aeroporto-de-guarulhos"],
 dna:["TCU · Biopirataria e patrimônio genético","https://portal.tcu.gov.br/imprensa/noticias/para-o-tcu-faltam-avancos-para-combater-a-biopirataria-e-estimular-pesquisas"]
};
const fatos9=[null,
 ["Uma sombra rara","Mesmo em mata preservada, poucas harpias dividem uma área grande.","A harpia, também chamada de gavião-real (<i>Harpia harpyja</i>), vive em baixa densidade. Um voo sem avistamentos ainda deixa uma pergunta em aberto. Onde estão os poleiros e as árvores de ninho?","raro harpia",1],
 ["O leme da cauda","A cauda longa ajuda a mudar de direção entre os galhos.","Repare na cauda ao fazer a curva. Com ela e as asas relativamente curtas para seu porte, a harpia manobra em espaços apertados dentro da mata.","harpia",25],
 ["O som entre as folhas","As penas ao redor da face ajudam a dirigir o som aos ouvidos.","Sob as copas, até o meio-dia pode ser escuro. Ao erguer as penas do disco facial, a harpia capta melhor os sons que dão pistas da posição de uma presa.","harpia",1],
 ["Topo da cadeia","A preguiça come folhas. A harpia caça a preguiça.","A energia que chegou às folhas pela luz do sol passa de um animal a outro. A harpia é um predador de topo. Se as árvores somem, até a ave no alto dessa cadeia perde alimento.","harpia xingu",25],
 ["Uma pista no rio","No Xingu, pesquisadores encontraram restos de iguana sob ninhos.","A iguana vive com frequência perto dos rios. Os restos que ficaram sob as árvores deram uma pista sobre onde as harpias buscaram parte da comida que levaram ao ninho.","xingu",1],
 ["Um alvo incomum","Entre as presas da harpia, os mamíferos das árvores se destacam.","Aves também entram na dieta. No Xingu, pesquisadores encontraram restos de cigana, uma ave ribeirinha. A corrida atrás da arara e a velocidade exigida aqui são desafios do jogo.","xingu",25],
 ["Olhos no alto","Macacos que percorrem as copas dividem o caminho com a harpia.","Nas fotos de ninhos estudados na Mata Atlântica, um animal aparecia com frequência nas garras da harpia. Era o macaco-prego-de-crista (<i>Sapajus robustus</i>).","mata",1],
 ["Depois do primeiro voo","Um jovem que já voa ainda pode depender de comida trazida pelos pais.","Na Guiana, um filhote saiu do ninho entre 141 e 148 dias de idade. Meses depois, os pesquisadores ainda viam os adultos chegando com presas para ele.","guiana",15],
 ["Abrigo no alto","Na chuva, o filhote ainda depende das asas de um adulto.","Ao observar um ninho na Guiana, um pesquisador registrou a fêmea protegendo o filhote do mau tempo enquanto o macho trazia alimento.","guiana",15],
 ["Quem passou por aqui?","O quati apareceu nas fotos de presas levadas a ninhos da Mata Atlântica.","Restos e fotos contam histórias diferentes. A preguiça-comum foi a presa mais frequente entre os restos. Nas imagens, quem apareceu mais foi o macaco-prego-de-crista.","mata",1],
 ["Dezoito no cardápio","Sob seis árvores de ninho no Xingu, havia sinais de 18 espécies de presas.","Contar espécies dá uma medida da riqueza da dieta. Dez registros da mesma espécie ainda contam como uma. No Xingu havia mamíferos, aves e répteis.","xingu",25],
 ["Na árvore do casal","Na Guiana, duas harpias acasalaram na árvore do ninho.","O ninho ficava a 38,4 m do chão, numa samaúma. O observador registrou nove cópulas no ninho ou nos galhos, sem ver uma dança de corte. O chamado e a janela de pouso são pistas de jogo.","guiana",12],
 ["Os dois constroem","Os dois adultos levam ramos verdes para forrar a parte de dentro do ninho.","Na árvore observada na Guiana, boa parte da estrutura já estava pronta quando começou o acasalamento. O casal continuou a trazer ramos. Aqui você reforça a base, entrelaça gravetos e termina o forro.","guiana harpia",13],
 ["O segundo ovo","A fêmea pode pôr dois ovos. Em geral, o casal cria um filhote.","Na Guiana, um dos ovos eclodiu após 56 dias de incubação. O outro acabou coberto por material do ninho. Esses tempos são de um ninho observado de perto.","guiana reproducao",13],
 ["Um filhote por vez","Entre uma reprodução e outra podem passar dois ou três anos.","Criar poucos filhotes e cuidar deles por muito tempo aproxima a harpia do perfil de <b>estrategista K</b> no modelo clássico. Há muitas estratégias intermediárias. Perder um jovem pode custar anos de esforço ao casal.","reproducao guiana k",15],
 ["Uma refeição que dura","A harpia pode voltar à mesma presa por vários dias.","A barra de fome acelera o tempo da floresta. Na natureza, uma presa grande rende mais de uma refeição e a ave pode ficar dias sem uma nova captura.","harpia",1],
 ["Uma pista afiada","Até os espinhos deixados no ninho ajudam a identificar uma presa.","Na Mata Atlântica, pesquisadores distinguiram duas espécies de ouriço pela forma dos espinhos e pelas fotos. Quando só havia ossos, às vezes só era possível identificar a família.","mata",1],
 ["Quando a fumaça passa","O fogo pode tirar dos animais o abrigo e o alimento que havia nas copas.","O incêndio acaba antes de a floresta se recuperar. Se os animais que a harpia caça perdem abrigo e alimento, o problema pode chegar até o filhote que espera no ninho.","fogo mt",18],
 ["A árvore que falta","O corte seletivo pode levar justamente as árvores que sustentam ninhos.","Procure uma copa larga, com galhos fortes formando uma forquilha. Muitas árvores com essa estrutura também interessam à exploração de madeira. O mapa pode continuar verde e ainda assim faltar onde criar um filhote.","copa",19],
 ["O custo da clareira","Com menos floresta, os pais levaram alimento ao ninho com menos frequência.","No norte de Mato Grosso, uma equipe monitorou 16 ninhos ativos. Nas paisagens estudadas que perderam mais da metade da floresta, os adultos não conseguiram alimentar os jovens até a independência. Esse resultado vale para as condições do estudo.","mt",19],
 ["O valor de um poleiro","A harpia passa boa parte do dia pousada em árvores altas.","A ave usa poleiros na floresta e faz voos curtos entre as árvores. Hoje você precisa poupar a asa ferida. Os anéis em planeio representam esse desafio.","harpia",25],
 ["Uma pista leva à outra","Ovos à venda e um filhote preso são pistas de tráfico de fauna.","Na história, a fiscalização também confirma o uso comercial de material genético sem autorização. É um caso de <b>biopirataria</b>. A presença de frascos por si só não prova um crime. Pesquisa autorizada ajuda a conservar a espécie.","ovos dna",22],
 ["O ninho muda por dentro","Mesmo após a eclosão, ramos frescos continuam a chegar ao ninho.","Pesquisadores investigam se o verde ajuda a manter o ninho mais fresco ou a afastar parasitas. Ver o casal trazer ramos é uma observação. Explicar por que ele faz isso exige testar hipóteses.","harpia guiana",13],
 ["A vez de cada um","Enquanto um adulto caçava, o outro protegia o filhote.","No casal estudado na Guiana, no começo o macho trouxe a comida e a fêmea cuidou do filhote. Quando o jovem cresceu, ela voltou a caçar e os dois passaram a abastecer o ninho.","guiana",15],
 ["Uma espécie guarda-chuva","Para proteger a harpia, é preciso conservar presas e árvores de ninho.","Uma única árvore pode sustentar o ninho. A floresta ao redor sustenta a família inteira. Ao conservar esse território, muitas outras espécies também ganham abrigo e alimento. É por isso que a harpia é <b>uma espécie-chave para a conservação</b>.","harpia copa mt",25]
];
const ecos9={
 2:{1:["Disco facial","Sob as folhas, a harpia também usa a audição para achar presas."]},
 8:{1:["No ninho","Voar é só o começo. O jovem ainda precisa de ajuda para comer."]},
 11:{2:["Duas espécies","A variedade de presas conta outra história além do número de animais."]},
 12:{1:["A resposta","O casal se reúne na árvore que vai sustentar o ninho."]},
 13:{1:["A base","Galhos fortes apoiam o ninho na forquilha."],2:["O forro","Agora falta o verde que os dois adultos trazem."]},
 14:{2:["O tempo do ovo","Em um ninho observado, foram 56 dias até a eclosão."]},
 15:{1:["Estratégia K","Muito cuidado com poucos filhotes. O casal pode levar anos até criar outro."]},
 18:{3:["Depois das chamas","Perder a copa também é perder poleiros e abrigo."]},
 19:{3:["Corte seletivo","É possível perder árvores de ninho mesmo onde sobra mata."]},
 20:{1:["Norte de Mato Grosso","Onde sobrou menos floresta, caiu a frequência de entregas ao ninho."]},
 22:{1:["Tráfico de fauna","Ovos silvestres à venda. A equipe procura o filhote."],2:["A pista das amostras","Há suspeita de uso comercial de DNA sem autorização."]},
 24:{1:["O turno muda","Com o jovem maior, os dois adultos podem sair à caça."]},
 25:{1:["Efeito guarda-chuva","Proteger a área de caça da harpia também conserva suas presas."]}
};
function registro9(){return manualMode()&&!mission.legacy&&M()<=25}
function pista9(){
 const box=$("flash9");
 if(!registro9()||!run7){box.hidden=true;return}
 const n=M(),now=captura11()?Number(!!scout.mark):n===20?run7.step:n===8?Number(!!carry):progress;
 if(now!==run7.clue9){
   run7.clue9=now;
   run7.excerpt9=ecos9[n]?.[now];
   run7.expira9=time+4.6
 }
 const event=run7.excerpt9&&time<run7.expira9&&p.health>50&&p.energy>25&&p.food>25&&!hitFlash&&!attack;
 const card=scout.ready?fatos9[n]:event?run7.excerpt9:null;
 box.hidden=!card;
 if(card){write("flashTitle9",card[0]);write("flashLine9",card[1])}
}
function fontesHtml9(n){
 const items=fatos9[n][3].split(" ").map(id=>{const [label,url]=fontes9[id];return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' ↗</a>'});
 return '<details class="ref9"><summary>Fontes</summary>'+items.join("")+'</details>'
}
function pagina9(n){
 const [name,line,story,sources,art]=fatos9[n];
 return '<article class="page9"><div class="photo9">'+vinheta9(art)+'</div><div class="pageText9"><small>Diário de voo · '+String(n).padStart(2,"0")+'</small><h3>'+name+'</h3><p>'+line+' '+story+'</p>'+fontesHtml9(n)+'</div></article>'
}
function diario9(all=false){
 const which=all?missions.map(m=>m.i+1):[12,13,14,15,18,19,20,22,25];
 const rows=which.map(n=>{
   const [title,line,story,ref,art]=fatos9[n],m=missions[n-1];
   const label=n===12?"Acasalamento":n===14?"Incubação e defesa":n===15?"Alimentação do filhote":n===19?"Desmatamento":n===20?"Fragmentação da mata":n===25?"A floresta da harpia":m.title;
   return '<details class="entry9"><summary><div class="tile9">'+vinheta9(art)+'</div><div><small>Missão '+String(n).padStart(2,"0")+(records.scores[n-1]?' · Concluída':'')+'</small><h3>'+label+'</h3></div></summary><section><b>'+title+'</b><p>'+line+' '+story+'</p><div class="play9"><button class="primary" data-voo="'+n+'">Jogar missão '+n+'</button>'+fontesHtml9(n)+'</div></section></details>'
 }).join("");
 openModal("Diário de voo",'<div id="diario9"><div class="tabs9"><button id="ciclo9" aria-pressed="'+!all+'">Ciclo de vida e ameaças</button><button id="todas9" aria-pressed="'+all+'">Todas as 25</button></div><p>Toque em uma fase para ler ou jogar. As fases adiante ficam disponíveis em voo livre.</p>'+rows+'</div>',"diary");
 $("ciclo9").onclick=()=>diario9(false);$("todas9").onclick=()=>diario9(true);
 document.querySelectorAll("#diario9 [data-voo]").forEach(b=>b.onclick=()=>start(Number(b.dataset.voo)-1,false,true))
}
$("journal9").onclick=()=>diario9();

// The first three lessons use the same controls, physics and scoring as the
// later missions. Older courses remain playable independently of the campaign.
const rotas11={
 1:[[-18,77,-206],[-16,101,-128],[18,96,-52],[26,69,24],[-5,83,102]],
 3:[[-17,100,-214],[-24,65,-145],[-9,61,-58]]
};
const aulas11=[
 ["Escola de voo","Passe por 5 anéis","Vire, suba e desça para passar por dentro dos cinco anéis. O dourado é o alvo. O azul indica a próxima curva. A pena no centro vale pontos extras.","anel11"],
 ["Primeira captura","Observe a preguiça","Toque em Observar e enquadre a preguiça. Mantenha o voo planado, aproxime-se por cima e toque em Garras quando o botão ficar verde.","mira11"],
 ["Mergulho e saída","Cruze o anel alto","Passe pelo primeiro anel. Segure Mergulhar no verde até cruzar o anel baixo. Solte, toque em Planar e passe pelo último anel em voo nivelado.","queda11"]
];
anteriores9[2]={...missions[1]};
anteriores9[3]={...missions[2]};
aulas11.forEach(([title,short,desc,frame],i)=>{
 const hunt=i===1;
 Object.assign(missions[i],{title,short,desc,lesson11:i+1,goal:hunt?1:rotas11[i+1].length,
   type:hunt?"hunt":"gate",species:hunt?"preg":null,extra:false,subtitle:"Aprender a jogar"});
});
[fatos9[2],fatos9[3]]=[fatos9[3],fatos9[2]];
function aula11(){return !training&&!flightSchool&&!mission.legacy?mission.lesson11||0:0}
function captura11(){return aula11()===2}
function mergulho11(){return aula11()===3}
function argolas11(){return aula11()===1||mergulho11()}
function meta11(){
 if(captura11())return capturaMeta11();
 if(mergulho11())return ["Cruze o anel alto","Mergulhe no anel","Saia planando"][progress]||"Voo nivelado";
 return ["Vire à direita","Ganhe altura","Vire à esquerda","Desça devagar","Cruze o último anel"][progress]||"Rota completa"
}
function prepararAula11(){
 run7.queda11={seg:0,altura:0,plano:0,erro:""};
 if(mergulho11()){p.pos[1]=100;input.brake=true;p.speed=10.5}
}
function rota11(m){
 for(const v of rotas11[m.lesson11]){gates.push(v.slice());courseBase.push(v.slice())}
}
function trilhaLivre11(x,z){
 const path=rotas11[mission.lesson11];
 if(!path||z< -315||z>path[path.length-1][2]+32)return false;
 let prev=[0,0,-280];
 for(const g of path){
   const t=clamp((z-prev[2])/(g[2]-prev[2]),0,1);
   if(Math.hypot(x-mix(prev[0],g[0],t),z-mix(prev[2],g[2],t))<31)return true;
   prev=g
 }
 return false
}
// Test a sustained input and real altitude loss. A tap, a stick-only descent
// or coasting through the last ring in a dive never completes the exercise.
function atualizarQueda11(dt,dive,prev){
 if(!mergulho11())return;
 const q=run7.queda11;
 if(progress===1&&dive&&input.dive){
   if(q.seg===0)q.altura=prev[1];
   q.seg+=dt
 }else q.seg=0;
 if(progress===2&&planeReady()&&Math.abs(p.pitch)<=.20)q.plano+=dt;
 else q.plano=0
}
function falha11(before,hit){
 if(!mergulho11())return "";
 if(before>0)return "Entre pelo lado de partida.";
 const q=run7.queda11;
 if(progress===1){
   if(!input.dive||q.seg<.5||q.altura-hit[1]<7||p.pitch>-.38||p.speed<21)return "Segure Mergulhar até atravessar o anel."
 }
 if(progress===2){
   if(!planeReady())return "Faltou ativar Planar na saída.";
   if(q.plano<1||Math.abs(p.pitch)>.20)return "Mantenha o voo nivelado por 1 s."
 }
 return ""
}
function infoQueda11(){
 const g=gates[1],q=run7.queda11;
 const d=Math.hypot(g[0]-p.pos[0],g[2]-p.pos[2]);
 const queda=p.pos[1]-g[1],angulo=bearing(g);
 // Angle is set by the dive control. Estimate the start based on height lost
 // per horizontal metre, including the pitch transition, never set heading.
 const ideal=clamp(queda/Math.tan(.62)+1.8,16,65);
 const desvio=d-ideal;
 const rumo=Math.abs(angulo)<.25&&p.pos[2]<g[2];
 return {d,queda,angulo,ideal,desvio,rumo,verde:rumo&&desvio<=5&&desvio>=-12&&queda>7,ativo:q.seg>.01}
}
function errouTrecho11(){
 if(!argolas11()||!gates[progress]||!flying()||scout.ready)return false;
 const g=gates[progress];
 return p.pos[2]>g[2]+.2||Math.abs(bearing(g))>1.98||distance(p.pos,g)>124||
   (mergulho11()&&p.pos[1]<g[1]-20&&g[2]-p.pos[2]<42)
}
function voltarTrecho11(){
 if(!flying()||!aula11())return;
 if(captura11()){if(podeReporCaptura11())reporCaptura11();return}
 if(!errouTrecho11())return;
 resetControls();
 const origem=progress?gates[progress-1]:[0,mergulho11()?100:77,-280];
 Object.assign(p,{pos:origem.slice(),yaw:0,lastYaw:0,pitch:0,speed:10.5,bank:0,grounded:false,inWood:false,collisionCd:0,lossMessage:""});
 lookPitch=0;msgLife=hitFlash=0;courseLast=time;
 if(!run7.queda11.erro)gateMisses++;
 gateCombo=0;
 Object.assign(run7.queda11,{seg:0,plano:0,erro:""});
 input.brake=!(mergulho11()&&progress===2);
 Object.assign(scout,{ready:true,steered:false,noise:0});
 last=0;updateHud();tone(420,.1,.035)
}
function mirar11(g){
 const [x,y]=aimAngles(g);
 const delta=y-p.pitch,dist=distance(g,p.pos);
 const margem=clamp(.45*gateRadius()/Math.max(1,dist),.055,.23);
 const direita=x>0,subir=delta>0;
 const horizontal=Math.abs(x)>margem,vertical=Math.abs(delta)>margem;
 const lado=direita?"direita":"esquerda",altura=subir?"cima":"baixo";
 const acao=horizontal&&vertical?lado+" e para "+altura:horizontal?lado:vertical?altura:"";
 return {x,delta,margem,acao,horizontal,vertical,dist}
}
function instrucao11(){
 const g=gates[progress];
 if(!g)return ["",""];
 const q=run7.queda11,a=mirar11(g);
 const r=Math.ceil(a.dist),num=progress+1;
 const nav="Anel "+num+" de "+mission.goal+" · "+r+" m";
 if(errouTrecho11())return [nav,q.erro||"Você saiu da rota. Repita só este trecho."];
 if(mergulho11()&&progress===1){
   const info=infoQueda11(),n="Anel baixo · "+r+" m";
   if(input.dive)return [n,info.rumo?"Continue segurando até cruzar!":info.angulo>0?"Segure e corrija para a direita.":"Segure e corrija para a esquerda."];
   if(info.desvio< -12||info.queda<8)return [n,"Segure Mergulhar e mire no anel baixo."];
   if(!info.rumo)return [n,info.angulo>0?"Ajuste um pouco à direita.":"Ajuste um pouco à esquerda."];
   if(info.verde)return ["Mergulhe agora · "+r+" m","Segure Mergulhar até passar pelo anel."];
   return [n,scout.ready?"Mova o controle para voltar a voar.":"Mantenha a altura. Espere o botão verde."]
 }
 if(mergulho11()&&progress===2){
   if(input.dive)return ["Saída · "+r+" m","Solte Mergulhar e toque em Planar."];
   if(!planeReady())return ["Saída · "+r+" m","Toque em Planar agora para frear."];
   if(Math.abs(p.pitch)>.20&&a.dist<35)return [nav,"Toque em Nivelar e mantenha Planar ativo."];
   if(q.plano<1&&!a.acao)return [nav,"Mantenha o voo nivelado por 1 s."]
 }
 if(scout.ready&&progress===0)return [nav,"Arraste o círculo para a direita até mirar no dourado."];
 if(a.dist<19&&g[2]>p.pos[2]&&Math.abs(a.x)<.45&&Math.abs(a.delta)<.45)return [nav,"Mantenha o rumo até cruzar."];
 if(a.acao){
   if(a.vertical&&!a.horizontal&&Math.abs(p.pitch)>.19&&Math.abs(aimAngles(g)[1])<.08)return [nav,"Toque em Nivelar para manter a altura."];
   return [nav,"Mova o controle para "+a.acao+"."]
 }
 if(scout.ready)return [nav,"Mova o controle para voltar a voar."];
 if(mergulho11()&&progress===2)return [nav,"Siga planando pelo centro do anel."];
 if(progress===0)return [nav,"Solte o controle. O azul é o próximo anel."];
 if(a.dist<23)return [nav,"Siga em frente até cruzar."];
 return [nav,input.brake?"Solte o controle e plane pelo anel.":"Toque em Planar para reduzir a velocidade."]
}


// Close-ups for the first flights. The static poses tell the same story as
// the animated cues. The forest, pilot and button come from the common guide.
function quadro11(code,bird,action){
 const path=(d,fill)=>`<path fill="${fill}" d="${d}"/>`;
 const line=(d,col,w,more="")=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const pos=(x,y,art,s=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`;
 const ink="#152f3e",paper="#fffbe6";
 const light=`<path d="M0 0h320v180H0z" fill="#113431" opacity=".12"/>
 <style>.hint11 text{transform:translateX(-12px)}
 @media (prefers-reduced-motion:no-preference){
  @keyframes trail11{to{stroke-dashoffset:-26}}
  @keyframes roll11{0%,100%{transform:translate(0,0) rotate(19deg)}51%,75%{transform:translate(26px,-15px) rotate(4deg)}}
  @keyframes dive11{0%,100%{transform:translate(0,0)}53%,72%{transform:translate(37px,21px)}}
  @keyframes out11{0%,100%{transform:translate(-12px,0)}56%,73%{transform:translate(24px,0)}}
  @keyframes approach11{0%,100%{transform:translateX(50px)}32%,82%{transform:translateX(0)}}
  @keyframes reach11{0%,22%,100%{transform:translate(0,0)}51%,74%{transform:translate(27px,14px)}}
  .trail11{animation:trail11 .95s linear infinite}
  .roll11{animation:roll11 2.6s ease-in-out infinite}
  .approach11{animation:approach11 2.6s ease-in-out infinite}
  .out11{animation:out11 2.6s ease-in-out infinite}
  .dive11{animation:dive11 2.6s ease-in-out infinite}
  .reach11{animation:reach11 1.7s ease-in-out infinite}
 }</style>`;
 const hint=(label,x,y,green,width)=>'<g class="hint11">'+action(label,x,y,green,width)+'</g>';
 function hoop(x,y,w,h,blue=false){
  const e=(r,c,attrs="")=>`<ellipse rx="${w}" ry="${h}" fill="none" stroke="${c}" stroke-width="${r}" ${attrs}/>`;
  return pos(x,y,e(11,blue?"#24516d":"#814629")+e(8,blue?"#36badf":"#efa11a")+e(5,blue?"#80effd":"#ffda58")+e(3,paper,'stroke-dasharray="10 90 10 180" stroke-linecap="round"'))
 }
 function trail(d,x,y,angle){
  const tip="M-8-7 0 0-8 7";
  return line(d,"#113933",6,'opacity=".66"')+line(d,paper,3,'stroke-dasharray="5 8" class="trail11"')+pos(x,y,line(tip,"#174339",7)+line(tip,paper,3.5),1,angle)
 }
 function steer(){
  return pos(42,131,dot(0,0,34,"#f9f7dd")+dot(0,0,32,"#183e37")+dot(0,0,25,"#285546")+
   line("M-19 0H21L14-7M21 0 14 7","#d6ff9f",4)+
   '<g class="gf-nudge">'+dot(-13,0,12,paper)+dot(-13,0,8,"#cde88b")+
   pos(-12,1,'<path d="M-4 18V1a4 4 0 0 1 8 0v10q5-3 8 2 4-2 7 3 7-1 7 7v7l-5 11H3l-16-16q-3-8 4-6l5 4Z" stroke="#173733" stroke-width="2.4" fill="#fffdef" stroke-linejoin="round"/>',.95,-21)+'</g>')
 }
 // Profile poses use separate wings, a swept double crest, banded rectrices
 // and forward feet for the strike. The diving silhouette tucks the primaries.
 function profile(mode){
  const dive=mode==="dive",strike=mode==="strike";
  const sweep=dive?"M6-8-21-23-58-11-34-9-44-3-18-4-1 4Z":"M7-8 29-37 21-36 25-45 9-39-7-23-14-4Z";
  const wing=dive?"M11-3Q-3-25-30-21L-64-11-55-9-61-5-45-6-52-2-32-3-37 1-12 3 2 4Z":
   "M9-2Q5-18-14-33L-49-48-44-39-58-43-49-33-61-33-50-24-56-23-40-15-42-11-18-4-16 1-3 6Z";
  const tail=strike?"rotate(-18 -12 1)":"rotate(0)";
  let out=path(sweep,"#394f5d")+
   `<g transform="${tail}">`+path("M-13-4-55 1-60 15-17 8Z",ink)+path("M-50 .5-46 0-48 13-53 14ZM-38-1-34-2-35 11-40 12Z","#e4e6d6")+"</g>"+
   path("M-34-3Q-14-17 13-12L26-5Q17 17-9 13L-31 7Z",ink)+
   path("M-26 5Q-7 4 0-2L12 9Q1 17-16 12Z",paper)+
   path("M10-5Q2-12 3-23L11-18 7-27Q20-21 22-17 36-15 34-4L26 3 16 1Z","#788b95")+
   path("M10-10Q17-18 25-14L34-9 32-4 24 2 15-1Z","#d5dbd5")+
   path("M26-9Q42-9 37 4L34-1 28-2Z",ink)+dot(25,-10,3.7,ink)+dot(25,-10,2.4,"#f5ba39")+dot(25.7,-9.6,1.35,ink)+
   path("M16-16 31-13 31-10 20-12Z","#425664")+
   path(wing,ink)+path(dive?"M5-7Q-9-25-37-17L-24-13-34-8-13-9-19-4Z":"M1-7-13-29-40-40-30-30-44-33-29-21-39-22-18-12-14-7Z","#4e6471")+
   path(dive?"M-36-13-40-10-49-8-43-13Z":"M-28-30-23-22-34-27-36-31Z","#c7d5cf");
  if(strike){
   for(const x of [-9,3]){
    out+=pos(x,8,path("M-6 0Q-8 9 1 10L7 4 5 0Z",paper)+line("M1 3 3 10M-3 5 4 5","#394453",1.9)+
      line("M1 10 7 18 17 18M7 18 13 23M7 18 3 22","#f7b537",4)+
      path("M15 16Q23 17 19 25L17 20ZM12 21Q19 25 13 30L13 25ZM2 20Q-2 24 4 28L4 24Z",ink))
   }
  }else out+=line("M-15 11-24 12M-10 12-18 14","#f2b43a",2.5);
  return out
 }
 function sloth(){
  const limb="M-29-31Q-33 7-18 10M22-32Q38 2 19 10";
  return line("M-74-30Q-22-36 14-31L193-42","#533e2e",10)+line("M-71-33Q-24-39 14-34L193-45","#b18954",3)+
   path("M-50-33Q-82-36-85-54-56-52-50-33M39-35Q55-56 83-52 67-32 39-35M74-38Q99-35 107-16 88-16 74-38","#36724b")+
   line(limb,"#563e32",10)+line("M-15 6Q1 16 17 5","#624834",36)+line("M-12 3Q4 12 16 2","#a07a54",29)+
   line("M-19 0Q-8-9-14-31M12 8Q29-4 7-32","#5c4737",10)+line("M-20-1Q-10-9-16-31M12 6Q26-5 6-32","#c29e74",7.5)+
   [-28,-14,8,22].map(x=>pos(x,-33,line("M-3 3Q-3-7 2-3L3 1","#f4d8a7",2.4))).join("")+
   pos(-13,6,dot(0,0,19,"#674d3d")+dot(0,0,16,"#f7e3ba")+line("M-13 1-7-2M13 1 7-2","#75513a",7)+
   dot(-7,-2,2.4,ink)+dot(7,-2,2.4,ink)+dot(0,3,2.9,ink)+line("M-5 8Q0 11 5 8","#684a39",1.5),1,8)
 }
 switch(code){
  case "anel11":return light+hoop(267,42,22,22,true)+hoop(177,65,48,48)+
   line("M187 64Q202 53 231 48",ink,5,'opacity=".52"')+line("M187 64Q202 53 231 48",paper,2.5,'stroke-dasharray="3 7"')+
   pos(177,65,dot(0,0,21,"#3f533c")+path("M-11 9Q-13-11 13-15L11-3 5 0 9 1Q0 11-11 9","#ffe45f")+line("M-13 13 5-6",paper,2.5))+
   trail("M140 133Q139 109 164 92",164,92,-43)+steer()+
   pos(134,126,'<g class="roll11" transform="rotate(19)">'+bird(0,0,.74)+'</g>');
  case "mira11":return light+'<g class="approach11">'+pos(157,62,sloth())+'</g>'+
   pos(157,62,`<circle r="43" fill="none" stroke="#0f392f" stroke-width="8"/><circle r="43" fill="none" stroke="#fffde8" stroke-width="2"/><circle class="gf-fill" r="43" transform="rotate(-90)" fill="none" stroke="#baff61" stroke-width="5" pathLength="100" stroke-dasharray="100"/>`+
    line("M0-50V-35M0 50V35M-50 0H-35M50 0H35",paper,3))+
   steer()+bird(118,137,.46)+hint("Observar",168,109,false,135);
  case "garra11":{
   const corner="M-25-33H-42V-16M24-33H42V-16M-42 15V29H-26M42 15V29H26";
   return light+pos(202,67,sloth(),.89)+pos(202,67,line(corner,"#18392c",7)+line(corner,"#beff67",4))+
    trail("M94 78Q111 97 154 85",154,85,-14)+
    '<g class="reach11">'+pos(67,57,profile("strike"),.91,11)+'</g>'+
    '<rect x="252" y="50" width="58" height="29" rx="12" fill="#15392e"/><text x="281" y="70" font-size="15" font-weight="800" fill="#ceff91" text-anchor="middle">15 m</text>'+
    hint("Garras",185,106,true,114)
  }
  case "queda11":return light+hoop(35,46,14,33,true)+
   trail("M12 46C85 35 136 58 178 88S242 124 276 125",274,125,4)+hoop(269,122,20,40)+
   '<g class="dive11">'+pos(102,53,profile("dive"),1.1,29)+'</g>'+hint("Mergulhar",19,105,false,144);
  case "sair11":return light+hoop(53,61,15,36,true)+
   trail("M7 22Q58 85 127 85H291",285,85,0)+hoop(272,85,21,43)+
   '<g class="out11">'+pos(141,79,profile("glide"),1.07)+'</g>'+hint("Planar",43,106,true,113);
  default:return ""
 }
}

function escolaHUD11(){
 const ui=$("playui"),n=aula11(),retry=$("retryLeg11");
 if(!n)return;
 const falhou=captura11()?podeReporCaptura11():errouTrecho11();
 retry.hidden=!falhou;
 ui.dataset.extra="no";$("focus").hidden=true;
 const descida=mergulho11()&&(progress===1||progress===2&&input.dive);
 $("skill").hidden=descida;$("dive").hidden=!descida;
 const agora=descida&&progress===1&&infoQueda11().verde;
 ui.dataset.cue11=descida?(input.dive?"held":agora?"now":"wait"):
   mergulho11()&&progress===2&&!planeReady()?"brake":"";
 if(descida)write("diveText",input.dive?(progress===2?"Solte agora":"Segure…"):agora?"Mergulhar!":"Mergulhar");
 if(n===2){
    const passo=attack||scout.mark?3:focus?2:1;
    write("progresslabel",passo+" / 3");
    $("progress").style.width=((passo-1+(attack?1:focus?clamp(focusTime/studyTime(),0,1):0))*100/3)+"%";
 }
 const seta=$("gesto11"),g=gates[progress];
 seta.hidden=true;
 if(n===2&&focus&&!focusCandidate&&prey[0]?.alive){
   const [x,y]=aimAngles(prey[0].pos);
   const delta=y-p.pitch;
   if(Math.abs(x)>.07||Math.abs(delta)>.07){
     seta.hidden=false;
     seta.style.transform="rotate("+Math.atan2(Math.abs(delta)>.07?-delta:0,Math.abs(x)>.07?x:0)+"rad)"
   }
 }
 if(n===1&&g&&!falhou){
   const a=mirar11(g);
   if(a.acao&&!(a.dist<19&&Math.abs(a.x)<.45&&Math.abs(a.delta)<.45)){
     seta.hidden=false;
     seta.style.transform="rotate("+Math.atan2(a.vertical?-a.delta:0,a.horizontal?a.x:0)+"rad)"
   }
 }
}
function roteiro11(n){
 if(n===1)return [
  ["anel11","Missão 1 · Escola de voo","Arraste o círculo da esquerda um pouco para a direita. Quando a mira apontar para o anel dourado, solte. Atravesse os <b>cinco anéis</b> em ordem."],
  ["level","Suba e desça","Arraste para cima para subir e para baixo para descer. A harpia mantém a inclinação quando você solta. Toque em <b>Nivelar</b> para parar de subir ou descer."],
  ["gate","Antecipe a curva","O azul mostra o próximo anel. Acerte a pena no centro para ganhar mais pontos. Se errar, toque em <b>Tentar de novo</b> para voltar ao último anel."]
 ];
 if(n===2)return [
  ["mira11","Missão 2 · Primeira captura","Toque em <b>Observar</b> e arraste o controle até enquadrar a preguiça. Mantenha o animal no círculo até completar a barra."],
  ["glide","Aproxime-se sem ruído","Com a presa marcada, mantenha <b>Planar</b> ativo e corrija o rumo com toques curtos no controle. Chegue por cima."],
  ["garra11","Escolha a hora do bote","A até 15 m, mantenha a mira na presa. Quando <b>Garras</b> ficar verde, toque uma vez. Se passar do alvo, toque em <b>Tentar de novo</b>."]
 ];
 return [
  ["anel11","Missão 3 · Mergulho e saída","Vire suavemente à direita. Passe pelo anel alto e mantenha a altura. Veja onde está o segundo anel, mais perto das copas."],
  ["queda11","Espere o sinal verde","Quando o botão ficar verde, <b>segure Mergulhar</b> até atravessar o anel baixo. Ajuste o rumo com a outra mão se precisar. No teclado, segure Shift."],
  ["sair11","Recupere o voo","Solte <b>Mergulhar</b> e toque em <b>Planar</b>. Mire no anel de saída. Mantenha o voo nivelado por pelo menos um segundo antes de cruzar."]
 ]
}
// The greeting belongs to this page load, never to a mission or a saved game.
function inicio12(){
 $("play").textContent=(records.unlock?"Continuar":"Jogar")+" · Fase "+(records.unlock+1)+" de "+missions.length
}
function entrar12(event){
 $("gift12").hidden=true;
 if(event?.detail===0)$("play").focus({preventScroll:true})
}
const seta12='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
function avancar12(win){
 const i=mission.i+1;
 if(!win||mission.legacy||training||i>=missions.length)return "";
 // A free flight may continue into the following stage, but it stays free.
 const id=expedition?"nextFree12":"nextMission";
 return '<button class="primary" id="'+id+'"><span>Jogar fase '+(i+1)+' · '+missions[i].title+'</span>'+seta12+'</button>'
}
function faixas12(){
 let h='<nav class="jump12" aria-label="Ir para um grupo de fases">';
 for(let i=0;i<missions.length;i+=5){
   const end=Math.min(i+5,missions.length);
   h+='<button id="grupo12_'+i+'" aria-label="Ver fases '+(i+1)+' a '+end+'">'+(i+1)+'–'+end+'</button>'
 }
 return h+'</nav>'
}
function atalhos12(){
 const cards=document.querySelectorAll("#selection [data-stage]");
 for(let i=0;i<cards.length;i+=5){
   $("grupo12_"+i).onclick=()=>{
      cards[i].focus({preventScroll:true});
      cards[i].scrollIntoView({block:"start",inline:"nearest"})
   }
 }
 cards.forEach(b=>b.onclick=()=>start(+b.dataset.stage,false,true))
}

function menuEscola11(){
 const nomes=["Voe por cinco anéis e aprenda a fazer curvas.","Mire na preguiça e escolha a hora do bote.","Mergulhe pelo anel baixo e saia planando."];
 const icones=['M11 7a5 7 0 1 1-2 3m-7 4 12-4-4 5m4-5-6-1','M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0','M3 4l8 11q3 5 10 2m-5-4 5 4-3 5M3 10l4 6'];
 const itens=aulas11.map(([title],i)=>'<button class="aula11" id="aula'+(i+1)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icones[i]+'"/></svg><span><strong>'+(i+1)+' · '+title+'</strong><small>'+nomes[i]+'</small></span></button>').join("");
 openModal("Aprender a jogar",'<p class="how12">As três primeiras fases ensinam os controles. Na fase 4, começa a caça de precisão.</p><button class="primary" id="todas12">Ver as 25 fases '+seta12+'</button><div id="aulas11">'+itens+'</div><div class="dialogactions"><button class="secondary" id="controle11">Treino de controles</button><button class="secondary" id="assistido11">Caça assistida</button></div>',"escola");
 for(let i=0;i<3;i++)$("aula"+(i+1)).onclick=()=>start(i,false,true);
 $("todas12").onclick=showStages;
 $("controle11").onclick=trainFlight;$("assistido11").onclick=()=>start(3,true)
}

function initField(){
 run7={species:new Set(),trail:[],step:0,glide:0,deadline:0,markedAt:0,shield:3,
  raid:0,warning:0,scoutCD:0,first:0,finalScan:0,phase:0};
 init9();run7.wood9=woodAtSite9();if(training)return;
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
function goodStick(q){return !q.used&&(M()!==13||q.material===progress)&&(M()!==23||q.thick===(progress%2===0))}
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
 showNotice(c.stick&&M()===13?["Base firme. Busque um graveto fino.","Trama pronta. Busque um ramo verde.","Ninho pronto!"][progress-1]:c.stick?"Graveto no ninho.":M()===15&&progress===1?"Entregue outra espécie agora.":"Alimento entregue ao filhote.",2);
 tone(920,.2,.08);
 if(c.q){beginScene8("meal",c.q,"nest");return}
 checkWin()
}
function fieldTick(dt){
 if(training||!flying())return;
 tick9(dt);if(!flying())return;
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
 if(aula11())return meta11();
 if(mission.type==="pair")return progress?"Pouse na forquilha":"Responda ao chamado";
 if(mission.type==="watch")return ["Registre os ovos","Registre o filhote","Registre as amostras"][progress]||"Pistas enviadas";
 if(M()===13)return carry?"Leve ao ninho":tipo9[progress]||"Ninho pronto";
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
const isLesson=()=>isSloth()&&(mission.i===2||mission.i===3||captura11());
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
 if(kind==="pair")cinema8.duration=8.5;
 $("home").hidden=true;$("playui").hidden=true;$("movie8").hidden=false;
 $("story8").textContent=kind==="pair"?"Acasalamento":kind==="catch"?"O bote":feeding?"No ninho":"No poleiro";
 $("animal8").textContent=q.sp.name;
 $("pause8").textContent="Pausar";$("bar8").style.transform="scaleX(0)";
 $("next8").textContent=kind==="catch"&&(demo||after==="eat")?"Avançar":demo?"Voltar":"Pular";
 syncMusic10();updateStory8();last=0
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
 else if(c.after==="nest"||c.after==="eat"||c.after==="pair")checkWin();
 if(!flying())return;
 syncMusic10();if(c.after==="cargo"){
    specificHint(trailTarget()?"Passe pela árvore azul antes da entrega.":M()===24?"Você tem 55 s para chegar ao ninho.":"Presa nas garras. Voe até o ninho.",2.2)
 }
 syncActions();updateHud()
}
function updateStory8(){
 const c=cinema8,t=c.t,u=t/c.duration;
 $("bar8").style.transform="scaleX("+u+")";
 if(c.kind==="pair"){write("subtitle8",t<3.6?"O casal se reúne na árvore do ninho.":"Na Guiana, o ninho de um casal ficava a 38 m do chão.");return}
 write("subtitle8",c.kind==="catch"?(t<.55?"Aproximação":"Presa nas garras"):!c.feeding?"Alimentação da harpia":u<.39?"Preparando o alimento":"Alimentando o filhote")
}
function advance8(dt){
 const c=cinema8;
 if(!c||c.hold||document.hidden)return;
 const prev=c.t;
 c.t+=dt;
 if(soundOn&&c.kind==="pair"){if(prev<2.4&&c.t>=2.4)rustle8(.45,980)}else if(soundOn){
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
 cinema8.hold=!cinema8.hold;syncMusic10();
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

// First hunt. A single live, off-axis sloth on a clear perch. Steering,
// observation, attack and hit detection stay in the standard flight loop.
function inicioCaptura11(){
 scout.origem11=p.pos.slice();
 scout.erros11=scout.miss;
 moverPreguica11(prey[0],0)
}
// A premature lunge opens the talons and tips the harpy down. Correct the
// flight path with the stick instead of tapping again through the cooldown.
function boteCedo11(){
 p.grabAnim=.38;
 lookPitch=clamp(lookPitch-.16,-1.16,1.08)
}
function capturaMeta11(){
 return attack||scout.mark?"Capture a preguiça":focus?"Enquadre a preguiça":"Localize a preguiça"
}
// In portrait view the bird's wings can cover the sloth just before impact.
// Elevate the chase camera gradually, keeping its axis on the player's course.
function cameraPerto11(){
 if(!captura11()||!scout.mark)return 0;
 const t=clamp((30-distance(scout.mark.pos,p.pos))/20,0,1);
 return t*t*(3-2*t)
}
function passouCaptura11(q){
 const d=distance(q.pos,p.pos);
 return d<2.1||d>80||Math.abs(bearing(q.pos))>1.4||
        (d<8&&(!scout.mark||angleTo(q.pos)>1.05))
}
function podeReporCaptura11(){
 return captura11()&&flying()&&!attack&&!!scout.origem11&&prey[0]?.alive&&
        (scout.miss>scout.erros11||passouCaptura11(prey[0]))
}
function reporCaptura11(){
 if(!podeReporCaptura11())return false;
 // Reset just the approach, not the clock, points, health or prior attempts.
 // "seen" stays intact so a second observation cannot farm points.
 resetControls();endAssist();input.brake=true;
 Object.assign(p,{pos:scout.origem11.slice(),yaw:0,pitch:0,lastYaw:0,bank:0,speed:7,
   inWood:false,grounded:false,grabCd:0,grabAnim:0,collisionCd:0,lossMessage:""});
 lookPitch=0;hitFlash=0;msgLife=0;noticeUntil=0;
 $("notice").classList.remove("visible");
 run7.glide=0;run7.markedAt=0;
 const q=prey[0];q.detected=false;q.startled=false;q.alert=0;q.flee=0;
 Object.assign(scout,{ready:true,mark:null,steered:false,lost:0,noise:0,erros11:scout.miss});
 survey();updateHud();
 return true
}
function capturaDica11(green,k){
 const q=prey[0];
 if(!q?.alive||attack||k==="strike")return ["Garras abertas","Acompanhe o bote."];
 const d=distance(p.pos,q.pos),[yaw,alt]=aimAngles(q.pos);
 const up=alt-p.pitch;
 const lateral=Math.abs(yaw)>.07?(yaw>0?"direita":"esquerda"):"";
 const vertical=Math.abs(up)>.07?(up>0?"acima":"abaixo"):"";
 const direcao=Math.abs(yaw)>1.56?"atrás à "+lateral:[lateral,vertical].filter(Boolean).join(" e ");
 const nav="Preguiça · "+Math.ceil(d)+" m · "+(direcao||"à frente");
 if(green)return [nav,"Toque em Garras agora!"];
 if(passouCaptura11(q))return [nav,"Dê a volta ou toque em Tentar de novo."];
 if(scout.mark){
   if(p.grabCd>0&&msgLife>0)return [nav,tutorMsg];
   if(!input.brake||isFlapping()||isDiving())return [nav,"Toque em Planar para frear."];
   if(p.pos[1]<q.pos[1]-.35)return [nav,"Você está muito baixo. Suba um pouco."];
   if(angleTo(q.pos)>(d>strikeRange(q)?studyCone():strikeCone(q)))return [nav,"Ajuste o rumo para manter a presa na mira."];
   if(d>strikeRange(q))return [nav,"Plane até 15 m. Espere Garras ficar verde."];
   return [nav,"Mantenha a mira e aguarde o botão verde."]
 }
 if(!focus)return [nav,"Toque em Observar para abrir a mira."];
 if(focusCandidate&&angleTo(q.pos)<=studyCone())return [nav,"Mantenha a preguiça no círculo por 1 s."];
 return [nav,"Arraste o controle e mire na preguiça."]
}

function prepareLesson(){
 if(mission.i===4){prepareIguanas();return}
 // Two exposed branches along the first approach. The moving bodies hang
 // below the grips. Keep the path clear of unrelated procedural crowns.
 if(!isSloth())return;
 const sign=runNumber%2?1:-1;
 // Keep the tutorial focused on one moving animal. Remove the other
 // sloths from this mission, leaving the forest and incidental fauna intact.
 if(captura11())prey=prey.filter((q,i)=>!i||q.key!=="preg");
 const perches=captura11()?[[-8*sign,60,-233]]:training?[[1.2,64.6,-243],[-8.4,63.5,-204],[19,67,-143],[-23,64,-68]]:
    [[-10*sign,59,-227],[14*sign,64,-175],[-19*sign,53,-113],[22*sign,60,-60]];
 for(let i=0;i<perches.length;i++){
   const q=prey[i];q.base=perches[i].slice();q.pos=q.base.slice();q.branch=true;q.yaw=PI+.32;
   const [x,y,z]=q.base,from=[x+(captura11()?Math.sign(x)*13:i%2?-13:13),y+1,z+7],joint=[x-.88,y+1.64,z+2.7],end=[x+1.35,y+1.64,z-3.6];
   q.branchPoints=[from,joint,end];
   const side=Math.sign(from[0]-joint[0]);
   obstacles.push({a:from,b:joint,r:.62,rEnd:.33,lesson:true},{a:joint,b:end,r:.35,rEnd:.16,lesson:true},
     {a:[from[0]+side*8,0,from[2]-4],b:from,r:2.3,rEnd:1.04,lesson:true,trunk:true},
     {a:from,b:add(from,[side*2,10,0]),r:1.07,rEnd:.56,lesson:true,trunk:true});
 }
 for(const q of prey.slice(perches.length))if(Math.abs(q.base[0])<28&&q.base[2]<-145){q.base[0]+=q.base[0]>0?44:-44;q.pos=q.base.slice()}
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
 $("markLabel").style.translate="";
 scout={ready:true,mark:null,region:null,near:null,miss:0,noise:0,
        lost:0,perfect:0,steered:false,breaks:0,scares:0};
 if(!manualMode())return;
 if(mission.type==="gate"){input.brake=mission.i===0;p.speed=mission.i===0?11:16}
 else{input.brake=true;p.speed=7}
 if(captura11())inicioCaptura11();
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
 const valid=q&&(!captura11()||scout.steered)&&q!==scout.mark&&distance(p.pos,q.pos)<=84&&angleTo(q.pos)<=studyCone();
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
function strikeCone(q){return captura11() ? .255 : q?.key==="ara"?.37:mission.i<6?.31:.26}
function strikeFault(q){
 if(!q||!eligible(q))return "Observe a presa antes de atacar.";
 const d=distance(q.pos,p.pos),dy=p.pos[1]-q.pos[1];
 if(p.grabCd>0)return "Aguarde as garras se abrirem.";
 if(d>strikeRange(q))return "Fora de alcance. Aproxime-se planando.";
 if(d<2.1)return "Passou perto demais. Dê a volta.";
 if(q.key!=="ara"&&dy<-.35)return "Você está abaixo da presa. Suba e volte.";
 if(captura11()&&!planeReady())return "Ative Planar antes de atacar.";
 const special=extraStrike(q,d,dy);if(special)return special;
 if(angleTo(q.pos)>strikeCone(q))return "Ajuste a mira antes de atacar.";
 if(q.key==="our"&&q.alert>.7)return "Espinhos erguidos. Afaste-se e volte.";
 if(q.key!=="ara"&&(isFlapping()||p.speed>(q.key==="our"?8.5:15)))return "Voo ruidoso. Toque em Planar.";
 return ""
}
function strikeOK(q){return !strikeFault(q)}
function huntFailure(q,why){
 if(captura11()&&distance(q.pos,p.pos)>strikeRange(q)){
   boteCedo11();why="Fora de alcance. Corrija a mira."
 }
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
function moverPreguica11(q,dt){q.phase+=dt*.53;q.yaw=PI+.32+.16*Math.sin(q.phase);q.pos=add(q.base,[Math.sin(q.phase)*.32,Math.sin(q.phase*1.5)*.07,-Math.sin(q.phase)*.82])}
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
 if(captura11()&&q.branch)moverPreguica11(q,dt*.55);
 else if(q.limb)runIguana(q,dt*.55,0);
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
 if(alvos9())return mission.type==="watch"?"report":progress?"land":"call";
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
 if(alvos9()){action9();if(flying())updateHud();return}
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
 const devagar=mergulho11()&&(progress===1||progress===2&&p.pos[2]<gates[1][2]+26);
 const step=dt*(devagar?.48:near&&input.brake&&!isFlapping()?.66:1);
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
   if(captura11())return d<22?5:8.2;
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
 const near11=portrait?cameraPerto11():0;
 const back=(zoom?17.6:13.8)*clamp(.97/aspect,1,1.95)*(1-.23*near11);
 const lift=back*((portrait?(zoom?.29:.34):.36)+.21*near11);
 const from=add(p.pos,add(mul(f,-back),mul(u,lift)));
 const peek=mergulho11()&&progress===1?smooth8(-214,-207,p.pos[2])*clamp(1+p.pitch/.62,0,1)*.31:0;
 const aim=add(p.pos,add(mul(f,43-21*near11),mul(u,(portrait?-4.15:0)-1.1*near11-peek*43)));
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
 if(alvos9())return destination9();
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

function start(index,practice=false,standalone=false,classic=false){
 $("gift12").hidden=true;
 clearScene8();
 expedition=classic||standalone&&!practice&&index>records.unlock;
 if(!practice&&index!==25)runNumber++;
 resetGuide();training=practice;mission={...(classic?anteriores9[index+1]:index===25?FREE:missions[clamp(index,0,24)]),legacy:classic};const r=rng(151+index*97);
 resetControls();releaseLock();guide=null;guideUntil=0;lookPitch=0;camFlash=0;
 makeWorld(609+Math.floor(index/3)*19,mission.weather,mission.fragment,mission.extra);
 initPrey(mission,r);prepareLesson();initCourse(mission);initSticks(r);if(mission.type==="defend")initIntruders(r);else intruders=[];
 p={pos:mission.type==="build"||mission.type==="defend"?add(nest,[0,14,M()===13?-57:-40]):[0,["hunt","scan","deliver"].includes(mission.type)?68:77,-280],yaw:0,pitch:0,bank:0,lastYaw:0,speed:isLesson()?4.2:18,health:mission.i===20?64:100,energy:100,food:mission.type==="survive"?44:85,wing:mission.i===20?.57:1,collisionCd:0,grabCd:0,grabAnim:0,flapAnim:0,diveAnim:0,focusId:-1};
 progress=0;time=0;score=0;carry=null;attempts=0;successful=0;collisions=0;seen.clear();particles=[];
 focus=false;focusTime=0;focusCandidate=null;currentTarget=null;camera=0;paused=false;modalKind="";state="play";
 closeModal();$("home").hidden=true;$("playui").hidden=false;$("effects").style.opacity=mission.weather==="chuva"?.6:0;
 $("chapter").textContent=training?"Treino de caça":classic?"Rota extra":expedition?"Livre · "+(index+1)+" de 25":index===25?"Exploração":"Missão "+(index+1)+" de 25";
 $("mission").textContent=mission.lesson11?mission.title:index===2?"Observe 2 preguiças":index===3?"Capture a preguiça":index===4?"Capture a iguana":mission.title;
 $("objective").textContent=mission.desc;
 input.brake=isLesson()||huntMode()||training;hitFlash=0;last=0;
 $("notice").classList.remove("visible");noticeUntil=0;
 $("playui").dataset.lesson=String(aula11());$("playui").dataset.cue11="";
 $("skill").hidden=false;$("retryLeg11").hidden=$("gesto11").hidden=true;
 write("diveText","Mergulho");
 initField();resetScout();prepararAula11();if(manualMode())write("mission",pilotGoal());syncActions();updateHud()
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
 if(run7?.wood9)for(const o of run7.wood9)if(touchesWood(o))return o.trunk?"Tronco":"Galho";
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
 openModal(win?(training?"Treino concluído":"Missão concluída"):mission.type==="free"?"Fim do voo":"Missão não concluída",`<p>${reason|| (win?mission.type==="watch"?"A fiscalização resgatou o filhote e confirmou a exploração comercial das amostras sem autorização.":mission.type==="pair"?"O casal se formou. Hora de reforçar o ninho.":"Você completou "+mission.title+".":"Tente novamente com outra trajetória.")}</p>${avancar12(win)}<div class="results"><div class="metric"><small>Pontuação</small><b>${final.toLocaleString("pt-BR")}</b></div><div class="metric"><small>${alvos9()?"Etapas":mission.type==="gate"?"Penas centrais":scanOnly()?"Animais identificados":"Precisão das garras"}</small><b>${alvos9()?progress+" / "+mission.goal:mission.type==="gate"?gateFeathers+" / "+mission.goal:scanOnly()?progress:acc===null?"—":acc+"%"}</b></div><div class="metric"><small>Tempo</small><b>${Math.floor(time/60)}m ${Math.floor(time%60)}s</b></div><div class="metric"><small>Colisões / danos</small><b>${collisions}</b></div></div>${masteryCard(win)}${expedition?"<p>Desafio livre. Seu progresso na campanha foi mantido.</p>":""}${scout.perfect?"<p>Ataques precisos · "+scout.perfect+" · +"+scout.perfect*95+" pts</p>":""}<div class="dialogactions"><button class="secondary" id="listAgain">25 fases</button><button class="secondary" id="retry">Repetir</button><button class="secondary" id="backhome">Menu</button></div>${registro9()?pagina9(M()):""}`,"result");
 $("listAgain").onclick=()=>{home();showStages()};
 if($("nextMission"))$("nextMission").onclick=()=>start(mission.i+1);
 if($("nextFree12"))$("nextFree12").onclick=()=>start(mission.i+1,false,true);
 $("retry").onclick=()=>start(mission.i,training,expedition,mission.legacy);$("backhome").onclick=home;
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
 for(const q of prey){if(!q.alive||q.extraIguana)continue;if(q.limb){runIguana(q,dt,distance(q.pos,p.pos));continue}if(q.branch){moverPreguica11(q,dt);continue}let dist=distance(p.pos,q.pos),escape=norm(sub(q.pos,p.pos));const detect=q.sp.alert*(p.speed>22?1.25:brake?.65:1);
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
 atualizarQueda11(dt,dive,prevPos);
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
 const dest=manualMode()&&state==="play"&&(trailTarget()||(carry?nest:mission.type==="gate"?gates[progress]:alvos9()||M()===13?localTarget()?.pos:null));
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
 if(cinema8.kind==="pair")return casal9(m,ratio,cinema8.t);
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
 let sky=worldWeather==="chuva"?color("9aabac"):worldWeather==="tarde"?color("e5bd91"):worldWeather==="fogo"?color(M()===18?"f6b576":"b9b8a0"):color("b8dfdc"),fog=sky,at,fov=PI/3.05;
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

  if(carry&&!carry.q){let under=add(p.pos,[0,-1.4,0]);m.tube(add(under,[-1,0,0]),add(under,[1,0,.5]),carry.resource?.thick?.27:.14,.1,C.branch,6);if(carry.resource?.material===2)drawLeaf9(m,under,right(p.yaw))}
  for(let q of prey){
   if(q!==locked&&q!==previewPrey&&distance(q.pos,p.pos)>(cpu?145:200))continue;
   if(!q.alive||q.extraIguana)continue;
   const xy=sub(q.pos,eye),z=dot(xy,norm(sub(at,eye)));
   if(z<0||!q.branch&&z<len(xy)*.42)continue;
   animal(m,q,q.pos,q.branch?2.04:q.limb?1.56:q===locked||q===previewPrey||manualMode()&&q===subject?1.55:1.18)
  }
  for(let q of intruders){if(!q.active)continue;const faked={key:"ara",sp:species.ara,yaw:q.angle+PI/2,phase:q.phase};animal(m,faked,q.pos,1.35)}
  drawCourse(m);drawTasks(m);drawSite9(m);ambiente9(m);

  if(carry||mission.type==="defend"||mission.type==="build"||mission.type==="deliver"||mission.type==="final"){
    m.ring(add(nest,[0,5,0]),forward(p.yaw,0),7,.32,C.gold,32);
    if(M()===14){
      m.ball(add(nest,[0,1,0]),[1.1,1.56,1.1],fieldInk[3],6,12);
      for(let i=-1;i<=1;i++)m.ball(add(nest,[i*1.45,4.3,0]),[.53,.53,.53],i+1<run7.shield?fieldInk[4]:fieldInk[5],4,8)
    }else if(![13,23].includes(M())){
      m.ball(add(nest,[0,.9,0]),[.72,.84,.72],C.white);m.ball(add(nest,[0,1.78,-.23]),[.6,.6,.6],C.white);
      m.tube(add(nest,[0,1.68,-.69]),add(nest,[0,1.64,-1.31]),.25,.025,C.gold,5);
      for(const d of [-1,1])m.ball(add(nest,[d*.34,1.95,-.69]),[.085,.09,.1],C.black,3,6)
    }else if(M()!==13)for(let i=0;i<progress;i++){
      const a=1.27*i,v=[Math.cos(a)*4,.45,Math.sin(a)*4];
      m.tube(add(nest,v),add(nest,[-v[0],.48+i*.19,-v[2]]),.32,.16,i%2&&M()===23?fieldInk[0]:fieldInk[4],6)
    }
  }
  for(let o of particles){m.ball(o.pos,[.2,.055,.4],C.white,2,4)}
  if(worldWeather==="fogo"&&M()!==18)for(const q of fires){for(let j=0;j<5;j++){const yy=5+j*10+Math.sin(worldTime*1.3+j)*1.5;const dx=Math.sin(worldTime*.7+j)*2+j*.85;m.ball(add(q,[dx,yy,0]),[4+j*1.8,6+j*1.5,4+j*1.8],mul(color("8c8a79"),1-j*.028),3,7)}m.tube(add(q,[0,0,0]),add(q,[Math.sin(worldTime*7)*2,10,0]),5.2,.4,color("bc6c32"),7);m.tube(add(q,[0,1,0]),add(q,[Math.cos(worldTime*9),7,0]),2.9,.12,color("eaba56"),6)}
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
 if(mission.type==="defend")for(let q of intruders)if(validIntruder(q))pin(q.pos,q.lead?"#ff825e":"#e8a48a","!");if(mission.type==="build"&&!carry)for(let s of sticks)if(goodStick(s)&&distance(s.pos,p.pos)<130)pin(s.pos,M()===13?paletaWeb9[s.material]:M()!==23||s.thick?"#ffca63":"#a9ebe0","+");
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
 if(!aula11())$("dive").hidden=!extraButtons||training;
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
 pista9();syncActions();drawRadar();updateMarkers();
}

function openModal(title,html,kind){syncMusic10();modalKind=kind;$("modalTitle").textContent=title;$("modalBody").innerHTML=html;if(!$("modal").open)$("modal").showModal();$("modal").scrollTop=0;$("close").hidden=kind==="result"}
function closeModal(){if($("modal").open)$("modal").close();syncMusic10()}
function home(){
 $("gift12").hidden=true;
 clearScene8();
 state="home";mission=missions[0];paused=false;training=false;resetGuide();resetControls();closeModal();
 $("home").hidden=false;$("playui").hidden=true;makeWorld(609,"claro",false,false);
 inicio12();
}
// Field cues never write to flight controls. Bearings use pilot coordinates.
function pilotRadar(pin){
 if(alvos9()){const d=destination9(),pair=mission.type==="pair";if(d)pin(d.pos,pair?"#ffe779":"#ffb293",pair?"P":String(progress+1));return}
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
   const v=s.pos,big=s.thick,glow=M()===13?paleta9[s.material]:M()!==23||big?honey:ice,t=big?.55:.24;
   m.tube(at(v,-1.95,-.7),at(v,2,.62),t,t*.68,umber,6);
   m.tube(at(v,-.15,.04),at(v,.68,1.55),t*.68,t*.35,glow,5);
   if(s.material===2)drawLeaf9(m,v,side);
   if(!carry&&goodStick(s)){mark(v,3.1,glow,.24);mark(v,3.48,white,.09)}
 }
}
function missionTip(nav,hint,green,k,r,pt){
 if(alvos9())return encounterHUD9(localTarget());
 if(M()===13&&!carry&&pt)return [ramo9[progress]+" · "+r+" m · "+cueDirection(pt),green?"Pegue agora!":scout.ready?"Arraste para voar até o sinal + do radar.":"Mire no "+tipo9[progress].toLowerCase()+" a menos de 11 m."];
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
 const aperture=mission.type==="watch"&&run7.charge9>0||focus&&focusTime>0,task={report:"Registrar",call:"Responder",land:"Pousar",observe:"Observar",leave:"Sair do foco",attack:"Garras",strike:"Ataque",release:"Desmarcar",level:"Nivelar",pick:"Pegar",repel:"Afastar",home:"Nivelar"};
 const icon={report:icons.track,call:"M2 9h4l6-5v16l-6-5H2zM16 8q4 4 0 8M19 5q7 7 0 14",land:icons.home,level:"M2 12h8l2 2 2-2h8M6 7h12M6 17h12",observe:"M2 12Q12 -3 22 12Q12 27 2 12M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0",leave:"M3 4h6M3 4v6M21 4h-6M21 4v6M3 20h6M3 20v-6M21 20h-6M21 20v-6M9 12h6",attack:icons.catch,strike:icons.catch,home:icons.home,release:"M5 5l14 14M19 5L5 19",repel:icons.repel,pick:icons.pick};
 write("skillText",task[k]);$("skillIcon").setAttribute("d",icon[k]);
 skill.classList.toggle("ready",green);
 skill.classList.toggle("pulse",green);
 skill.classList.toggle("busy",k==="strike"||k==="leave");
 skill.classList.toggle("pending",!green&&(k==="attack"||k==="pick"||k==="repel"));
 const meter=mission.type==="watch"?run7.charge9:clamp(focusTime/studyTime(),0,1);
 $("skillBar").hidden=!aperture;
 $("skillFill").style.width=Math.round(meter*100)+"%";
 const pt=q?.pos||dest?.pos,r=pt?(captura11()?Math.ceil:Math.round)(distance(p.pos,pt)):0;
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
 if(captura11())[nav,hint]=capturaDica11(green,k);
 else if(argolas11())[nav,hint]=instrucao11();
 escolaHUD11();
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
 const dest=localTarget(),q=scout.mark||scout.near||(captura11()?prey[0]:null);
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
   if(!scout.mark&&!carry&&!dest&&!captura11())return;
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
 const hint=!captura11()&&q&&!scout.mark&&!focusCandidate;
 if(hint&&(depth>86||time%2.9>1.05))return;
 const size=clamp(h*(q?.key==="igu"?6:4.2)*viewproj[5]*.5/Math.max(5,distance(eye,pt)),34,Math.min(155,h*.28,w*.62));
 marker.style.left=50+screen[0]*50+"%";marker.style.top=50-screen[1]*50+"%";
 marker.style.width=(hint?40:size)+"px";marker.style.height=(hint?21:Math.max(36,size*.64))+"px";
 marker.classList.toggle("rustle",!!hint);
 marker.classList.toggle("tracked",!!onTarget);marker.hidden=false;
 const label=alvos9()?(mission.type==="pair"?"Harpia":provas9[progress]):M()===13&&!carry?tipo9[progress]:trailTarget()?(M()===10?"Rastro":"Refúgio"):q?q.sp.name:carry?"Ninho":mission.type==="defend"?"Intruso":"Graveto";
 const labelX=(screen[0]+1)*w*.5,margin=Math.min(72,10+label.length*3.9);
 $("markLabel").style.translate=(clamp(labelX,margin,w-margin)-labelX)+"px 0";
 write("markLabel",label);$("markLabel").hidden=!!hint||!!q&&!scout.mark&&!captura11()||screen[1]>.35;
}
// Optional challenges are evaluated on one completed run, never combined
// across retries. A failed challenge never blocks the next mission.
function pilotGoal(){return phaseGoal()}
function challenge(){
 const t=mission.type;
 const goals=[["Termine sem sofrer danos",collisions===0&&p.health>=(mission.i===20?64:100)]];
 if(alvos9())goals.push([t==="pair"?"Acerte a resposta e o pouso de primeira":"Registre as três pistas sem errar",run7.attempt9===0]);
 else if(M()===25)goals.push(["Acerte de primeira a captura e a defesa",!scout.miss&&attempts===2&&successful===2]);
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
 if(playing&&aula11()){
   group=captura11()?1:0;step=0;
   chapters[group]={name:captura11()?"Captura":mergulho11()?"Mergulho":"Voo",pages:roteiro11(aula11())}
 }else if(playing&&manualMode()&&M()<=25){
   if(alvos9()){
     group=2;
     chapters[group]=mission.type==="pair"?{name:"Casal",pages:[
       ["pouso","Aproxime-se da forquilha","Depois da resposta, voe de frente para o galho com <b>Planar</b> ativo. A até 18 m, toque em <b>Pousar</b> quando o botão ficar verde."]
     ]}:{name:"Pistas",pages:[
       ["watch","Segure a mira","Com <b>Planar</b> ativo, mantenha a pista no centro por cerca de um segundo. Toque em <b>Registrar</b> quando ficar verde. Muito perto? Dê a volta."],
       ["watch","Três pistas em 115 segundos","Registre os ovos, o filhote e a caixa de amostras, nessa ordem. A câmera acompanha seu voo. Mantenha distância e deixe a abordagem com os fiscais."]
     ]}
   }
   const page=chapters[group].pages,kind=alvos9()?mission.type:trailTarget()?"trail":page[step][0];
   const goal=mission.type==="watch"?"A fiscalização precisa de três fotos. Voe até o número no radar e enquadre a pista a 18–60 m. Veja o próximo quadro para aprender a registrar.":mission.type==="pair"?(progress?"A outra harpia respondeu. Chegue perto e toque em Pousar a até 18 m.":"Procure o P no radar. Plane de frente para a harpia, entre 24 e 65 m. Toque em <b>Responder</b> enquanto os círculos pulsarem."):M()===25?["Registre duas espécies diferentes. Use Observar e mantenha cada animal dentro do círculo.","Capture uma presa e leve-a até o N no radar para alimentar o filhote.","Intercepte a ave que ronda o ninho. A menos de 16 m, mire nela e toque em Afastar."][run7.phase]:mission.desc;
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
  if(["anel11","mira11","garra11","queda11","sair11"].includes(code))return quadro11(code,bird,action);
  const animal=guided&&mission.species==="igu"?lizard:sloth;
  const track=animal+box(100,14,125,82,code==="lock"?"#ffe376":"#c1ff83");
  switch(code){
   case "find":return '<g transform="translate(138 19) scale(.54)">'+animal+'</g>'+bird(113,98,.85)+action("Buscar",206);
   case "lock":return track+bird(103,140,.68)+action("Seguir",206);
   case "catch":return track+bird(108,129,.86)+action("Capturar",192,111,true,112);
   case "pair":case "pouso":return vinheta9(12).replace("<svg ",'<svg width="320" height="180" ')+action(code==="pouso"||progress?"Pousar":"Responder",196,120,true,112);
   case "watch":return vinheta9(22).replace("<svg ",'<svg width="320" height="180" ')+iris+action("Registrar",208,120,true,103);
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
   if(playing){last=0;paused=false;syncMusic10()}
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
   $("gfHunt").onclick=()=>{leave();start(3,true)};
   $("gfFly").onclick=()=>{leave();trainFlight()};
 }
 chapters.forEach((c,i)=>$("gfTab"+i).onclick=()=>{group=i;step=0;paint()});
 $("gfBack").onclick=()=>{if(step){step--;paint()}else leave()};
 paint();
}



function showStages(){
 const glyphs={
   pair:"M12 21 3 12C-2 4 7 0 12 7C18 0 26 5 21 12Z",watch:icons.track,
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
   return `<button data-stage="${i}" class="stage ${current?"current":""}" data-kind="${m.type}"><span class="emblem"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[m.type]}"/></svg></span><span class="brief"><span class="overline">${String(i+1).padStart(2,"0")} · ${status}${pts?" · "+pts+" pts":""}</span><b>${m.title}</b><span class="rule">${m.short||m.desc}</span></span></button>`
 };
 openModal("25 fases",`<div id="selection"><p>Escolha qualquer fase para jogar. Para salvar o progresso, siga a campanha em ordem.</p>${faixas12()}<div class="stagegrid">${missions.map(row).join("")}</div><div class="extras9"><h3>Rotas extras</h3><p>Quatro desafios da versão anterior em voo livre.</p><button class="secondary" id="old2">Entre as embaúbas</button><button class="secondary" id="old3">Olhos de caçadora</button><button class="secondary" id="old12">Invasores do território</button><button class="secondary" id="old22">Novas copas</button></div></div>`,"stages");
 $("modal").scrollTop=0;
 $("old2").onclick=()=>start(1,false,true,true);$("old3").onclick=()=>start(2,false,true,true);
 $("old12").onclick=()=>start(11,false,true,true);$("old22").onclick=()=>start(21,false,true,true);
 atalhos12()
}

function showRanking(){let list=Object.entries(records.scores).sort((a,b)=>b[1]-a[1]);openModal("Seus recordes",`<p>Melhores resultados neste navegador, por missão. ${records.free?"Voo livre: "+records.free+" pontos.":""}</p>${list.length?list.map(([i,v])=>`<div class="rankingrow"><span>${missions[i]?.title||i}</span><b>${v.toLocaleString("pt-BR")} pts</b></div>`).join(""):"<p>Nenhuma missão concluída ainda.</p>"}`,"ranking")}
function pause(){
 if(!flying())return;
 paused=true;const wasBraking=input.brake;resetControls();input.brake=wasBraking;lookPitch=p.pitch;
 openModal("Voo pausado",`<p><b>${flightSchool?"Treino de voo":mission.title}</b> · ${score} pontos</p><p>${flightSchool||training?$("nextStep").textContent:mission.desc}</p>${masteryCard(false)}
 <div id="panel10" role="group" aria-label="Áudio do jogo">
   <div class="mix10"><button id="musicPause">Música</button><button id="audioPause">Efeitos</button></div>
   <label for="volume10"><span>Vigília nas copas <small id="songTime10"></small></span><output id="volumeValue10" for="volume10"></output></label>
   <input id="volume10" type="range" min="5" max="100" step="5" aria-label="Volume da música">
 </div>
 <div class="dialogactions"><button id="resume" class="primary">Continuar voo</button><button id="reset" class="secondary">Reiniciar</button><button id="instructions" class="secondary">Guia ilustrado</button><button id="moreBtns" class="secondary" ${training||flightSchool||aula11()?"hidden":""}>${extraButtons?"Menos botões":"Mais botões"}</button><button id="detailPause" class="secondary" ${training||flightSchool?"hidden":""}>Cenas de caça</button><button id="exit" class="secondary">Menu</button></div>${registro9()?pagina9(M()):""}`,"pause");
 $("resume").onclick=()=>{paused=false;closeModal();last=0};$("reset").onclick=()=>flightSchool?trainFlight():start(mission.i,training,expedition,mission.legacy);$("instructions").onclick=showHelp;$("exit").onclick=home;
 $("moreBtns").onclick=()=>{extraButtons=!extraButtons;syncActions();$("moreBtns").textContent=extraButtons?"Menos botões":"Mais botões"};
 $("detailPause").onclick=()=>{showHunt8();
   $("huntPlay").textContent="Continuar voo";$("huntPlay").onclick=()=>{closeModal();paused=false;syncMusic10();last=0};
   $("huntCampaign").textContent="Voltar à pausa";$("huntCampaign").onclick=()=>{paused=false;pause()};
   $("samplePlay").hidden=true;$("samplePrey").hidden=true;$("h8demo").hidden=true
 };
 soundPanel10();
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
// One score for the full campaign. Let the HTML player stream and loop the
// track. Web Audio changes the mix without touching the game's effects bus.
const prefKey10="senhora-copas-audio";
let musicOn10=true,musicVolume10=.55,musicReady10=false;
let track10=null,gain10=null,level10=-1,pending10=0,failed10=false,unloaded10=false;
try{
 const pref=JSON.parse(localStorage.getItem(prefKey10)||"{}");
 musicOn10=pref.music!==false;
 soundOn=pref.fx===true;
 if(Number.isFinite(pref.volume))musicVolume10=clamp(pref.volume,.05,1)
}catch{}
function saveAudio10(){
 try{localStorage.setItem(prefKey10,JSON.stringify({music:musicOn10,volume:musicVolume10,fx:soundOn}))}catch{}
}
function audioLabels10(){
 const on=musicOn10&&!failed10;
 const label=failed10?"Tentar música":on?"Música ligada":"Música desligada";
 $("musicHome").setAttribute("aria-pressed",String(on));
 $("musicHome").title="Vigília nas copas · "+(on?"Desligar música":"Ligar música");
 write("musicText10",label);
 const desc=soundOn?"Desativar efeitos":"Ativar efeitos";
 $("sound").title=desc;$("sound").setAttribute("aria-label",desc);setActive("sound",soundOn);
 if($("musicPause")){
   $("musicPause").textContent=label;
   $("musicPause").setAttribute("aria-pressed",String(on));
   $("audioPause").textContent=soundOn?"Efeitos ligados":"Efeitos desligados";
   $("audioPause").setAttribute("aria-pressed",String(soundOn));
   $("volume10").value=String(Math.round(musicVolume10*100));
   $("volume10").disabled=!on;
   write("volumeValue10",Math.round(musicVolume10*100)+"%")
 }
}
function setLevel10(v){
 if(!track10||v===level10)return;
 level10=v;
 if(gain10){
   const g=gain10.gain,t=audio.currentTime;
   g.cancelScheduledValues(t);
   g.setTargetAtTime(v,t,.14)
 }else track10.volume=v
}
function musicError10(){
 failed10=true;pending10=0;
 if(track10)track10.pause();
 audioLabels10()
}
function createTrack10(){
 const player=new Audio();
 player.loop=true;
 player.preload="auto";
 player.addEventListener("error",musicError10);
 // Routing through a GainNode also supports devices with fixed media volume.
 try{
   const Ctx=window.AudioContext||window.webkitAudioContext;
   if(Ctx){
     audio=audio||new Ctx();
     if(audio.createMediaElementSource){
       const g=audio.createGain();
       g.gain.value=0;g.connect(audio.destination);
       audio.createMediaElementSource(player).connect(g);
       gain10=g
     }
   }
 }catch{}
 player.src="vigilia.mp3";
 return player
}
function shouldPlay10(){
 return musicOn10&&musicReady10&&!failed10&&!unloaded10&&!document.hidden&&
   (cinema8?!cinema8.hold:state==="play"&&!paused)
}
function syncMusic10(){
 if(!shouldPlay10()){
   if(track10&&(pending10||!track10.paused)){
     pending10=0;track10.pause()
   }
   return
 }
 try{
   if(!track10)track10=createTrack10();
   // Lower the score for wing, prey and nest sounds. Let it rise on approach.
   const dramatic=mission.weather==="fogo"||mission.type==="watch"||attack||scout?.mark;
   const mix=cinema8 ? .48 : dramatic ? 1 : .82;
   setLevel10(musicVolume10*mix);
   if(pending10||!track10.paused)return;
   const mark={};pending10=mark;
   const started=track10.play();
   const done=()=>{if(pending10===mark)pending10=0};
   const rejected=err=>{
     if(pending10!==mark)return;
     pending10=0;
     if(err?.name==="NotAllowedError"||err?.name==="AbortError")musicReady10=false;
     else musicError10()
   };
   if(started?.then)started.then(done,rejected);else done()
 }catch{musicError10()}
}
function gesture10(e){
 if(document.hidden||e?.repeat||e?.isTrusted===false)return;
 musicReady10=true;
 syncMusic10();
 if((musicOn10||soundOn)&&audio&&(audio.state==="suspended"||audio.state==="interrupted")){
   try{audio.resume()?.catch?.(()=>{})}catch{}
 }
}
function toggleMusic10(){
 if(failed10){
   failed10=false;musicOn10=true;
   if(track10)track10.load()
 }else musicOn10=!musicOn10;
 saveAudio10();audioLabels10();syncMusic10()
}
function soundPanel10(){
 const elapsed=Math.floor(track10?.currentTime||0);
 write("songTime10",elapsed?"· "+Math.floor(elapsed/60)+":"+String(elapsed%60).padStart(2,"0"):"");
 $("musicPause").onclick=toggleMusic10;
 $("audioPause").onclick=toggleSound;
 $("volume10").oninput=e=>{
   musicVolume10=clamp(Number(e.target.value)/100,.05,1);
   write("volumeValue10",Math.round(musicVolume10*100)+"%");
   saveAudio10();syncMusic10()
 };
 audioLabels10()
}
$("musicHome").onclick=toggleMusic10;
audioLabels10();
for(const event of ["pointerdown","pointerup","keydown","click"])
 document.addEventListener(event,gesture10,true);
// In a click handler the player can be mounted after capture (e.g. Start).
document.addEventListener("click",gesture10);
document.addEventListener("visibilitychange",syncMusic10);
window.addEventListener("pagehide",()=>{unloaded10=true;syncMusic10()});
window.addEventListener("pageshow",()=>{unloaded10=false;syncMusic10()});


function toggleSound(){
 soundOn=!soundOn;saveAudio10();audioLabels10();tone(420,.12)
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
inicio12();
$("gift12").onclick=entrar12;
$("play").onclick=()=>start(records.unlock);$("training").onclick=menuEscola11;$("retryLeg11").onclick=voltarTrecho11;
$("stages").onclick=showStages;$("free").onclick=()=>start(25);$("ranking").onclick=showRanking;$("help").onclick=showHelp;
$("close").onclick=()=>{closeModal();if(state==="play")paused=false;syncMusic10()};
$("modal").addEventListener("cancel",e=>{if(modalKind==="result"){e.preventDefault();return}if(state==="play")paused=false;syncMusic10()});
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
 if(e.code==="KeyM"&&!e.repeat){toggleMusic10();return}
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
 syncMusic10();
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
 else{makeWorld(609,"claro",false,false);if(location.hash==="#predacao")showHunt8();else if(location.hash==="#fases")showStages();else if(location.hash==="#ciclo"||location.hash==="#diario")diario9(location.hash==="#diario");else if(location.hash==="#guia")showHelp()}
 if(state!=="home"||$("modal").open)$("gift12").hidden=true;
 try{
   const url=new URL(location.href);
   const versionTag=/^#(?:v(?:er(?:s[aã]o|sion)?)?[-_]?\d+|vers[aã]o.*)$/i.test(decodeURIComponent(url.hash));
   const routeTag=/^#(?:ciclo|diario|fases|guia|treino|iguana|campanha|aneis|voo|predacao|fase-[0-9]+)$/.test(url.hash);
   if(url.searchParams.has("v")||url.searchParams.has("versao")||versionTag||routeTag){
     url.searchParams.delete("v");url.searchParams.delete("versao");
     if(versionTag||routeTag)url.hash="";
     history.replaceState(history.state,"",url.pathname+url.search+url.hash)
   }
 }catch{}
 requestAnimationFrame(loop)}catch(e){console.error(e);$("gift12").hidden=true;$("play").disabled=true;$("free").disabled=true;$("stages").disabled=true;$("home").style.background="#f4f7e9";$("home").querySelector("p").textContent="Não foi possível iniciar o motor 3D. Tente abrir a página em um navegador com WebGL habilitado."}
