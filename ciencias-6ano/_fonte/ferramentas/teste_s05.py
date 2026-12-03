from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s05/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:130]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s5_{w}_{n}.png')
    W=lambda e:pg.wait_for_function(e)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="2"]')
    pg.click('[data-e="5"]');print('f1e',ac());pg.click('[data-e="4"]');print('f1x',ac())
    for j in range(6):
        pg.click(f'[data-e="{j}"]');sh(f'1_{j}') if j in(2,5) else None
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    def tj(z):
        pg.click(f'[data-z="{z}"]');pg.click('#bRo');pg.wait_for_timeout(900);sh(f'2r{z}') if z==30 else None;W('__a.G.u===0')
    tj(10);sh('2a');pg.click('#bRg');print('f2e',ac());tj(50);pg.click('#bRg');print('f2x',ac());tj(30);sh('2b');pg.click('#bRg');print('f2y',ac());tj(20);pg.click('[data-z="30"]');sh('2c');pg.click('#bRg')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="1"]')
    W('__a.G.s>30');pg.click('#b0');print('f3e',ac());pg.click('#b1');print('f3x',ac());W('__a.G.lav===0')
    for k in range(3):
        W('__a.G.s>=74');sh(f'3_{k}') if k==0 else None;pg.click('#b1');pg.wait_for_timeout(600);sh('3l') if k==0 else None;W('__a.G.lav===0')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    pg.click('#bLi');print('f4a',ac())
    for i,(nc,np) in enumerate([(7,3),(10,4),(13,2)]):
        for q in range(nc): pg.click('#bCl')
        pg.click('#bMc')
        if i==0:
            pg.click('#bMp');pg.click('#bLi');print('f4e',ac())
        for q in range(np): pg.click('#bCa')
        pg.click('#bMp');sh(f'4_{i}');pg.click('#bLi')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    ry=lambda j:170+j*92+40
    pg.click('#bAp2');print('f5e',ac());sh('5a');tap(240,ry(1));sh('5b');pg.click('#bAp2');tap(240,ry(0));print('f5x',ac());tap(240,ry(2));sh('5c');tap(240,ry(0));sh('5f')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
