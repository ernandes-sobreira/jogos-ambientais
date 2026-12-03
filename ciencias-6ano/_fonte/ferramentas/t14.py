import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0);h.cl('[data-e="2"]')
    for j in range(6):
        if j==5:h.sh('1')
        h.cl(f'[data-e="{j}"]')
    h.fim(1);h.nx()
    h.aula();h.hip(1);X,Y,S=240,282,1.12
    pts=[(X,Y-150*S),(X-3,Y-117*S),(X-29,Y-68*S),(X+13,Y-62*S),(X-62,Y-5*S),(X-24,Y+120*S)]
    h.tap(*pts[3]);print('f2e',h.ac())
    for i,p in enumerate(pts):h.tap(*p);h.sh(f'2{i}') if i in(2,5) else None
    h.fim(2);h.nx()
    h.aula();h.hip(2)
    for k in [0,1,2]:h.cl(f'[data-k="{k}"]');h.pg.wait_for_timeout(300);h.cl('#bMe');h.sh(f'3{k}')
    h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.cl('[data-q="2"]');h.sh('3f');h.fim(3);h.nx()
    h.aula();h.hip(0);h.cl('[data-r="1"]')
    for r in [0,1,2,0,1,2]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,1,2,1]):h.sh(f'5{i}') if i in(0,3) else None;h.tap(240,270+j*78)
    h.fim(5)
run('14',play)
