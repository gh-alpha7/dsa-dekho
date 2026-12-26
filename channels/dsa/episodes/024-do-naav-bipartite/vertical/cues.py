from collections import deque
from itertools import product
# who must not share a boat with whom (one eats or chases the other). First name in WHO is seated first.
WHO=['sher','bakri','murga','ghaas','gaajar','billi','chuha','machhli']
FIGHT=[('sher','bakri'),('sher','murga'),('bakri','ghaas'),('bakri','gaajar'),('murga','billi'),('gaajar','chuha'),('billi','chuha'),('billi','machhli')]
DOG=[('kutta','billi'),('kutta','murga')]
MON='ABCDEF'                                      # quiz: six monkeys, seven fights, in the order of the numbers on screen
QUIZ=[('A','B'),('C','F'),('B','C'),('E','F'),('B','D'),('A','D'),('D','E')]
def bfs(N,E,s):                                   # ring by ring; ring number even = red boat, odd = blue boat
    adj={n:[b if a==n else a for a,b in E if n in(a,b)] for n in N};d={s:0};Q=deque([s]);clash=[]
    while Q:
        u=Q.popleft()
        for v in adj[u]:
            if v not in d:d[v]=d[u]+1;Q.append(v)
            elif (d[v]-d[u])%2==0:clash.append((u,v))
    return d,clash
def ways(N,E):N=list(N);return [dict(zip(N,p)) for p in product((0,1),repeat=len(N)) if all(p[N.index(a)]!=p[N.index(b)] for a,b in E)]
def check():
    d,clash=bfs(WHO,FIGHT,'sher');assert len(WHO)==8==len(FIGHT)==len(d) and not clash
    assert [sorted(n for n in WHO if d[n]==k) for k in range(4)]==[['sher'],['bakri','murga'],['billi','gaajar','ghaas'],['chuha','machhli']]
    w=ways(WHO,FIGHT);assert len(w)==2 and w[0]=={n:1-v for n,v in w[1].items()}        # 256 seatings, 2 good ones, mirror images: one choice fixes all
    assert {n:d[n]%2 for n in WHO} in w
    N=WHO+['kutta'];assert not ways(N,FIGHT+DOG) and bfs(N,FIGHT+DOG,'sher')[1]          # with the dog no seating of the 512 works
    tri=[('kutta','billi'),('kutta','murga'),('murga','billi')];assert not ways(['kutta','billi','murga'],tri)
    for n in range(3,12):assert bool(ways(range(n),[(i,(i+1)%n) for i in range(n)]))==(n%2==0)   # a ring works only with an even number
    assert not ways(MON,QUIZ);good=[i+1 for i in range(7) if ways(MON,QUIZ[:i]+QUIZ[i+1:])];assert good==[5],good
    return d
def cues(T):T.update(who=WHO,fight=FIGHT,ring=check(),quiz=QUIZ);return T
if __name__=='__main__':print(check(),'quiz: only line 5')
