from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/morro/jogo/index.html'
NIV=lambda k,x:60+k*48+16*math.sin((x-20)/60)
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:pg.mouse.click(*P(x,y))
    def drag(a,c):
        pg.mouse.move(*P(*a));pg.mouse.down();pg.mouse.move(*P(*c),steps=10);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:160]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    def aula(n,shot):
        for i in range(n):
            pg.wait_for_timeout(150)
            if i==1: pg.screenshot(path=shot)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula(3,f'/tmp/cm_{w}_a1.png');pg.click('[data-h="2"]')
    for k in range(3): tap(150,66+k*112);pg.wait_for_timeout(2900)
    print('f1',ac());pg.screenshot(path=f'/tmp/cm_{w}_1.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula(3,f'/tmp/cm_{w}_a2.png');pg.click('[data-h="1"]')
    for nb in [2,2,4]:
        for _ in range(nb): pg.click('#bMa')
        pg.click('#bCh');pg.wait_for_timeout(2900);print('f2',ac())
    pg.screenshot(path=f'/tmp/cm_{w}_2.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula(3,f'/tmp/cm_{w}_a3.png');pg.click('[data-h="0"]')
    for i,d in enumerate([3.5,5.5,8]):
        pg.click(f'[data-l="{i}"]');pg.click('#bEn');pg.wait_for_timeout(int(d*700));pg.click('#bPa');pg.wait_for_timeout(int(d*350));
        if pg.locator('#bPa').count():pg.click('#bPa')
        print('f3',ac())
    pg.screenshot(path=f'/tmp/cm_{w}_3.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula(3,f'/tmp/cm_{w}_a4.png');pg.click('[data-h="1"]');pg.wait_for_timeout(6500);print('f4demo',ac());pg.screenshot(path=f'/tmp/cm_{w}_4d.png')
    for k in range(4): drag((25,NIV(k,25)+24),(455,NIV(k,455)+24))
    print('f4r',ac());pg.click('#bCh');pg.wait_for_timeout(6500);print('f4',ac());pg.screenshot(path=f'/tmp/cm_{w}_4.png')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula(3,f'/tmp/cm_{w}_a5.png')
    AR=[(130,78),(345,78),(130,180),(345,180),(130,253),(345,253)]
    for i,n in [(0,3),(1,3),(2,1),(3,1),(4,1),(5,2)]:
        for _ in range(n): tap(*AR[i])
    print('f5',ac());pg.screenshot(path=f'/tmp/cm_{w}_5.png');pg.click('#bOk');pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big())
    pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
