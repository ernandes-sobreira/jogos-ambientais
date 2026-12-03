import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,2,1,2,0]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(1)
    for r in [0,1,2,2,1,0]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):
        if i==2:h.sh('3')
        h.tap(240,270+j*78)
    h.fim(3);h.nx()
    h.aula();h.hip(1)
    for r in [0,1,2,0,2,1]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,2,0,2]):
        if i==2:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('39',play)
