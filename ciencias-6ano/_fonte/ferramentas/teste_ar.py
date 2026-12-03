from playwright.sync_api import sync_playwright
URL='file:///home/claude/ar/jogo/index.html'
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
    ac=lambda:pg.locator('#acao').inner_text()[:70]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    bx=lambda v:40+420*v/100
    drag((bx(75),313),(bx(98),313));print('f1',ac())
    drag((bx(98),313),(bx(100),313));drag((bx(50),313),(bx(99),313));drag((bx(25),313),(bx(78),313))
    print('f1b',ac());pg.screenshot(path=f'/tmp/ar_{w}_1.png');pg.wait_for_timeout(2800);print('res1',big());nx()
    sx=lambda v:60+380*(v-1)/3
    drag((sx(2),318),(sx(2.9),318));print('f2',ac());drag((sx(2.9),318),(sx(3.38),318));pg.screenshot(path=f'/tmp/ar_{w}_2.png');pg.wait_for_timeout(3000);print('res2',big());nx()
    X=lambda a:56+(a-1958)/66*400
    drag((X(1990),150),(X(2016),150));print('f3',ac());drag((X(2016),150),(X(2015),150));print('f3b',ac())
    drag((X(1965),150),(X(1995),150));print('f3c',ac());drag((X(1995),150),(X(2018),150));pg.screenshot(path=f'/tmp/ar_{w}_3.png');pg.wait_for_timeout(3000);print('res3',big());nx()
    Yv=lambda v:40+230-v/12*230
    drag((240,Yv(11.1)),(240,Yv(8)));print('f4',ac());drag((240,Yv(8)),(240,Yv(5.9)));pg.screenshot(path=f'/tmp/ar_{w}_4.png');pg.wait_for_timeout(3000);print('res4',big());nx()
    ord_=pg.evaluate("__a.G.ord.map(k=>FEN[k])")
    Q=[('N','+'),('N','-'),('H','+'),('H','-')];qx=lambda i:56+120+(i%2)*260+125;qy=lambda i:140+(i//2)*96+43
    tap(qx(0),qy(0)) if (ord_[0]['o'],ord_[0]['e'])!=Q[0] else tap(qx(3),qy(3));print('f5 erro',ac())
    for it in ord_:
        i=Q.index((it['o'],it['e']));tap(qx(i),qy(i))
    pg.screenshot(path=f'/tmp/ar_{w}_5.png');pg.wait_for_timeout(2800);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
