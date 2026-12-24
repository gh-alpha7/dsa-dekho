"""The simulation. A chain of N stiff links (point masses joined by weightless rods that never stretch), one end on a hook at (0,0),
an egg on the other end, held at the same height D to the side. The egg is let go. Gravity 9.81, no air, links do not touch each other.
Rod forces are solved exactly at every step (one tridiagonal system), Runge-Kutta 4, fixed step."""
from math import sqrt,cosh,sinh,hypot
G=9.81;L=2.;N=32;D=.24;EGG=.06;LINE=1.86;H=5e-5
def hang(D,n=N,L=L):
    """rest shape of n equal links between two points at the same height: solved by relaxing the slope at the hook"""
    l=L/n
    def shape(k):      # horizontal pull k, in units of one link's weight: slope of link i = (weight still below it on this side)/k
        P=[(0.,0.)]
        for i in range(n):
            s=(n-1)/2-i;q=hypot(k,s);P.append((P[-1][0]+l*k/q,P[-1][1]-l*s/q))
        return P
    a,b=1e-6,1e3
    for _ in range(200):
        m=(a+b)/2
        if shape(m)[-1][0]<D:a=m
        else:b=m
    return shape(a)
def sim(chain,T,hook=True,D=D,egg=EGG,h=H,fs=2000,c0=0.,c1=0.,n=N,L=L):
    """chain = its mass in kg. c0, c1: friction in the joints before and after the egg passes the line. Returns places every 1/fs s, info"""
    l=L/n;mu=chain/n;m=[mu]*(n+1);m[0]=mu/2;m[n]=egg+mu/2;w=[1/q for q in m]
    if hook:w[0]=0.
    P=hang(D,n,L);x=[p[0] for p in P];y=[p[1] for p in P];vx=[0.]*(n+1);vy=[0.]*(n+1);R=range(n);g=[-G]*(n+1)
    if hook:g[0]=0.
    info=dict(t=None,v=None,emax=0.)
    def en():return sum(m[i]*(.5*(vx[i]**2+vy[i]**2)+G*y[i]) for i in range(n+1))
    E0=en();fr=c0
    def acc(x,y,vx,vy):
        dx=[x[i+1]-x[i] for i in R];dy=[y[i+1]-y[i] for i in R];ax=[0.]*(n+1);ay=g[:]
        ex=[vx[i+1]-vx[i] for i in R];ey=[vy[i+1]-vy[i] for i in R]
        if fr:          # friction: neighbouring links that turn against each other
            om=[(dx[i]*ey[i]-dy[i]*ex[i])/(l*l) for i in R]
            tq=[0.]*n
            for i in range(n-1):
                q=fr*(om[i+1]-om[i]);tq[i]+=q;tq[i+1]-=q
            for i in R:
                fx=-dy[i]*tq[i]/(l*l);fy=dx[i]*tq[i]/(l*l);ax[i+1]+=fx*w[i+1];ay[i+1]+=fy*w[i+1];ax[i]-=fx*w[i];ay[i]-=fy*w[i]
        # d.(a[i+1]-a[i]) = -|e|^2 (with a small pull back to the right length), a[i] gets +S[i]d[i]w[i], a[i+1] gets -S[i]d[i]w[i+1]
        A=[0.]*n;B=[0.]*n;C=[0.]*n
        for i in R:
            d2=dx[i]**2+dy[i]**2;de=dx[i]*ex[i]+dy[i]*ey[i]
            B[i]=d2*(w[i]+w[i+1]);C[i]=dx[i]*(ax[i+1]-ax[i])+dy[i]*(ay[i+1]-ay[i])+ex[i]**2+ey[i]**2+400*de+2e4*(d2-l*l)
            if i:A[i]=-w[i]*(dx[i]*dx[i-1]+dy[i]*dy[i-1])
        for i in range(1,n):q=A[i]/B[i-1];B[i]-=q*A[i];C[i]-=q*C[i-1]
        S=[0.]*n;S[-1]=C[-1]/B[-1]
        for i in range(n-2,-1,-1):S[i]=(C[i]-A[i+1]*S[i+1])/B[i]
        for i in R:
            a,b=S[i]*dx[i],S[i]*dy[i];ax[i]+=a*w[i];ay[i]+=b*w[i];ax[i+1]-=a*w[i+1];ay[i+1]-=b*w[i+1]
        return ax,ay
    J=range(n+1);out=[];ev=round(1/fs/h);assert abs(ev*fs*h-1)<1e-9;steps=round(T/h)
    for k in range(steps+1):
        if k%ev==0:out.append(([*x],[*y]));
        if k%200==0 and info['t'] is None and not fr:info['emax']=max(info['emax'],abs(en()-E0)/(egg*G*LINE))
        if info['t'] is None and y[n]<=-LINE:info.update(t=k*h,v=hypot(vx[n],vy[n]),x=x[n],vf=-vy[n]);fr=c1
        a1=acc(x,y,vx,vy)
        x2=[x[i]+h/2*vx[i] for i in J];y2=[y[i]+h/2*vy[i] for i in J];u2=[vx[i]+h/2*a1[0][i] for i in J];v2=[vy[i]+h/2*a1[1][i] for i in J];a2=acc(x2,y2,u2,v2)
        x3=[x[i]+h/2*u2[i] for i in J];y3=[y[i]+h/2*v2[i] for i in J];u3=[vx[i]+h/2*a2[0][i] for i in J];v3=[vy[i]+h/2*a2[1][i] for i in J];a3=acc(x3,y3,u3,v3)
        x4=[x[i]+h*u3[i] for i in J];y4=[y[i]+h*v3[i] for i in J];u4=[vx[i]+h*a3[0][i] for i in J];v4=[vy[i]+h*a3[1][i] for i in J];a4=acc(x4,y4,u4,v4)
        x=[x[i]+h/6*(vx[i]+2*u2[i]+2*u3[i]+u4[i]) for i in J];y=[y[i]+h/6*(vy[i]+2*v2[i]+2*v3[i]+v4[i]) for i in J]
        vx=[vx[i]+h/6*(a1[0][i]+2*a2[0][i]+2*a3[0][i]+a4[0][i]) for i in J];vy=[vy[i]+h/6*(a1[1][i]+2*a2[1][i]+2*a3[1][i]+a4[1][i]) for i in J]
    return out,info
FREE=sqrt(2*LINE/G)
if __name__=='__main__':
    import time
    print('plain egg: line after',round(FREE,4),'s at',round(G*FREE*3.6,1),'km/h')
    for ch in(.06,.12,.3,.6,1.2):
        for h in(5e-5,1e-4):
            t=time.time();o,i=sim(ch,.62,h=h);print('chain',ch,'step',h,{k:round(v,5) for k,v in i.items() if v is not None},'plain egg has fallen',round(G/2*i['t']**2,3) if i['t'] else None,'took',round(time.time()-t,1))
    for hh in(.6,1.2):print('hook open',hh,{k:round(v,5) for k,v in sim(hh,.62,hook=False)[1].items()})
