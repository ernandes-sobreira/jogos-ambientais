import asyncio,sys
from playwright.async_api import async_playwright
URL='file:///home/claude/balanco-carbono/index.html'
async def clique(pg,x,y):
    b=await pg.eval_on_selector('#cv','e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}')
    await pg.mouse.click(b[0]+x*b[2]/760,b[1]+y*b[3]/372)
async def run(w,h,tag,estrat):
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await br.new_page(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1)
        erros=[]
        pg.on('pageerror',lambda e:erros.append(str(e)))
        pg.on('console',lambda m:erros.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto(URL);await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_capa.png',full_page=True)
        await pg.click('#bJ');await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_intro1.png')
        await pg.click('#bGo');await pg.wait_for_timeout(500)
        # F1
        if estrat=='erra':
            await clique(pg,700,380);await pg.wait_for_timeout(200)
        for i in range(7):
            pt=await pg.evaluate('''()=>{const P=VIAGEM[G.i];const L=[];for(let y=10;y<370;y+=6)for(let x=10;x<750;x+=6){if(regiao(x,y,G)===P.para){ if(P.para==='plantas'&&G.i===4&&Math.abs(x-370)>30)continue;let ok=true;for(const[dx,dy]of[[-8,0],[8,0],[0,-8],[0,8]])if(regiao(x+dx,y+dy,G)!==P.para)ok=false;if(ok)L.push([x,y]);}}return L[Math.floor(L.length/2)]}''')
            await clique(pg,pt[0],pt[1]);
            if i==2: await pg.wait_for_timeout(350);await pg.screenshot(path=f'/home/claude/shots/{tag}_f1.png')
            await pg.wait_for_function('!G||!G.anim',timeout=15000)
            await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_r1.png',full_page=True)
        print(tag,'F1',await pg.evaluate('S.res[0]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F2: plantar n mudas
        n=5 if estrat!='erra' else 3
        vazios=await pg.evaluate('G.veg.map((v,i)=>v.vivo?-1:i).filter(i=>i>=0)')
        for i in vazios[:n]:
            xy=await pg.evaluate(f'[G.veg[{i}].x,G.veg[{i}].b-12]')
            await clique(pg,*xy);await pg.wait_for_timeout(80)
        await pg.click('#bR');await pg.wait_for_timeout(9000)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f2noite.png')
        await pg.wait_for_timeout(10500)
        if estrat=='erra':
            print(tag,'F2 falhou?',await pg.evaluate('!!document.getElementById("bT")'))
            await pg.click('#bT');await pg.wait_for_timeout(200)
            vazios=await pg.evaluate('G.veg.map((v,i)=>v.vivo?-1:i).filter(i=>i>=0)')
            for i in vazios[:3]:
                xy=await pg.evaluate(f'[G.veg[{i}].x,G.veg[{i}].b-12]');await clique(pg,*xy)
            await pg.click('#bR');await pg.wait_for_timeout(19500)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_r2.png',full_page=True)
        print(tag,'F2',await pg.evaluate('S.res[1]'),'fichas',await pg.evaluate('S.fichas'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F3
        for i in range(4):
            xy=await pg.evaluate(f'(()=>{{const p=PONTOS[{i}];return [p.x,p.terra?chao(p.x)-70:sup(G)-58]}})()')
            await clique(pg,*xy);await pg.wait_for_timeout(5200)
            if i==0: pass
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f3.png')
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f3cls.png',full_page=True)
        ordem=['muito','muito','pouco','pouco'] if estrat!='erra' else ['muito','pouco','pouco','pouco']
        for i,b in enumerate(ordem):
            await pg.click(f'#pool .ct[data-i="{i}"]');await pg.click(f'.box[data-b="{b}"]')
        await pg.click('#bC');await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f3conf.png',full_page=True)
        await pg.wait_for_timeout(2200)
        print(tag,'F3',await pg.evaluate('S.res[2]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F4
        await pg.evaluate('()=>{const r=document.getElementById("rg");r.value=40;r.dispatchEvent(new Event("input"))}')
        await pg.click('#bOk');await pg.wait_for_timeout(200)
        for k in ([0,8] if estrat!='erra' else [2,3]):
            xy=await pg.evaluate(f'(()=>{{const gx=(G.veg[{k}].x+G.veg[{k+1}].x)/2;return [gx,chao(gx)-6]}})()')
            await clique(pg,*xy)
        print(tag,'aceiros',await pg.evaluate('G.aceiros'))
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f4ac.png')
        await pg.click('#bF');await pg.wait_for_timeout(3000)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f4fogo.png')
        await pg.wait_for_timeout(9000)
        print(tag,'F4',await pg.evaluate('S.res[3]'))
        await pg.click('#bNx');await pg.click('#bGo');await pg.wait_for_timeout(400)
        # F5 estrategia: plantar 2 no inicio; na seca, brigada nos focos
        if estrat!='erra':
            for i in [1,7]:
                xy=await pg.evaluate(f'[G.veg[{i}].x,G.veg[{i}].b-12]');await clique(pg,*xy)
            await pg.click('.tool[data-k="brigada"]')
        await pg.wait_for_timeout(20000)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_f5cheia.png')
        t0=await pg.evaluate('G.tf')
        while True:
            st=await pg.evaluate('G&&G.fim!==undefined?[G.tf,G.fim,G.veg.map((v,i)=>v.fogo>0?i:-1).filter(i=>i>=0)]:null')
            if st is None or st[1]: break
            if estrat!='erra' and st[2]:
                xy=await pg.evaluate(f'[G.veg[{st[2][0]}].x,G.veg[{st[2][0]}].b-20]');await clique(pg,*xy)
            if 40<st[0]<40.4: await pg.screenshot(path=f'/home/claude/shots/{tag}_f5seca.png')
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1200)
        print(tag,'F5',await pg.evaluate('S.res[4]'))
        await pg.screenshot(path=f'/home/claude/shots/{tag}_r5.png',full_page=True)
        await pg.click('#bNx');await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_rel.png',full_page=True)
        await pg.click('#bV');await pg.wait_for_timeout(300);await pg.click('#bG');await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/home/claude/shots/{tag}_guia.png',full_page=True)
        print(tag,'TOTAL',await pg.evaluate('S.tot'),'ERROS',[e for e in erros if 'firebase' not in e.lower() and 'gstatic' not in e][:8])
        await br.close()
a=sys.argv[1:] or ['d']
if 'd' in a: asyncio.run(run(1000,900,'d','boa'))
if 'm' in a: asyncio.run(run(390,844,'m','erra'))
