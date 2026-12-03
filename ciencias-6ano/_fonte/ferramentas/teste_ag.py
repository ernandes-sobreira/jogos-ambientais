import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/agua/jogo/index.html'
async def box(pg): return await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        async def P(x,y):
            b=await box(pg);return b[0]+x*b[2]/760,b[1]+y*b[3]/372
        st=await P(345,330);await pg.mouse.move(*st);await pg.mouse.down()
        for tx,ty in [(190,88),(130,185),(250,150),(190,285)]:
            a=await P(tx,ty+78);await pg.mouse.move(*a,steps=6);await pg.wait_for_timeout(250)
            if tx==250: await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f1.png')
        await pg.mouse.up()
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('[data-m="5"]');await pg.wait_for_timeout(2500);print(tag,'F2 t1',await pg.inner_text('#acao'))
        await pg.click('[data-m="60"]');await pg.wait_for_timeout(2500);print(tag,'F2 t2',await pg.inner_text('#acao'))
        await pg.click('[data-m="20"]');await pg.wait_for_timeout(2000);await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f2.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        async def rng(id,v): await pg.evaluate(f"()=>{{const e=document.getElementById('{id}');e.value={v};e.dispatchEvent(new Event('input'));}}")
        await rng('rd',5);await pg.click('#bR');await pg.wait_for_timeout(2800);print(tag,'F3 t1',await pg.inner_text('#acao'))
        await rng('rd',3);await pg.click('#bR');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('[data-p="sim"]');await pg.wait_for_timeout(500);await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f4a.png');await pg.click('#bC');await pg.wait_for_selector('#rc',timeout=6000)
        await pg.click('#bR');await pg.wait_for_timeout(3200);print(tag,'F4 t1',await pg.inner_text('#acao'));await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f4.png')
        await rng('rc',1.5);await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for e in ['grade','dec','coag','filt','clo']: await pg.click(f'[data-e="{e}"]')
        await pg.click('#bR');print(tag,'F5 t1',await pg.inner_text('#acao'));await pg.click('#bL')
        for e in ['grade','coag','dec','filt','clo']: await pg.click(f'[data-e="{e}"]')
        await pg.click('#bR');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/shots/ag_{tag}_f5.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
