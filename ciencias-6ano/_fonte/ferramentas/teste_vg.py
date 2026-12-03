from playwright.sync_api import sync_playwright
URL='file:///home/claude/gota/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(a,c):
        pg.mouse.move(*P(*a));pg.mouse.down();pg.mouse.move(*P(*c),steps=8);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:150]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/vg_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    for k in range(3):
        pg.click('#bH')
        if k==1: sh('1a')
    for i,r in enumerate([40,75,100]):
        tap(90+i*150,250)
        if i==0: tap(270,200);pg.click('#bAn');pg.wait_for_timeout(250);sh('1e')
        tap(270,330-r*2.5);pg.click('#bAn')
        if i==1: pg.wait_for_timeout(250);sh('1b')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]');pg.click('#bCo');pg.click('#bEs');pg.wait_for_timeout(2600);sh('2a')
    drag((240,326),(140,200));sh('2b');drag((140,200),(340,200));print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    x=60
    for s in [.33,.62,.9]:
        nxp=60+s*360;drag((x,348),(nxp,348));x=nxp;tap(240,200);sh(f'3_{int(s*100)}')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]');pg.click('#bD');pg.wait_for_timeout(2900);sh('4a')
    for i,r in enumerate([12,5,0]):
        tap(90+i*150,160);tap(270,335-r*15)
        if i==0: sh('4b')
        pg.click('#bAn')
    print('f4',ac());sh('4c');pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5')
    SP=[('evaporação',372,206),('transpiração',92,118),('condensação',262,44),('precipitação',232,124),('infiltração',120,330)]
    pg.click('[data-k="evaporação"]');tap(92,118);print('f5err',ac())
    for k,x,y in SP:
        pg.click(f'[data-k="{k}"]');tap(x,y)
        if k=='condensação': sh('5a')
    pg.click('[data-h="0"]');pg.click('#bCt');pg.wait_for_timeout(3500);print('f5',ac());sh('5b');pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big())
    pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
