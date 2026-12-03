from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s02/jogo/index.html'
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s2_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.screenshot(path=f'/tmp/s2_{w}_capa.png')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="2"]')
    for i,inv in enumerate([0,1,0,1]):
        pg.click('#bMx');sh(f'1m{i}') if i in(0,2) else None;pg.click('#bMx');pg.click('#bMx');sh(f'1f{i}') if i in(0,2,3) else None
        if i==0: tap(130+220,505);print('f1e',ac())
        tap(130+inv*220,505)
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    cr=lambda:(pg.click('#bCr'),pg.wait_for_function('!__a.G.run'),pg.wait_for_timeout(150))
    st=lambda k,j:pg.click(f'[data-k="{k}"][data-j="{j}"]')
    cr();st(0,1);st(1,1);cr();sh('2a');pg.click('#bCp');print('f2e',ac())
    st(1,0);cr();pg.click('#bCp');print('f2a',ac())
    st(0,0);pg.click('#bCr');pg.wait_for_timeout(700);sh('2b');pg.wait_for_function('!__a.G.run');pg.click('#bCp');print('f2b',ac())
    st(2,2);cr();pg.click('#bCp');print('f2c',ac());sh('2c')
    cr();print('f2x',ac());st(0,1);st(1,1);cr();print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="1"]')
    pg.click('#bCf');print('f3e',ac())
    for n,(sp,vi) in enumerate([(1,1),(2,1),(2,0),(4,2)]):
        pg.click(f'[data-v="{vi}"]')
        for q in range(sp): pg.click('#bMa')
        sh(f'3_{n}');pg.click('#bCf')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="2"]')
    pg.click('#bCf');print('f4e',ac())
    for n,ad in enumerate([100,300,400,700]):
        drag(60,512,60+ad*360/800,512);sh(f'4_{n}') if n in(0,3) else None;pg.click('#bCf')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="1"]')
    tap(87,505);print('f5a',ac())
    for i,(v,k) in enumerate([(35,2),(0.2,0),(15,1),(2,1)]):
        pg.click('#bEv');pg.wait_for_timeout(1200);sh(f'5e{i}') if i==0 else None;pg.wait_for_function('__a.G.et===1')
        if i==0: pg.click('#bRg');print('f5e',ac())
        for q in range(int(v)): pg.click('[data-s="1"]')
        for q in range(round((v-int(v))*10)): pg.click('[data-s="0.1"]')
        sh(f'5r{i}');pg.click('#bRg')
        if i==1: tap(87+152,505);print('f5x',ac())
        tap(87+k*152,505)
    sh('5f');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
