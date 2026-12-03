import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-e="2"]')
    for j in range(5):h.cl(f'[data-e="{j}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0)
    h.cl('[data-m="0"]');h.cl('[data-m="1"]');h.sh('2a');h.cl('#bPl');h.cl('[data-m="0"]');h.cl('[data-m="1"]');h.sh('2b');h.cl('#bQ');h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(2);h.nx()
    h.aula();h.hip(0);h.cl('#bCf')
    for d in ['1','1','1','1','0.2']:h.cl(f'[data-d="{d}"]')
    h.sh('3');h.cl('#bCf');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for j in [1,2,1]:h.cl(f'[data-q="{j}"]')
    h.sh('4');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([0,2,0,1]):
        if i==1:h.sh('5')
        h.tap(240,270+j*78)
    h.fim(5)
run('34',play)
