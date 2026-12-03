from playwright.sync_api import sync_playwright
URL='file:///home/claude/som/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:pg.mouse.click(*P(x,y))
    def drag(a,c):
        pg.mouse.move(*P(*a));pg.mouse.down();pg.mouse.move(*P(*c),steps=8);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:170]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/es_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    for L in [5,15,25]:
        tap(200+L*9,240);pg.wait_for_timeout(100)
        if L==15: sh('1a')
        pg.click('#bSo');pg.wait_for_timeout(500)
        if L==25: sh('1b')
        pg.wait_for_timeout(1300)
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    for i in range(4): tap(70+i*100,200);pg.wait_for_timeout(150)
    print('f2a',ac())
    wy=lambda l:92+200-8-l*118
    lv=[.3,.85,.1,.55]
    for i,t in enumerate([.9,.65,.4,.15]): drag((70+i*100+46,wy(lv[i])),(70+i*100+46,wy(t)))
    sh('2');pg.click('#bEs');pg.wait_for_timeout(2400);print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="1"]')
    pg.click('#bFa');pg.wait_for_timeout(700);sh('3a');pg.wait_for_timeout(300);print('f3',ac())
    drag((344,300),(455,300));pg.click('#bFa');pg.wait_for_timeout(1700);sh('3b');print('f3',ac())
    pg.click('#bDe');pg.click('#bFa');pg.wait_for_timeout(1000);print('f3',ac());sh('3c');pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="3"]')
    C=[(94,78),(239,78),(385,78),(164,197),(380,197)]
    for i,(x,y) in enumerate(C):
        tap(x,y);pg.wait_for_timeout(1500)
        if i==3: sh('4a')
        pg.click('#bAn')
    print('f4a',ac());tap(*C[0]);tap(*C[3]);print('f4',ac());sh('4');pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    for a in [78,84,75]:
        tap(350,306-(a-63)/3*24);pg.wait_for_timeout(100);sh('5');pg.click('#bCf');print('f5',ac());pg.click('#bNx5')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
