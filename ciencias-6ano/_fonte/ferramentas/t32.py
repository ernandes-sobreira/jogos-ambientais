import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(5):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(2)
    mx=lambda m:40+(m%4)*108+49;my=lambda m:110+(m//4)*112+50
    h.tap(mx(5),my(5))
    for m in [2,11,11]:h.tap(mx(m),my(m));h.pg.wait_for_timeout(1600)
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(2);h.cl('[data-q="1"]')
    for j in [0,1,2]:h.cl(f'[data-q="{j}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for r in [0,1,0,1,0,1]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,1,2,0]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('32',play)
