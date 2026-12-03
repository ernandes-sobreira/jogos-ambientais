from playwright.sync_api import sync_playwright
URL='file:///home/claude/lan/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=8);pg.mouse.up();pg.wait_for_timeout(80)
    ac=lambda:pg.locator('#acao').inner_text()[:120]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/vl_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    if w<600: pg.screenshot(path='/tmp/vl_home.png')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    if w<600: pg.screenshot(path='/tmp/vl_full.png')
    aula('a1');pg.click('[data-h="1"]')
    A=[1,0,1,0,1,0]
    for i in range(6):
        tap(14+(i%3)*152+70,312+(i//3)*122+50)
        ok=A[i] if i!=3 else 1
        pg.click('#bAz' if ok else '#bAm');pg.wait_for_timeout(500)
        if i==0: sh('1a')
        pg.wait_for_timeout(700)
        if i in (0,1): sh(f'1r{i}')
    sh('1z');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    for k in range(8):
        tap(240,270)
        if k==4: sh('2a')
    for k in range(3): pg.click('#bEs')
    sh('2b');tap(150,200);tap(330,200);sh('2c');pg.click('#bAn');print('f2e',ac())
    drag(238,484,94+4*72,486);sh('2d');pg.click('#bAn');drag(238,484,94+72,486);pg.click('#bAn')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    def am():
        pg.mouse.move(*P(80,170));pg.mouse.down()
        for y in range(170,410,34):
            pg.mouse.move(*P(400,y),steps=6);pg.mouse.move(*P(80,y+17),steps=6)
        pg.mouse.up()
    for k in range(6):
        am()
        if pg.locator('#bSu').count():break
    sh('3a');print('f3a',ac());pg.click('#bSu');pg.click('#bIn');print('f3e',ac())
    for k in range(10):
        am()
        if k==0: sh('3b')
        if pg.locator('#bCont').count():break
    sh('3c');print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    for i,l in enumerate([80,50,20]):
        tap(414,70+i*118+50);pg.click('#bMg');pg.wait_for_timeout(1600)
        if i==1: pg.click('#bAn');print('f4e',ac())
        drag(162,250,162,470-l*2.2+1)
        if i==1: sh('4a')
        pg.click('#bAn')
    sh('4b');print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    pg.mouse.move(*P(240,415));pg.mouse.down()
    for k in range(5):
        pg.mouse.move(*P(240,490),steps=5)
        if k==2: sh('5a')
        pg.mouse.move(*P(240,405),steps=5)
    pg.mouse.up();print('f5a',ac());pg.click('#bCe')
    tap(120,100);tap(120,100);print('f5e',ac());tap(350,100);sh('5b')
    for k in range(4): tap(120,100);tap(350,100)
    sh('5c');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
