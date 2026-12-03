from playwright.sync_api import sync_playwright
URL='file:///home/claude/feijao/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:pg.mouse.click(*P(x,y))
    ac=lambda:pg.locator('#acao').inner_text()[:170]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    def aula(shot):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: pg.screenshot(path=shot)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula(f'/tmp/fa_{w}_a1.png');pg.click('[data-h="1"]')
    for d in range(5):
        pg.click('#bDia')
        for i in range(3): tap(90+i*150,180);pg.wait_for_timeout(60)
        if d==2: pg.screenshot(path=f'/tmp/fa_{w}_1b.png')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula(f'/tmp/fa_{w}_a2.png');pg.click('[data-h="1"]')
    H={'luz':[1,2.5,4,5.5,7,8,9],'esc':[1.5,4,7,10,13,16,17.5]}
    for d in [2,4,6]:
        pg.click('#bDia')
        for i,k in enumerate(['luz','esc']):
            tap([150,350][i],320-H[k][d]*11);pg.wait_for_timeout(80);pg.click('#bAn')
        if d==4: pg.screenshot(path=f'/tmp/fa_{w}_2a.png')
    print('f2',ac());pg.screenshot(path=f'/tmp/fa_{w}_2.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula(f'/tmp/fa_{w}_a3.png');pg.click('[data-h="1"]')
    for d in range(8):
        off=pg.evaluate("(()=>{let x=0;__a.G.seg.forEach(a=>x+=Math.sin(a));return x;})()")
        if off>0: pg.click('#bGi')
        pg.click('#bDi');pg.wait_for_timeout(60)
    print('f3',ac());pg.screenshot(path=f'/tmp/fa_{w}_3.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula(f'/tmp/fa_{w}_a4.png');pg.click('[data-h="0"]')
    for hr in range(2,13,2):
        pg.click('#bH');pg.wait_for_timeout(60)
        if hr in (2,4,6):
            s=min(18,2.3*hr);tap(200,320-s*11);pg.wait_for_timeout(60);pg.click('#bAn')
    print('f4',ac());pg.screenshot(path=f'/tmp/fa_{w}_4.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula(f'/tmp/fa_{w}_a5.png')
    for k,i in enumerate([2,3,6,0,1,4]):
        pg.click(f'[data-m="{k}"]');tap(40+(i%4)*100+50,60+(i//4)*80+40)
    pg.screenshot(path=f'/tmp/fa_{w}_5a.png');pg.click('#bSm');pg.wait_for_timeout(4200);print('f5',ac());pg.screenshot(path=f'/tmp/fa_{w}_5.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big())
    pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
