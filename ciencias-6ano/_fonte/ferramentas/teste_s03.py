from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s03/jogo/index.html'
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s3_{w}_{n}.png')
    G=lambda e:pg.evaluate('__a.G.'+e)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    def pen(mi):
        while G('mi')>mi: pg.click('#bMn')
        while G('mi')<mi: pg.click('#bMa')
        pg.click('#bPe');pg.wait_for_timeout(600);
    pg.click('#bPe');pg.wait_for_timeout(500);sh('1e');pg.wait_for_function('!__a.G.an');print('f1e',ac())
    pen(3);sh('1a');pg.wait_for_function('!__a.G.an');pen(2);pg.wait_for_function('!__a.G.an');sh('1b');pen(3);sh('1c');pg.wait_for_function('!__a.G.an');print('f1m',ac());pen(2);pg.wait_for_function('!__a.G.an')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="2"]')
    cx=lambda k:14+k*114+54
    tap(cx(2),360);print('f2e',ac())
    for i,k in enumerate([0,1,0,3]):
        sh(f'2_{i}') if i in(0,1,3) else None;tap(cx(k),360)
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    pg.click('#bPa');print('f3e',ac())
    for q in range(4): pg.click('#bEs')
    drag(60+50*3.6,512,60+80*3.6,512);sh('3a');pg.click('#bPa');print('f3a',ac())
    pg.click('#bTo');pg.wait_for_timeout(2500);sh('3b');pg.wait_for_function('__a.G.w<3');pg.click('#bTo');sh('3c');print('w',G('w'));pg.click('#bCo')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    fl=lambda j:(pg.click(f'[data-f="{j}"]'),pg.wait_for_timeout(700))
    pg.click('#bNr');print('f4a',ac())
    fl(0);sh('4a');pg.wait_for_function('__a.G.u>=1||__a.G.u===0');print('f4e',ac());fl(1);pg.wait_for_function('__a.G.i===1')
    fl(1);pg.wait_for_function('__a.G.u>=1');sh('4b');fl(2);sh('4c');pg.wait_for_function('__a.G.i===2')
    fl(1);pg.wait_for_function('__a.G.i===3');fl(2);pg.wait_for_function('__a.G.u>=1');sh('4d');print('f4s',ac());pg.click('#bNr')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    sh('5a');pg.click('[data-m="3"]');print('f5e',ac())
    for n,m in enumerate([0,1,2,4,3]):
        pg.click(f'[data-m="{m}"]');sh(f'5_{n}') if n in(0,2,3) else None
    sh('5f');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
