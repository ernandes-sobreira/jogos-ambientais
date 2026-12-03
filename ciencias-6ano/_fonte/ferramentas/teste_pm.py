import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/peixe-morto/index.html'
async def clique(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
    await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/380)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500)
        await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(500)
        # F1: um errado e depois os dois certos
        alvo=await pg.evaluate('G.alvo');outro=7
        for z in [outro]+alvo:
            xy=await pg.evaluate(f'[zx({z}),sup(G)+22]');await clique(pg,*xy);await pg.wait_for_timeout(300);await pg.wait_for_function('!G||(!G.ir&&!G.sonda)',timeout=15000);await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f1.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F2: aquarios 3,4,5
        for i,n in [(0,3),(1,2),(2,1)]:
            for _ in range(n): await pg.click(f'.tool[data-i="{i}"][data-d="1"]')
        await pg.click('#bR');await pg.wait_for_timeout(6000);await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f2.png')
        await pg.wait_for_selector('[data-n="4"]',timeout=20000)
        print(tag,'aq',await pg.evaluate('G.aq.map(q=>[q.capim,q.mn.toFixed(2),q.peixe.est])'))
        await pg.click('[data-n="4"]');print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F3
        for k in range(3):
            await pg.click(f'[data-c="{k}"]');await pg.wait_for_timeout(300)
            if k==1: await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f3campo.png')
            for i in range(3):
                xy=await pg.evaluate(f'[CASOS[{k}].pistas[{i}].x,CASOS[{k}].pistas[{i}].y]');await clique(pg,*xy);await pg.wait_for_timeout(150)
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f3.png',full_page=True)
        await pg.click('#bCl');await pg.wait_for_timeout(300)
        for i,b in enumerate(['humana','natural','natural']):
            await pg.click(f'#pool .ct[data-i="{i}"]');await pg.click(f'.box[data-b="{b}"]')
        await pg.click('#bC');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f3conf.png',full_page=True)
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F4
        await clique(pg,30+570*0.3,60);await pg.wait_for_timeout(200)
        xy=await pg.evaluate('[G.LUG[0].x,Math.min(chao(G.LUG[0].x),sup(G))-28]');await clique(pg,*xy);await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f4prev.png')
        await pg.click('#bA');await pg.wait_for_timeout(11000);await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f4dec.png')
        await pg.wait_for_selector('#bNx',timeout=30000);print(tag,'F4',await pg.evaluate('S.res[3]'),await pg.evaluate('0'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F5
        await clique(pg,648,140);await pg.click('[data-k="casa"]')
        for x in [668,688,708,728]: await clique(pg,x,140)
        print(tag,'fichas',await pg.evaluate('G.fichas'),await pg.evaluate('G.ete'))
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f5plan.png')
        await pg.click('#bY');await pg.wait_for_timeout(14000);await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_f5dec.png')
        await pg.wait_for_selector('#bNx',timeout=60000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_r5.png',full_page=True)
        await pg.click('#bNx');await pg.wait_for_timeout(400);await pg.click('#bV');await pg.click('#bG');await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/home/claude/shots/pm_{tag}_guia.png',full_page=True)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5])
        await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
