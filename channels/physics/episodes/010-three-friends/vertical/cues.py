"""Real simulation: three equal planets, nothing else in space, gravity only (Newton, 1/distance^2), points that never touch.
Runge-Kutta 4, fixed step 1/2000. Units: mass of each = 1, G = 1. The start is random (drand48 seed 1109263) and was picked out of 800,000.
python3 cues.py = all numbers, also with half and double the step. many.c = what 2,000 other random starts do."""
import numpy as np
from math import pi,sqrt,hypot
DT=1/2000;FPS=60;SEED=1109263;NAMES=('yellow','coral','blue')
# x,y of the three, then their speeds, exactly as many.c prints them for this seed
START=[1.233745170547474,.26186956739996586,-1.0436649398213245,.22236561817515063,-.1900802307261493,-.48423518557511652,
       .21462839061174666,.43164330370509041,-.52292705808403794,-.37733211332988259,.30829866747229129,-.054311190375207888]
# the figure-8 dance (Moore 1993, Chenciner & Montgomery 2000), start values by C. Simo; order = yellow, coral, blue
PER=6.32591398
E8=[.97000436,-.24308753,-.97000436,.24308753,0,0, .46620368,.43236573,.46620368,.43236573,-.93240737,-.86473146]
def f(y):
    a,b,c,d,e,g=y[:6];x,z=c-a,d-b;k=(x*x+z*z)**-1.5;p,q=e-c,g-d;l=(p*p+q*q)**-1.5;r,s=a-e,b-g;m=(r*r+s*s)**-1.5
    return np.array([*y[6:],k*x-m*r,k*z-m*s,l*p-k*x,l*q-k*z,m*r-l*p,m*s-l*q])
def sim(y,T,h=DT):
    y=np.array(y,float);O=[y]
    for _ in range(round(T/h)):
        a=f(y);b=f(y+h/2*a);c=f(y+h/2*b);d=f(y+h*c);y=y+h/6*(a+2*b+2*c+d);O.append(y)
    return np.array(O)
pos=lambda O:O[:,:6].reshape(-1,3,2)
gap=lambda P,i,j:np.hypot(*(P[:,i]-P[:,j]).T)
def energy(y):
    p=y[:6].reshape(3,2);return .5*np.sum(y[6:]**2)-sum(1/hypot(*(p[i]-p[j])) for i,j in((0,1),(1,2),(0,2)))
def pair(y,i,j):
    """energy of a pair and its average distance (semi-major axis)"""
    p,v=y[:6].reshape(3,2),y[6:].reshape(3,2);e=.25*np.sum((v[i]-v[j])**2)-1/hypot(*(p[i]-p[j]));return e,-1/(2*e)
def leaving(y,i):
    """energy of planet i against the other two as one lump: above 0 = it never comes back"""
    p,v=y[:6].reshape(3,2)[i],y[6:].reshape(3,2)[i];return .5*2/3*np.sum((1.5*v)**2)-2/hypot(*(1.5*p))
def close(q,h,lim=.8):
    k=np.nonzero((q[1:-1]<q[:-2])&(q[1:-1]<q[2:])&(q[1:-1]<lim))[0]+1;return [round(float(i*h),3) for i in k]
class Clock:
    """video time <-> simulation time; pts = (simulation time, simulation time per video second)"""
    def __init__(s,v0,u0,u1,pts):
        u=np.linspace(u0,u1,6000);r=np.interp(u,*zip(*pts));s.u=u;s.v=v0+np.concatenate([[0],np.cumsum((u[1]-u[0])*2/(r[1:]+r[:-1]))]);s.end=float(s.v[-1])
    def V(s,u):return round(float(np.interp(u,s.u,s.v)),3)
    def U(s,v):return np.interp(v,s.v,s.u)
def smooth(a,sig):
    n=int(sig*FPS*3.5);k=np.exp(-.5*(np.arange(-n,n+1)/(sig*FPS))**2);k/=k.sum();return np.convolve(np.pad(a,n,mode='edge'),k,'valid')
ROT=.62                                    # the whole picture is turned so that the long trips use the diagonal
def cues(T):
    O=sim(START,17.2);P=pos(O);c,s=np.cos(ROT),np.sin(ROT);P=P@np.array([[c,-s],[s,c]])
    A=Clock(0,.8,17.0,[(.8,1.0),(2.1,1.05),(2.45,.55),(2.8,.6),(3.5,1.9),(5,2.35),(11.6,2.35),(13,1.0),(13.35,.4),(14.0,.4),(14.4,.95),(17,1.5)])
    rw=.6;B=Clock(A.end+rw,12.95,14.75,[(12.95,.6),(13.4,.36),(13.9,.3),(14.2,.38),(14.75,.5)])
    m0=B.end;m1=m0+.95;Q=2.5;x1=m1+Q*2.62;end=x1+.55       # glide into the figure 8, dance 2.6 rounds, glide to the start
    N=round(end*FPS)+1;v=np.arange(N)/FPS
    u=np.where(v<A.end,A.U(v),np.where(v<A.end+rw,17.0-(17.0-12.95)*(lambda q:q*q*(3-2*q))(np.clip((v-A.end)/rw,0,1)),B.U(v)))
    ix=np.clip(np.round(u/DT).astype(int),0,len(P)-1);X=P[ix]                 # N x 3 x 2
    # camera on the chaos part: all three fit, later it follows the one that leaves
    lo,hi=X.min(1),X.max(1);mid=(lo+hi)/2;S=np.minimum(770/np.maximum(hi-lo,.01)[:,0],770/np.maximum(hi-lo,.01)[:,1])
    S=np.minimum(S,np.where(v<A.V(3),560,680));lone=np.where(v<A.end+rw*.5,np.clip((u-14.25)/.9,0,1),0)*(u>14.25)
    S=S*(1-lone)+470*lone;mid=mid*(1-lone[:,None])+X[:,1]*lone[:,None]
    S=np.exp(smooth(np.log(S),.16));mid=np.stack([smooth(mid[:,k],.13) for k in(0,1)],1)
    # drawn size: big enough to see the faces, never so big that two of them overlap
    g=np.stack([gap(X,0,1),gap(X,1,2),gap(X,0,2)],1)*S[:,None];n=int(.22*FPS)
    near=np.stack([g[:,[0,2]].min(1),g[:,[0,1]].min(1),g[:,[1,2]].min(1)],1);R=[]
    for j in range(3):
        d=near[:,j];dm=np.array([d[max(0,i-n):i+n+1].min() for i in range(N)]);R.append(np.minimum(smooth(np.minimum(dm*.47,60),.08),d*.49))
    R=np.stack(R,1)
    # figure 8
    E=sim(E8,PER);D=pos(E);assert np.abs(D[-1]-D[0]).max()<2e-3
    TILT=1.25;c,s=np.cos(TILT),np.sin(TILT);D=D@np.array([[c,s],[-s,c]])
    ph=lambda t:np.maximum(0,(t-m1))/Q
    W=[]
    ctr=np.array([0,95.]);ctr8=np.array([0,125.])
    for i in range(N):
        a=(X[i]-mid[i])*S[i]+ctr
        if v[i]>=m0:
            q=D[round((ph(v[i])%1)*PER/DT)%len(D)]*400+ctr8;io=lambda z:z*z*(3-2*z)
            if v[i]<m1:z=io((v[i]-m0)/(m1-m0));a=a0*(1-z)+q*z;r=R[k0]*(1-z)+60*z
            elif v[i]<x1:a=q;r=np.full(3,60.)
            else:z=io(min(1,(v[i]-x1)/(end-x1)));a=q*(1-z)+W[0][0]*z;r=60*(1-z)+W[0][1]*z
        else:r=R[i];a0,k0=a,i
        W.append((a,r))
    # who is behind blue: who reaches blue's place after a third of a round?
    t3=round(PER/3/DT);beh=[j for j in(0,1) if np.abs(D[t3][j]-D[0][2]).max()<.01];assert len(beh)==1
    F=np.array([f(O[k])[6:].reshape(3,2) for k in ix[::1]]);pull=1/np.stack([gap(X,0,1),gap(X,1,2),gap(X,0,2)],1)**2
    r2=lambda a,k=2:np.round(np.asarray(a,float),k).tolist()
    mt=A.V(13.65);hits=[[A.V(t),'pair',i] for i,t in enumerate(close(gap(P,1,2),DT)) if 3<t<13]+[[A.V(t),'new',i] for i,t in enumerate(close(gap(P,0,2),DT)) if t>13.8]
    cross=[]                               # figure 8: somebody passes the middle
    for j in range(3):
        g=np.hypot(*D[:,j].T);cross+=[(k*DT/PER,j) for k in range(1,len(g)-1) if g[k]<g[k-1] and g[k]<=g[k+1]]
        if g[0]<1e-6:cross.append((0.,j))
    beat=sorted([round(m1+Q*(n+p),3),j] for n in range(3) for p,j in cross if m1+Q*(n+p)<x1-.05)
    T.update(fps=FPS,P=[r2(a,1) for a,_ in W],R=r2([r for _,r in W],1),cam=[r2([*m,s],4) for m,s in zip(mid,S)],ctr=ctr.tolist(),
        world=r2(P[::20],4),wdt=20*DT,u=r2(np.clip(u,0,17),4),pull=r2(np.minimum(pull,99),2),eight=[r2(D[np.round(np.linspace(0,len(D)-1,241)).astype(int),j]*400+ctr8,1) for j in range(3)],
        ev={'meet1':A.V(2.6),'far':A.V(8.12),'back':A.V(12.0),'uh':A.V(12.75),'meet2':mt,'out':A.V(13.92),'alone':A.V(15.2),'rew':round(A.end,3),'rep':round(A.end+rw,3),'dive':B.V(13.2),'mid':B.V(13.65),'tight':B.V(13.72),'gets':B.V(14.12),'m0':round(m0,3),'m1':round(m1,3),'x1':round(x1,3),'mark':A.V(5.1),'ask':round(m1+Q*1.15,3)},
        hits=sorted(hits),beat=beat,Q=Q,behind=NAMES[beh[0]],a0=round(float(pair(O[round(8/DT)],1,2)[1]),4),a1=round(float(pair(O[round(16/DT)],0,2)[1]),4),end=round(end,3))
    assert T['behind']=='yellow' and leaving(O[-1],1)>0
    return T
if __name__=='__main__':
    for h in(DT*2,DT,DT/2):
        O=sim(START,17,h);P=pos(O);k=lambda t:round(t/h);r=np.hypot(*P[:,0].T)
        print('step 1/%d'%round(1/h),'end places',np.round(P[-1],3).tolist(),'energy drift',f'{energy(O[-1])-energy(O[0]):.1e}')
        print('  yellow farthest from the middle at',round(r[:k(13)].argmax()*h,2),'=',round(r[:k(13)].max(),2),'| closest: Y-C',close(gap(P,0,1),h),'C-B',close(gap(P,1,2),h),'Y-B',close(gap(P,0,2),h)[:3],'| smallest gap ever',round(min(gap(P,i,j).min() for i,j in((0,1),(1,2),(0,2))),3))
        a,b=pair(O[k(8)],1,2),pair(O[k(16)],0,2);print('  pair before (coral+blue): energy %.3f, average distance %.3f | pair after (yellow+blue): %.3f, %.3f | %.2f x closer'%(*a,*b,a[1]/b[1]))
        print('  third planet against the pair: yellow at t=8: %.3f (below 0: must come back), coral at t=16: %.3f (above 0: never comes back), sum with the pair before/after %.3f %.3f'%(leaving(O[k(8)],0),leaving(O[k(16)],1),a[0]+leaving(O[k(8)],0),b[0]+leaving(O[k(16)],1)))
    O=sim(E8,PER*20,1/1000);print('figure 8 after 20 rounds is off by',np.abs(pos(O)[-1]-pos(O)[0]).max())
    n=np.array(E8);n[0]+=.002;O=sim(n,PER*20,1/1000);print('figure 8, one planet moved 0.2%: largest distance from the middle in 20 rounds',np.hypot(*np.moveaxis(pos(O)-pos(O).mean(1,keepdims=True),2,0)).max())
    c=cues({});print({k:c[k] for k in('ev','hits','beat','behind','a0','a1','end')},'size px',min(map(min,c['R'])),max(map(max,c['R'])))
