import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);h.cl('[data-r="0"]')
    for r in [2,1,3,4,0,4]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(2)
    th=[4,10,30,40];DS=[2,4,6,10,15,20,30,40,50]
    h.cl('[data-d="2"]');h.cl('#bEn');h.cl('#bRg');print('f2e',h.ac())
    for i,t in enumerate(th):
        k=DS.index(t);h.cl(f'[data-d="{DS[k-1]}"]');h.cl('#bEn');h.cl(f'[data-d="{t}"]');h.cl('#bEn');h.sh(f'2{i}') if i in(0,3) else None;h.cl('#bRg')
    h.cl('[data-q="0"]');h.fim(2);h.nx()
    h.aula();h.hip(1)
    for s,(x,y) in [(0,(240,180)),(3,(240,380)),(2,(170,290)),(1,(310,290))]:h.cl(f'[data-s="{s}"]');h.tap(x,y);h.pg.wait_for_timeout(300)
    h.sh('3');h.cl('#bCc');h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(3);h.nx()
    h.aula();h.hip(0)
    for a in range(3):
        for n in range(2):h.cl(f'[data-a="{a}"]');h.cl(f'[data-n="{n}"]');h.cl('#bPv')
        h.sh(f'4{a}') if a!=1 else None
    h.cl('[data-q="1"]');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,1,0,1]):h.sh(f'5{i}') if i in(0,3) else None;h.tap(240,270+j*78)
    h.fim(5)
run('17',play)
