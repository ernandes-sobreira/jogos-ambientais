from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/ceu/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(90))
    def drag(x0,y0,x1,y1,st=6):
        pg.mouse.move(*P(x0,y0));pg.mouse.down();pg.mouse.move(*P(x1,y1),steps=st);pg.mouse.up();pg.wait_for_timeout(80)
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/ce_{w}_{n}.png')
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="2"]')
    pg.click('#bRe');print('f1e',ac())
    for n,k in enumerate([4,0,2,6]):
        a=k*math.pi/4;x,y=250-math.cos(a)*128,330+math.sin(a)*128
        drag(x+15,y+15,x,y);sh(f'1{n}') if n in(0,2) else None;pg.click('#bRe')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    dx=lambda d:36+(d-1)*408/74
    pg.click('#bCh');print('f2e',ac())
    for d,bt in [(8,'#bCh'),(23,'#bNo'),(37,'#bCh'),(52,'#bNo')]:
        drag(dx(d)-20,430,dx(d),430);sh(f'2_{d}') if d in(8,23) else None;pg.click(bt)
    print('f2m',ac());drag(dx(62),430,dx(66),430);sh('2p');pg.click('#bPv')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="1"]')
    pg.click('#bCf');print('f3e',ac())
    for n,th in enumerate([0,180,90,270]):
        a=math.radians(th);x,y=262-math.cos(a)*70,340+math.sin(a)*70
        drag(x+8,y+8,x,y);sh(f'3{n}');pg.click('#bCf')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="0"]')
    tap(200,96);print('f4e',ac())
    for pts in [[[110,140],[110,280],[58,205],[166,195]],[[300,128],[342,150],[384,172]],[[236,300],[278,330],[312,372],[326,424],[360,468],[410,470],[440,432]]]:
        for q,(x,y) in enumerate(pts):
            tap(x,y)
            if q==1: sh(f'4l{len(pts)}')
    sh('4m');pg.click('#bAn');print('f4x',ac())
    for k in range(3): pg.click('#bMa')
    sh('4jan');pg.click('#bAn')
    for k in range(3): pg.click('#bMa')
    pg.click('#bAn')
    for k in range(3): pg.click('#bMa')
    sh('4jul');pg.click('#bAn')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="2"]')
    pg.click('#bOb');print('f5e',ac())
    for o,L in [(0,60),(1,55),(2,52.5)]:
        pg.click(f'[data-o="{o}"]');sh(f'5b{o}');x=44+L*5.4;drag(x-30,430,x,430);sh(f'5n{o}');pg.click('#bOb')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
