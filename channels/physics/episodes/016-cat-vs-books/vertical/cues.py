"""Runs sim.py for every scene, saves every book for every film frame and the time of every knock.
Stops the build if a claim of content.json is not so. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
FPS=30;SUB=round(1/FPS/DT)
CM=[11,6,4,3,2]                          # pushes, top book first, for books of 25 cm
STEP=[c/25 for c in CM];EQ=.19           # the same in book lengths; the equal step (4.75 cm)
N,S=40,.95                               # the big tower: 95% of the most each step could be
ends=lambda st:[sum(st[i:]) for i in range(len(st)-1,-1,-1)]   # pushes, top first -> how far each book sticks out, bottom first
def big(n):return [sum(S/(2*k) for k in range(j,n+1)) for j in range(n,0,-1)]
def safe(e):
    """balance rule: for every joint, how far the middle of all books above it is inside the book (or table) below, in book lengths"""
    return min((e[i-1] if i else 0)-(sum(e[i:])/(len(e)-i)-.5) for i in range(len(e)))
class Film:
    def __init__(s,w,t0,iters):s.w,s.t0,s.f,s.it,s.paw,s.mid=w,t0,[],iters,[],[];s.n=0;w.hits=[]
    def run(s,sec,push=None,till=None):
        """push=(book, distance): spread over the whole time, soft start and end; till: the paw stops there but the film goes on"""
        n=round(sec*FPS);T=till or n/FPS
        if push:s.w.hold(push[0],0.);s.w.free={k:s.w.t for k in s.w.free}
        for i in range(n):
            s.f.append(s.w.snap());m=s.w.middle();s.mid.append([round(m[0],4),round(m[1],4)])
            on=push and (i/FPS<T);s.paw.append([round(s.w.paw.x+.1,4),round(s.w.paw.y,4),push[0]] if on else 0)
            for q in range(SUB):
                u=(i*SUB+q+.5)*DT
                if push:
                    s.w.paw.vx=bell(push[1],T,u)
                    if u>T and s.w.only is not None:s.w.only=None;s.w.paw.vx=0.;s.w.paw.x-=3
                s.w.step(s.it)
            for h in s.w.hits:s.hits.append([round(s.t0+len(s.f)/FPS+(h[0]-s.w.t),3),h[1]-2,h[2]-2,round(h[3],2),round(h[4],2),round(h[5],2)])
            s.w.hits=[]
        if push:s.w.only=None;s.w.paw.vx=0.
    hits=property(lambda s:s.__dict__.setdefault('h',[]))
    def out(s):return dict(t0=s.t0,f=s.f,paw=s.paw,mid=s.mid,hits=s.hits)
R=lambda w:[round(b.x+.5,3) for b in w.books]
def settle(w,k=60):
    for _ in range(5):w.step(20000,tol=1e-10)
    for _ in range(k):w.step(120)
def cues(T):
    V={};info={}
    PRE=.4;PUSH=1.3                       # the first push starts before frame 0: the end of the video shows that part (loop)
    e5=ends(STEP);start=e5[:4]+[e5[3]]    # everything is in place but the top book
    w=World().pile(start);settle(w);A=Film(w,-PRE,30);A.run(PUSH,(4,STEP[0]));A.run(3.2)
    assert all(abs(a-b)<.004 for a,b in zip(R(w),e5)),(R(w),e5);assert max(abs(b.a) for b in w.books)<.002
    past=next(i for i,f in enumerate(A.f) if f[4][0]-.5>0);V['past']=round(-PRE+past/FPS,3);info['1 top book, left end past the edge']=(V['past'],R(w)[4]-1);V['p1']=PUSH-PRE
    V['B']=round((PUSH-PRE+2.7)*FPS)/FPS
    # 2 equal steps: the last push, all five books together
    w=World().pile([EQ*i for i in range(5)]);settle(w);B=Film(w,V['B'],24);B.run(1.0);info['2 stands before the push']=(R(w),round(w.middle()[0],3));B.run(3.0,(0,EQ),1.3)
    over=next(i for i,m in enumerate(B.mid) if m[0]>0);tip=next(i for i,f in enumerate(B.f) if f[4][2]>.02)
    V['over']=round(V['B']+over/FPS,3);V['tip']=round(V['B']+tip/FPS,3);info['2 middle over the edge, first tilt']=(over/FPS,tip/FPS,B.f[tip][4],B.mid[tip],'paw',B.paw[over])
    assert all(b.y>FLOOR-1 for b in w.books[1:]),w.snap()
    info['2 end']=w.snap();V['C']=V['B']+4.0
    # 3 top book first, every push smaller
    w=World().pile([0.]*5);settle(w);C=Film(w,V['C'],30);C.run(.7);V['push']=[]
    for j,d in enumerate(STEP):
        V['push'].append(round(V['C']+len(C.f)/FPS,3));C.run([.8,.62,.55,.5,.5][j],(4-j,d));C.run(.17)
    C.run(1.9);assert all(abs(a-b)<.004 for a,b in zip(R(w),e5)),R(w);info['3 end']=(R(w),round(w.middle()[0],3));V['D']=round(V['C']+len(C.f)/FPS,4)
    # 4 forty books: they stand by themselves, then one push
    V['full']=V['D']+2.5;V['Q']=V['full']+2.4;V['P']=V['Q']+4.6
    eb=big(N);w=World().pile(eb);settle(w);D=Film(w,V["full"],120);D.run(2.4+4.6);dev=max(abs(a-b) for a,b in zip(R(w),eb));info['4 moved while standing']=dev;assert dev<.004
    past=[r-1 for r in R(w)];n=sum(p>0 for p in past);info['4 fully past']=(n,[round(p,3) for p in past[-8:]]);assert n==5 and min(abs(p) for p in past)>.03 and R(w)[-1]>2
    D.it=30;D.run(3.1,(0,.1),.6);o=next(i for i,m in enumerate(D.mid) if m[0]>0);V['over2']=round(V['full']+o/FPS,3);info['4 over the edge after']=V['over2']-V['P'];info['4 end']=[w.snap()[i] for i in (0,20,39)]
    V['W']=V['P']+3.0;END=round((V['P']+3.5)*FPS)/FPS                  # W: a big book wipes the picture
    while len(D.f)<(END-V['full'])*FPS+2:D.run(1/FPS)
    T.update(V=V,A=A.out(),B=B.out(),C=C.out(),D=D.out(),PRE=PRE,H=H,FLOOR=FLOOR,CM=CM,N=N,S=S,ends5=e5,end=END);T['info']=info;return T
if __name__=='__main__':
    import random,time
    t=time.time();T=cues({});print(T['V'],T['end']);[print(k,v) for k,v in T['info'].items()];print('sim',time.time()-t,'s')
    e5=ends(STEP);print('5 books: ends',e5,'spare',safe(e5)*25,'cm')
    r=random.Random(1)
    for q in(1,2,3,5):print(f'  each push wrong by up to {q} mm:',sum(safe(ends([s+r.uniform(-q,q)/250 for s in STEP]))>0 for _ in range(10000))/100,'% stand')
    f=lambda n:sum(1/(2*k) for k in range(1,n+1))
    print('most possible reach: 3, 4, 5 books',f(3),f(4),f(5),'; 40 books',f(40),'ours',big(40)[-1],'=',big(40)[-1]*25,'cm; spare',safe(big(40))*25,'cm')
    for g in(1,2,3,4):print('  first past',g,next(n for n in range(1,4000) if f(n)>g))
    print('equal steps: reach < n/(n+1):',all(max(n*d/1000 for d in range(1,1001) if safe([d/1000*i for i in range(1,n+1)])>=0)<1 for n in range(1,41)))
    for d in(.1,.15,.19,.2,.21):print('  5 books, equal step',d,'spare',round(safe([d*i for i in range(1,6)]),3),'reach',5*d)
