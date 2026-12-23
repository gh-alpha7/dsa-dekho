"""The real min-heap (weakest at the gate) behind the picture. Every number of the episode is computed here.
python3 cues.py = all checks, with 300 random lines of 10 lakh wrestlers simulated exactly (numpy)."""
import heapq
START=[40,55,45,70,60,90,50]                     # chairs: gate, two below, four below
def fight(h,x):
    """one newcomer: fights only the gate. Returns the swaps [parent, child] on the way down, or None if he lost"""
    if x<=h[0]:return None
    h[0]=x;i=0;S=[]
    while 2*i+1<len(h):
        c=2*i+1
        if c+1<len(h) and h[c+1]<h[c]:c+=1       # the weaker of the two below
        if h[c]>=h[i]:break
        h[i],h[c]=h[c],h[i];S.append([i,c]);i=c
    return S
def ok(h):return all(h[(i-1)//2]<=h[i] for i in range(1,len(h)))
def check():
    h=START[:];assert ok(h) and fight(h,25) is None and h==START
    S=fight(h,65);assert S==[[0,2],[2,6]] and ok(h) and h==[45,55,50,70,60,90,65]
    z=[50,70,90];R=[]
    for x in(60,55,80):R.append(fight(z,x) is not None)
    assert R==[True,False,True] and z[0]==70 and sorted(z)==sorted([50,70,90,60,55,80])[3:]
    n=10**6;avg=7+sum(7/i for i in range(8,n+1));assert 89<avg<90.5
    return h,S
def cues(T):
    h,S=check();q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    N=[7]                                         # d2: how many have a stool after n wrestlers, on average
    for k in range(1,101):n2=max(8,round(7*(10**6/7)**(k/100)));N.append(round(7+sum(7/i for i in range(8,n2+1))) if n2<3000 else round(7+7*(__import__('math').log(n2/7.5))))
    assert N[-1]==90
    T.update(start=START,after=h,swaps=S,seats=N,hit=[q('b2',.4),q('c1',.42)],sw=[q('c2',.86),q('c3',.3)],stream=[T['d2'][0]+.15,q('d2',.6),T['d2'][1]+.1]);return T
if __name__=='__main__':
    import random,numpy as np
    check();n=10**6;print('exact average of wrestlers who ever get a chair:',7+sum(7/i for i in range(8,n+1)))
    r=random.Random(5)
    for _ in range(20000):                        # always the true top 7, any line
        L=[r.randrange(1000) for _ in range(r.randrange(7,80))];h=L[:7];heapq.heapify(h)
        for x in L[7:]:
            s=fight(h,x);assert ok(h) and (s is None or len(s)<=2)
        assert sorted(h)==sorted(L)[-7:]
    g=np.random.default_rng(1);C=[]
    for _ in range(300):                          # only those above the present 7th best matter
        a=g.random(n);h=list(a[:7]);heapq.heapify(h);c=7;i=7
        while i<n:
            j=np.argmax(a[i:i+max(5000,i)]>h[0]);b=a[i:i+max(5000,i)]
            if b[j]>h[0]:heapq.heapreplace(h,b[j]);c+=1;i+=j+1
            else:i+=len(b)
        C.append(c)
    print('simulated, 300 lines of 10 lakh: average',sum(C)/300,'min',min(C),'max',max(C));print('20,000 random lines: always the true top 7, at most 2 swaps each')
