"""The real Dijkstra behind the picture, plus the same answer from hanging strings. python3 cues.py = all checks."""
import heapq,itertools
ROADS=[('STATION','CHAI',2),('STATION','MALL',9),('CHAI','BANK',3),('CHAI','PARK',6),('BANK','SCHOOL',2),('BANK','MALL',6),('SCHOOL','GHAR',4),('PARK','GHAR',7),('MALL','GHAR',8)]
QUIZ=[('A','B',4),('A','C',1),('C','B',2),('B','D',5),('C','D',8)]
def graph(R):
    g={}
    for a,b,w in R:g.setdefault(a,{})[b]=w;g.setdefault(b,{})[a]=w
    return g
def dijkstra(R,s):
    g=graph(R);h=[(0,s)];done={};par={};best={s:0}
    while h:
        d,u=heapq.heappop(h)
        if u in done:continue
        done[u]=d
        for v,w in g[u].items():
            if d+w<best.get(v,1e9):best[v]=d+w;par[v]=u;heapq.heappush(h,(d+w,v))
    return done,par
def lift(R,s,step=.01):
    """no algorithm, only strings: raise s bit by bit; a knot leaves the table when a tight string pulls it. Returns height of s at that moment."""
    g=graph(R);z={u:0. for u in g};off={};H=0
    while len(off)<len(g)-1:
        H+=step;z[s]=H
        for _ in g:
            for u in g:
                if u!=s:z[u]=max(0.,max(z[v]-w for v,w in g[u].items()))
        for u in g:
            if u!=s and z[u]>1e-9 and u not in off:off[u]=round(H-step)
    return off
def paths(R,a,b):
    g=graph(R);out=[]
    def go(u,p,d):
        if u==b:out.append((d,p));return
        for v,w in g[u].items():
            if v not in p:go(v,p+[v],d+w)
    go(a,[a],0);return sorted(out)
def check():
    d,p=dijkstra(ROADS,'STATION')
    assert list(d.items())==[('STATION',0),('CHAI',2),('BANK',5),('SCHOOL',7),('PARK',8),('MALL',9),('GHAR',11)]
    assert lift(ROADS,'STATION')=={k:v for k,v in d.items() if v}
    P=paths(ROADS,'STATION','GHAR');assert P[0]==(11,['STATION','CHAI','BANK','SCHOOL','GHAR']) and P[1][0]>11
    assert (17,['STATION','MALL','GHAR']) in P
    assert dijkstra(QUIZ,'A')[0]['D']==8==lift(QUIZ,'A')['D'] and [x for x,_ in paths(QUIZ,'A','D')]==[8,9,9,14]
    return d,P,paths(QUIZ,'A','D')
def cues(T):
    d,par=dijkstra(ROADS,'STATION');check();q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    T['dist']=d;T['par']=par
    # height of the hand in minutes over time: at every knot's own minute the voice names it
    T['up']=[[q('b3',.62),0],[T['b3'][1],1.1],[q('c1',.24),2],[T['c1'][1],2.95],[q('c2',.17),5],[q('c2',.42),7],[q('c2',.67),8],[q('c2',.93),9],[T['c2'][1]+.1,9.4],[q('c3',.3),11],[q('c3',.5),12.1]]
    T['pop']={'CHAI':q('c1',.24),'BANK':q('c2',.17),'SCHOOL':q('c2',.42),'PARK':q('c2',.67),'MALL':q('c2',.93),'GHAR':q('c3',.3)}
    return T
if __name__=='__main__':
    for x in check():print(x)
