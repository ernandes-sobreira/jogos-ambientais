import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/ilha/index.html'
async def cv(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}');await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/372);await pg.wait_for_timeout(60)
async def rng(pg,id,v):
    await pg.evaluate(f"()=>{{const e=document.getElementById('{id}');e.value={v};e.dispatchEvent(new Event('input'));}}")
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for x,y in [(90,292),(205,295),(290,295),(415,330),(565,200),(695,200)]: await cv(pg,x,y)
        await pg.wait_for_timeout(200);await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f1.png')
        print(tag,'F1 info',await pg.inner_text('#info'))
        await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f1b.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await rng(pg,'ra',10);await pg.click('#bR');print(tag,'F2 t1',await pg.inner_text('#acao'))
        await rng(pg,'ra',6);await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f2.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for i in [0,1,2,3]: await cv(pg,65+i*90,280)
        await pg.click('#bR');print(tag,'F3 t1',await pg.inner_text('#acao'))
        for i in [0,2]: await cv(pg,65+i*90,280)
        for i in [5,7]: await cv(pg,65+i*90,280)
        await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f3.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('[data-p="noite"]');await pg.wait_for_selector('[data-q]',timeout=15000);await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f4.png')
        await pg.click('[data-q="a"]');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for r,c in [(1,1),(1,3),(1,5),(2,4),(3,0),(3,1),(3,2),(3,3)]: await cv(pg,50+c*110+55,50+r*78+39)
        await pg.screenshot(path=f'/home/claude/shots/il_{tag}_f5.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
