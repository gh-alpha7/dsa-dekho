import math,heapq,itertools
P=[(-2.16,6.90),(-4.46,4.97),(-4.21,1.98),(-6.05,-.39),(-2.19,-1.44),(-2.78,-5.40),(2.91,-7.32),(4.84,6.83)]   # metres: zombie, uncle, aunty, kid, dadaji, chef, Sharma ji ka beta, Chintu
n=len(P);X=[[math.dist(a,b) for b in P] for a in P];W=[[round(x) for x in r] for r in X]
def prim(W,n,s=0):
    """number of everyone = distance to the NEAREST zombie; take the smallest"""
    num={v:(W[s][v],s) for v in range(n) if v!=s and W[s][v]};h=[(w,v) for v,(w,_) in num.items()];heapq.heapify(h);inn={s};log=[];hist=[{v:list(num[v]) for v in num}]
    while h:
        w,v=heapq.heappop(h)
        if v in inn or num[v][0]!=w:continue
        assert sum(num[u][0]==w for u in num if u not in inn)==1,'tie'
        inn.add(v);log.append([num[v][1],v,w])
        for u in range(n):
            if u not in inn and W[v][u] and W[v][u]<num.get(u,(1e9,))[0]:num[u]=(W[v][u],v);heapq.heappush(h,(W[v][u],u))
        hist.append({u:list(num[u]) for u in num if u not in inn})
    return log,hist
def best(W):
    m=1e9
    for code in itertools.product(range(n),repeat=n-2):
        deg=[1]*n
        for c in code:deg[c]+=1
        s=0
        for c in code:
            l=deg.index(1);s+=W[l][c];deg[l]=0;deg[c]-=1
        a,b=[i for i in range(n) if deg[i]==1];s+=W[a][b]
        if s<m:m=s
    return m
def kruskal(W):
    g=list(range(n));s=0
    for w,a,b in sorted((W[a][b],a,b) for a in range(n) for b in range(a)):
        if g[a]!=g[b]:s+=w;o=g[a];g=[g[b] if x==o else x for x in g]
    return s
Q=[(3,0,1),(4,1,2),(5,2,3),(6,1,4),(8,3,4)]
def cues(T):
    log,hist=prim(W,n)
    assert [v for _,v,_ in log]==[1,2,3,4,5,6,7],log
    assert [h[6][0] for h in hist[:6]]==[15,14,12,11,8,6] and all(h[7][0]==7 for h in hist[:7])
    assert W[0][6]==max(W[0]) and all(abs(X[a][b]-w)<.12 for a,b,w in log)
    assert [v for _,v,_ in prim(X,n)[0]]==[1,2,3,4,5,6,7]
    assert sum(w for *_,w in log)==30==best(W)==kruskal(W) and abs(best(X)-sum(X[a][b] for a,b,_ in log))<1e-9
    q=[[0]*5 for _ in range(5)]
    for w,a,b in Q:q[a][b]=q[b][a]=w
    ql,_=prim(q,5);assert [v for _,v,_ in ql]==[1,2,3,4],ql
    T.update(P=P,log=log,hist=[{str(k):v for k,v in h.items()} for h in hist],start=W[0],quiz=Q);return T
if __name__=='__main__':
    t=cues({});print(t['log']);[print(h) for h in t['hist']];print(t['start'])
