from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s06/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:120]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s6_{w}_{n}.png')
    W=lambda e:pg.wait_for_function(e)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]');sh('1a')
    pg.click('[data-r="1"]');print('f1e',ac())
    for r in [0,1,0,1,1,0]:
        pg.click(f'[data-r="{r}"]')
    sh('1b');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="2"]');sh('2a')
    pg.click('[data-o="3"]');print('f2e',ac())
    for k,o in enumerate([0,1,3,2]):
        pg.click(f'[data-o="{o}"]');pg.wait_for_timeout(1900);sh(f'2_{k}');W('__a.G.u===0||__a.G.fim')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    for z in [1,3,4]:
        pg.click(f'[data-b="{z}"]');pg.click('#bMi');pg.wait_for_timeout(1300);sh('3r') if z==3 else None;W('__a.G.u===0')
    sh('3a');pg.click('[data-q="0"]');print('f3e',ac());pg.click('[data-q="1"]');sh('3b')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="2"]')
    tap(120,260);print('f4e',ac())
    for k,j in enumerate([1,0,0,1]):
        sh(f'4_{k}');tap(127+j*226,260)
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="1"]')
    pg.click('#bF');print('f5a',ac())
    for k,q in enumerate([0,1,0,1]):
        sh(f'5p{k}');pg.click('#bMx');pg.wait_for_timeout(900);sh(f'5m{k}') if k in(1,2) else None;W('__a.G.m>=1');pg.click('#bSp')
        if k==0: pg.click('#bQ');print('f5e',ac())
        sh(f'5_{k}');pg.click('#bQ' if q else '#bF')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
