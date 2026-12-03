import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(0)
    for r in [0,1,2,0,2,1]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1);h.tap(240,270+78)
    for i,j in enumerate([0,1,2,0]):
        if i==2:h.sh('2')
        h.tap(240,270+j*78)
    h.fim(2);h.nx()
    h.aula();h.hip(0)
    for j in range(6):h.cl(f'[data-e="{j}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(0)
    for r in [2,0,1,3,2,0]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(0)
    for i,j in enumerate([1,0,1,2]):
        if i==3:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('30',play)
