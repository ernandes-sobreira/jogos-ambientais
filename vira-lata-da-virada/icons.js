// Tiny icon atlas, common to the menus, HUD and world.
window.Icons=(()=>{
const colors={X:'#1a1134',K:'#40204c',W:'#fffdeb',B:'#7bd2fc',G:'#585d9b',U:'#2e325d',Y:'#ffe038',H:'#fff59a',O:'#ff940e',D:'#bc4d1e',R:'#fc3649',r:'#b30d40',P:'#ff9891',T:'#8cfde2',M:'#47d899'}
const art={
 luva:['....XXXXXXXX..','...XPPPRRRRRX.','..XPWWPRRRRRRX','..XPPRRRRRRRRX','.XXRRRRRRRRRRX','XPPXRRRRRRRRrX','XPRRXRRRRRRrrX','XRRRXRRRRRrrrX','XrRRRRRRRrrrX.','.XrrRRRRrrrX..','..XXXXXXXXXX..','..XWWWYYWWWX..','..XBBBYYBBBX..','..XXXXXXXXXX..'],
 casinha:['......XX......','.....XPPX.....','....XPRRRX....','...XPRRRRRX...','..XPRRYYRRRX..','.XPRRYYYYRRRX.','XPRRYYWWYYRRRX','XXXYYYWWYYYXXX','..XOYYXXYYOX..','..XOYXKKXYOX..','..XOYXKKXYOX..','..XDDXKKXDDX..','.XXXXXXXXXXXX.'],
 chave:['..XXXXX........','..XHYYOX.......','.XHYXYYX.....X.','.XHYXYYXXXXXXOX','.XHYYYHHHHHHYYX','..XOYYYYYYYYYYX','...XXXXXXXYYXYX','.........XOOXXX','..........XX...'],
 mapa:['...WW...W....','.WWYYWWWTWW..','WYYYHYWTTTW.W','WYYOYHWTTTWWW','WOOYYYWTTTWWW','WYOOYYWTTWYYW','WHYOYYWTWYORW','WHYYOOWWYORYW','WYYYYOWYORYYW','WYYOWWWYORYYW','WWWW..WWWWYWW','W........WWW.'],
 mirar:['......W......','....WWWWW....','..WW..W..WW..','..W.......W..','.W.........W.','.W...RRR...W.','WWW..RYR..WWW','.W...RRR...W.','.W.........W.','..W.......W..','..WW..W..WW..','....WWWWW....','......W......'],
 trophy:['..XXXXXXXXX..','XXXHYYYYYOXXX','XHXHWYYYOYXOX','XYXHYYYYOOXOX','XOXYHYYOOOXDX','.XXXYYYYOXXX.','..XXOYOOOXX..','....XOOOX....','.....XYX.....','....XYYOX....','...XXXXXXX...','..XHOYYYOOX..','..XXXXXXXXX..'],
 sound:['.....W.......','....WW...W...','...WWW....W..','..WWWW.W...W.','WWWWWW..W..W.','WWWWWW..W..W.','WWWWWW..W..W.','WWWWWW..W..W.','..WWWW.W...W.','...WWW....W..','....WW...W...','.....W.......'],
 mute:['.....W.......','....WW.......','...WWW.......','..WWWW.R...R.','WWWWWW..R.R..','WWWWWW...R...','WWWWWW..R.R..','WWWWWW.R...R.','..WWWW.......','...WWW.......','....WW.......'],
 help:['..WWWWW..','.WWWWWWW.','WWW...WWW','WWW...WWW','.....WWW.','....WWW..','...WWW...','...WWW...','.........','...WWW...','...WWW...'],
 pause:['WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW','WWW..WWW'],
 close:['WW.....WW','WWW...WWW','.WWW.WWW.','..WWWWW..','...WWW...','..WWWWW..','.WWW.WWW.','WWW...WWW','WW.....WW'],
 play:['W.......','WWW.....','WWWWW...','WWWWWWW.','WWWWWWWW','WWWWWWW.','WWWWW...','WWW.....','W.......'],
 jump:['.....WW.....','....WWWW....','...WWWWWW...','..WWWWWWWW..','.WWWWWWWWWW.','WWWWWWWWWWWW','....WWWW....','....WWWW....','....WWWW....','....WWWW....','............','....WWWW....'],
 paw:['...WW..WW...','..WWW..WWW..','..WWW..WWW..','W..WW..WW..W','WW........WW','WW...WW...WW','...WWWWWW...','..WWWWWWWW..','.WWWWWWWWWW.','.WWWWWWWWWW.','..WWW..WWW..'],
 heart:['.XXXX...XXXX.','XPRRRX.XPRRRX','XPWWRRXRRRRRX','XPRRRRRRRRRRX','XRRRRRRRRRRrX','XRRRRRRRRRrrX','.XRRRRRRRrrX.','..XRRRRRrrX..','...XRRRrrX...','....XRrrX....','.....XrX.....','......X......'],
 rocket:['...........XXXX','........XXXPRRX','.......XWXPPRRX','......XWWWXRRrX','.....XRWWWWXrrX','....XPRRWWBBXrX','...XWPRRRBBBGX.','.XXWWWPRRRBGX..','XRRXWWWRRrGX...','XXXXRWBBrrX....','...XXRBBXX.....','.YH..XXXRX.....','..OO..XRRX.....','Y.....XRX......','...Y..XX.......'],
 star:['......X......','.....XYX.....','.....XHX.....','....XHHYX....','XXXXHHYYYXXXX','XHHHHYYYYOOOX','.XHHYYYYOOOX.','..XYYYYOOOX..','...XYYYOOX...','..XYYYYOOOX..','..XYYXXXOOX..','..XXX...XXX..'],
 share:['........WWW','.......WWWW','.....WWWWWW','...WW..WWW.','.WWW.......','WWWW.......','WWWW.......','.WWW.......','...WW..WWW.','.....WWWWWW','.......WWWW','........WWW']
};
function sprite(key){
 let rows=art[key],w=Math.max(...rows.map(r=>r.length)),h=rows.length,c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d')
 rows.forEach((r,j)=>Array.from(r).forEach((v,i)=>{if(colors[v]){g.fillStyle=colors[v];g.fillRect(i,j,1,1)}}));return c
}
const data={}
for(let key in art)data[key]=sprite(key)
function put(el,key){el.src=data[key].toDataURL()}
function init(){for(let el of document.querySelectorAll('img[data-i]'))put(el,el.dataset.i)}
return {data,put,init}
})()
