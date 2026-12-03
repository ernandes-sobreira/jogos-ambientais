from playwright.sync_api import sync_playwright
import math
URL='file:///home/claude/vacina/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(40))
    def drag(a,c):
        pg.mouse.move(*P(*a));pg.mouse.down();pg.mouse.move(*P(*c),steps=6);pg.mouse.up();pg.wait_for_timeout(120)
    ac=lambda:pg.locator('#acao').inner_text()[:110]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    tap(300,300)
    for _ in range(40):
        if pg.evaluate("__a.G.fim"):break
        if pg.locator('#bTd').count(): pg.click('#bTd');pg.wait_for_timeout(150)
        else: tap(240,180)
    print('f1',ac());pg.screenshot(path=f'/tmp/ec_{w}_1.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    # fase 2: grade de muros
    alvo=pg.evaluate("""()=>{const P=__a.G.P;const xs=[120,200,280,360],ys=[110,190,270];return P.filter(a=>xs.some(x=>Math.abs(a.x-x)<14)||ys.some(y=>Math.abs(a.y-y)<14)).map(a=>[a.x,a.y]);}""")
    print('alvo',len(alvo))
    for x,y in alvo: 
        pg.evaluate(f"(()=>{{const P=__a.G.P;let b=null,bd=1e9;P.forEach(a=>{{const d=Math.hypot(a.x-{x},a.y-{y});if(d<bd){{bd=d;b=a;}}}});b.vac=true;}})()")
    print('vac',pg.evaluate("__a.G.P.filter(a=>a.vac).length"),pg.locator('#info').inner_text())
    pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/p2_{w}.png')
    pg.click('#bVr');pg.wait_for_timeout(8500);print('f2',ac())
    pg.screenshot(path=f'/tmp/ec_{w}_2.png')
    if pg.locator('#bCont').count():pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    else: print('f2 falhou');return
    X=lambda v:56+v/100*390
    for cov in [20,40,60,70,80,90]:
        drag((X(30 if cov==20 else prev),300),(X(cov),300)) if False else None
        pg.evaluate(f"__a.G.cov={cov}");pg.click('#bRd');pg.wait_for_timeout(100)
    pg.click('#bMk');drag((X(50),200),(X(65),200));pg.screenshot(path=f'/tmp/ec_{w}_3.png');pg.click('#bCf');pg.wait_for_timeout(300);print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    import math as m
    O=(56,40,390,270);Xr=lambda r:O[0]+m.log10(r)/m.log10(20)*O[2];Yv=lambda v:O[1]+O[3]-v/100*O[3]
    for r0,alvo_ in [(1.28,22),(1.8,44),(2.79,64),(15,93)]:
        drag((Xr(r0),Yv(50)),(Xr(r0),Yv(30 if r0==1.28 else alvo_)))
        if r0==1.28: print('f4 erro',ac());drag((Xr(r0),Yv(30)),(Xr(r0),Yv(alvo_)))
    pg.screenshot(path=f'/tmp/ec_{w}_4.png');print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    n=pg.evaluate("(()=>{const P=__a.G.P;let n=0;P.forEach((a,i)=>{if(a.vul)a.nb.forEach(j=>{if(!P[j].vul&&!P[j].vac){P[j].vac=true;n++;}});});return n;})()")
    print('anel',n,pg.locator('#info').inner_text())
    pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/p5_{w}.png')
    pg.click('#bVr');pg.wait_for_timeout(8500);print('f5',ac());pg.screenshot(path=f'/tmp/ec_{w}_5.png')
    if pg.locator('#bCont').count():pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
    else:print('f5 falhou',err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
