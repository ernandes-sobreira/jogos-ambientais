import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/teia/index.html'
async def clique(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
    await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/320)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500)
        await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(400)
        nos=await pg.evaluate('NOS');elos=await pg.evaluate('ELOS')
        await clique(pg,*nos['K']);await clique(pg,*nos['C'])  # seta ao contrario
        for i,(a,b) in enumerate(elos):
            await clique(pg,*nos[a]);await clique(pg,*nos[b]);await pg.wait_for_timeout(150)
            if i==3: await pg.screenshot(path=f'/home/claude/shots/te_{tag}_f1.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('#bR');await pg.wait_for_timeout(11000);await pg.screenshot(path=f'/home/claude/shots/te_{tag}_f2.png')
        await pg.click('#bP');await pg.click('#bR');await pg.wait_for_selector('#bNx',timeout=20000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k,v in [('M','dn'),('K','up'),('J','dn'),('O','eq')]: await pg.click(f'[data-k="{k}"][data-v="{v}"]')
        await pg.click('#bR');await pg.wait_for_timeout(5000);await pg.screenshot(path=f'/home/claude/shots/te_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=20000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for r in range(3):
            await pg.wait_for_selector('[data-c]',timeout=20000)
            if r==0: await pg.screenshot(path=f'/home/claude/shots/te_{tag}_f4.png')
            c=await pg.evaluate('CAUSAS[G.ord[G.r]][0]')
            await pg.click(f'[data-c="{c}"]');await pg.wait_for_timeout(2600)
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('[data-a="bri"]');await pg.click('[data-a="fis"]');await pg.click('#bR');await pg.wait_for_timeout(16000)
        await pg.screenshot(path=f'/home/claude/shots/te_{tag}_f5ruim.png')
        await pg.click('[data-a="bri"]');await pg.click('[data-a="def"]');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=30000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(300);await pg.click('#bV');await pg.click('#bG');await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/home/claude/shots/te_{tag}_guia.png',full_page=True)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5])
        await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
