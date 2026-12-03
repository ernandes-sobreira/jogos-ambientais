from playwright.sync_api import sync_playwright
URL='file:///home/claude/genes/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    tap=lambda x,y:pg.mouse.click(*P(x,y))
    ac=lambda:pg.locator('#acao').inner_text()[:150]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    for _ in range(10): tap(250,250);pg.wait_for_timeout(520)
    pg.screenshot(path=f'/tmp/sg_{w}_1a.png')
    for _ in range(5): pg.click('#b10');pg.wait_for_timeout(2200)
    print('f1',ac());pg.screenshot(path=f'/tmp/sg_{w}_1.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    X0,Y0,CS=150,110,92
    for sol in [['Vv','Vv','Vv','Vv'],['Vv','Vv','vv','vv'],['VV','Vv','Vv','vv']]:
        st=['VV','Vv','vv']
        for q,g in enumerate(sol):
            for _ in range(st.index(g)+1): tap(X0+(q%2)*CS+46,Y0+(q//2)*CS+46)
        pg.wait_for_timeout(200);print('f2',ac());pg.screenshot(path=f'/tmp/sg_{w}_2.png');pg.click('#bNx2')
    pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    pg.click('#bRp');print('f3',ac())
    for _ in range(4): pg.click('#bMa')
    pg.click('#bRp');print('f3',ac());pg.wait_for_timeout(300);pg.screenshot(path=f'/tmp/sg_{w}_3.png')
    if not pg.locator('#bCont').count(): pg.click('#bMa');pg.click('#bRp');print('f3b',ac())
    pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    pg.click('#bRd');pg.wait_for_timeout(4600);print('f4',ac())
    for i in range(3):
        if i==0: pg.click('#bMa');pg.click('#bMa');pg.click('#bMa')
        else: pg.click('#bMa')
        pg.click('#bRd');pg.wait_for_timeout(4600);print('f4',ac())
        if pg.locator('#bCont').count():break
    pg.screenshot(path=f'/tmp/sg_{w}_4.png');pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    F=pg.evaluate("1")  # mst greedy by tapping
    F=[[80,80],[230,60],[390,100],[130,260],[300,240],[420,300]]
    import math
    em=[0];ed=[]
    while len(em)<6:
        b_=min(((a,j) for a in em for j in range(6) if j not in em),key=lambda e:math.dist(F[e[0]],F[e[1]]));em.append(b_[1]);ed.append(b_)
    # erro: isolado primeiro
    pg.click('#bRd');pg.wait_for_timeout(4600);print('f5x',ac())
    for a,c in ed: tap(*F[a]);tap(*F[c])
    print('f5c',ac(),pg.locator('#info').inner_text());pg.screenshot(path=f'/tmp/sg_{w}_5a.png')
    pg.click('#bRd');pg.wait_for_timeout(4600);print('f5',ac());pg.screenshot(path=f'/tmp/sg_{w}_5.png')
    if pg.locator('#bCont').count():pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
    else:print('f5 falhou',err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
