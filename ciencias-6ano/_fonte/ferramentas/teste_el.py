from playwright.sync_api import sync_playwright
URL='file:///home/claude/eletro/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1,st=6):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=st);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:120]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/el_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    T=[(100,196),(100,408),(322,236),(378,236),(296,440),(404,440)]
    wire=lambda a,b:(tap(*T[a]),tap(*T[b]))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="2"]')
    wire(0,1);sh('1curto');print('f1a',ac());pg.click('#bTe');print('f1b',ac());pg.click('#bTi')
    wire(0,2);wire(3,1);sh('1dir');print('f1c',ac());pg.click('#bTe');print('f1d',ac());pg.click('#bTi')
    wire(3,5);wire(4,1);pg.wait_for_timeout(300);sh('1ok');pg.click('#bTe');print('f1e',ac())
    tap(350,440);pg.wait_for_timeout(200);sh('1ab');print('f1f',ac());pg.click('#bSw')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="1"]')
    drag(240,500,230,180);sh('2a');drag(pg.evaluate('__a.G.vx'),pg.evaluate('__a.G.vy'),380,180);print('f2a',ac())
    pg.click('#bRo');pg.wait_for_timeout(200);sh('2b');print('f2b',ac());pg.click('#bRo');pg.click('#bPa');pg.wait_for_timeout(200)
    drag(240,500,230,300);drag(pg.evaluate('__a.G.vx'),pg.evaluate('__a.G.vy'),380,300);sh('2c');pg.click('#bRo');pg.wait_for_timeout(200);sh('2d');print('f2c',ac())
    pg.click('[data-e="0"]');print('f2e',ac());pg.click('[data-e="1"]')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    tap(14+54,350);print('f3a',ac())
    for n,m in enumerate([0,3,1,2,0,1,3,2]):
        pg.click('#bLi');pg.wait_for_timeout(950)
        if n==0: tap(14+1*114+54,350);print('f3e',ac())
        sh(f'3{n}') if n in(0,1,4,6) else None
        tap(14+m*114+54,350)
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="2"]')
    PS=[(20,58),(246,58),(20,150),(246,150)]
    for i,(x,y) in enumerate(PS):
        tap(x+100,y+40);pg.wait_for_timeout(900)
        if i==0: sh('4a')
        pg.wait_for_timeout(1300)
    sh('4b');pg.click('#bCf');print('f4e',ac());drag(50+100*380/400,440,50+240*380/400,440);sh('4c');pg.click('#bCf');print('f4c',ac())
    tap(246+100,58+40);print('f4x',ac());tap(120,98)
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="1"]')
    pg.click('#bCf');print('f5e',ac())
    ry=lambda i:58+i*62+28
    tap(240,ry(4));tap(240,ry(3));tap(240,ry(2));sh('5a');tap(240,ry(1));tap(240,ry(0));pg.wait_for_timeout(600);sh('5b')
    pg.click('#bCf');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
