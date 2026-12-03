from playwright.sync_api import sync_playwright
URL='file:///home/claude/micro/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    ac=lambda:pg.locator('#acao').inner_text()[:150]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/mi_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    for k in range(3): pg.click('#bT')
    sh('1a')
    for i,r in enumerate([12,2,3]):
        tap(90+i*150,230);tap(230,262-r*14)
        if i==0: sh('1b')
        pg.click('#bAn')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    for k in range(3): pg.click('#bD')
    SPt=[[(-22,-18),(10,-22),(-6,-4),(22,-6),(-24,10),(4,14),(24,18),(-8,26)],[(-14,-8),(16,12)],[(6,2)]]
    for i in range(3):
        for dx,dy in SPt[i]: tap([90,240,390][i]+dx,170+dy)
    sh('2');pg.click('#bCt');print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="0"]')
    def scrub():
        pg.mouse.move(*P(150,40));pg.mouse.down()
        for y in range(40,300,12):
            pg.mouse.move(*P(140,y),steps=2);pg.mouse.move(*P(300,y),steps=4)
        pg.mouse.up()
    scrub();sh('3a');pg.wait_for_timeout(6500);print('f3a',ac());pg.click('#bSb');pg.mouse.move(*P(150,40));pg.mouse.down()
    for it in range(16):
        for y in range(40,300,14):
            pg.mouse.move(*P(140,y),steps=2);pg.mouse.move(*P(300,y),steps=3)
        if it==4: sh('3b')
        if pg.locator('#bCont').count():break
        pg.wait_for_timeout(900)
    pg.mouse.up();print('f3',ac())
    pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4')
    CX=[(128,120),(352,120),(128,280),(352,280)]
    pg.click('[data-b="0"]');tap(*CX[1]);print('f4e',ac())
    for i in range(4): pg.click(f'[data-b="{i}"]');tap(*CX[i]);(sh('4') if i==1 else None)
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    for T in [10,70,35,40]:
        tap(380,318-T*3);pg.click('#bEs');pg.wait_for_timeout(3300);print('f5',ac());sh(f'5_{T}')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
