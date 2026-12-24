"""Floyd's slow and fast pointer on a real linked list. python3 cues.py = all checks."""
import json,os
class Node:
    def __init__(s,i):s.i=i;s.next=None
def make(n,back):
    """n boxes in a row; the last one points to box `back` (None = a straight list)"""
    L=[Node(i) for i in range(n)]
    for a,b in zip(L,L[1:]):a.next=b
    if back is not None:L[-1].next=L[back]
    return L
def floyd(a,b):
    """slow 1, fast 2 from boxes a and b; returns the boxes after every turn, or None at the end if there is no loop"""
    log=[(a.i,b.i)]
    while True:
        if b is None or b.next is None:return log,False
        a=a.next;b=b.next.next;log.append((a.i,b.i if b else None))
        if a is b:return log,True
TAIL,LOOP=3,7      # 10 boxes: 3 lead in, 7 in the loop
gap=lambda s,f:(s-f)%LOOP                      # boxes the groom still has to go to reach the cycle
def check():
    L=make(TAIL+LOOP,TAIL);log,hit=floyd(L[0],L[0]);assert hit
    assert log[TAIL][0]==TAIL and all(s<TAIL for s,_ in log[:TAIL])        # the cycle enters the loop after 3 turns
    assert [gap(*x) for x in log[TAIL:]]==[4,3,2,1,0]
    assert floyd(*[make(10,None)[0]]*2)[1] is False                       # straight list: the fast one reaches the end
    for n in range(1,60):                                                # any list: loop <=> they meet, and never later than n turns
        for back in [None,*range(n)]:
            l=make(n,back);g,h=floyd(l[0],l[0]);assert h==(back is not None) and len(g)-1<=n
    Q=make(8,0);ql,h=floyd(Q[0],Q[3]);assert h and len(ql)-1==5
    return log,ql
def cues(T):
    log,_=check();q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    T['log']=log
    # when each real turn is drawn: [cycle starts, cycle lands, groom starts, groom lands]; the gap on screen changes only on landing
    b=T['e1'][1]+.1;d=T['e2'][0]+.42
    M=[[q('e1',.5),q('e1',.5)+.4,q('e1',.76),q('e1',.76)+.6],[b,b+.42,b,b+.42],[d+.1,d+.55,d+.1,d+.55]]
    for k in('n3','n2','n1','n0'):l=T[k][0]+.06;M.append([l-.4,l,l-.4,l])
    assert len(M)==len(log)-1 and all(max(x[1],x[3])<=min(y[0],y[2]) for x,y in zip(M,M[1:])),M
    T['move']=M
    T['fog']=T['b1'][0]-.1
    return T
if __name__=='__main__':
    for x in check():print(x,'turns',len(x)-1)
