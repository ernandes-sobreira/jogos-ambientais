from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s09/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s9_{w}_{n}.png')
    W=lambda e:pg.wait_for_function(e)
    def aula():
        for i in range(3): pg.wait_for_timeout(100);pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula();pg.click('[data-h="1"]');pg.click('[data-e="3"]');print('f1e',ac())
    for j in range(5): pg.click(f'[data-e="{j}"]');sh('1a') if j==2 else None
    sh('1b');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula();pg.click('[data-h="2"]');sh('2a');tap(240,100);print('f2e',ac())
    for y in [240,195,150,370]: tap(240,y)
    sh('2b');print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula();pg.click('[data-h="0"]');sh('3a');pg.click('#bCr');print('f3a',ac())
    pg.click('#bAn');pg.wait_for_timeout(1200);sh('3b');W('__a.G.st===1&&__a.G.u===0');sh('3c');pg.click('#bCr');pg.wait_for_timeout(1200);sh('3d');W('__a.G.st===2&&__a.G.u===0');pg.click('#bAn');W('__a.G.q===1');sh('3e')
    pg.click('[data-q="2"]');print('f3e',ac());pg.click('[data-q="0"]')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula();pg.click('[data-h="2"]');pg.click('[data-n="4"]');print('f4e',ac())
    for k,n in enumerate([1,5,6,2,3]): sh(f'4_{k}');pg.click(f'[data-n="{n}"]')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula();pg.click('[data-h="1"]');sh('5a');tap(240,140);print('f5e',ac())
    for x,y in [(78,150),(366,160),(412,240),(84,320)]: tap(x,y)
    sh('5b');pg.click('[data-q="0"]');pg.click('[data-q="1"]')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
