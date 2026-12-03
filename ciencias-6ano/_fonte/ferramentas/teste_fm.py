import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/fumaca/jogo/index.html'
async def box(pg): return await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg);X=lambda x:b[0]+x*b[2]/760;Y=lambda y:b[1]+y*b[3]/372
        for lx in [200,330,460,590,700]:
            s=await pg.evaluate("[__a.G.sx,__a.G.sy]")
            await pg.mouse.move(X(s[0]),Y(s[1]));await pg.mouse.down();await pg.mouse.move(X(lx),Y(290),steps=5);await pg.mouse.up();await pg.wait_for_timeout(150)
            if lx==460: await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f1.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        async def rng(id,v): await pg.evaluate(f"()=>{{const e=document.getElementById('{id}');e.value={v};e.dispatchEvent(new Event('input'));}}")
        await rng('rt',3);await pg.click('#bR');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f2a.png');print(tag,'F2 t1',await pg.inner_text('#acao'))
        await rng('rt',6);await pg.click('#bR');await pg.wait_for_timeout(4000);print(tag,'F2 t2',await pg.inner_text('#acao'))
        await rng('rt',5);await pg.click('#bR');await pg.wait_for_timeout(3000);await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f2.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('#bR');print(tag,'F3 t1',await pg.inner_text('#acao'))
        await rng('rh',10);await pg.click('#bG');await pg.wait_for_timeout(100);await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f3.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg)
        for i in [3,2,1,0]: await pg.mouse.click(X(110+i*180),Y(230));await pg.wait_for_timeout(80)
        await pg.click('#bR');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f4.png')
        await pg.wait_for_selector('[data-q]',timeout=15000);await pg.click('[data-q="cir"]')
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg)
        L={'creche':(110,110),'escola':(380,110),'asilo':(650,110),'feira':(245,250),'posto':(515,250)}
        for k,n in [('creche',1),('escola',1),('asilo',2),('feira',1),('posto',1)]:
            for _ in range(n): await pg.mouse.click(X(L[k][0]),Y(L[k][1]));await pg.wait_for_timeout(80)
        await pg.screenshot(path=f'/home/claude/shots/fm_{tag}_f5.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
