import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.sh('1a')
    for i in range(3):
        h.cl('#bRg');print('f1e',h.ac()) if i==0 else None
        h.cl('#bZp');h.cl('#bZp');h.sh(f'1b{i}') if i==0 else None
        al=h.ev('__a.G.al[2]');f=h.ev('__a.G.f')
        for _ in range(abs(al-f)):h.cl('#bFp' if al>f else '#bFm')
        h.cl('#bRg');h.sh(f'1c{i}') if i in(0,2) else None;h.cl('#bCont')
    print('f1',h.ac());h.fim(1);h.nx()
    h.aula();h.hip(0);h.cl('[data-r="1"]')
    for r in [0,1,0,0,1,0]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(0)
    for i,(N,c) in enumerate([(8,0),(4,1),(10,2)]):
        w=330/N
        for k in range(N):h.tap(75+w/2+k*w,260)
        h.sh(f'3{i}')
        if i==0:h.cl(f'[data-v="{(c+1)%3}"]');print('f3e',h.ac())
        h.cl(f'[data-v="{c}"]')
    h.fim(3);h.nx()
    h.aula();h.hip(2)
    h.tap(250,256);print('f4e',h.ac())
    for i,(x,y) in enumerate([(210,152),(250,256),(140,300),(362,270)]):
        h.sh(f'4{i}');h.tap(x,y);h.cl('#bCont')
    print('f4',h.ac());h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,2,0]):h.sh(f'5{i}');h.tap(240,270+j*78)
    h.fim(5)
run('11',play)
