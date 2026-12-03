from playwright.sync_api import sync_playwright
URL='file:///home/claude/sol/jogo/index.html'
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/sl_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    HX=lambda hh:40+(hh-8)*50
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    sh('1a');drag(HX(9),200,HX(15),200,20);print('f1x',ac())
    pg.click('#bAn');print('f1e',ac())
    for hh,L in [(8,17),(10,6),(12,0)]:
        drag(HX(11),200,HX(hh),210);drag(300,500,240+L*10,505)
        if hh==8: sh('1b')
        pg.click('#bAn')
    sh('1c');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    for k in range(3): pg.click('#bT')
    sh('2a')
    for i,T in enumerate([44,34]):
        tap([130,350][i],220)
        if i==0: pg.click('#bAn');print('f2e',ac())
        drag([130,350][i],500,[130,350][i],506-(T-20)*168/30)
        if i==0: sh('2b')
        pg.click('#bAn')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.mouse.move(*P(240,530));pg.mouse.down()
    for i,(x,y) in enumerate([(88,104),(240,104),(392,104),(164,262),(316,262)]):
        pg.mouse.move(*P(x,y+70+8),steps=6);pg.wait_for_timeout(300)
        if i==1: sh('3a')
        pg.wait_for_timeout(350)
    pg.mouse.up();sh('3b');tap(88,170);print('f3e',ac());tap(316,330);tap(164,330);sh('3c')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]')
    sh('4a');pg.click('#bCf');print('f4e',ac())
    for i,ux in enumerate([70,240,410]):
        drag(240,300,ux,300)
        if i!=1: sh(f'4b{i}')
        pg.click('#bCf')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    for i in [0,1,2,4,5,6,7]:
        tap(12+(i%4)*116+54,338+(i//4)*108+50)
        if i==2: sh('5a')
    sh('5b');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
