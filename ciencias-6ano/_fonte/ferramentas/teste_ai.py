from playwright.sync_api import sync_playwright
URL='file:///home/claude/agua2/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    def drag(a,c,n=10):
        pg.mouse.move(*P(*a));pg.mouse.down()
        for k in range(1,n+1):pg.mouse.move(*P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n));pg.wait_for_timeout(12)
        pg.mouse.up();pg.wait_for_timeout(150)
    P2=lambda q:P(q[0],q[1])
    def hold(x,y,ms):pg.mouse.move(*P(x,y));pg.mouse.down();pg.wait_for_timeout(ms);pg.mouse.up();pg.wait_for_timeout(150)
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(180))
    ac=lambda:pg.locator('#acao').inner_text()[:80]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    TX=lambda i:40+i*108+44
    alvo=[50.5,23.9,9.4,16.2]
    for i,a in enumerate(alvo):
        for _ in range(30):
            q=pg.evaluate(f"__a.G.q[{i}]")
            if abs(q-a)<=2:break
            if q<a: hold(TX(i),190,int(min(3000,(a-q)/14*1000)))
            else: hold(TX(i),298,int(min(3000,(q-a)/14*1000)))
    print('f1 q',pg.evaluate("__a.G.q"),ac())
    tot=pg.evaluate("__a.G.q.reduce((a,b)=>a+b,0)")
    if tot<100: hold(TX(0),190,int((100-tot)/14*1000)+120)
    pg.screenshot(path=f'/tmp/ai_{w}_1.png');pg.wait_for_timeout(3000);print('res1',big(),pg.evaluate("__a.G.q"));nx()
    PEG=pg.evaluate("PEG.map(p=>p.v)")
    tap(388,326-36)
    for _ in range(9):
        k=pg.evaluate("__a.G.k")
        if k>=8:break
        idv=PEG[pg.evaluate("__a.G.ord[__a.G.k]")];lad=[PEG[i] for i in pg.evaluate("__a.G.lad")]
        g=sum(1 for v in lad if v<idv)
        if k==3: tap(388,326-((g+1)%(len(lad)+1))*36);print('f2 erro',ac())
        tap(388,326-g*36)
        if k==4: pg.screenshot(path=f'/tmp/ai_{w}_2m.png')
    pg.screenshot(path=f'/tmp/ai_{w}_2.png');pg.wait_for_timeout(2800);print('res2',big(),pg.evaluate("__a.G.erros"));nx()
    BX=lambda i:34+i*86+39
    for d,times in [(0,2),(1,2),(2,2),(3,3)]:
        for _ in range(times):tap(BX(d),150)
    print('f3',ac());pg.screenshot(path=f'/tmp/ai_{w}_3.png');pg.wait_for_timeout(3000);print('res3',big());nx()
    tap(110,110);print('f4',ac());tap(400,190);tap(170,230);pg.screenshot(path=f'/tmp/ai_{w}_4.png');pg.wait_for_timeout(3000);print('res4',big());nx()
    for r in range(3):
        o=pg.evaluate(f"GOTAS[{r}].o")
        if r==0: tap(700,20);print('f5 erro',ac())
        tap(700,20 if o=='N' else 362)
        PP=pg.evaluate("__a.G.P.map(q=>[q[0],q[1]])")
        if r==0:
            # tenta subir o Cuiaba
            pg.mouse.move(*P2(PP[0]));pg.mouse.down();pg.mouse.move(*P2((300,270)),steps=4);pg.mouse.up();print('f5 sobe',ac()[:60])
        i0=pg.evaluate('__a.G.i');pg.mouse.move(*P2(PP[i0]));pg.mouse.down()
        for n_,q in enumerate(PP[::3]+[PP[-1]]):
            pg.mouse.move(*P2(q));pg.wait_for_timeout(8)
            if r==0 and n_%8==0 and w==1000:print(n_,q,pg.evaluate('[__a.G.i,__a.G.drag]'))
        if r==1: pg.screenshot(path=f'/tmp/ai_{w}_5m.png')
        pg.mouse.up();print('gota',r,pg.evaluate('[__a.G.r,__a.G.et,__a.G.i,__a.G.P.length]'));pg.wait_for_timeout(3300)
    pg.screenshot(path=f'/tmp/ai_{w}_5.png');pg.wait_for_timeout(3000);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
