from playwright.sync_api import sync_playwright
URL='file:///home/claude/bichos/jogo/index.html'
C5=[[20,290],[170,290],[320,290],[95,410],[245,410]]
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
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/bi_{w}_{n}.png')
    card=lambda k:tap(C5[k][0]+70,C5[k][1]+50)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==2: sh(n)
            pg.click('#bAp')
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="1"]')
    A=[(104,196),(372,150),(336,340),(150,376),(262,490)]
    for n,(x,y) in enumerate(A):
        if n==2:
            pg.mouse.move(*P(x-60,y-40));pg.mouse.down();pg.mouse.move(*P(x-30,y-10),steps=4);sh('1a');pg.mouse.move(*P(x,y),steps=3);pg.mouse.up()
        else: drag(x-50,y-30,x,y)
    sh('1b');pg.click('[data-f="0"]');tap(*A[1]);print('f1e',ac())
    for i in range(5): pg.click(f'[data-f="{i}"]');tap(*A[i])
    sh('1c');print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="0"]')
    card(1);print('f2e',ac())
    for n,m in enumerate([0,3,2,4,1,0,2,4]):
        pg.wait_for_timeout(1500);sh(f'2{n}') if n<5 else None;card(m)
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    O=[[2,0,3,1],[1,3,0,2],[3,1,2,0]]
    tap(14+0*114+54,150);print('f3e',ac())
    for k in range(3):
        for st in range(4):
            i=O[k].index(st);tap(14+i*114+54,150)
            if st==1: sh(f'3{k}')
        sh(f'3f{k}')
        if k<2: pg.click('#bPx')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    card(1);print('f4e',ac())
    for n,g in enumerate([0,1,2,3,4,1,2,0,4,1]):
        sh(f'4{n}') if n in(0,1,2,3,4,5) else None;card(g)
    sh('4f');print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    PS=[[70,480],[130,440],[200,500],[250,430],[150,510],[110,150],[300,120],[400,220],[220,250],[380,400],[60,300],[430,320],[330,500],[60,120]]
    for q,(x,y) in enumerate(PS):
        tap(x,y)
        if q==8: sh('5a')
    print('f5c',ac(),pg.evaluate('Object.keys(__a.G.T).length'))
    for q in range(14):
        if pg.evaluate(f'!!__a.G.T[{q}]'): continue
        tap(*PS[q])
    pg.click('#bCf');print('f5e',ac())
    for i,v in enumerate([5,3,2,4]): tap(80+i*104,486-v*56)
    sh('5b');pg.click('#bCf');sh('5c')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
