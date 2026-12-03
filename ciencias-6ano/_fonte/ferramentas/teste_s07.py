from playwright.sync_api import sync_playwright
URL='file:///home/claude/s6/s07/jogo/index.html'
def run(w,h,b,dpr):
    pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400)
    ac=lambda:pg.locator('#acao').inner_text()[:120]
    big=lambda:pg.locator('.big').inner_text()
    nx=lambda:(pg.click('#bNx'),pg.click('#bGo'),pg.wait_for_timeout(300))
    sh=lambda n:pg.locator('#cvW').screenshot(path=f'/tmp/s7_{w}_{n}.png')
    W=lambda e:pg.wait_for_function(e)
    def aula(n):
        for i in range(3):
            pg.wait_for_timeout(120)
            if i==1: sh(n)
            pg.click('#bAp')
    pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
    aula('a1');pg.click('[data-h="0"]')
    pg.click('[data-p="0"]');print('f1a',ac())
    for k in range(5):
        pg.click('#bFz');pg.wait_for_timeout(1200);sh(f'1m{k}') if k in(2,3) else None;W('__a.G.m>=1');sh(f'1_{k}')
        if k==0: pg.click('[data-p="1"]');print('f1e',ac())
        pg.click(f'[data-p="{k}"]')
    print('f1',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res1',big());nx()
    aula('a2');pg.click('[data-h="1"]')
    pg.click('#bM');print('f2a',ac())
    for k in range(3):
        pg.click('#bA');sh(f'2a{k}') if k==0 else None;pg.click('#bM');W('__a.G.m>=1');pg.click('#bD');sh(f'2_{k}')
        if k==0: pg.click('[data-k="1"]');print('f2e',ac())
        pg.click(f'[data-k="{k}"]')
    print('f2',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res2',big());nx()
    aula('a3');pg.click('[data-h="2"]')
    pg.click('#bFi');print('f3a',ac())
    for k in range(3): pg.click('#bSo');W('__a.G.b===0')
    sh('3a');pg.click('#bTr')
    for k in range(3): pg.click('#bSo');pg.wait_for_timeout(400);sh('3s') if k==1 else None;W('__a.G.b===0')
    sh('3b');pg.click('#bFi');W('__a.G.q===1');sh('3c');pg.click('[data-q="0"]');print('f3e',ac());pg.click('[data-q="1"]')
    print('f3',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res3',big());nx()
    aula('a4');pg.click('[data-h="1"]')
    pg.click('[data-p="0"]');pg.click('#bCf');print('f4e',ac())
    for k,m in enumerate([[1,4],[3,1,4],[0,3]]):
        for j in m: pg.click(f'[data-p="{j}"]')
        sh(f'4_{k}');pg.click('#bCf')
    print('f4',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res4',big());nx()
    aula('a5');pg.click('[data-h="0"]')
    pg.click('#bQ');print('f5a',ac())
    for k,q in enumerate([0,1,0,1]):
        for j in range(3): pg.click(f'[data-u="{j}"]')
        sh(f'5_{k}')
        if k==0: pg.click('#bQ');print('f5e',ac())
        pg.click('#bQ' if q else '#bF')
    print('f5',ac());pg.click('#bCont');pg.wait_for_timeout(300);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900,1.5),(390,844,2.5)]:run(vw[0],vw[1],b,vw[2])
    b.close()
