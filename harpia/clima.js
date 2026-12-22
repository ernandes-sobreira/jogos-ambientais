/* Atmospheric layers. All coordinates are CSS pixels, simulation time is in seconds. */
(() => {
  'use strict';
  const {sin,cos,abs,min,max,floor,ceil,PI}=Math;
  const unit=v=>min(1,max(0,v)), smooth=v=>v*v*(3-2*v), wrap=(v,n)=>v-n*floor(v/n);
  let seed=92711;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const motes=Array.from({length:512},()=>({x:rand(),y:rand(),depth:rand(),rate:rand(),ph:rand()*2*PI}));
  let last=-1,drift=0,force=0;
  function track(t,v){
    const dt=last<0||last>t?0:min(.2,t-last);
    if(last>t||last<0){drift=0;force=v}
    force+=(v-force)*(1-Math.exp(-dt*7));drift+=force*dt;
    last=t;
  }
  function fill(color,alpha,x=0,y=0,width=w,height=h){
    if(alpha<.001)return;
    ctx.globalAlpha=unit(alpha);ctx.fillStyle=color;ctx.fillRect(x,y,width,height);
  }
  function sky(a,b,c,alpha){
    let g=ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0,a);g.addColorStop(.54,b);g.addColorStop(1,c);fill(g,alpha);
  }
  // Radial fields use local coordinates to keep their falloff correct on narrow displays.
  function glow(x,y,rx,ry,c1,c2,alpha){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,c1);grad.addColorStop(.46,c2);grad.addColorStop(1,'rgba(0,0,0,0)');
    fill(grad,alpha,-1,-1,2,2);ctx.restore();
  }
  function sunlight(a,t,warm,dry){
    const origin=warm?.94:.73, sx=w*origin-Math.min(1,cam.x/5500)*.14*w;
    const c=warm?'#ffbb6a':dry?'#ffe8af':'#fffbd0';
    if(warm)sky('#ef984f','#e39b556e','#35243e',a*.44);
    if(dry)sky('#ffedc7','#ebc48785','#87552855',a*.28);
    glow(sx,h*.03,w*.55,h*.68,c,'#ffe5a452',a*(warm?.54:.35));
    ctx.save();
    ctx.transform(1,0,-.37+.015*sin(t*.46),1,0,0);
    const columns=warm?6:4;
    for(let j=0;j<columns;j++){
      const v=motes[j],length=h*(.39+.35*v.depth);
      let mid=sx+(v.x-.48)*w*.76+sin(t*.34+j*4)*7;
      const r=(.016+.03*v.rate)*min(920,max(420,w));
      const g=ctx.createLinearGradient(mid-r,0,mid+r,0);
      g.addColorStop(0,'#fffcdf00');g.addColorStop(.37,c);g.addColorStop(.53,c);g.addColorStop(1,'#ffefd900');
      // Gradually dissipating shafts filtering through layers of foliage.
      for(let k=0;k<7;k++)fill(g,a*(warm?.13:.082)*(1-k/7),mid-r,k*length/7,r*2,length/7+.6);
    }
    ctx.restore();
  }
  function dust(a,t,ash,dry){
    const density=min(100,ceil(w*h/12800)+12);
    for(let j=0;j<density;j++){
      const m=motes[j+120],d=.36+.64*m.depth;
      const x=wrap(m.x*w+sin(t*.9+m.ph)*9+(t*(dry?26:9)+drift*115-cam.x*cam.s*.22)*d,w+12)-6;
      const y=wrap(m.y*h+(t*(ash?-62:6)*(.4+m.rate)-cam.y*cam.s*.29)*d+4*cos(t+m.ph),h+12)-6;
      const sz=(ash?1.8:1.25)*d,glow=.5+.42*sin(t*(ash?3:1.7)+m.ph);
      const hot=ash&&j%3===0;
      if(hot)fill('#ff6008',a*glow*.37,x-1.3,y-1,sz+3,sz*2+2);
      fill(hot?'#ffe381':ash?'#e3ded0':'#fff1bd',a*glow*(hot?1:.66),x,y,sz,sz*(hot?2.35:1.1));
    }
  }
  function drops(a,t,distant){
    const n=min(360,ceil(w*h/(distant?2100:3400))+17),height=h+100;
    const driftRate=(.13*t+drift*.74),slant=.13+force*.74;
    const zoom=.85+min(1,w/960)*.22;
    for(let i=0;i<3;i++){
      const speed=zoom*(distant?355+102*i:670+191*i),len=zoom*(distant?13+4*i:17+8*i);
      ctx.beginPath();
      for(let j=i;j<n;j+=3){
        const m=motes[(j+(distant?0:271))%512],v=(.77+.43*m.rate);
        const x=wrap(m.x*w+v*speed*driftRate-cam.x*cam.s*(distant?.1:.27),w+100)-50;
        const y=wrap(m.y*h+t*speed*v-cam.y*cam.s*(distant?.14:.31),height)-50;
        ctx.moveTo(x,y);ctx.lineTo(x+slant*len*v,y+len*v);
      }
      ctx.globalAlpha=a*(distant?.13:.24-i*.04);ctx.strokeStyle='#e2f5ff';ctx.lineWidth=(distant?.66:.96)+.23*i;ctx.stroke();
    }
  }
  function leaves(a,t){
    const velocity=abs(force),count=min(43,16+floor((w*h)/22000));
    for(let j=0;j<count;j++){
      let m=motes[j+70],d=.42+.68*m.depth,phase=t*(2+2.5*m.rate)+m.ph;
      const x=wrap(w*m.x+(drift*470-cam.x*cam.s*.32)*d+sin(phase)*11,w+64)-32;
      const y=wrap(m.y*h+(t*49*(.7+m.rate)-cam.y*cam.s*.24)*d+14*cos(phase),h+36)-18;
      const L=(5+6*m.rate)*d;
      ctx.save();ctx.globalAlpha=a*(.39+.41*velocity)*(.55+.4*d);ctx.translate(x,y);
      ctx.rotate(Math.atan2(.33+.40*sin(phase),force*2)+.65*sin(phase*1.33));
      ctx.scale(L,L*(.38+.24*sin(phase*1.75)));
      ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.48,-.72,.12,-1,1,.06);
      ctx.bezierCurveTo(.28,.69,-.43,.73,-1,0);
      ctx.fillStyle=j%3===0?'#cc8f31':j%3===1?'#597c28':'#8ba740';ctx.fill();
      ctx.beginPath();ctx.moveTo(-1,0);ctx.quadraticCurveTo(-.21,-1.3,1,.06);
      ctx.fillStyle='#fff58068';ctx.fill();ctx.restore();
    }
    if(velocity>.25){
      ctx.strokeStyle='#fffff1';ctx.globalAlpha=a*velocity*.29;ctx.lineWidth=1.14;
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const m=motes[i+313],length=(38+53*m.depth)*force;
        const x=wrap(m.x*w+drift*(680+190*m.rate),w+200)-100;
        const y=wrap(h*m.y+18*sin(t*1.3+m.ph)+8*t,h);
        ctx.moveTo(x,y);ctx.quadraticCurveTo(x+length*.55,y+7*sin(m.ph+t),x+length,y+5);
      }
      ctx.stroke();
    }
  }
  function back(kind='clear',intensity=1,wind=0){
    if(!(w>0&&h>0))return;
    const a=unit(intensity),t=clock;
    track(t,min(1,max(-1,wind)));
    if(!a)return;
    ctx.save();
    if(kind==='rain'||kind==='storm'){
      sky('#14273a','#557686','#253b49',a*(kind==='storm'?.64:.46));
      glow(w*(.39+.24*sin(t*.21)),h*.47,w*.75,h*.38,'#e3f3ff','#b2caef65',a*.27);
      drops(a,t,true);
    }else if(kind==='fire'){
      sky('#3b292d','#b0673a','#ea5a21',a*.68);
      for(let j=0;j<4;j++){
        const x=wrap(w*(.34*j+.044*t),1.5*w)-.25*w;
        const y=h*(.32+.13*sin(j*2+t*.72));
        glow(x,y,w*.57,h*.41,'#302425','#41363785',.6*a);
      }
      glow(w*.51,h*.96,w*.78,h*(.55+.04*sin(t*6)),'#ffb22b','#fa5a11b5',a*.82);
    }else if(kind==='wind'){
      sky('#727e8b','#b9e0de6b','#425e56',a*.28);
    }else sunlight(a,t,kind==='dusk',kind==='cut');
    ctx.restore();
  }
  function front(kind='clear',intensity=1,wind=0){
    if(!(w>0&&h>0))return;
    const a=unit(intensity),t=clock;
    track(t,min(1,max(-1,wind)));
    window.MataSom?.weather?.(kind,a,wind,t);
    if(!a)return;
    ctx.save();
    if(kind==='rain'||kind==='storm'){
      fill('#142d48',a*(kind==='storm'?.2:.118));
      drops(a,t,false);
      // One slow, soft light pulse per storm cycle. No hard flashes.
      if(kind==='storm'){
        const q=wrap(t+6.9,11.4);
        if(q<1.4){
          const pulse=sin(q*PI/1.4);
          glow(.31*w,-.04*h,w*1.27,h*1.28,'#edffff','#b9d9fb9c',a*.43*pulse*pulse);
        }
        leaves(a*.73,t);
      }
    }else if(kind==='wind')leaves(a,t);
    else if(kind==='fire'){
      sky('#451a0f5c','#b13b0e16','#fd530e6d',a*.54);
      dust(a,t,true,false);
    }else{
      if(kind==='dusk')sky('#ffbb6840','#ff944a1a','#301f5370',a*.67);
      dust(a,t,false,kind==='cut');
    }
    ctx.restore();
  }
  // A 1.6 s loop of advected, periodic turbulence. Build each small frame on first use.
  // The same frame can light several segments with no per-pixel work on later passes.
  const texture=new Uint8Array(128*128);
  for(let i=0;i<texture.length;i++)texture[i]=floor(rand()*256);
  function noise(x,y,mask){
    const u=floor(x),v=floor(y),X=u&127,Y=(v&mask)*128,N=((v+1)&mask)*128,R=(X+1)&127;
    const s=smooth(x-u),t=smooth(y-v);
    const a=texture[Y+X]*(1-s)+s*texture[Y+R],b=texture[N+X]*(1-s)+s*texture[N+R];
    return (a+(b-a)*t)/255;
  }
  const frames=[],fw=108,fh=144,fc=40;
  function frame(i){
    if(frames[i])return frames[i];
    const c=document.createElement('canvas');c.width=fw;c.height=fh;
    const g=c.getContext('2d'),pixels=g.createImageData?.(fw,fh);
    if(!pixels?.data)return null;
    const d=pixels.data,f=i/fc,swirl=sin(PI*2*f);
    for(let j=0,k=0;j<fh;j++){
      const z=1-j/(fh-1),motion=4*f-z*3.3;
      // Alternating tongues follow rising parcels to the top of the damage area.
      const center=.32+.09*sin(4*z-2*PI*f)+.039*sin(10*z-4*PI*f)+.022*cos(19*z-6*PI*f);
      const side=.7+.11*cos(6*z-4*PI*f)+.044*sin(12*z-6*PI*f)+.021*cos(15*z-8*PI*f);
      const lift=sin(4*PI*f-z*3);
      for(let ix=0;ix<fw;ix++,k+=4){
        const x=ix/(fw-1);
        const curve=(noise(x*3+9,motion-.55,3)-.5)*(.05+z*.43)+.026*z*swirl;
        const u=x+curve;
        const a=noise(u*6+13,motion*.85+.6*f,3),b=noise(u*14+28,motion*2,7);
        const c=noise(u*31+78,motion*4,15),q=noise(u*56+123,motion*8,31);
        const plume=(a-.5)*.76+(b-.5)*.42+(c-.5)*.24+(q-.5)*.13;
        const rim=abs(2*x-1);
        const core=.75-.45*z+.50*plume,fall=2+4.5*z*z*z;
        const tongueA=core-.15*z*z*(1+lift)-abs(x-center-.07*(b-.5))*fall;
        const tongueB=core-.15*z*z*(1-lift)-abs(x-side-.06*(c-.5))*fall;
        const heat=max(tongueA,tongueB,1-z*1.24+plume-.16*rim*rim-.13*rim**8);
        if(heat<.07)continue;
        const brightness=unit((heat-.07)*1.09);
        const lum=unit((brightness-.17)*1.28);
        d[k]=min(255,130+brightness*657);
        d[k+1]=min(255,38+lum*292);
        d[k+2]=min(236,12+193*lum*lum*lum);
        d[k+3]=255*unit(brightness*5.4)*unit((1-rim)*12)*unit((1-z)*17);
      }
    }
    g.putImageData(pixels,0,0);return frames[i]=c;
  }
  function fire(x,y,width,height,t=clock){
    if(!(width>0&&height>0)||x+width<0||x-width>w||y<0||y-height*1.7>h)return;
    ctx.save();
    const glowSize=width*(1+.04*cos(t*7.3));
    glow(x,y-height*.41,glowSize,height*1.02,'#ffbc25','#ff671867',.72);
    for(let i=0;i<4;i++){
      const m=motes[160+i],q=wrap(t*.48+m.y,1);
      const sx=x+(m.x-.5)*width*.86+sin(q*4+m.ph)*height*.11;
      const sy=y-height*(q*1.04+.4);
      const size=width*(.32+.25*q);
      glow(sx,sy,size,size*.81,'#382823','#4d332794',.49*sin(PI*q));
    }
    const segments=min(5,max(1,ceil(width/(height*1.16))));
    const seg=width/segments,extra=segments>1?seg*.21:0;
    const index=floor(wrap(t*25,fc));
    for(let i=0;i<segments;i++){
      const surface=frame((index+i*11)%fc);
      const left=x-width*.5+i*seg-(i>0?extra:0),right=x-width*.5+(i+1)*seg+(i<segments-1?extra:0);
      if(surface){
        ctx.globalAlpha=1;
        ctx.drawImage(surface,left,y-height,right-left,height);
      }else{
        const g=ctx.createLinearGradient(0,y,0,y-height);
        g.addColorStop(0,'#ffef8c');g.addColorStop(.53,'#fc671a');g.addColorStop(1,'#eb320000');
        fill(g,1,left,y-height,right-left,height);
      }
    }
    // Bright cinders are swept sideways faster as the plume loses buoyancy.
    const count=min(50,ceil(width/6)+6);
    for(let i=0;i<count;i++){
      const m=motes[i+234],age=wrap(t*(.44+m.rate*.65)+m.y,1);
      const xx=x+width*(.83*(m.x-.5)+.13*age*sin(age*7+m.ph));
      const yy=y-height*(.29+age*(.66+.51*m.depth));
      const radius=.7+1.3*m.depth;
      const k=sin(age*PI);
      fill('#fe510b',k*.35,xx-radius,yy-radius,radius*3,4.5*radius);
      fill('#ffdd7b',k,xx,yy,radius,radius*2.5);
    }
    ctx.restore();
  }
  function impact(t){
    if(!(t>0))return;
    ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(w*.5,h*.5);
    const gradient=ctx.createRadialGradient(0,0,.24,0,0,1.36);
    gradient.addColorStop(0,'#fc422000');gradient.addColorStop(.48,'#f3371420');
    gradient.addColorStop(.78,'#d52106a6');gradient.addColorStop(1,'#760c00e6');
    fill(gradient,unit(t),-1,-1,2,2);ctx.restore();
  }
  window.Clima=Object.freeze({back,front,fire,impact});
})();
