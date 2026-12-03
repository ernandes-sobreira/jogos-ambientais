from playwright.sync_api import sync_playwright
URL='file:///home/claude/mis/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:130]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/ms_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    fe=pg.evaluate('__a.G.FE.map(f=>[f.x,f.y])')
    for x,y in fe[:4]: tap(x,y)
    sh('1a');pg.click('#bCf');print('f1e',ac())
    for x,y in fe[4:]: tap(x,y)
    pg.click('[data-t="pen"]');pg.mouse.move(*P(100,170));pg.mouse.down()
    for k in range(8):
        pg.mouse.move(*P(380,170),steps=5);pg.mouse.move(*P(100,170),steps=5)
        if k==2: sh('1b')
    pg.mouse.up();print('f1p',ac())
    pg.click('[data-t="ima"]');pg.mouse.move(*P(40,440));pg.mouse.down();pg.mouse.move(*P(140,440),steps=8);sh('1c');pg.mouse.move(*P(140,300),steps=4);pg.mouse.move(*P(415,300),steps=6);pg.mouse.move(*P(415,450),steps=6);pg.mouse.move(*P(230,300),steps=6);pg.mouse.move(*P(230,455),steps=6);pg.mouse.move(*P(160,470),steps=6);pg.mouse.move(*P(300,330),steps=6);pg.mouse.move(*P(415,450),steps=6);pg.mouse.up();print('f1d',ac())
    sh('1d')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    TY=lambda k:92+k*78+30
    for k in [0,1,2,3]: tap(370,TY(k))
    sh('2a');pg.click('#bDp');pg.wait_for_timeout(1500);sh('2b');pg.wait_for_timeout(1800);print('f2e',ac());sh('2b2');pg.click('#bDm')
    for k in [2,1,0,3]: tap(370,TY(k))
    pg.click('#bDp');pg.wait_for_timeout(3200);print('f2e2',ac());sh('2b3');tap(160,300)
    for k in [0,3,1]: tap(370,TY(k))
    pg.click('#bDp');pg.wait_for_timeout(3200);sh('2c')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.mouse.move(*P(240,150));pg.mouse.down()
    for k in range(4):
        pg.mouse.move(*P(240,420),steps=5);pg.mouse.move(*P(240,150),steps=5)
        if k==1: sh('3a')
    pg.mouse.up();print('f3a',ac())
    for k in range(3): pg.click('#bEs')
    sh('3b');pg.click('#bFu')
    pg.mouse.move(*P(240,300));pg.mouse.down();pg.wait_for_timeout(3000);sh('3c');pg.mouse.up();print('f3m',ac())
    pg.mouse.down();pg.wait_for_timeout(2650);pg.mouse.up();pg.wait_for_timeout(100);sh('3d');print('f3',ac())
    pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]')
    for k in range(4):
        pg.click('#bSol')
        if k==1: sh('4a')
    sh('4b');tap(240,392);pg.click('#bAn');print('f4e',ac())
    pg.mouse.move(*P(120,440));pg.mouse.down();pg.mouse.move(*P(240,445),steps=6);pg.mouse.up();sh('4c');pg.click('#bAn')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    Rr=[1,0,1,0,1,0]
    for i in range(6):
        tap(14+(i%3)*152+70,362+(i//3)*96+40)
        if i==1: sh('5a')
        pg.click('#bAq');pg.wait_for_timeout(150)
        if i in (0,3): sh(f'5h{i}')
        ok=Rr[i] if i!=4 else 0
        pg.click('#bSi' if ok else '#bNa')
        if i in (1,2,5): sh(f'5c{i}')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
