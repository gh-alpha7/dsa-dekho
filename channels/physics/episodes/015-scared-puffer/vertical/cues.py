"""Runs sim.py for every scene and saves each fish for every film frame, plus the time of every bump.
Stops the build if a claim of content.json is not so. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
FPS=30
SMALL,MID,BIG=10.,16.,20.                # radius of the bowls, cm
YEL,BLU,COR=3.,3.4,8.                    # half width of the fish at rest, cm
SCARE=3.7                                # the alarm makes him this many times wider at once
S1,S2,SB,SC=11,14,3,8                     # random seeds
def film(f,rates,t0,out,h0):
    """advance fish f by rate/FPS for each film frame; out gets [x,y,r,heading,seconds since bump, half width just before that bump]"""
    hits=[];
    for i,k in enumerate(rates):
        n=len(f.hits)
        if i:
            a=f.t;f.advance(k/FPS)
            for h in f.hits[n:]:hits.append([round(t0+(i-1+(h[0]-a)/(k/FPS))/FPS,4),round(h[1],3),round(h[2],2),round(h[3],2),round(h[4],3)])
        last=f.hits[-1] if f.hits else (-9,0,f.r,f.r,9)
        out.append([round(f.x,3),round(f.y,3),round(f.r,3),round(atan2(f.vy,f.vx),3),round(f.t-last[0],3),round(last[2],3)])
    return hits
def cues(T):
    F=lambda t:round(t*FPS)/FPS
    V={};ep={}
    # question first: the yellow fish swims straight on into the first scene (loop)
    Q=round(5.1*FPS);sm=[.27]*(Q+1);nr=round(.5*FPS)
    for i in range(nr):sm[Q-i]=.27+(1-.27)*(1-i/nr)
    y=Fish(SMALL,YEL,YEL,2.2,S1,off=0.);qy=[];hq=film(y,sm,0,qy,0)
    b=Fish(MID,BLU,BLU,.6,SB,off=0.);qb=[];hb=film(b,sm,0,qb,0)
    c=Fish(BIG,COR,COR,4.,SC,off=.1);qc=[];hc=film(c,sm,0,qc,0);r_open=y.r
    # 1 small bowl, real time
    one=[];n0=len(y.hits);h1=film(y,[1]*(FPS*9),0,one,0);assert y.stuck
    s1=h1[-1][0];one=one[:round((s1+1.15)*FPS)];V['stuck1']=s1;V['B']=len(one)/FPS
    # 2 big bowl: calm, then the alarm
    p=Fish(BIG,YEL,YEL,2.6,S2);two=[];pre=4.9;h2=film(p,[1]*(round(pre*FPS)+1),V['B'],two,0);V['ring']=V['B']+pre
    calm=max(h[3] for h in h2);assert all(abs(h[2]-YEL)<1e-6 for h in h2),h2          # every bump fully undone before the next one
    r0=p.r;p.scare(SCARE);r1=p.r;two.pop();h3=film(p,[1]*(FPS*12),V['ring'],two,0);assert p.stuck
    s2=h3[-1][0];two=two[:round((s2+1.25-V['B'])*FPS)];V['stuck2']=s2;V['SEA']=V['B']+len(two)/FPS
    # 3 the sea: same calming, no walls, shown faster
    need=log(BIG/YEL)/log(G)*HALF;V['Q']=F(V['SEA']+3.4);V['need']=need
    END=V['Q']+Q/FPS
    # claims
    gaps=[h[4] for h in h3];assert max(gaps[1:])<HALF and min(h[4] for h in h2[1:])>HALF
    assert not any(h[3]>8.81 for h in hc) and not b.stuck and not c.stuck
    T.update(V=V,one=one,two=two,qy=qy,qb=qb,qc=qc,h1=h1,h2=h2,h3=h3,hy=[[round(h[0]+V['Q'],4)]+h[1:] for h in hq],hb=[[round(h[0]+V['Q'],4)]+h[1:] for h in hb],hc=[[round(h[0]+V['Q'],4)]+h[1:] for h in hc],
        SMALL=SMALL,MID=MID,BIG=BIG,YEL=YEL,HALF=HALF,G=G,end=END)
    T['info']=dict(open=r_open,n1=len(h1),n2=len(h2),n3=len(h3),gap1=[h[4] for h in h1],gap2=[h[4] for h in h2],gap3=gaps,calm=calm,r0=r0,r1=r1,nq=(len(hq),len(hb),len(hc)));return T
if __name__=='__main__':
    T=cues({});print(T['V'],T['end']);[print(k,v) for k,v in T['info'].items()]
    n=1000
    print('yellow, small',tries(SMALL,YEL,YEL,n,30));print('blue, middle',tries(MID,BLU,BLU,n,120));print('coral, big',tries(BIG,COR,COR,n,120));print('yellow, big',tries(BIG,YEL,YEL,n,120))
    print('yellow, big, alarm',tries(BIG,YEL,YEL,n,60,SCARE))
    for k in(2,2.5,3,3.2,3.4,3.6):print('  alarm x',k,tries(BIG,YEL,YEL,300,60,k)[0],'of 300')
