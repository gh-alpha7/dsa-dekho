"""A real quick sort drives every picture. python3 cues.py = all checks."""
import random,itertools,math
START=[5,2,7,4,1,6,3]                         # heat of the chillies as they lie on the counter, 1 = Shimla, 7 = Bhoot Jolokia
QUIZ=[20,10,50,90,60,80,70]
def part(x,b):                                # everybody is tasted once against the boss
    return [v for v in x if v<b],[v for v in x if v>b],[[b,v] for v in x if v!=b]
def quick(x,pick):
    """sorted line, all tastings, and the bosses in order"""
    if len(x)<2:return x[:],[],[]
    b=pick(x);l,r,t=part(x,b);L,tl,bl=quick(l,pick);R,tr,br=quick(r,pick)
    return L+[b]+R,t+tl+tr,[b]+bl+br
mid=lambda x:sorted(x)[len(x)//2];first=lambda x:x[0];low=min
def dist(n):                                  # chance of every number of tastings when the boss is drawn by lot
    P={0:{0:1.},1:{0:1.}}
    for m in range(2,n+1):
        P[m]={}
        for k in range(m):
            for a,p in P[k].items():
                for b,q in P[m-1-k].items():P[m][a+b+m-1]=P[m].get(a+b+m-1,0)+p*q/m
    return P[n]
def cues(T):
    l,r,t=part(START,4);T.update(start=START,left=l,right=r,duels=t,quiz=QUIZ);return T
def check():
    o,t,b=quick(START,mid);assert o==list(range(1,8)) and len(t)==10 and b==[4,2,6]
    l,r,t=part(START,4);assert (l,r,len(t))==([2,1,3],[5,7,6],6)
    allp=[quick(list(p),mid)[1] for p in itertools.permutations(range(1,8))];assert {len(t) for t in allp}=={10}
    assert not any(min(a,b)<4<max(a,b) for a,b in quick(START,mid)[1])          # left never meets right
    assert 7*6//2==21==len(quick(START,low)[1])==len(quick(list(range(1,8)),first)[1]);assert part(START,1)[0]==[] and len(part(START,1)[1])==6
    d=dist(7);assert min(d)==10 and max(d)==21 and abs(sum(d.values())-1)<1e-9
    print('drawn by lot, 7: average %.2f, chance of 21 = %.2f%%, chance of 10 = %.1f%%'%(sum(k*p for k,p in d.items()),100*d[21],100*d[10]))
    n=1000;H=sum(1/k for k in range(1,n+1));print('1000: average',round(2*(n+1)*H-4*n),'worst',n*(n-1)//2)
    g=[v for i,v in enumerate(QUIZ) if all(a<v for a in QUIZ[:i]) and all(a>v for a in QUIZ[i+1:])];assert g==[50],g
if __name__=='__main__':check();print('all checks pass')
