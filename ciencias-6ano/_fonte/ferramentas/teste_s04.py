from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s04/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1,st=6):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=st);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:130]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s4_{w}_{n}.png')
    W=lambda e:pg.wait_for_function(e)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    pg.click('#bCo');print('f1e',ac())
    for q in range(5):
        pg.click('#bDi');sh('1a') if q==1 else None
    sh('1b');pg.click('#bCo')
    for q in range(10):
        pg.click('#bDi');sh('1c') if q==3 else None
    pg.click('#bCo');pg.click('#bCf');print('f1x',ac());drag(60+35*360/140,360,60+70*360/140,360);sh('1d');pg.click('#bCf')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="1"]')
    st=lambda j:pg.click(f'[data-s="{j}"]')
    st(2);print('f2a',ac());st(3);sh('2a');st(3);print('f2b',ac());st(1);sh('2b');st(3);print('f2c',ac());st(2);sh('2c');st(3);sh('2d')
    st(1);print('f2d',ac());st(0);st(1);st(2);st(3)
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.click('#bFl');W('__a.G.V<60');sh('3a');print('f3a',ac());pg.click('#bCd');W('__a.G.V<=14||__a.G.V>99');
    if pg.evaluate('__a.G.V<=14'): pg.click('#bFl')
    print('f3b',ac());pg.wait_for_timeout(300)
    if pg.evaluate('!__a.G.fl'): pg.click('#bFl')
    W('__a.G.V<50&&__a.G.T>=100');sh('3b');W('__a.G.V<=12');pg.click('#bFl');sh('3c');print('f3c',ac());pg.click('#bMd');sh('3d')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]')
    tx=lambda T:40+T*400/120
    drag(tx(20),530,tx(110),530);W('__a.G.E<=0&&__a.G.A<=0');sh('4e');pg.click('#bCf');print('f4e',ac());pg.click('#bRe')
    drag(tx(20),530,tx(86),530);W('__a.G.E<30');sh('4a');W('__a.G.E<=0');pg.click('#bTr');drag(tx(86),530,tx(104),530);W('__a.G.A<25');sh('4b');W('__a.G.A<=0');sh('4c');pg.click('#bCf')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    OR=[3,0,4,2,1];cy=lambda j:62+j*98+40;sy=lambda k:104+k*82
    tap(390,cy(0));sh('5a');tap(225,sy(0));print('f5e',ac())
    for f in [0,1,2,3,4]:
        tap(390,cy(OR.index(f)));tap(225,sy(f));sh(f'5_{f}') if f in(1,3) else None
    sh('5f');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
