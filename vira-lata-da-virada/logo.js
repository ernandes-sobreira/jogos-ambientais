// Hand-lettered, stepped two-tier arcade marquee. Draw at integer pixels.
window.marquee = function(canvas) {
const glyph={
 V:['11110001111','11110001111','11110001111','11110001111','11110001111','11110001111','11110001111','11110001111','01111011110','01111011110','00111111100','00111111100','00011111000'],
 I:Array(13).fill('1111'),
 R:['1111111110','1111111111','1111111111','1111001111','1111001111','1111001111','1111111110','1111111100','1111111110','1111001111','1111001111','1111001111','1111001111'],
 A:['0011111100','0111111110','1111111111','1111001111','1111001111','1111001111','1111001111','1111111111','1111111111','1111111111','1111001111','1111001111','1111001111'],
 '-':Array(5).fill('000000').concat(['111111','111111','111111']),
 L:Array(10).fill('1111').concat(['11111111','11111111','11111111']),
 T:['1111111111','1111111111','1111111111',...Array(10).fill('0001111000')],
 D:['1111111100','1111111110','1111111111','1111001111','1111001111','1111001111','1111001111','1111001111','1111001111','1111001111','1111111111','1111111110','1111111100'],
 ' ':['000']
}
const cv=document.createElement('canvas');cv.width=246;cv.height=82
const ctx=cv.getContext('2d')
function layer(str,start,inks){
 let width=0
 for (const c of str)width+=2*Math.max(...glyph[c].map(l=>l.length))+3
 const pixels=[],inside=new Set()
 let dx=Math.round((cv.width-width)/2)
 for(const c of str) {
  const ch=glyph[c]
  ch.forEach((l,y)=>Array.from(l).forEach((dot,x)=>{
    if(dot=='1')for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      let a=dx+x*2+i+Math.floor((26-y*2-j)/7), b=y*2+j
      let yy=start+b+Math.round(((a-123)/49)**2)
      pixels.push([a,yy,b]);inside.add(a+yy*250)
    }
  }))
  dx+=Math.max(...ch.map(l=>l.length))*2+3
 }
 const ink=(c,s,o)=>{ctx.fillStyle=c;for (const [a,b] of pixels)ctx.fillRect(a-s,b+o-s,1+s*2,1+s*2)}
 ink('#160c37',5,6);ink('#160c37',5,2);ink('#160c37',4,0);
 ink('#5e2053',2,6);ink('#a72c43',2,4);ink('#2a103b',2,1);ink('#2a103b',2,0)
 for(const [a,b,d] of pixels){
   let color=d>22?inks[3]:d>17?inks[2]:d>11?inks[1]:inks[0]
   if(!inside.has(a+250*(b-1)))color=inks[4]
   else if(!inside.has(a+250*(b+1)))color=inks[5]
   else if(!inside.has((a-1)+250*b))color=inks[4]
   else if(!inside.has((a+1)+250*b))color=inks[2]
   ctx.fillStyle=color;ctx.fillRect(a,b,1,1)
 }
}
layer('VIRA-LATA',5,['#fffee8','#fff4ca','#ffde90','#ffb05d','#ffffff','#fa8148'])
layer('DA VIRADA',37,['#ffec4d','#ffce20','#ff9f16','#ff7b12','#fffbad','#f6531a'])
function spark(x,y,c){
 for (let i=0;i<2;i++){
 ctx.fillStyle=i?'#fffbd4':c
 const a=i?1:2,h=i?4:7
 ctx.fillRect(x-a,y-h,2*a,2*h)
 ctx.fillRect(x-h,y-a,2*h,2*a)
 ctx.fillRect(x-2*a,y-2*a,a*4,a*4)
 }}
spark(18,37,'#ffb116');spark(230,39,'#ffbb16')
canvas.width=cv.width;canvas.height=cv.height
canvas.getContext('2d').drawImage(cv,0,0)
}
