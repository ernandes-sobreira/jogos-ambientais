import sys;sys.path.insert(0,'/home/claude/tools');from rob import run
def play(h):
    h.aula();h.hip(1);h.cl('[data-r="1"]')
    for r in [0,0,1,0,1,0]:h.cl(f'[data-r="{r}"]')
    h.sh('1');h.fim(1);h.nx()
    h.aula();h.hip(0)
    Z={'cerebro':(170,180),'cerebelo':(300,300),'tronco':(229,360)}
    h.tap(*Z['cerebro']);print('f2e',h.ac())
    for i,z in enumerate(['cerebelo','tronco','cerebro','tronco','cerebro','cerebelo']):h.tap(*Z[z]);h.sh(f'2{i}') if i in(0,5) else None
    h.fim(2);h.nx()
    h.aula();h.hip(2)
    for j in range(6):h.cl(f'[data-e="{j}"]')
    h.sh('3');h.fim(3);h.nx()
    h.aula();h.hip(1);X,Y,S=200,282,1.12
    R={'cabeca':(X,Y-150*S),'bracos':(X-62*S,Y-20*S),'tronco':(X,Y-40*S),'pernas':(X-22*S,Y+120*S)}
    h.tap(*R['pernas']);h.cl('#bCf');print('f4e',h.ac());h.tap(*R['pernas'])
    for i,rs in enumerate([['bracos'],['pernas'],['bracos','tronco','pernas']]):
        for r in rs:h.tap(*R[r])
        h.sh(f'4{i}');h.cl('#bCf');h.cl('#bCont')
    h.fim(4);h.nx()
    h.aula();h.hip(0)
    for i,j in enumerate([0,1,2,0]):h.sh(f'5{i}') if i in(0,1) else None;h.tap(240,270+j*78)
    h.fim(5)
run('15',play)
