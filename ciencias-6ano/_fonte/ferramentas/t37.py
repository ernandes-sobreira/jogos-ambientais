import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="0"]')
    for r in [1,0,0,0,1,1]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0)
    for a in [0,1,2]:
        h.cl(f'[data-a="{a}"]');h.cl('#bMe')
        if a==2:h.sh('2')
    h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(2);h.nx()
    h.aula();h.hip(1)
    for j in [1,0,0,1]:h.cl(f'[data-q="{j}"]')
    h.sh('3');h.cl('[data-q="2"]');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for r in [1,0,0,1,0,1]:h.cl(f'[data-r="{r}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,1,2]):
        if i==1:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('37',play)
