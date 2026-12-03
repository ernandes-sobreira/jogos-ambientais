from playwright.sync_api import sync_playwright
URL='file:///home/claude/luz/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:pg.mouse.click(*P(x,y))
    def drag(a,c):
        pg.mouse.move(*P(*a));pg.mouse.down();pg.mouse.move(*P(*c),steps=8);pg.mouse.up();pg.wait_for_timeout(150)
    ac=lambda:pg.locator('#acao').inner_text()[:140]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    # F1
    for d in [10,15,20,30]:
        for tent in range(3):
            pg.click(f'[data-d="{d}"]');pg.click('#bAc')
            for _ in range(400):
                bs=pg.evaluate("__a.G.bol.filter(b=>b.vivo&&b.y<250).map(b=>[b.x,b.y])")
                for x,y in bs[:2]: tap(x,y)
                if pg.evaluate("__a.G.fase")=='escolher':break
                pg.wait_for_timeout(60)
            print('f1',d,ac())
            if pg.evaluate(f"__a.G.feito[{d}]")!=None:break
        if d==10: pg.screenshot(path=f'/tmp/bl_{w}_1a.png')
    pg.screenshot(path=f'/tmp/bl_{w}_1.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    # F2
    sx=lambda d:67+d*6
    for d in [20,30,14]:
        drag((sx(40 if d==20 else 25),200),(sx(d),200))
        if not pg.locator('#bNx2').count():
            for _ in range(10):
                cur=pg.evaluate('__a.G.d')
                if pg.locator('#bNx2').count():break
                pg.click('#bMa' if cur<d else '#bMn')
        print('f2',ac());pg.screenshot(path=f'/tmp/bl_{w}_2_{d}.png');pg.click('#bNx2')
    pg.wait_for_timeout(300);print('f2g',ac());pg.screenshot(path=f'/tmp/bl_{w}_2.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    # F3
    for sol in [[('c',1),('c',1)],[('l',1)]*3,[('ti',-1)]*2]:
        if sol[0][0]=='l': pg.click('[data-q="c"][data-s="1"]')  # um erro de proposito
        for q,s in sol:
            if pg.locator('#bRe').count(): pg.click('#bRe')
            pg.click(f'[data-q="{q}"][data-s="{s}"]');pg.wait_for_timeout(80)
        print('f3',ac())
        if pg.locator('#bRe').count():
            pg.click('#bRe')
            for q,s in sol: pg.click(f'[data-q="{q}"][data-s="{s}"]')
            print('f3b',ac())
        pg.screenshot(path=f'/tmp/bl_{w}_3.png');pg.click('#bNx3')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    # F4
    for alvo in [[6,6,1,6],[1,6,6,6]]:
        for i,v in enumerate(alvo):
            for _ in range(v-1): pg.click(f'[data-i="{i}"][data-s="1"]')
        pg.wait_for_timeout(500);print('f4',ac());pg.screenshot(path=f'/tmp/bl_{w}_4.png');pg.click('#bNx4')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    # F5
    pg.click('#bRd');pg.wait_for_timeout(6700);print('f5a',ac())
    for _ in range(8): pg.click('#bMn')
    pg.click('#bRd');pg.wait_for_timeout(6700);print('f5b',ac());pg.screenshot(path=f'/tmp/bl_{w}_5a.png')
    pg.click('#bNb');pg.click('#bRd');pg.wait_for_timeout(6700);print('f5c',ac())
    pg.click('#bMn');pg.click('#bMn');pg.click('#bRd');pg.wait_for_timeout(6700);print('f5d',ac());pg.screenshot(path=f'/tmp/bl_{w}_5.png')
    if pg.locator('#bCont').count():pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
    else:print('f5 falhou',err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
