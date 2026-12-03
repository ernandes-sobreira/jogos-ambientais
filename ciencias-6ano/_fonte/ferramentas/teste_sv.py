import sys
from playwright.sync_api import sync_playwright
URL='file:///home/claude/solo/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/sv_{w}_0.png')
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    def drag(a,b2,steps=12,hold=0):
        pg.mouse.move(*P(*a));pg.mouse.down()
        for k in range(1,steps+1):
            pg.mouse.move(*P(a[0]+(b2[0]-a[0])*k/steps,a[1]+(b2[1]-a[1])*k/steps));pg.wait_for_timeout(15)
        if hold:pg.wait_for_timeout(hold)
        pg.mouse.up();pg.wait_for_timeout(120)
    def G(e):return pg.evaluate("()=>{const G=__a.G;return "+e+"}")
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    # F1: regador handle at fx,fy ; tip x = fx-60
    for X in [130,380,630]:
        fx,fy=G('[G.fx,G.fy]');pg.mouse.move(*P(fx,fy+20));pg.mouse.down()
        for k in range(1,13):pg.mouse.move(*P(fx+(X+60-fx)*k/12,fy+20+(60-fy-20)*k/12));pg.wait_for_timeout(15)
        pg.wait_for_timeout(3400);pg.mouse.up()
    pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/sv_{w}_1.png');print('f1 ag',G('G.ag'))
    pg.click('[data-o="2"]');pg.wait_for_timeout(1200);pg.click('[data-o="1"]');pg.wait_for_timeout(1800)
    print('res1',pg.locator('.big').inner_text());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    # F2: steer target = finger y-55
    fol=G('G.fol.map(f=>[f.x,f.y])');pts=sorted(fol,key=lambda p:p[0])[:0]
    route=[]
    import math
    cur=(380,96);rest=fol[:]
    for _ in range(6):
        n=min(rest,key=lambda p:math.hypot(p[0]-cur[0],p[1]-cur[1]));rest.remove(n);route.append(n);cur=n
    route+= [(160,250),(400,300),(628,226)]
    pg.mouse.move(*P(380,146));pg.mouse.down()
    for (x,y) in route:
        pg.mouse.move(*P(x,min(371,y+50)))
        for _ in range(60):
            pg.wait_for_timeout(50)
            hx,hy=G('G.seg[0]')
            if math.hypot(hx-x,hy-y)<10:break
    pg.mouse.up();pg.wait_for_timeout(600);pg.screenshot(path=f'/tmp/sv_{w}_2.png');print('f2',G('[G.com,G.raiz,G.tempo|0]'))
    pg.wait_for_timeout(4500);print('res2',pg.locator('.big').inner_text());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    # F3: wrong first then right
    Pu=lambda u:(60+580*u,110+190*u)
    for j in [3,4,5]:
        x,y=Pu((j+.5)/6);pg.mouse.click(*P(x,y-10));pg.wait_for_timeout(100)
    pg.wait_for_timeout(3600);print('f3a',G('G.perda'),pg.locator('#acao').inner_text()[:60])
    for j in [3,5,0,2]:
        x,y=Pu((j+.5)/6);pg.mouse.click(*P(x,y-10));pg.wait_for_timeout(100)
    pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/sv_{w}_3.png');pg.wait_for_timeout(2500);print('f3 bar',G('G.bar'),G('G.perda'))
    print('res3',pg.locator('.big').inner_text());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    # F4
    pg.click('[data-o="1"]');pg.wait_for_timeout(1600)
    for d in range(5):
        mesa=G('G.mesa.slice()')
        while mesa:
            k=mesa[0];i=0;sx,sy=60,62
            dest=(270,260) if k in('ban','cafe','leg','fru') else (520,280)
            drag((sx,sy),(dest[0],dest[1]+48));mesa=G('G.mesa.slice()')
        for _ in range(G('G.v-G.s')):drag((688,250),(270,300))
        if G('G.ar')<=1:
            pg.click('#bGa');pg.wait_for_timeout(100)
            pg.mouse.move(*P(200,300));pg.mouse.down()
            for k in range(8):
                pg.mouse.move(*P(330,300));pg.wait_for_timeout(20);pg.mouse.move(*P(200,300));pg.wait_for_timeout(20)
            pg.mouse.up()
        if d==2:pg.screenshot(path=f'/tmp/sv_{w}_4.png')
        pg.click('#bDia');pg.wait_for_timeout(1600)
    pg.wait_for_timeout(1000);print('res4',pg.locator('.big').inner_text(),G('0') if False else '');pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    # F5: target uses: ing mata(1), sua direto(4), sua direto(4), pla conv(3), casa horta(5), rio mata(1)
    R=lambda i:(24+(i%3)*246+116,96+(i//3)*136+70)
    alvo=[1,4,4,3,5,1]
    for i,u in enumerate(alvo):
        for _ in range(8):
            if G(f'G.uso[{i}]')==u:break
            pg.mouse.click(*P(*R(i)));pg.wait_for_timeout(80)
    pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/sv_{w}_5.png');print('f5',G('G.uso'))
    pg.wait_for_timeout(2000);print('res5',pg.locator('.big').inner_text());pg.click('#bNx');pg.wait_for_timeout(400)
    pg.screenshot(path=f'/tmp/sv_{w}_6.png');print('total',pg.evaluate('__a.S.tot'),'erros',err)
    pg.click('#bV');pg.click('#bG');pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/sv_{w}_g.png',full_page=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
