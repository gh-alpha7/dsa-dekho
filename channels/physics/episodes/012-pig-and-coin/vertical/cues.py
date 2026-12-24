"""Runs sim.py for every round, checks each result shown in the video, saves the places. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
from math import cos,sin
MU=.006;R0=.385;COIN=.024;S0=.8      # rubbing, where every coin starts, half the size of a coin (m), the first frame shows the coin S0 s after its start
GAPS=[1.11,1.655,1.11,1.655]           # pause between the five coins of the last round (s), see far()
def middle(p):                       # the coin stands upright on the wall: its middle is COIN above the point where it touches
    d=hypot(p[0],p[1]);g=(-K*p[0]/d**3,-K*p[1]/d**3,1.);q=sqrt(g[0]**2+g[1]**2+1);return [p[i]+COIN*g[i]/q for i in range(3)]
def far(P,gaps):                     # smallest distance between the middles of any two coins that are on the funnel together
    M=[middle(p) for p in P];o=[0.]
    for g in gaps:o.append(o[-1]+g)
    k=[round(q*FS) for q in o];best=9.
    for i in range(len(k)):
        for j in range(i):
            d=k[i]-k[j]
            for n in range(d,len(M),2):best=min(best,sum((M[n][q]-M[n-d][q])**2 for q in(0,1,2)))
    return sqrt(best)
def cues(T):
    flat=lambda P:[round(q,4) for p in P for q in p]
    A=sim(R0,ring(R0),MU);B=sim(R0,0.,MU);C=sim(R0,1.3*ring(R0),MU);D=sim(.3,ring(.3),0.,20.)
    assert A['end']=='hole' and len(A['laps'])==20 and A['air'] is None and A['s'][0]*3.6<3.3 and A['vend']*3.6>8.5
    assert B['end']=='hole' and B['turn']==0 and C['end']=='rim' and D['end'] is None and D['emax']<1e-9
    assert max(abs(hypot(p[0],p[1])-.3) for p in D['p'])<1e-6
    period=20/D['turn'];days=period*1e6/86400;assert 21<days<23
    x,y,z=C['p'][-1];vx,vy,vz=C['vel'];fly=[(x+vx*t,y+vy*t,z+vz*t-G/2*t*t) for t in [i/FS for i in range(1,FS)]]      # over the rim: plain free flight
    gap=far(A['p'],GAPS);assert gap>2*COIN,gap
    V=dict(DA=6.9,B=8.1,LB=8.95,DB=0,C=11.1,LC=12.0,D=13.8,LD=14.3,TL=15.1,E=17.7,F=20.4,END=25.9)
    RB=.6;RC=.5;V['DB']=V['LB']+B['t']/RB
    # last round: five coins at 1.5x speed, the first falls in 0.9 s after the round begins; the sixth is where the first frame shows it at the end
    RF=1.5;o=[0.]
    for g in GAPS:o.append(o[-1]+g)
    drops=[round(V['F']+.95+q/RF,3) for q in o];late=[round(d-A['t']/RF,4) for d in drops]+[round(V['END']-S0/RF,4)]
    assert drops[-1]<V['END']-.5
    dist=[0.]                            # way run so far, for the mean speed of each lap
    for q,w in zip(A['s'],A['s'][1:]):dist.append(dist[-1]+(q+w)/2/FS)
    run=lambda s:dist[int(s*FS)]+(s*FS%1)*(dist[min(int(s*FS)+1,len(dist)-1)]-dist[int(s*FS)])
    b=[0.]+A['laps'][:20];MEAN=[round((run(q)-run(p))/(q-p)*3.6,3) for p,q in zip(b,b[1:])];assert all(q>p for p,q in zip(MEAN,MEAN[1:])),MEAN
    CIRC=[(.3*cos(2*pi*i/FS/period),.3*sin(2*pi*i/FS/period),-K/.3) for i in range(4*FS)]      # the same circle as D, written down exactly
    # the first coin: film speed falls evenly from W0 to W1
    dur=V['DA'];need=A['t']-S0;W1=1.15;W0=2*need/dur-W1
    T.update(V=V,FS=FS,A=flat(A['p']),VA=[round(q*3.6,2) for q in A['s']],LAPS=A['laps'],MEAN=MEAN,CIRC=flat(CIRC),TA=A['t'],B=flat(B['p']),TB=B['t'],C=flat(C['p']+fly),TC=C['t'],PD=period,K=K,R=R,HOLE=HOLE,COIN=COIN,S0=S0,
        W0=W0,W1=W1,RB=RB,RC=RC,RF=RF,LATE=late,DROPS=drops,GOT=2+len(drops),DAYS=round(days,1),GAPMIN=round(gap,4),AIR=B['air'],end=V['END'])
    return T
if __name__=='__main__':
    T=cues({});print({k:v for k,v in T.items() if k not in('A','B','C','VA','CIRC')},'speed',T['VA'][0],T['VA'][-1])
