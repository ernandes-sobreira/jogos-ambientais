import sys
from playwright.sync_api import sync_playwright
from PIL import Image
class H:
    def __init__(s,pg,w,n):s.pg=pg;s.w=w;s.n=n;s.shots=[]
    def P(s,x,y):
        bx=s.pg.locator('#cv').bounding_box();return bx['x']+x*bx['width']/760,bx['y']+y*bx['height']/560
    def tap(s,x,y):s.pg.mouse.click(*s.P(x,y));s.pg.wait_for_timeout(90)
    def ac(s):return s.pg.locator('#acao').inner_text()[:120]
    def sh(s,k):
        f=f'/tmp/r{s.n}_{s.w}_{k}.png';s.pg.locator('#cvW').screenshot(path=f);s.shots.append(f)
    def cl(s,sel):s.pg.click(sel)
    def W(s,e):s.pg.wait_for_function(e,timeout=20000)
    def ev(s,e):return s.pg.evaluate(e)
    def aula(s):
        for i in range(3):s.pg.wait_for_timeout(100);s.pg.click('#bAp')
    def hip(s,k):s.pg.click(f'[data-h="{k}"]')
    def fim(s,lv):
        s.pg.click('#bCont');s.pg.wait_for_timeout(300);print(f'res{lv}',s.pg.locator('.big').inner_text(),'|',s.ac() if False else '')
    def nx(s):s.pg.click('#bNx');s.pg.click('#bGo');s.pg.wait_for_timeout(300)
def run(n,play):
    tot={}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w,hh,dpr in [(1000,900,1.5),(390,844,2.5)]:
            pg=b.new_page(viewport={'width':w,'height':hh},device_scale_factor=dpr);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
            pg.route("**/*",lambda r:r.abort() if not r.request.url.startswith("file:") else r.continue_());pg.goto(f'file:///home/claude/s6/s{n}/jogo/index.html');pg.wait_for_timeout(400)
            h=H(pg,w,n);pg.click('#bE');pg.click('#bJ');pg.wait_for_timeout(200);pg.click('#bGo');pg.wait_for_timeout(400)
            try:
                play(h)
                pg.click('#bNx');pg.wait_for_timeout(400);print('total',w,pg.evaluate('__a.S.tot'),err)
            except Exception as e:
                print('FALHA',w,repr(e)[:300],err,h.ac());h.sh('falha')
            tot[w]=h.shots
        b.close()
    for w,tw,cols in [(390,250,6),(1000,380,4)]:
        ims=[Image.open(f) for f in tot[w]];ims=[i.resize((tw,int(i.height*tw/i.width))) for i in ims]
        if not ims:continue
        hh=max(i.height for i in ims);rows=(len(ims)+cols-1)//cols;m=Image.new('RGB',(cols*tw,rows*hh),'white')
        for k,i in enumerate(ims):m.paste(i,((k%cols)*tw,(k//cols)*hh))
        m.save(f'/tmp/mont{n}_{w}.png')
