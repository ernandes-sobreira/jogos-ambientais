from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s01/jogo/index.html'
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s1_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.screenshot(path=f'/tmp/s1_{w}_capa.png')
    pg.click('#bE');pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/s1_{w}_perfil.png');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    LL=[[.6],[.44,.2],[.15,.5],[.62],[.14,.4,.18]]
    for i,L in enumerate(LL):
        pg.click('#bMx');pg.wait_for_timeout(700);sh('1mx') if i==1 else None;pg.wait_for_timeout(1100)
        if i==1: pg.click('#bRg');print('f1e',ac())
        b=496
        for f in L:
            tap(200,b-f*360/2);b-=f*360
        sh(f'1_{i}') if i in(1,4) else None
        pg.click('#bRg')
        if i<4: pg.click('#bPx')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    tap(130,490);print('f2a',ac())
    for i,hh in enumerate([0,1,1,0,1]):
        sh(f'2n{i}') if i in(1,2,4) else None
        drag(70,404,415,404);sh(f'2z{i}')
        if i==1: tap(130,490);print('f2e',ac())
        tap(130+hh*220,490)
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.click('#bCf');print('f3e',ac())
    for n,S in enumerate([['sal'],['oleo'],['acucar','areia'],['gelo'],['sal','oleo','limalha']]):
        for k in S: pg.click(f'[data-i="{k}"]')
        sh(f'3_{n}') if n in(2,3,4) else None
        pg.click('#bCf')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    for q in range(8): pg.click('#bA')
    sh('4a');pg.click('#bRg');print('f4e',ac());pg.click('#bNv')
    for q in range(7): pg.click('#bA')
    pg.click('#bB');sh('4b');pg.click('#bRg')
    for q in range(4): pg.click('#bA')
    sh('4c');pg.click('#bRg');drag(60+40*3.6,360,60+72*3.6,360);sh('4d');pg.click('#bCf')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    tap(87,515);print('f5a',ac())
    for i,k in enumerate([0,2,1,0]):
        for t in ([2,3] if i!=1 else [0,1,2,3]):
            pg.click(f'[data-t="{t}"]');sh(f'5_{i}_{t}') if (i,t) in((0,2),(1,1),(1,2),(1,3),(2,3),(2,2)) else None
        if i==2: tap(87+2*152,515);print('f5e',ac())
        tap(87+k*152,515)
    sh('5f');print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
