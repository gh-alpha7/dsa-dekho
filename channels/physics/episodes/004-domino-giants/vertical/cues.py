"""Real simulation: a row of dominoes, all the same shape, each 1.5 times taller than the one before it. The first is 1 cm tall.
Every domino is a stiff block that tips over its front bottom edge (that edge does not slip). It is hit by, and then leans on, its neighbour: contact with bounce E and friction MU.
No randomness, so no seed. python3 cues.py = the numbers, python3 cues.py scan = how big a step works for other shapes."""
from math import sin,cos,sqrt,atan2,degrees
G=9.81;TH=.12;GAP=.5;E=.2;MU=.2;H0=.01;KICK=.9;Q=1.5;N=27;FPS=60
def sizes(n,q=Q):return [H0*q**k for k in range(n)]
def layout(H,th=TH,gap=GAP):       # x of the front bottom edge; the space in front of a domino is gap x its own height
    X=[0.]
    for a,b in zip(H,H[1:]):X.append(X[-1]+gap*a+th*b)
    return X
def run(H,th=TH,gap=GAP,e=E,mu=MU,dts=1/2000,tail=6.,rec=True,win=4):
    land=None;n=len(H);X=layout(H,th,gap);A=[0.]*n;W=[0.]*n;t=0.;hit=[None]*n;bal=atan2(th,1);hit[0]=0.
    W[0]=KICK*sqrt(G/H[0]);inv=[12/((4+4*th*th)*h**5) for h in H]     # 1/inertia about the edge; mass = h^3 (same shape, same wood)
    lead=0;peak=[0.]*n;P=[];t_end=None
    def con(i):                    # contacts between i and i+1: (gap, normal, point), the normal pushes i+1 forward
        a,b=A[i],A[i+1];h=H[i];T=th*H[i+1];d=X[i+1]-X[i];o=[]
        nx,ny=cos(b),-sin(b)       # 1: top front corner of i on the back face of i+1
        px,py=h*sin(a),h*cos(a);qx,qy=px-d,py;s=qx*nx+qy*ny+T;u=qx*sin(b)+qy*cos(b)
        if u>-1e-9:o.append((-s,nx,ny,px,py))
        cx,cy=d-T*cos(b),T*sin(b)  # 2: back bottom corner of i+1 on the front face of i
        nx,ny=cos(a),-sin(a);s=cx*nx+cy*ny;u=cx*sin(a)+cy*cos(a)
        if 0<=u<=h:o.append((s,nx,ny,cx,cy))
        return o
    while True:
        dt=dts*sqrt(H[min(lead+1,n-1)]/G);lo=max(0,lead-win)
        if rec:P.append((t,list(A)))
        for i in range(lo,min(n,lead+2)):
            if A[i]>0 or W[i]>0:W[i]+=dt*inv[i]*H[i]**4*G*.5*(sin(A[i])-th*cos(A[i]))
        C=[]
        for i in range(lo,min(n-1,lead+1)):
            d=X[i+1]-X[i]
            for g,nx,ny,px,py in con(i):
                if g>0:continue
                # speed of the point: turning clockwise by w moves (x,y) by w*(y,-x)
                ji=-(py*nx-px*ny);jj=py*nx-(px-d)*ny;tx,ty=-ny,nx;ki=-(py*tx-px*ty);kj=py*tx-(px-d)*ty
                v=ji*W[i]+jj*W[i+1];C.append([i,g,ji,jj,ki,kj,-e*v if v<-.02*sqrt(G*H[i]) else 0.,0.])
                if hit[i+1] is None:hit[i+1]=t
        for _ in range(30 if C else 0):
            for c in C:
                i,g,ji,jj,ki,kj,bo,N=c
                v=ji*W[i]+jj*W[i+1]-bo+max(g*.1/dt,-.05*sqrt(G*H[i]))
                s=ki*W[i]+kj*W[i+1];f=-mu*max(-1.,min(1.,s/(1e-3*sqrt(G*H[i]))))
                qi,qj=ji+f*ki,jj+f*kj;m=ji*qi*inv[i]+jj*qj*inv[i+1]
                if m<=0:continue
                N2=max(0.,N-v/m);d=N2-N;c[7]=N2;W[i]+=inv[i]*qi*d;W[i+1]+=inv[i+1]*qj*d
        for i in range(lo,min(n,lead+2)):
            A[i]+=W[i]*dt
            if A[i]<0:A[i]=0.;W[i]=0.
            if A[i]>1.5708:A[i]=1.5708;W[i]=0.
            peak[i]=max(peak[i],A[i])
        t+=dt
        if lead+1<n and hit[lead+1] is not None and A[lead+1]>bal*1.02:lead+=1
        if lead+1<n:
            if hit[lead+1] is not None and t-hit[lead+1]>tail*sqrt(H[lead+1]/G):break
        elif land is None and A[lead]>=1.57:land=t
        elif land is not None and t-land>3*sqrt(H[lead]/G):break
    return dict(P=P,X=X,hit=hit,peak=peak,fell=sum(p>bal*1.01 for p in peak),land=land,bal=bal,end=list(A))
def cues(T):
    import bisect,numpy as np
    from scipy.interpolate import PchipInterpolator as Pc
    H=sizes(N);r=run(H,dts=1/1000);P=r['P'];h=r['hit'];land=r['land']
    # the texts on screen depend on this result, so a different one must stop the build
    assert r['fell']==N and H[25]<330<H[26] and round(H[26])==379 and 100<land<106,(r['fell'],land)
    assert H0*Q**33<8849<H0*Q**34
    tb=next(t for t,a in P if a[N-1]>r['bal'])
    # video time -> simulated time: slow motion for the tiny ones, fast forward for the giants, smooth in between (knots = the hits; a little longer after 17, where there is more to read)
    v=[.35,1.7]
    for k in range(3,N+1):v.append(v[-1]+({18:1.1,19:.7,20:.675}[k] if 17<k<21 else 1.0 if k<6 else .8 if k<20 else .8+.075*(k-19)))
    HV=[round(x,3) for x in v];hv=HV[-1];bv=hv+1.75;lv=bv+1.45;ev=lv+.6
    c=.01;L=Pc(v+[bv,lv,ev],np.log(np.array(h+[tb,land,P[-1][0]])+c));ix=Pc([0]+v[1:]+[ev],list(np.arange(N))+[N-1.])
    ts=[p[0] for p in P];path=[];spd=[];cam=[]
    for f in range(int(ev*FPS)+1):
        x=f/FPS;s=max(0.,float(np.exp(L(x))-c)) if x>=.35 else 0.
        i=min(len(P)-2,max(0,bisect.bisect_right(ts,s)-1));u=(s-ts[i])/(ts[i+1]-ts[i]);u=max(0.,min(1.,u))
        path.append([round(a+(b-a)*u,4) for a,b in zip(P[i][1],P[i+1][1])])
        spd.append(round(float(L(x,1)*np.exp(L(x))),4) if x>=.35 else 0);cam.append(round(float(ix(x)),4))
    path[0]=[0.]*N
    T.update(path=path,speed=spd,cam=cam,fps=FPS,H=H,X=r['X'],th=TH,hit=HV,bal=round(bv,3),land=round(lv,3),stop=round(ev,3),card=round(lv+2.6,3),loop=round(T['end']-1.15,3),real=round(land,1))
    return T
if __name__=='__main__':
    import sys
    if 'scan' in sys.argv:       # biggest step (tried 1.05, 1.10 ...) for which a row of 12 falls to the end
        for th in(.1,.12,.156):
            for gap in(.3,.5,.7):
                q=1.
                while run(sizes(12,q+.05),th,gap,dts=1/500,rec=False)['fell']==12:q+=.05
                print('thickness',th,'gap',gap,'works up to x%.2f'%q,flush=True)
    else:
        H=sizes(N)
        for d in(1/500,1/1000,1/2000):r=run(H,dts=d,rec=False);print('step',d,'fell',r['fell'],'of',N,'last one lands after %.1f s'%r['land'])
        for i,x in enumerate(H):print(i+1,'%.4g m'%x,'hit at %.2f s'%r['hit'][i])
        print('34: %.0f m, 35: %.0f m'%(H0*Q**33,H0*Q**34))
        T=cues({'end':34.});print({k:T[k] for k in('hit','bal','land','card','loop')});print([T['speed'][int(x*FPS)] for x in T['hit']+[T['bal'],T['land']]])
