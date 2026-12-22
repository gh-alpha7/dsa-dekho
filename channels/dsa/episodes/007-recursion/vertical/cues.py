# The real recursive function runs here and logs who asks and who answers; scene and sound use the same moments.
# ASK[k]: row 8-k asks the row in front (7 of them). ANS[k]: row k+1 says its number (8 of them).
import sys
N=8
def cues(T):
    q=lambda i,f:T[i][0]+(T[i][1]-T[i][0])*f
    log=[]
    def row(n):
        if n==1:r=1
        else:log.append(('ask',n));r=row(n-1)+1
        log.append(('ans',n,r));return r
    assert row(N)==8
    assert [e[1] for e in log if e[0]=='ask']==[8,7,6,5,4,3,2] and [e[2] for e in log if e[0]=='ans']==[1,2,3,4,5,6,7,8]
    f=lambda n:1 if n==1 else 2*f(n-1)
    assert f(10)==512
    def bad(n):return bad(n-1)+1
    try:bad(N);assert 0
    except RecursionError:pass
    a=q('b4',.08);b=T['c1'][0]+.1
    ask=[T['b1'][0]+.1,q('b3',.62),a]+[a+(b-a)*x for x in(.3,.52,.72,.88)]
    n3,d=q('n3',.55),q('d1',.22);step=(d-n3)/4
    ans=[q('n1',.5),q('n2',.5),n3]+[n3+step*i for i in(1,2,3,4)]+[q('d1',.6)]
    T['ASK']=[round(x,3) for x in ask];T['ANS']=[round(x,3) for x in ans]
    assert sorted(ask+ans)==ask+ans
    return T
