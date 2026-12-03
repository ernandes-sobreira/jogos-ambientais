from playwright.sync_api import sync_playwright
URL='file:///home/claude/selecao/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(60))
    ac=lambda:pg.locator('#acao').inner_text()[:100]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    def cacar(pref,n):
        ins=pg.evaluate("__a.G.c.ins.map(i=>[i.x,i.y,i.cl,i.vivo])")
        alvo=sorted([i for i in ins if i[3]],key=lambda i:pref(i[2]))[:n]
        for x,y,cl,v in alvo:tap(x,y)
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    cacar(lambda c:-c,16);pg.screenshot(path=f'/tmp/sc_{w}_1a.png');pg.wait_for_timeout(15500);pg.screenshot(path=f'/tmp/sc_{w}_1.png');print('f1',ac());pg.wait_for_timeout(4000);print('card ainda',pg.evaluate('__a.G.et'));pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    for g in range(3):
        pg.wait_for_timeout(200);cacar(lambda c:-c,14);pg.wait_for_timeout(10500)
        if g==2:pg.screenshot(path=f'/tmp/sc_{w}_2.png')
        pg.wait_for_timeout(2000);pg.click('#bCont');pg.wait_for_timeout(300)
    print('f2',pg.evaluate("__a.G.hs"));pg.wait_for_timeout(500);print('res2',big());nx()
    for g in range(3):
        pg.wait_for_timeout(200);cacar(lambda c:c,14)
        if g==0:pg.screenshot(path=f'/tmp/sc_{w}_3a.png')
        pg.wait_for_timeout(10500);pg.wait_for_timeout(1000);pg.click('#bCont');pg.wait_for_timeout(300)
    print('f3',pg.evaluate("__a.G.hs"));pg.wait_for_timeout(500);print('res3',big());nx()
    cacar(lambda c:0,22);pg.wait_for_timeout(12500);pg.screenshot(path=f'/tmp/sc_{w}_4.png');print('f4',ac());pg.wait_for_timeout(1000);pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    bx=lambda i:60+i*72+10+26
    for i,v in enumerate([5,10,20,30,35]):
        pg.mouse.move(*P(bx(i),280-40));pg.mouse.down();pg.mouse.move(*P(bx(i),280-200*v/100),steps=4);pg.mouse.up()
    print(pg.evaluate("__a.G.pv"));pg.click('#bSim');pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/sc_{w}_5.png');print('f5',ac());pg.wait_for_timeout(1000);pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
