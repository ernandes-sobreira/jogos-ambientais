from playwright.sync_api import sync_playwright
URL='file:///home/claude/mat/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:140]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/lm_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    for i,x in enumerate([52,122,192,262]):
        tap(x,84);pg.wait_for_timeout(300)
        if i==3: sh('1a')
        pg.click('#bFl' if i<2 else '#bAf');pg.wait_for_timeout(500)
    sh('1b');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="2"]')
    def stir():
        pg.mouse.move(*P(170,200));pg.mouse.down()
        for k in range(9):
            pg.mouse.move(*P(290,250),steps=4);pg.mouse.move(*P(170,200),steps=4)
        pg.mouse.up()
    pg.click('#bLi');print('f2e',ac())
    for k in range(7):
        pg.click('#bCo')
        if k==3: sh('2a')
        stir()
    sh('2b');print('f2s',ac());pg.click('#bLi');print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    BXY=[(18+(i%3)*150+71,252+(i//3)*56+24) for i in range(6)]
    for i in [3,0,2,4,5,1]:
        tap(*BXY[i])
        if i==2: sh('3a')
    pg.click('#bFio');tap(*BXY[3]);print('f3e',ac());tap(*BXY[1]);tap(*BXY[0]);print('f3e2',ac());tap(*BXY[5]);sh('3b')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    def sweep(y,shot=None):
        pg.mouse.move(*P(40,y));pg.mouse.down();pg.mouse.move(*P(126,y),steps=10);pg.wait_for_timeout(300)
        if shot: sh(shot)
        pg.mouse.move(*P(445,y),steps=30);pg.mouse.up()
    sweep(150,'4a');print('f4a',ac());pg.click('#bDs');pg.click('#bCf');print('f4e',ac())
    pg.mouse.move(*P(40,190));pg.mouse.down();pg.mouse.move(*P(250,190),steps=20);sh('4b');pg.mouse.move(*P(445,190),steps=20);pg.mouse.up()
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    for k in range(3): pg.click('#bT')
    sh('5a')
    for i,r in enumerate([46,29,27]):
        tap(160+i*80,150);tap(300,330-(r-20)*8)
        if i==0: sh('5b')
        pg.click('#bAn')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
