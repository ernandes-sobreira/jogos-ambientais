import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/retalhos/index.html'
async def box(pg): return await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
async def cel(pg,r,c,b=None):
    b=b or await box(pg);x=(30+c*44+22)*b[2]/760;y=(8+r*44+22)*b[3]/412;await pg.mouse.click(b[0]+x,b[1]+y)
async def run(w,h,tag):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(500)
        await pg.click('#bJ');await pg.click('#bGo');await pg.wait_for_timeout(400)
        for rc in [(0,0),(6,0),(5,4),(3,12)]: await cel(pg,*rc);await pg.wait_for_timeout(150)
        await pg.screenshot(path=f'/home/claude/shots/re_{tag}_f1.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for r in range(4):
            for c in range(1,5): await cel(pg,2+r,c)
        await pg.screenshot(path=f'/home/claude/shots/re_{tag}_f2.png');await pg.click('#bC')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F2',await pg.evaluate('S.res[1]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for rc in [(1,5),(1,6),(5,10)]: await cel(pg,*rc);await pg.wait_for_timeout(150)
        await pg.screenshot(path=f'/home/claude/shots/re_{tag}_f3.png')
        await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        for k in 'AC':
            for e in ['seriema','tamandua','lobo']: await pg.click(f'[data-k="{k}"][data-e="{e}"]')
        await pg.click('[data-k="B"][data-e="seriema"]');await pg.click('[data-k="B"][data-e="tamandua"]')
        await pg.click('#bT');await pg.click('[data-p="B"]');await pg.wait_for_timeout(300);await pg.screenshot(path=f'/home/claude/shots/re_{tag}_f4.png',full_page=True)
        await pg.click('#bF');print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(300)
        # lavoura: colunas 0-4 (45) e 10-15 linhas 0-4 (30) = 75 ; deixa bloco 5-8 rows... 
        await pg.evaluate("""(()=>{for(let r=0;r<9;r++)for(let c=0;c<16;c++){if(G.g[r][c]==='r')continue;if(c<=5||(c>=10&&r<=4))G.g[r][c]='l';}})()""")
        await cel(pg,0,0);await pg.wait_for_timeout(300)
        print(tag,'metas',await pg.evaluate("document.querySelector('.pensa').innerText"))
        await pg.screenshot(path=f'/home/claude/shots/re_{tag}_f5.png',full_page=True)
        await pg.click('#bC');await pg.wait_for_selector('#bNx',timeout=8000);print(tag,'F5',await pg.evaluate('S.res[4]'))
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',erros[:5])
        await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d'))
if 'm' in a: asyncio.run(run(390,844,'m'))
