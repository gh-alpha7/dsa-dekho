"""Real simulation: a Newton's cradle. Five stiff pendulums side by side, gravity, full pendulum equation (no small-angle shortcut),
no air, no loss. Neighbours that touch and still approach each other hit one after the other, each hit exactly elastic.
Fixed time step 1/7680 s, no random numbers. python3 cues.py = all numbers, with half and double the time step too."""
from math import sin,pi,degrees as deg,radians as rad
G=9.81;L=.8;DT=1/7680;FPS=120;A=rad(26);AH=rad(22)
def sim(th,m,T,dt=DT):
    """angles every 1/960 s; hits [time, left ball of the pair, closing speed rad/s]"""
    th=list(th);w=[0.]*5;P=[th[:]];H=[];k=round(1/960/dt)
    for i in range(round(T*960)):
        for j in range(k):
            for q in range(5):w[q]-=.5*dt*G/L*sin(th[q])
            for q in range(5):th[q]+=dt*w[q]
            for q in range(5):w[q]-=.5*dt*G/L*sin(th[q])
            t=i/960+(j+1)*dt;go=True;n=0
            while go and n<400:
                go=False
                for a in range(4):
                    b=a+1;c=w[a]-w[b]
                    if th[a]>=th[b]-1e-9 and c>1e-7:
                        s=m[a]+m[b];w[a],w[b]=w[a]-2*m[b]/s*c,w[b]+2*m[a]/s*c;H.append((t,a,c));go=True;n+=1
            for a in range(4):                       # never let two balls overlap
                if th[a]>th[a+1]:c=(m[a]*th[a]+m[a+1]*th[a+1])/(m[a]+m[a+1]);th[a]=th[a+1]=c
        P.append(th[:])
    return P,H
def period(a=A):
    P,_=sim([-a,0,0,0,0],[1]*5,2.2);i=max(range(1300,len(P)),key=lambda i:-P[i][0]);return i/960
EQ=[1]*5;ONE=[1,1,1,1,1];BIG=[2,1,1,1,1]
def start(l,r=0):return [-A if i<l else A if i>=5-r else 0. for i in range(5)]
def cues(T):
    p=period();F=[];hits=[];seg=[];v=0.;S=lambda x:x*x*(3-2*x)
    def put(f,d):
        nonlocal v;n=round((v+d)*FPS)-len(F);v0=len(F)/FPS
        for i in range(n):F.append([round(x,5) for x in f((v0+i/FPS-v)/d)])
        v+=d
    def run(name,th,m,maps):
        """maps: [sim from, sim to, video seconds]"""
        nonlocal v;P,H=sim(th,m,maps[-1][1]+.02);a0=v
        for s0,s1,d in maps:
            v0=v
            for t,a,c in H:
                if s0<=t<s1:hits.append([round(v0+(t-s0)/(s1-s0)*d,4),a,round(c,3)])
            def f(x):
                q=max(0.,(s0+(s1-s0)*max(0.,x))*960);i=min(len(P)-2,int(q));return [P[i][k]+(P[i+1][k]-P[i][k])*(q-i) for k in range(5)]
            put(f,d)
        seg.append([name,round(a0,4),round(v,4)]);return P[round(maps[-1][1]*960)]
    def move(a,b,d,name):
        a0=v;put(lambda x:[p_+(q-p_)*S(min(1,x*1.15)) for p_,q in zip(a,b)],d);seg.append([name,round(a0,4),round(v,4)])
    e=run('r1',start(1),ONE,[[0,p,p]]);move(e,start(2),.5,'m2')
    e=run('r2',start(2),ONE,[[0,p,p]]);move(e,start(3),.5,'m3')
    e=run('r3',start(3),ONE,[[0,p,p*1.25],[p,1.5*p,p*.5]])
    e=run('r3b',e and [-x if False else x for x in e],ONE,[[0,p/2,p/2]]);move(e,start(4),.5,'m4')
    e=run('r4',start(4),ONE,[[0,p,p]]);move(e,start(2,1),.8,'m5')
    e=run('r5',start(2,1),ONE,[[0,p,p*1.3]]);move(e,[0]*5,.5,'down')
    move([0]*5,[-AH,0,0,0,0],1.5,'big');h=period(AH)/4
    e=run('r6',[-AH,0,0,0,0],BIG,[[0,h-.03,h-.03],[h-.03,h+.42,1.9],[h+.42,h+4.3,3.88]])
    move(e,[0]*5,.5,'calm');move([0]*5,[0]*5,2.4,'ask');move([0]*5,start(1),.7,'loop')
    K=[]                                            # clicks: hits that belong together, strongest speed, where it started
    for t,a,c in sorted(hits):
        if K and t-K[-1][0]<.03:K[-1][2]=max(K[-1][2],c)
        else:K.append([t,a,c])
    T.update(TH=F,K=K,hits=hits,seg={s[0]:s[1:] for s in seg},fps=FPS,p=p,end=round(v,3),A=A);return T
if __name__=='__main__':
    print('swing there and back',period(),'s, 22 deg:',period(AH))
    for dt in(DT,DT*2,DT/2):
        print('time step 1/%d'%round(1/dt))
        for l,r in((1,0),(2,0),(3,0),(4,0),(2,1)):
            P,_=sim(start(l,r),EQ,.95,dt);q=P[round(period()/2*960)];print(' ',l,'from the left,',r,'from the right -> half a swing later',[round(deg(x),2) for x in q])
        P,H=sim([-AH,0,0,0,0],BIG,1.9,dt);t0=H[0][0];print('  big ball: first contact',round(t0,3),'hits in the first 5 ms',sum(h[0]<t0+.005 for h in H))
        i=round((t0+.02)*960);w=[(P[i+1][k]-P[i-1][k])*480 for k in range(5)];v=(2*G/L*(1-__import__('math').cos(AH)))**.5
        print('  speeds after / speed before',[round(x/v,3) for x in w],' highest angles before the next hit',[round(deg(max(P[j][k] for j in range(i,round((t0+.8)*960)))),1) for k in range(5)])
    c=cues({});print(c['seg'],c['end'],len(c['hits']))
