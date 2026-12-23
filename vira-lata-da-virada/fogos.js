/* Fogos visuais multicoloridos: círculos concêntricos, rastros e centelhas.
   A geometria é determinística para não piscar de quadro a quadro. */
const Fogos=(()=>{
'use strict'
const {sin,cos,PI,min,max,abs}=Math
const colors=['#ff3866','#ff9c36','#ffe648','#70ff82','#29eaff','#4886ff','#c477ff','#ff66d8','#fff4cf']
const duration=1.8
const clamp=(x)=>max(0,min(1,x))
const smooth=p=>1-(1-p)**3.65
function draw(g,x,y,age,radius,seed=0,detail=1){
 if(age<0||age>=duration||radius<=0)return
 const p=age/duration,fade=(1-p)**.82
 const count=detail===0?18:detail===2?64:36
 const rot=seed*1.618
 const size=max(1.1,min(4.4,radius*.037))*(detail===0?.82:1)
 g.save()
 // Brilho localizado, sem clarão de tela inteira.
 if(p<.21){
   const r=max(2,radius*(.065+p*.71)),glow=g.createRadialGradient(x,y,0,x,y,r)
   glow.addColorStop(0,'#fffbef');glow.addColorStop(.36,'#ffdb8777');glow.addColorStop(1,'#ffcf4800')
   g.globalAlpha=.83*(1-p/.21);g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<count;i++){
   const inner=i%4===0,angle=i*2.399963+rot
   const scale=(inner?.57:.9)+.13*sin(i*4.19+rot)
   const c=colors[(i+Math.floor(abs(seed)*3))%colors.length]
   // Cada raio tem uma cabeça brilhante e um caminho colorido que se apaga.
   const travel=radius*scale*smooth(p),tail=clamp(p-(inner?.13:.19))
   const headX=x+cos(angle)*travel,headY=y+sin(angle)*travel+radius*.26*p*p
   const tailX=x+cos(angle)*radius*scale*smooth(tail),tailY=y+sin(angle)*radius*scale*smooth(tail)+radius*.26*tail*tail
   g.lineCap='round';g.strokeStyle=c
   g.beginPath();g.moveTo(tailX,tailY);g.lineTo(headX,headY)
   g.globalAlpha=fade*.26;g.lineWidth=size*2.35;g.stroke()
   g.globalAlpha=fade*.94;g.lineWidth=max(.75,size*.72);g.stroke()
   g.globalAlpha=fade;g.fillStyle=c
   g.beginPath();g.arc(headX,headY,size*.67,0,PI*2);g.fill()
   g.globalAlpha=fade*.79;g.fillStyle='#fff8e4';g.fillRect(headX-size*.23,headY-size*.23,size*.46,size*.46)
   for(let j=2;j>=0;j--){
     const a=clamp(p-j*.043),travel=radius*scale*smooth(a)
     const xx=x+cos(angle)*travel
     const yy=y+sin(angle)*travel+radius*.26*a*a
     const s=size*(j===0?1.08:j===1?.72:.45)*(1-p*.55)
     g.globalAlpha=fade*(j===0?.97:j===1?.63:.36)
     g.fillStyle=c;g.fillRect(xx-s/2,yy-s/2,s,s)
     if(j===0&&i%4===1){
       g.globalAlpha=fade*.60;g.fillStyle='#fff8eb'
       g.fillRect(xx-s*.23,yy-s*.23,s*.46,s*.46)
     }
   }
 }
 // Segunda coroa: pontos finos se abrem atrás dos rastros principais.
 if(detail!==0&&p>.14){
   const q=clamp((p-.14)/.86),n=detail===2?25:13
   for(let i=0;i<n;i++){
     const a=i*2*PI/n+rot+.33,r=radius*.65*smooth(q)
     const xx=x+cos(a)*r,yy=y+sin(a)*r+radius*.15*q*q
     g.globalAlpha=(1-q)*.83;g.fillStyle=colors[(i*2+3)%colors.length]
     g.fillRect(xx,yy,max(.8,size*.65),max(.8,size*.65))
   }
 }
 g.restore()
}
return {draw,duration,colors}
})()
if(typeof module!=='undefined')module.exports=Fogos
