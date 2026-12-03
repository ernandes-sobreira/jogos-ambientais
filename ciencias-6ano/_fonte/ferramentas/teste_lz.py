from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/luzc/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=8);pg.mouse.up();pg.wait_for_timeout(80)
    ac=lambda:pg.locator('#acao').inner_text()[:130]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/lz_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    if w<600: pg.screenshot(path='/tmp/lz_full.png')
    aula('a1');pg.click('[data-h="1"]')
    X=lambda d:30+d*4.2
    for d in [45,70,35]:
        drag(X(60),500,X(d),505)
        if d==45: sh('1a')
        pg.click('#bAn')
    pg.click('#bDs');pg.click('#bCf');print('f1e',ac())
    for d in [40,50,80]:
        drag(X(60),500,X(d),505)
        if d==50: sh('1b')
        pg.click('#bCf')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="2"]')
    K=[0,1,2,0,1,2]
    for i in range(6):
        tap(14+(i%3)*152+70,352+(i//3)*100+40)
        if i==1: sh('2a');pg.click('[data-c="0"]');print('f2e',ac())
        if i==5: sh('2b')
        pg.click(f'[data-c="{K[i]}"]')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    pg.click('#bAc');print('f3e',ac());sh('3a')
    for th in [6,14,-10]:
        drag(250,62,250+th*6,70);pg.click('#bAc')
        if th==14: sh('3b')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    pg.click('#bDp');print('f4e',ac());sh('4a')
    for xs in [190,130,240]:
        drag(160,250,xs,255);pg.click('#bDp')
        if xs==130: sh('4b')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    drag(150,390,150,250);sh('5a');print('f5a',ac());pg.click('#bLz')
    LX=[110,240,370];on=[0,0,0]
    pg.click('#bCc');print('f5e',ac())
    for tg in ['110','011','101','111']:
        for i in range(3):
            if on[i]!=int(tg[i]): tap(LX[i],520);on[i]=int(tg[i])
        if tg=='011': sh('5b')
        pg.click('#bCc')
    sh('5c');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
