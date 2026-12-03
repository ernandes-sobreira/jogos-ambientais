import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/rios/index.html'
async def cv(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}');await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/372)
async def cel(pg,i,n=1):
    for _ in range(n): await cv(pg,665-95*(i+1)+47,320);await pg.wait_for_timeout(60)
async def nuvem(pg):
    await pg.click('#bR');await pg.wait_for_timeout(300);await pg.wait_for_function('!__a.G.anim',timeout=10000);await pg.wait_for_timeout(200)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k in range(150):
            d=await pg.evaluate("(()=>{const g=__a.G&&__a.G.gotas;if(!g||!g.length)return null;const d=g.find(d=>d.y<220);return d?[d.x,d.y]:null})()")
            if d: await cv(pg,d[0],d[1]-6)
            await pg.wait_for_timeout(90)
            if k==60: await pg.screenshot(path=f'/home/claude/shots/rv_{tag}_f1.png')
        await pg.wait_for_selector('#bNx',timeout=20000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await nuvem(pg);print(tag,'F2 t1',await pg.inner_text('#acao'))
        for i in range(5): await cel(pg,i)
        await nuvem(pg);print(tag,'F2 t2',await pg.inner_text('#acao'))
        await cel(pg,4);await nuvem(pg);await pg.screenshot(path=f'/home/claude/shots/rv_{tag}_f2.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for i in range(6): await cel(pg,i)
        await nuvem(pg);print(tag,'F3 t1',await pg.inner_text('#acao'))
        await cel(pg,0);await cel(pg,1);await nuvem(pg);await pg.screenshot(path=f'/home/claude/shots/rv_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_selector('#rp',timeout=10000)
        await pg.evaluate("()=>{const e=document.getElementById('rp');e.value=7;e.dispatchEvent(new Event('input'));}")
        await pg.click('#bR');await pg.wait_for_selector('[data-o]',timeout=10000);await pg.screenshot(path=f'/home/claude/shots/rv_{tag}_f4.png')
        await pg.click('[data-o="60%"]');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await cel(pg,5,2)
        for i in [1,2,3]: await cel(pg,i)
        await pg.screenshot(path=f'/home/claude/shots/rv_{tag}_f5.png');await nuvem(pg)
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
