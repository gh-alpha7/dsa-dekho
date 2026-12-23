"""Real simulation: 5 metronomes on a light board. Each is a pendulum with its own speed and a spring drive that keeps
its swing at a fixed size (van der Pol term). With cans the board rolls freely (no friction) and every swing pushes it;
without cans it stands still. Runge-Kutta 4, step 1/960 s. The start is picked (fixed random seed).
python3 cues.py = the numbers, also with half and double the step, and what other starts do."""
import numpy as np
from math import pi
BPM=np.array([178,187,181,190,184]);BETA=.055;MU=.2;TH0=.36;DT=1/960;FPS=120;SEED=0
LEN=9.81/(pi*184/60)**2                    # length of a pendulum with this beat, metres
def acc(th,om,W,b):
    s,c=np.sin(th),np.cos(th);g=-W*W*s-MU*W*((th/TH0)**2-1)*om
    return g+b*c*(np.sum(c*g-s*om*om)/(1-b*np.sum(c*c))) if b else g
def sim(th,om,W,parts,dt=DT):
    """parts = [(seconds, cans under the board?)]. Angles, speeds, ticks [time, which, 1 = one way, 0 = back], board place in metres"""
    O,V,K,X=[],[],[],[];i=0
    for d,cans in parts:
        b=BETA if cans else 0
        for _ in range(round(d/dt)):
            O.append(th);V.append(om);X.append(-LEN*BETA*np.sum(np.sin(th)) if cans else 0.)
            a=acc(th,om,W,b);t2=th+dt/2*om;o2=om+dt/2*a;b2=acc(t2,o2,W,b);t3=th+dt/2*o2;o3=om+dt/2*b2;c=acc(t3,o3,W,b);o4=om+dt*c;d4=acc(th+dt*o3,o4,W,b)
            n=th+dt/6*(om+2*o2+2*o3+o4);om=om+dt/6*(a+2*b2+2*c+d4)
            for j in np.nonzero((th<0)!=(n<0))[0]:K.append((i*dt+dt*float(th[j]/(th[j]-n[j])),int(j),int(th[j]<0)))
            th=n;i+=1
    return np.array(O),np.array(V),K,np.array(X)
def drive():
    """drive speed so that every metronome alone ticks exactly at its number"""
    W=pi*BPM/60;_,_,K,_=sim(np.full(5,.5),np.zeros(5),W,[(40,False)],1/480)
    return W*np.array([(b/120)/((len(x)-1)/(x[-1]-x[0])) for b,x in((BPM[j],[t for t,k,d in K if k==j and d and t>8]) for j in range(5))])
def order(O,V,W):p=np.arctan2(-V/W,O);return p,np.abs(np.exp(1j*p).mean(1))
def group(p):
    """how many are in step: largest group within a tenth of a full swing of one of them"""
    d=np.abs(np.angle(np.exp(1j*(p[:,None]-p[None,:]))));n=(d<.2*pi).sum(1);return int(n.max())
def who(p):
    d=np.abs(np.angle(np.exp(1j*(p[:,None]-p[None,:]))))<.2*pi;return [int(v) for v in d[d.sum(1).argmax()]]
def start(seed,W):
    r=np.random.default_rng(seed);ph=r.permutation(5)*2*pi/5+r.uniform(-.3,.3,5);return .6*np.cos(ph),-.6*W*np.sin(ph)
T0,OFF=1.5,5.0                             # cans roll in; how long the board stands still again
def run(seed=SEED,dt=DT,W=None,stay=2.4,T=13):
    W=drive() if W is None else W;O,V,_,_=sim(*start(seed,W),W,[(T0,False),(T,True)],dt)
    p,r=order(O,V,W);G=np.array([group(q) for q in p[::8]]);bad=np.nonzero(G<5)[0];s=(bad[-1]+1)*8*dt if len(bad) else 0
    return W,s,G,O,V,r
def cues(T):
    W,s,G,O,V,r=run();s=round(s,3);A=T0+0;B=s+2.6
    O1,V1,K1,X1=sim(*start(SEED,W),W,[(T0,False),(B-T0,True),(OFF,False)])
    p,_=order(O1,V1,W)
    th,om=O1[round(B/DT)-1],V1[round(B/DT)-1]                # in step: the start of everything after the cut
    LI,RD=1.9,3.5
    O2,V2,K2,X2=sim(th,om,W,[(LI+RD,True)]);a,b=O2[round(LI/DT)],V2[round(LI/DT)]
    O3,V3,K3,X3=sim(a,b,W,[(RD+.45,False)])                  # round 2 starts from the same moment as round 1
    C=B+OFF;k=round(1/DT/FPS)
    O=np.vstack([O1,O2,O3]);X=np.concatenate([X1,X2,X3]);P=np.vstack([p,order(O2,V2,W)[0],order(O3,V3,W)[0]])
    K=K1+[(t+C,j,d) for t,j,d in K2]+[(t+C+LI+RD,j,d) for t,j,d in K3]
    assert X.shape[0]==O.shape[0]
    end=C+LI+2*RD+.45
    T.update(TH=[[round(float(v),4) for v in q] for q in O[::k]],X=[round(float(v)*100,3) for v in X[::k]],G=[group(q) for q in P[::k]],WHO=[who(q) for q in P[::k]],
        K=sorted([round(t,4),j,d] for t,j,d in K),fps=FPS,bpm=BPM.tolist(),T0=T0,sync=float(s),off=round(B,3),cut=round(C,3),r1=round(C+LI,3),r2=round(C+LI+RD,3),lit=round(C+LI+2*RD,3),end=round(end,3))
    return T
if __name__=='__main__':
    import sys
    W=drive();print('drive',W*60/pi)
    if len(sys.argv)>1:
        for q in range(int(sys.argv[1])):print(q,round(run(q,1/480,W)[1],2),end=' | ')
        print()
    for dt in(DT,DT*2,DT/2):print('step 1/%d'%round(1/dt),'all 5 in step for good at',round(run(SEED,dt,W)[1],2),'s')
    c=cues({});print({k:c[k] for k in('T0','sync','off','cut','r1','r2','lit','end')})
    G=c['G'];print('in step over time',[(i/FPS,G[i]) for i in range(len(G)) if i==0 or G[i]!=G[i-1]])
    for a,b,n in((c['sync'],c['off'],'with cans'),(c['off'],c['cut'],'cans away'),(c['r1'],c['r2'],'round 1'),(c['r2'],c['lit'],'round 2')):
        by=[[t for t,j,d in c['K'] if j==i and a<=t<b] for i in range(5)];print(n,'ticks per minute',[round(60*(len(x)-1)/(x[-1]-x[0]),1) if len(x)>1 else None for x in by],'spread of the last tick, ms',round(1000*(max(x[-1] for x in by)-min(x[-1] for x in by))))
    print('board moves +-cm',max(map(abs,c['X'])),'pendulum',round(LEN*100,1),'cm, swing deg',round(max(abs(v) for q in c['TH'][600:] for v in q)*57.3))
