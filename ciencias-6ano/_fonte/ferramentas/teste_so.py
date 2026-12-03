from playwright.sync_api import sync_playwright
URL='file:///home/claude/solo/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=8);pg.mouse.up();pg.wait_for_timeout(80)
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/so_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    pg.click('#bPs');print('f1e',ac())
    pg.mouse.move(*P(100,300));pg.mouse.down()
    for k in range(4):
        pg.mouse.move(*P(380,300),steps=5);pg.mouse.move(*P(100,300),steps=5)
        if k==1: sh('1a')
    pg.mouse.up()
    for k in range(4): tap(215,84+k*92+40)
    sh('1b');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="1"]')
    pg.mouse.move(*P(240,150));pg.mouse.down()
    for k in range(4):
        pg.mouse.move(*P(240,430),steps=5);pg.mouse.move(*P(240,150),steps=5)
        if k==1: sh('2a')
    pg.mouse.up()
    for k in range(3):
        pg.click('#bW')
        if k==0: sh('2b')
    pg.click('#bAn');print('f2e',ac())
    for v in [4,6,7]:
        drag(120,402,120,462-v*30);
        if v==6: sh('2c')
        pg.click('#bAn')
    sh('2d');print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    pg.click('#bDp');pg.wait_for_timeout(1500);sh('3a');pg.wait_for_timeout(2000)
    for i,v in enumerate([90,50,10]):
        tap([88,240,392][i],400)
        if i==1: pg.click('#bAn');print('f3e',ac())
        drag([88,240,392][i],405,[88,240,392][i],470-v*1.3)
        if i==1: sh('3b')
        pg.click('#bAn')
    sh('3c');print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="2"]')
    pg.click('#bTm');print('f4e',ac())
    pg.mouse.move(*P(240,150));pg.mouse.down()
    for i,(x,y) in enumerate([(110,230),(360,190),(250,330),(110,440),(390,360),(270,480)]):
        pg.mouse.move(*P(x,y),steps=6);pg.wait_for_timeout(250)
        if i==2: sh('4a')
        pg.wait_for_timeout(350)
    pg.mouse.up();sh('4b');print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="1"]')
    for i in range(3):
        tap(14+i*152+70,450);pg.mouse.move(*P(100,200));pg.mouse.down()
        for k in range(3):
            pg.mouse.move(*P(380,200),steps=5);pg.mouse.move(*P(100,200),steps=5)
            if k==0 and i==2: sh('5a')
        pg.mouse.up()
        if i==2: sh('5b')
    pg.click('#bUs');tap(200,84);tap(87,300);print('f5e',ac());sh('5c')
    for k,s in [(0,2),(1,1),(2,0)]: tap(200,84+k*44);tap(14+s*152+70,300)
    sh('5d');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
