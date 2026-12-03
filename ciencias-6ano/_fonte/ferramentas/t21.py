import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
K=['cranio','coluna','costelas','bacia','umero','femur']
def play(h):
    h.aula();h.hip(2)
    for i in range(6):
        k=K[h.ev('__a.G.ord[__a.G.p]')]
        if i==0:
            w=[x for x in K if x!=k][0];h.cl(f'[data-o="{w}"]');print('f1e',h.ac())
        h.sh(f'1{i}') if i in(0,3) else None;h.cl(f'[data-o="{k}"]')
    h.sh('1f');h.fim(1);h.nx()
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,1,2,1,0,0]:h.cl(f'[data-r="{r}"]')
    h.sh('2');h.fim(2);h.nx()
    h.aula();h.hip(0)
    for f,n in [(0,11),(1,5),(2,2)]:
        h.cl(f'[data-f="{f}"]')
        for _ in range(n):h.cl('#bPs')
        h.sh(f'3{f}') if f!=1 else None
    h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(3);h.nx()
    h.aula();h.hip(2)
    for k in range(3):h.cl(f'[data-k="{k}"]');h.cl('#bDb');h.pg.wait_for_timeout(1300);h.sh(f'4{k}') if k else None
    h.cl('[data-q="0"]');h.cl('[data-q="1"]');h.cl('[data-q="0"]');h.fim(4);h.nx()
    h.aula();h.hip(1)
    for i,j in enumerate([1,0,1,2]):h.sh(f'5{i}') if i in(0,3) else None;h.tap(240,270+j*78)
    h.fim(5)
run('21',play)
