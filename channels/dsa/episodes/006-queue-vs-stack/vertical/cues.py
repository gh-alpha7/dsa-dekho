# The counter is simulated here for both orders; the scene and the sound use the same moments.
# TAKE[k]: form k leaves the pile, DONE[k]: it is stamped (6 minutes later on the clock), IN[k]: a new form lands on top.
from collections import deque
def order(queue):
    pile=deque(range(1,11));out=[]
    for k in range(420//6):
        out.append(pile.popleft() if queue else pile.pop());pile.append(11+k)
    return out,list(pile)
def cues(T):
    q=lambda i,f:T[i][0]+(T[i][1]-T[i][0])*f
    so,sl=order(False);qo,ql=order(True)
    assert so==list(range(10,80)) and sl==[*range(1,10),80] and qo==list(range(1,71)) and ql==list(range(71,81))
    assert [n for n in range(1,100) if n==100-n]==[50]
    def fast(a,b,n,p):     # n steps between a and b, getting faster
        x=[a+(b-a)*(i/n)**p for i in range(n+1)];return [(x[i],x[i]+.2,x[i]+.6*(x[i+1]-x[i])) for i in range(n)]
    S=[(q('b2',.18),q('b2',.72),q('b3',.62)),(q('c1',.52),q('c1',.95),T['c1'][1]+.16)]+fast(T['c2'][0]+.25,T['c3'][0]-.3,68,.62)
    Q=[(q('d3',.02),q('d3',.55),q('d3',.8))]+[(q('d4',f),q('d4',f)+.26,q('d4',f)+.3) for f in(.08,.38,.68)]+fast(T['d5'][0],q('d5',.6),66,.75)
    r=lambda L,i:[round(x[i],3) for x in L]
    T['S']={'TAKE':r(S,0),'DONE':r(S,1),'IN':r(S,2)};T['Q']={'TAKE':r(Q,0),'DONE':r(Q,1),'IN':r(Q,2)}
    assert len(S)==len(Q)==70
    T['PUT']=[round(T['b1'][0]-.05+(0 if i==0 else q('b1',.3)-T['b1'][0]+i*.2),3) for i in range(10)]
    return T
