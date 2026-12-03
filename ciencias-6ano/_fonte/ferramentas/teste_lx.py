import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/lixo/jogo/index.html'
async def box(pg): return await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg);X=lambda x:b[0]+x*b[2]/760;Y=lambda y:b[1]+y*b[3]/372
        for k in range(400):
            if await pg.query_selector('#bNx'):break
            d=await pg.evaluate("(()=>{const G=__a.G;if(!G||!G.its)return null;const it=G.its.find(o=>o.x>40&&o.x<700&&o!==G.drag);if(!it)return null;const cats=Object.keys(LIX);return [it.x,it.y,68+cats.indexOf(ITEM[it.k].m)*125]})()")
            if d:
                try:
                    await pg.mouse.move(X(d[0]),Y(d[1]));await pg.mouse.down();await pg.mouse.move(X(d[2]),Y(250),steps=3);await pg.mouse.move(X(d[2]),Y(290),steps=2);await pg.mouse.up()
                except Exception: pass
            if k==12: await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f1.png')
            await pg.wait_for_timeout(120)
        await pg.wait_for_selector('#bNx',timeout=40000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for e in ['fou','ima','ven','agu']: await pg.click(f'[data-e="{e}"]')
        await pg.click('#bR');await pg.wait_for_timeout(5500);await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f2a.png');await pg.wait_for_timeout(1500);print(tag,'F2 t1',await pg.inner_text('#acao'))
        for e in ['ima','fou','ven','agu']: await pg.click(f'[data-e="{e}"]')
        await pg.click('#bR');await pg.wait_for_timeout(9000);await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f2.png')
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('#bR');await pg.wait_for_timeout(3500);print(tag,'F3 t1',await pg.inner_text('#acao'))
        await pg.click('[data-m="cor"]');await pg.evaluate("()=>{const e=document.getElementById('re');e.value=3;e.dispatchEvent(new Event('input'));}")
        await pg.click('#bR');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{for(const[id,v]of[['rr',10],['rq',15]]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input'));}}")
        await pg.click('#bR');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f4.png')
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg)
        pos=lambda i:(110+(i%3)*270,95+(i//3)*150)
        async def tap(x,y): await pg.mouse.click(X(x),Y(y));await pg.wait_for_timeout(60)
        for i,n in [(0,2),(1,2),(2,1),(3,1)]:
            for _ in range(n): await tap(pos(i)[0]-30,pos(i)[1]-20)
        for i in [0,2]: await tap(pos(i)[0]+58,pos(i)[1]+30)
        await pg.screenshot(path=f'/home/claude/shots/lx_{tag}_f5.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
