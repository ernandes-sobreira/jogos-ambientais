import math
from playwright.sync_api import sync_playwright
URL='file:///home/claude/tempo/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    def drag(a,c,n=12,hold=0):
        pg.mouse.move(*P(*a));pg.mouse.down()
        for k in range(1,n+1):pg.mouse.move(*P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n));pg.wait_for_timeout(15)
        if hold:pg.wait_for_timeout(hold)
        pg.mouse.up();pg.wait_for_timeout(150)
    G=lambda e:pg.evaluate("()=>{const G=__a.G;return "+e+"}")
    big=lambda:pg.locator('.big').inner_text()
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    # F1: one wrong then correct
    SP={'abrigo':(470,226),'parede':(596,200),'arvore':(300,300),'grama':(664,318),'mastro':(724,58),'sala':(96,214)}
    card=lambda i:(250+i*90,40)
    drag(card(0),(SP['parede'][0],SP['parede'][1]+50));print('f1 erro:',pg.locator('#acao').inner_text()[:50])
    for i,s in enumerate(['abrigo','grama','mastro','sala']):drag(card(i),(SP[s][0],SP[s][1]+50))
    pg.screenshot(path=f'/tmp/et_{w}_1.png');pg.wait_for_timeout(2000);print('res1',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    # F2: follow cloud
    for r in range(3):
        pg.mouse.move(*P(G('G.bx'),280));pg.mouse.down()
        for _ in range(400):
            if G('G.fase')!='pegar':break
            pg.mouse.move(*P(G('G.cx'),280));pg.wait_for_timeout(40)
        pg.mouse.up()
        if r==0:pg.screenshot(path=f'/tmp/et_{w}_2.png')
        ok=G('RODADAS[G.r].ok');pg.click(f'[data-o="{ok}"]');pg.wait_for_timeout(2900)
    pg.wait_for_timeout(300);print('res2',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500);pg.click('[data-o="1"]');pg.wait_for_timeout(3000);pg.screenshot(path=f'/tmp/et_{w}_3a.png');pg.click('#bOk');pg.wait_for_timeout(300)
    for d in range(5):
        pg.wait_for_timeout(1800)
        ok=G('DIAS3[G.d].ok');pg.click(f'[data-o="{1-ok}"]');pg.wait_for_timeout(200);pg.click(f'[data-o="{ok}"]');pg.wait_for_timeout(800)
        if d==0:pg.screenshot(path=f'/tmp/et_{w}_3.png')
        pg.wait_for_timeout(2700)
    print('res3',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    pg.click('[data-o="2"]');pg.wait_for_timeout(1200);pg.wait_for_timeout(2600)
    X=lambda i:80+i*66
    drag((380,95),(X(3),95));pg.wait_for_timeout(2800)
    drag((380,95),(X(7),95));print('f4 d2:',pg.locator('#acao').inner_text()[:90]);drag((X(7),95),(X(0),95));pg.screenshot(path=f'/tmp/et_{w}_4b.png')
    pg.click('#bNen');pg.wait_for_timeout(2900)
    print('res4',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    R=lambda i:(30+i*240+110,250+48)
    for i,n in enumerate([2,1,2]):
        for _ in range(n):pg.mouse.click(*P(*R(i)));pg.wait_for_timeout(100)
    print('f5',pg.locator('#acao').inner_text()[:80]);pg.mouse.click(*P(*R(2)));pg.mouse.click(*P(*R(2)));pg.wait_for_timeout(100)
    pg.mouse.click(*P(*R(1)));pg.wait_for_timeout(3500);pg.screenshot(path=f'/tmp/et_{w}_5.png');pg.wait_for_timeout(3500)
    print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/et_{w}_6.png');print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
