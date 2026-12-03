from playwright.sync_api import sync_playwright
URL='file:///home/claude/termo/jogo/index.html'
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/tm_{w}_0.png')
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    def drag(a,c,n=10):
        pg.mouse.move(*P(*a));pg.mouse.down()
        for k in range(1,n+1):pg.mouse.move(*P(a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n));pg.wait_for_timeout(12)
        pg.mouse.up();pg.wait_for_timeout(150)
    G=lambda e:pg.evaluate("()=>{const G=__a.G;return "+e+"}")
    big=lambda:pg.locator('.big').inner_text()
    pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(300)
    hx=lambda hh:56+hh/23*400
    drag((hx(8),150),(hx(12),150));print('f1',pg.locator('#acao').inner_text()[:50])
    drag((hx(12),150),(hx(15),150));drag((hx(15),150),(hx(5),150));pg.screenshot(path=f'/tmp/tm_{w}_1.png');pg.wait_for_timeout(2900);print('res1',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    X=lambda a:56+(a-1980)/45*400;Y=lambda v:38+270-(v-29)/5*270
    f=pg.evaluate("()=>{const n=44;let mx=0,my=0;ANOS.forEach((a,i)=>{mx+=a;my+=TMAX[i]});mx/=n;my/=n;let sxy=0,sxx=0;ANOS.forEach((a,i)=>{sxy+=(a-mx)*(TMAX[i]-my);sxx+=(a-mx)**2});const b=sxy/sxx,a=my-b*mx;return[a+b*1981,a+b*2024]}")
    drag((X(1981),Y(31.5)),(X(1981),Y(f[0])));print('f2a',pg.locator('#acao').inner_text()[:60])
    drag((X(2024),Y(30)),(X(2024),Y(f[1])));pg.screenshot(path=f'/tmp/tm_{w}_2.png');pg.wait_for_timeout(3000);print('res2',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    bx=lambda i:56+12+i*80+28;Yb=lambda v:38+270-v/120*270
    for i,v in [(1,25),(2,35),(3,50),(4,70)]:drag((bx(i),Yb(20)),(bx(i),Yb(v)))
    pg.click('#bRv');pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/tm_{w}_3.png');pg.wait_for_timeout2=None
    pg.wait_for_timeout(2400);print('res3',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    pg.click('[data-o="2"]');pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/tm_{w}_4a.png');pg.wait_for_timeout(3000)
    drag((X(2000),150),(X(2020),150));print('f4a',pg.locator('#acao').inner_text()[:50])
    drag((X(2020),150),(X(2019),150));drag((X(2019),150),(X(2024),150));pg.screenshot(path=f'/tmp/tm_{w}_4b.png');pg.wait_for_timeout(3000);print('res4',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    CX=lambda i:16+i*244+118
    pos=pg.evaluate("()=>{const r=[];let x=16,y=16;cx.font='600 11.5px system-ui';INI.forEach((it,i)=>{const w=cx.measureText(it.t).width+22;if(x+w>744){x=16;y+=38;}r.push([x+w/2,y+14]);x+=w+8;});return r}")
    print('rows',max(p[1] for p in pos))
    alvo={'M':0,'A':1,'D':2};oks=pg.evaluate("INI.map(i=>i.ok)")
    # one error first: put item 0 into A
    tr=lambda: pg.evaluate("()=>{const r=[];let x=16,y=16;cx.font='600 11.5px system-ui';INI.forEach((it,i)=>{if(__a.G.pos[i])return;const w=cx.measureText(it.t).width+22;if(x+w>744){x=16;y+=38;}r.push([i,x+w/2,y+14]);x+=w+8;});return r}")
    i,x,y=tr()[0];drag((x,y),(CX(1),250));print('f5 erro',pg.locator('#acao').inner_text()[:60])
    while tr():
        i,x,y=tr()[0];drag((x,y),(CX(alvo[oks[i]]),250))
    pg.screenshot(path=f'/tmp/tm_{w}_5.png');pg.wait_for_timeout(2900);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400);print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
