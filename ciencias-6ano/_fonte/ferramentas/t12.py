import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1)
    h.cl('[data-k="par"]');print('f1e',h.ac())
    for i,ks in enumerate([['mem','cit','nuc','mit'],['par','mem','cit','nuc','mit','clo','vac'],['par','mem','cit','dna']]):
        for k in ks:h.cl(f'[data-k="{k}"]')
        h.sh(f'1{i}');h.cl('#bCont')
    print('f1',h.ac());h.fim(1);h.nx()
    h.aula();h.hip(2);h.cl('[data-r="1"]')
    for r in [0,1,2,0,1,1]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(0)
    T=[[1,1,1],[1,1,1],[1,1,0],[1,1,0],[0,1,1],[0,1,0]]
    for i,r in enumerate(T):
        for j,v in enumerate(r):
            if v and not(i==5): h.tap(176+j*96+48,110+i*56+25)
    h.cl('#bCf');print('f3e',h.ac());h.sh('3a');h.tap(176+96+48,110+5*56+25);h.cl('#bCf');h.sh('3b');h.fim(3);h.nx()
    h.aula();h.hip(1)
    for i,k in enumerate([0,1,2,1]):
        for j in range(3):h.cl(f'[data-u="{j}"]')
        h.sh(f'4{i}')
        if i==3:h.cl('[data-k="0"]');print('f4e',h.ac())
        h.cl(f'[data-k="{k}"]')
    h.fim(4);h.nx()
    h.aula();h.hip(2)
    for i,j in enumerate([1,0,2,1]):h.sh(f'5{i}') if i in(0,1) else None;h.tap(240,270+j*78)
    h.fim(5)
run('12',play)
