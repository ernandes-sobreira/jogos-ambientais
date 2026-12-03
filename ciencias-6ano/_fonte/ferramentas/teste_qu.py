from playwright.sync_api import sync_playwright
URL='file:///home/claude/quim/jogo/index.html'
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/qu_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    sh('1a');pg.click('#bPs');pg.click('#bPs');pg.wait_for_timeout(1200);sh('1b');pg.click('#bPs');print('f1e',ac());pg.wait_for_timeout(2600);pg.click('#bPs');sh('1c')
    pg.click('#bPs');sh('1d');pg.click('#bPs');pg.click('#bPs');pg.wait_for_timeout(1500);sh('1e');pg.wait_for_timeout(2200);pg.click('#bPs')
    pg.click('#bCf');print('f1x',ac());drag(60+1*72,360,60+2.2*72,360);sh('1f');pg.click('#bCf')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="2"]')
    for n,m in enumerate([3,6,12]):
        pg.click(f'[data-m="{m}"]');sh('2a') if n==1 else None;pg.click('#bQu');pg.wait_for_timeout(800);sh('2b') if n==1 else None;pg.wait_for_timeout(1300);sh('2c') if n==1 else None
    pg.click('#bCf');print('f2e',ac());drag(60+10*9,380,60+25*9,380);sh('2d');pg.click('#bCf');drag(60+20*9,380,60+10*9,380);sh('2e');pg.click('#bCf')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="1"]')
    pg.click('#bCf');print('f3e',ac())
    def setk(X,K):
        for x,k in zip(X,K):
            for q in range(k-1): tap(x+30,322)
    setk([84,196,384],[2,1,2]);sh('3a');pg.click('#bCf');setk([84,196,384],[1,3,2]);sh('3b');pg.click('#bCf');setk([62,170,318,424],[1,2,1,2]);sh('3c');pg.click('#bCf')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]')
    pg.click('#bAn');pg.wait_for_timeout(100);pg.click('#bAn');print('f4e',ac())
    for mm in range(1,18):
        pg.click('#bAq');pg.wait_for_timeout(650)
        if mm in (3,8,13,17): sh(f'4_{mm}');pg.click('#bAn')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    pg.click('#bRg');print('f5e',ac())
    pg.click('#b5');pg.click('#b5');sh('5a');pg.click('#b5');sh('5v');pg.click('#bRg');print('f5v',ac());pg.click('#bRp')
    for n in [12,20,7]:
        for q in range(n): pg.click('#b1')
        sh(f'5_{n}');pg.click('#bRg')
    tap(90,420);print('f5x',ac());tap(240,420);sh('5f')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
