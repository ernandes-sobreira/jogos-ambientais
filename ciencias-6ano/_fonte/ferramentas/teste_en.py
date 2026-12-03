import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/energia/index.html'
async def cv(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}');await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/372)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for x in [90,210,360,500,630]: await cv(pg,x,150);await pg.wait_for_timeout(120)
        await pg.screenshot(path=f'/home/claude/shots/en_{tag}_f1.png');await pg.wait_for_selector('#bC',timeout=5000)
        for i,b in enumerate(['ren','ren','ren','nao','ren']): await pg.click(f'#pool .ct[data-i="{i}"]');await pg.click(f'.box[data-b="{b}"]')
        await pg.click('#bC');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for _ in range(6): await pg.click('#bP')
        await pg.click('#bR');await pg.wait_for_timeout(6000);await pg.screenshot(path=f'/home/claude/shots/en_{tag}_f2.png')
        await pg.wait_for_selector('#bF',timeout=15000);await pg.click('#bF');print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for _ in range(4): await pg.click('[data-a="N"][data-d="1"]')
        for _ in range(2): await pg.click('[data-a="B"][data-d="1"]')
        await pg.click('#bR');await pg.wait_for_timeout(8000);await pg.screenshot(path=f'/home/claude/shots/en_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k,v in [('h','dn'),('t','up'),('co2','up')]: await pg.click(f'[data-k="{k}"][data-v="{v}"]')
        await pg.click('#bR');await pg.wait_for_selector('[data-p2]',timeout=15000);await pg.screenshot(path=f'/home/claude/shots/en_{tag}_f4.png')
        await pg.click('[data-p2="dn"]');await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('#bR');await pg.wait_for_timeout(300);await pg.screenshot(path=f'/home/claude/shots/en_{tag}_f5.png')
        for k,n in [('sol',5),('eol',2)]:
            for _ in range(n): await pg.click(f'[data-k="{k}"][data-d="1"]')
        await pg.click('#bR');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
