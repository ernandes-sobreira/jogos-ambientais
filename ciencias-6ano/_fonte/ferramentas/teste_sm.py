from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/clima/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    def drag(a,c,n=10):
        pg.mouse.move(*P(*a));pg.mouse.down()
        for k in range(1,n+1):pg.mouse.move(*P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n));pg.wait_for_timeout(12)
        pg.mouse.up();pg.wait_for_timeout(150)
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(200))
    ac=lambda:pg.locator('#acao').inner_text()[:80]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    GY,VX,RA=290,230,190
    sp=lambda phi:(VX-math.cos(math.radians(phi))*RA,GY-math.sin(math.radians(phi))*RA)
    cur=90
    for k,J in enumerate([172,80,355]):
        e=pg.evaluate(f"ELEV({J})");l=pg.evaluate(f"LADO({J})");phi=e if l=='N' else 180-e
        if k==0: drag(sp(90),sp(120)); print('f1 erro',ac())
        drag(sp(90 if k else 120),sp(phi));print('f1',k,ac()[:50]);pg.wait_for_timeout(2700)
    pg.screenshot(path=f'/tmp/sm_{w}_1.png');pg.wait_for_timeout(300);print('res1',big());nx()
    Jx=lambda J:40+(J-1)/364*420
    drag((Jx(15),345),(Jx(120),345));print('f2',ac()[:60]);drag((Jx(120),345),(Jx(38),345));print('f2b',ac()[:50]);drag((Jx(38),345),(Jx(309),345));pg.screenshot(path=f'/tmp/sm_{w}_2.png');pg.wait_for_timeout(3000);print('res2',big());nx()
    OX,OY,RX,RY=230,178,170,120
    ep=lambda th:(OX+math.cos(math.radians(th))*RX,OY-math.sin(math.radians(th))*RY)
    drag(ep(60),ep(100));print('f3',ac()[:60]);drag(ep(100),ep(2));print('f3a',ac()[:50]);drag(ep(2),ep(182));print('f3b',ac()[:50]);drag(ep(182),ep(136));pg.screenshot(path=f'/tmp/sm_{w}_3.png');pg.wait_for_timeout(3000);print('res3',big());nx()
    bx=lambda i:56+i*400/12+16
    tap(bx(11),200);print('f4',ac()[:60]);tap(bx(10),250);print('f4a',ac()[:50]);tap(bx(0),250);pg.screenshot(path=f'/tmp/sm_{w}_4.png');pg.wait_for_timeout(3000);print('res4',big());nx()
    X=lambda i:56+(i+.5)/12*400
    drag((X(5),150),(X(11),150));print('f5',ac()[:50]);drag((X(11),150),(X(8),150));drag((X(8),150),(X(7),150));pg.screenshot(path=f'/tmp/sm_{w}_5.png');pg.wait_for_timeout(3000);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
