from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s08/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s8_{w}_{n}.png')
    def aula():
        for i in range(3): pg.wait_for_timeout(100);pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula();pg.click('[data-h="2"]');sh('1a');pg.click('[data-r="1"]');print('f1e',ac())
    for r in [0,1,0,1,0,1]: pg.click(f'[data-r="{r}"]')
    sh('1b');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula();pg.click('[data-h="0"]');sh('2a');tap(14+54,380);print('f2e',ac())
    for k,j in enumerate([2,0,3,1]): sh(f'2_{k}') if k in(1,3) else None;tap(14+j*114+54,380)
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula();pg.click('[data-h="1"]');pg.click('[data-e="0"]');print('f3a',ac())
    for k,j in enumerate([1,0,2]):
        for q in range(3): pg.click(f'[data-t="{q}"]')
        sh(f'3_{k}')
        if k==0: pg.click('[data-e="0"]');print('f3e',ac())
        pg.click(f'[data-e="{j}"]')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula();pg.click('[data-h="0"]');sh('4_0')
    for k in range(3): pg.click('#bAv');sh(f'4_{k+1}')
    pg.click('[data-q="1"]');print('f4e',ac());pg.click('[data-q="0"]')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula();pg.click('[data-h="2"]');tap(240,260+76);print('f5e',ac())
    for k,j in enumerate([0,2,1,0]): sh(f'5_{k}');tap(240,260+j*76)
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
