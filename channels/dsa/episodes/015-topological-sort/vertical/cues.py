"""The real topological sort (Kahn) behind the picture. python3 cues.py = all checks."""
from collections import deque
from itertools import permutations
CL=['CHADDI','SHIRT','MOZE','PANT','TIE','BELT','JOOTE','COAT']
RULES=[('CHADDI','PANT'),('PANT','BELT'),('SHIRT','BELT'),('SHIRT','TIE'),('TIE','COAT'),('BELT','COAT'),('MOZE','JOOTE'),('PANT','JOOTE')]
WRONG=['SHIRT','TIE','COAT','PANT','BELT','CHADDI','JOOTE','MOZE']       # what the robot does in the hook
QUIZ=['CHADDI','PANT','MOZE','JOOTE']
def ok(p,R):return all(p.index(a)<p.index(b) for a,b in R)
def kahn(V,R):
    """returns the order, and for every step the counts and the line after it"""
    n={v:sum(b==v for _,b in R) for v in V};L=deque(v for v in V if n[v]==0);out=[];log=[(dict(n),list(L))]
    while L:
        u=L.popleft();out.append(u)
        for a,b in R:
            if a==u:
                n[b]-=1
                if n[b]==0:L.append(b)
        log.append((dict(n),list(L)))
    return out,log
def check():
    order,log=kahn(CL,RULES)
    assert order==CL and ok(order,RULES)
    assert log[0][0]=={'CHADDI':0,'SHIRT':0,'MOZE':0,'PANT':1,'TIE':1,'BELT':2,'JOOTE':2,'COAT':2}
    P=list(permutations(CL));good=sum(ok(p,RULES) for p in P);assert (len(P),good)==(40320,192)
    assert not ok(WRONG,RULES)
    QR=[r for r in RULES if r[0] in QUIZ and r[1] in QUIZ];assert len(QR)==3
    Q=[p for p in permutations(QUIZ) if ok(p,QR)];assert len(Q)==3
    return order,log,len(P),good,QR,Q
def cues(T):
    order,log,*_=check();q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    T['log']=[[n,l] for n,l in log];T['order']=order
    T['wear']=[q('c1',.08),q('c2',.04),q('c3',.02),q('c3',.24),q('c4',0),q('c4',.1),q('c4',.21),q('c4',.55)]   # when each one is put on (it leaves the line)
    w=dict(zip(order,T['wear']))
    # when each arrow snaps (never before its garment is on) and when each one joins the line; the order of joining is asserted against the real run
    sn={'CHADDI-PANT':q('c1',.36),'SHIRT-TIE':q('c2',.36),'SHIRT-BELT':q('c2',.6),'MOZE-JOOTE':w['MOZE']+.34,'PANT-BELT':q('c3',.5),'PANT-JOOTE':q('c3',.78),'TIE-COAT':w['TIE']+.34,'BELT-COAT':w['BELT']+.34}
    en={'CHADDI':q('b3',.42),'SHIRT':q('b3',.6),'MOZE':q('b3',.78),'PANT':q('c1',.68),'TIE':q('c2',.42),'BELT':q('c3',.56),'JOOTE':q('c3',.84),'COAT':w['BELT']+.42}
    for a,b in RULES:assert sn[f'{a}-{b}']>=w[a]+.29 and en[b]>=sn[f'{a}-{b}'],(a,b)
    assert sorted(CL,key=en.get)==order and all(en[k]+.3<=w[k] for k in CL),[(k,en[k],w[k]) for k in CL]
    T['snap']=sn;T['enter']=en;T['stop']=q('c2',.68)
    # a few of the 40,320 orders for the fast changes of clothes in a3, spread over the whole list
    P=list(permutations(CL));T['tries']=[list(P[(i*7919+1234)%40320]) for i in range(14)];T['good']=[ok(p,RULES) for p in T['tries']]
    return T
if __name__=='__main__':
    for x in check():print(x)
