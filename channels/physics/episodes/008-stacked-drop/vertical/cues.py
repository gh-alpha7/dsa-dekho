"""Real simulation: a stack of balls dropped on the floor, one line up and down. Gravity 9.81, no air. Every ball weighs a third of the one below it
(same stuff, so it is 1.44 times smaller). Between two balls there is a gap of 2 mm, so the hits come one after another, from the bottom up.
Each hit gives back 90 % of the closing speed, on the floor too. Events are solved exactly between hits (all balls feel the same gravity).
The upside-down round uses soft() instead: balls that squash for a moment, because there the hits overlap.
python3 cues.py prints all numbers, for other gaps too."""
from math import sqrt,log,pi
G=9.81;E=.9;GAP=.002;DROP=1.;R0=.15;Q=3**(-1/3)
SIZE=[R0*Q**i for i in range(5)];MASS=[3.**-i for i in range(5)]
def sim(order,T,gap=GAP,e=E,fs=960):
    """order: sizes from the bottom up, 0 = biggest. Returns heights of the centres every 1/fs s, hits [time, lower (-1 floor), upper, speed before, speed after of the upper]"""
    n=len(order);r=[SIZE[k] for k in order];m=[MASS[k] for k in order];y=[];b=DROP
    for q in r:y.append(b+q);b+=2*q+gap
    v=[0.]*n;t=0.;P=[y[:]];H=[];k=1
    while k/fs<=T:
        # next event: floor for the lowest ball, or two neighbours closing in (their relative speed is constant between hits)
        best=(k/fs-t,None);h=y[0]-r[0];d=(v[0]+sqrt(max(0.,v[0]**2+2*G*max(0.,h))))/G
        if d<best[0]:best=(d,-1)
        for i in range(n-1):
            c=v[i]-v[i+1]
            if c>1e-9:
                d=max(0.,(y[i+1]-y[i]-r[i]-r[i+1])/c)
                if d<best[0]:best=(d,i)
        d,w=best;d=max(d,0.);y=[a+b*d-.5*G*d*d for a,b in zip(y,v)];v=[b-G*d for b in v];t+=d
        if w is None:P.append(y[:]);k+=1
        elif w==-1:
            o=v[0];y[0]=r[0];v[0]=-v[0]*e if -v[0]>.02 else 0.;H.append([t,-1,0,o,v[0]])
            if v[0]==0.:v[0]=1e-3
        else:
            i=w;c=v[i]-v[i+1];M=m[i]+m[i+1];o=v[i+1];v[i]-=(1+e)*m[i+1]/M*c;v[i+1]+=(1+e)*m[i]/M*c;H.append([t,i,i+1,o,v[i+1]])
    return P,H
def report(order,gap=GAP):
    P,H=sim(order,.75,gap);out=[]
    for i in range(len(order)):
        j=int((sqrt(2*DROP/G)+.012+gap*2)*960);v=(P[j+1][i]-P[j-1][i])*480;b=P[0][i]-DROP-0;out.append((order[i],round(v,2),round(v*3.6,1),round(P[j][i]-sum(2*SIZE[k] for k in order[:i])-SIZE[order[i]]+max(0,v)**2/2/G,2)))
    return out
def soft(order,T,Y=1e8,gap=GAP,e=E,fs=960,rho=1000.,g=G):
    """balls that squash: Hertz contact with a brake that gives back the share e of the speed in a hit of two. Y = stiffness in Pa"""
    n=len(order);r=[SIZE[k] for k in order];m=[rho*4/3*pi*q**3 for q in r];y=[];b=DROP
    for q in r:y.append(b+q);b+=2*q+gap
    v=[0.]*n;P=[y[:]];be=-log(e)/sqrt(log(e)**2+pi**2);A=Y/(1-.45**2)/2;t=0.
    def push(d,c,R,M,A):
        if d<=0:return 0.
        q=sqrt(R*d);return max(0.,4/3*A*q*d+2*sqrt(5/6)*be*sqrt(2*A*q*M)*c)
    fast=max(1,round((1/fs)/(2e-6*sqrt(1e8/Y))))
    for k in range(int(T*fs)):
        near=y[0]-r[0]<.03 or any(y[i+1]-y[i]-r[i]-r[i+1]<.0005 and v[i]>v[i+1]-.02 for i in range(n-1));N=fast if near else 4;h=1/fs/N
        for _ in range(N):
            f=[-g*q for q in m];f[0]+=push(r[0]-y[0],-v[0],r[0],m[0],2*A)
            for i in range(n-1):
                d=r[i]+r[i+1]-y[i+1]+y[i]
                if d>0:p=push(d,v[i]-v[i+1],r[i]*r[i+1]/(r[i]+r[i+1]),m[i]*m[i+1]/(m[i]+m[i+1]),A);f[i]-=p;f[i+1]+=p
            for i in range(n):v[i]+=h*f[i]/m[i];y[i]+=h*v[i]
        P.append(y[:])
    return P
def rises(P,order):
    rest=[sum(2*SIZE[k] for k in order[:i])+SIZE[order[i]] for i in range(len(order))]
    return [round(max(p[i] for p in P[440:])-rest[i],2) for i in range(len(order))]
def cues(T):
    FS=240;S={}
    def keep(n,P):S[n]=[[round(x,4) for x in p] for p in P[::4]]
    P5,H=sim([0,1,2,3,4],4.9);keep('five',P5)
    for n,k,d in(('one',1,1.6),('two',2,2.),('three',3,2.6)):keep(n,sim(list(range(k)),d)[0])
    keep('flip',soft([4,3,2,1,0],2.4))
    rest=lambda o:[round(sum(2*SIZE[k] for k in o[:i])+SIZE[o[i]],4) for i in range(len(o))]
    hit=[h[0] for h in H[:5]];assert [h[2] for h in H[:5]]==[0,1,2,3,4]
    kmh=[round(h[4]*3.6) for h in H[:5]];assert kmh==[14,27,46,72,109],kmh
    F0=.1;fz=next(k/960 for k in range(500,3000) if P5[k][4]>=31.3);assert 30<P5[int(fz*960)][4]<33     # freeze: on floor 11, seen in real time
    V=dict(HIT=round(hit[0]-F0,4),FZ=round(fz-F0,4),REW=2.2,ONE=2.7,TWO=4.1,THREE=5.9,FLIP=8.2,GO=8.8,SLOW=11.3,L0=12.4,DL=.55,APART=14.85,REAL=15.6,ASK=19.,LIFT=21.75,END=22.75)
    assert V['FZ']<V['REW']-.3
    # time maps: name of the run, video from-to, simulation from-to
    M=[['five',0,V['FZ'],F0,fz],['five',V['FZ'],2.2,fz,fz],['five',2.2,2.7,fz,0.],['one',2.7,4.1,.08,1.48],['two',4.1,5.9,.08,1.88],['three',5.9,8.2,.08,2.38],
       ['flip',8.2,8.8,0.,0.],['flip',8.8,11.3,0.,2.38],['five',11.3,11.5,0.,0.],['five',11.5,11.9,0.,.4],['five',11.9,12.4,.4,hit[0]]]
    for i in range(4):M.append(['five',12.4+i*.55,12.95+i*.55,hit[i],hit[i+1]])
    M+=[['five',14.6,14.85,hit[4],hit[4]+.0004],['five',14.85,15.6,hit[4]+.0004,.56],['five',15.6,19.8,.56,4.76],['five',22.5,22.75,0.,F0]]
    pk=lambda n,i,r:round(max(p[i] for p in S[n][115:])-rest(r)[i],2)
    PK=dict(one=pk('one',0,[0]),two=pk('two',1,[0,1]),three=pk('three',2,[0,1,2]),flip=pk('flip',4,[4,3,2,1,0]),five=pk('five',4,[0,1,2,3,4]))
    for n,x in dict(one=.81,two=2.91,three=8.17,flip=1.08,five=46.7).items():assert abs(PK[n]-x)<.04,PK
    T.update(S=S,M=M,V=V,FS=FS,SIZE=[round(x,5) for x in SIZE],HIT=[round(x,5) for x in hit],KMH=kmh,PK=PK,REST=rest([0,1,2,3,4]),CAT=9,FLOOR=3.,end=V['END'])
    return T
if __name__=='__main__':
    for g in(.0005,.002,.005):
        print('gap',g)
        for n in(1,2,3,4,5):print(n,'balls: (ball, speed m/s, km/h, height over its resting place)',report(list(range(n)),g))
        for o in([2,1,0],[4,3,2,1,0]):print('flipped',o,report(o,g))
    P,H=sim([0,1,2,3,4],.6);print('hits',[[round(x,4) for x in h] for h in H if h[0]<.5])
    for Y in(3e7,1e8,3e8,3e9):print('squashing balls, Y',Y,'alone',rises(soft([0],1.,Y),[0]),'flipped, rise over the resting place, tiny one first',rises(soft([4,3,2,1,0],1.1,Y),[4,3,2,1,0]))
    print('squashing, right way up',rises(soft([0,1,2,3,4],3.6),[0,1,2,3,4]))
