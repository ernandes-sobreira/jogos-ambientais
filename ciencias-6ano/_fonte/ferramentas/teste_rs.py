from playwright.sync_api import sync_playwright
URL='file:///home/claude/reserva/jogo/index.html'
CS,MX,MY=36,22,56
def run(w,h,b):
    pg=b.new_page(viewport={'width':w,'height':h});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(URL);pg.wait_for_timeout(400);pg.screenshot(path=f'/tmp/rs_{w}_0.png')
    def P(x,y):
        bx=pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/372
    C=lambda i,j:(MX+i*CS+CS/2,MY+j*CS+CS/2)
    def stroke(cells):
        pg.mouse.move(*P(*C(*cells[0])));pg.mouse.down()
        for c in cells[1:]:
            pg.mouse.move(*P(*C(*c)),steps=3);pg.wait_for_timeout(8)
        pg.mouse.up();pg.wait_for_timeout(100)
    tap=lambda x,y:(pg.mouse.click(*P(x,y)),pg.wait_for_timeout(120))
    G=lambda e:pg.evaluate("()=>{const G=__a.G;return "+e+"}")
    big=lambda:pg.locator('.big').inner_text()
    pg.click('#bJ');pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/rs_{w}_intro.png');pg.click('#bGo');pg.wait_for_timeout(300)
    for j in (0,1):stroke([(i,j) for i in range(12)])
    stroke([(i,2) for i in range(6)]);pg.wait_for_timeout(300);print('f1a',G('G.p.size'),pg.locator('#acao').inner_text()[:60])
    for j in (0,1):stroke([(i,j) for i in range(12)])
    stroke([(i,2) for i in range(6)]);print('apagou',G('G.p.size'))
    for j in range(1,6):stroke([(i,j) for i in range(3,9)])
    pg.wait_for_timeout(1500);pg.screenshot(path=f'/tmp/rs_{w}_1.png');pg.wait_for_timeout(2000);print('res1',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    pg.click('[data-o="1"]');pg.wait_for_timeout(2900)
    nb=lambda k:tap(484+k*50+22,183)
    nb(2);pg.click('#bR');print('f2 errado',pg.locator('#acao').inner_text()[:60])
    nb(1);pg.screenshot(path=f'/tmp/rs_{w}_2.png');pg.click('#bR');pg.wait_for_timeout(2900)
    nb(3);pg.click('#bR');pg.wait_for_timeout(2900)
    pg.click('#bZ');pg.wait_for_timeout(3200);print('res2',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    stroke([(2,4),(3,4),(4,4),(5,4),(5,3),(5,2),(6,2),(7,2),(8,2),(9,2)])
    pg.wait_for_timeout(2600);pg.screenshot(path=f'/tmp/rs_{w}_3.png');pg.wait_for_timeout(3000);print('res3',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    cell=lambda i,q:(20+250+q*117.5+58.75,24+50+i*40+20)
    tap(*cell(2,0));print('f4 erro',pg.locator('#acao').inner_text()[:60])
    for i,qs in enumerate([[0,1,2],[0,1,2],[1,2],[2],[2],[3],[3]]):
        for q in qs:tap(*cell(i,q))
    pg.screenshot(path=f'/tmp/rs_{w}_4.png');pg.wait_for_timeout(2800);print('res4',big());pg.click('#bNx');pg.click('#bGo');pg.wait_for_timeout(300)
    for j in (1,2,3):stroke([(i,j) for i in range(2,5)])
    for j in (3,4,5):stroke([(i,j) for i in range(1,4)])
    stroke([(i,3) for i in range(5,10)])
    print('f5 antes',pg.locator('#acao').inner_text()[:80])
    pg.click('[data-p="US"]');stroke([(6,5),(6,4)])
    pg.wait_for_timeout(600);pg.screenshot(path=f'/tmp/rs_{w}_5.png');pg.wait_for_timeout(2600);print('res5',big());pg.click('#bNx');pg.wait_for_timeout(400)
    pg.screenshot(path=f'/tmp/rs_{w}_6.png');print('total',pg.evaluate('__a.S.tot'),err)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for vw in [(1000,900),(390,844)]:run(*vw,b)
    b.close()
