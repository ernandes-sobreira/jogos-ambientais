from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/norte/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1,st=8):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=st);pg.mouse.up();pg.wait_for_timeout(80)
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/no_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    pg.click('#bH');print('f1e',ac())
    for hh in range(8,17):
        tap(240-(12-hh)*26,338)
        if hh==11: sh('1a')
        if hh<16: pg.click('#bH')
    sh('1b');tap(240-2*26,338);tap(240,338);sh('1c');tap(240,430);tap(240,110);sh('1d')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    drag(360,300,120,300);print('f2e',ac())
    for k in range(10):
        drag(110,300,330,300,5)
        if k==5: sh('2a')
    pg.click('#bAg');pg.wait_for_timeout(2500);sh('2b')
    for k in range(2):
        drag(150,300,330,320);pg.wait_for_timeout(3500)
    print('f2t',ac());pg.mouse.move(*P(420,120));pg.mouse.down();pg.mouse.move(*P(380,250),steps=10);pg.wait_for_timeout(2500);sh('2c');pg.mouse.up();print('f2m',ac())
    pg.click('#bGu');pg.wait_for_timeout(3500);print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.click('#bCf');print('f3e',ac())
    def gira(fa):
        a=math.radians(fa);pg.mouse.move(*P(240+math.sin(a)*40,300-math.cos(a)*40));pg.mouse.down();pg.mouse.move(*P(240+math.sin(a)*100,300-math.cos(a)*100),steps=4);pg.mouse.up()
    gira(0);sh('3a');pg.click('#bCf')
    for i,a in enumerate([0,180,90,270]):
        pg.click(f'[data-l="{i}"]');an=math.radians(a);tap(240+math.sin(an)*128,300-math.cos(an)*128)
        if i==1: sh('3b')
    gira(110);pg.click('#bCf');gira(230);sh('3c');pg.click('#bCf')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    pg.click('[data-d="Sul"]');print('f4e',ac())
    for d,n in [('Norte',3),('Leste',2),('Sul',1),('Leste',2)]:
        for k in range(n): pg.click(f'[data-d="{d}"]');pg.wait_for_timeout(120)
        if d=='Sul': sh('4a')
    pg.wait_for_timeout(400);sh('4b');print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    for i,dv in enumerate([0,25,70]):
        tap(14+i*152+70,90);pg.click('#bPo');pg.wait_for_timeout(2300)
        if i==1: pg.click('#bAn');print('f5e',ac())
        a=math.radians(dv);x,y=240+math.sin(a)*150,352-math.cos(a)*150
        pg.mouse.move(*P(x+20,y+20));pg.mouse.down();pg.mouse.move(*P(x,y),steps=4);pg.mouse.up()
        if i>0: sh(f'5a{i}')
        pg.click('#bAn')
    tap(14+2*152+70,90);tap(84,90);sh('5b')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
