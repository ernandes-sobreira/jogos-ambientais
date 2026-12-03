import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/mercurio/index.html'
async def box(pg): return await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
async def mv(pg,x,y):
    try:
        b=await box(pg);await pg.mouse.move(b[0]+x*b[2]/760,b[1]+y*b[3]/372)
    except Exception: pass
async def cv(pg,x,y):
    b=await box(pg);await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/372);await pg.wait_for_timeout(60)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500);await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k in range(600):
            if await pg.query_selector('#bNx'):break
            d=await pg.evaluate("(()=>{const G=__a.G;if(!G||!G.pe||G.pega)return null;const p=G.pe.find(p=>p.k!=='lam'&&!G.fic[p.k]&&p.x>60&&p.x<700);if(!p)return null;const L=(p.k==='pin'?2.6:p.k==='pac'?1.9:2.1)*100/2.2;return [p.x+(p.v>0?1:-1)*L*.5+p.v*.15,p.y]})()")
            if d: await mv(pg,d[0],d[1])
            if k==40: await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f1.png')
            await pg.wait_for_timeout(60)
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k in range(1200):
            if await pg.query_selector('#bNx'):break
            d=await pg.evaluate("(()=>{const G=__a.G;if(!G||!G.pr)return null;let b=null,bd=1e9;for(const p of G.pr){if(p.k==='pir'||p.x<20||p.x>740)continue;const d=Math.hypot(p.x-G.x,p.y-G.y);if(d<bd){bd=d;b=p;}}return b?[b.x+b.v*.2,b.y]:null})()")
            if d: await mv(pg,d[0],d[1])
            if k==60: await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f2.png')
            await pg.wait_for_timeout(50)
        await pg.wait_for_selector('#bNx',timeout=15000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        b=await box(pg)
        async def drag(k,p):
            fy={'cur':95,'pac':177,'pin':259}[k];tx={'a':380,'g':620}[p]
            await pg.mouse.move(b[0]+95*b[2]/760,b[1]+fy*b[3]/372);await pg.mouse.down();await pg.mouse.move(b[0]+250*b[2]/760,b[1]+190*b[3]/372,steps=4);await pg.mouse.move(b[0]+tx*b[2]/760,b[1]+190*b[3]/372,steps=4);await pg.mouse.up();await pg.wait_for_timeout(50)
        for _ in range(5): await drag('cur','a')
        for _ in range(2): await drag('pin','a')
        for _ in range(7): await drag('cur','g')
        await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f3.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        await pg.click('[data-p="120"]')
        for i in range(4):
            await pg.click('#bS');await pg.wait_for_timeout(1900)
            if i==1: await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f4a.png')
        await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f4.png')
        await pg.click('[data-q="maior"]');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        bx=lambda i:120+i*112
        import math
        by=lambda i:205+math.sin(i*1.3)*14
        for _ in range(4): await cv(pg,bx(2),by(2));await pg.wait_for_timeout(2000)
        await pg.click('#bP');await cv(pg,bx(5),by(5));await pg.wait_for_timeout(900);await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f5a.png');await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'/home/claude/shots/hg_{tag}_f5.png');await pg.click('#bR')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.click('#bNx');await pg.wait_for_timeout(800)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5]);await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
