"""Flat rigid books on a table, seen from the side. Unit = one book length (25 cm), seconds.
Boxes with mass, spin, friction and gravity. Contacts by clipping, solved by sequential impulses with warm start
(the method of Erin Catto's Box2D Lite). Nothing is animated by hand: books only move through gravity, contacts and the paw."""
from math import *
L=.25;G=9.81/L;H=.15;MU=.2;FLOOR=2.2;DT=1/480          # book 25 x 3.75 cm, table 55 cm high
class Body:
    __slots__=('x','y','a','vx','vy','w','hx','hy','im','ii','mu','c','s','i','rad')
    def __init__(b,x,y,hx,hy,fixed=False,mu=MU):
        b.x,b.y,b.a,b.vx,b.vy,b.w,b.hx,b.hy,b.mu=x,y,0.,0.,0.,0.,hx,hy,mu;m=4*hx*hy/H
        b.im=0. if fixed else 1/m;b.ii=0. if fixed else 3/(m*(hx*hx+hy*hy));b.c,b.s=1.,0.;b.i=0;b.rad=hypot(hx,hy)
def clip(P,nx,ny,o,e):
    d0=nx*P[0][0]+ny*P[0][1]-o;d1=nx*P[1][0]+ny*P[1][1]-o;r=[]
    if d0<=0:r.append(P[0])
    if d1<=0:r.append(P[1])
    if d0*d1<0:
        k=d0/(d0-d1);r.append((P[0][0]+k*(P[1][0]-P[0][0]),P[0][1]+k*(P[1][1]-P[0][1]),e))
    return r
def touch(A,B):
    """contact points (x,y,depth<=0,id) and normal from A to B, y down"""
    dx,dy=B.x-A.x,B.y-A.y
    ax,ay=A.c*dx+A.s*dy,-A.s*dx+A.c*dy;bx,by=B.c*dx+B.s*dy,-B.s*dx+B.c*dy
    C=A.c*B.c+A.s*B.s;S=A.c*B.s-A.s*B.c;aC,aS=abs(C),abs(S)
    f=(abs(ax)-A.hx-aC*B.hx-aS*B.hy,abs(ay)-A.hy-aS*B.hx-aC*B.hy,abs(bx)-B.hx-aC*A.hx-aS*A.hy,abs(by)-B.hy-aS*A.hx-aC*A.hy)
    if max(f)>0:return None
    k,best=0,f[0]
    for i in(1,2,3):                                   # prefer the long face
        if f[i]>.95*best+.01*(A.hy if i in(1,3) else A.hx)*(1 if i!=1 else 1) or (i==1 and f[1]>best):k,best=i,f[i]
    R,O,flip=(A,B,1) if k<2 else (B,A,-1);dx*=flip;dy*=flip
    if k%2==0:q=1 if R.c*dx+R.s*dy>0 else -1;nx,ny=q*R.c,q*R.s;h,side=R.hx,R.hy;tx,ty=-R.s,R.c
    else:q=1 if -R.s*dx+R.c*dy>0 else -1;nx,ny=-q*R.s,q*R.c;h,side=R.hy,R.hx;tx,ty=R.c,R.s
    # incident edge of O: the face most against the normal
    lx,ly=-(O.c*nx+O.s*ny),-(-O.s*nx+O.c*ny)
    if abs(lx)>abs(ly):sg=1 if lx>0 else -1;E=((sg*O.hx,-O.hy,1 if sg>0 else 2),(sg*O.hx,O.hy,3 if sg>0 else 4))
    else:sg=1 if ly>0 else -1;E=((-O.hx,sg*O.hy,5 if sg>0 else 6),(O.hx,sg*O.hy,7 if sg>0 else 8))
    P=[(O.x+O.c*u-O.s*v,O.y+O.s*u+O.c*v,e) for u,v,e in E];o=tx*R.x+ty*R.y
    P=clip(P,-tx,-ty,-o+side,9)
    if len(P)<2:return None
    P=clip(P,tx,ty,o+side,10)
    if len(P)<2:return None
    fr=nx*R.x+ny*R.y+h;out=[]
    for x,y,e in P:
        d=nx*x+ny*y-fr
        if d<=.0004:out.append((x-nx*d*.5,y-ny*d*.5,d,(k,e)))
    return (nx*flip,ny*flip,out) if out else None
class World:
    def __init__(w):
        w.b=[];w.J={};w.t=0.;w.hits=[];w.add(Body(-5,.5,5,.5,True));w.add(Body(0,FLOOR+1,60,1,True));w.paw=None;w.only=None;w.free={}
    def add(w,b):b.i=len(w.b);w.b.append(b);return b
    def pile(w,ends):
        """books bottom first; ends = how far the right end of each is past the table edge"""
        w.books=[w.add(Body(e-.5,-(H-.0002)*(i+.5)+.0001,.5,H/2)) for i,e in enumerate(ends)];return w
    def hold(w,k,speed):
        """a paw that pushes book k (0 = lowest) to the right; no friction on the paw"""
        b=w.books[k]
        if w.paw is None:w.paw=w.add(Body(0,0,.1,H*.3,True,0.))
        w.paw.x=b.x-.5-.1;w.paw.y=b.y;w.paw.vx=speed;w.only=b.i
    def step(w,iters=12,dt=DT,tol=1e-7):
        B=w.b;bias=.15/dt
        for b in B:
            if b.im:b.vy+=G*dt
        # pairs
        N=len(B);cs=[];box=[(abs(b.c)*b.hx+abs(b.s)*b.hy,abs(b.s)*b.hx+abs(b.c)*b.hy) for b in B];J2={}
        for i in range(N):
            A=B[i];ea=box[i]
            for j in range(i+1,N):
                C=B[j]
                if abs(A.y-C.y)>ea[1]+box[j][1]+.001 or abs(A.x-C.x)>ea[0]+box[j][0]+.001 or not(A.im or C.im):continue
                if w.paw is not None and (A is w.paw or C is w.paw) and (A.i if C is w.paw else C.i)!=w.only:continue
                m=touch(A,C)
                if not m:continue
                nx,ny,P=m;mu=sqrt(A.mu*C.mu)
                for x,y,d,e in P:
                    e=(i,j)+e;pn,pt=w.J.get(e,(0.,0.))
                    ax,ay,bx,by=x-A.x,y-A.y,x-C.x,y-C.y;tx,ty=ny,-nx
                    ra,rb=ax*ny-ay*nx,bx*ny-by*nx;sa,sb=ax*ty-ay*tx,bx*ty-by*tx
                    mn=1/(A.im+C.im+A.ii*ra*ra+C.ii*rb*rb);mt=1/(A.im+C.im+A.ii*sa*sa+C.ii*sb*sb)
                    if (i,j) not in w.free or w.t-w.free[(i,j)]>.05:
                        rv=(C.vx-C.w*by-A.vx+A.w*ay)*nx+(C.vy+C.w*bx-A.vy-A.w*ax)*ny
                        if rv<-.35:w.hits.append((w.t,i,j,-rv,x,y))
                    w.free[(i,j)]=w.t
                    cs.append([A,C,nx,ny,tx,ty,ra,rb,sa,sb,mn,mt,-bias*min(0.,d+.0003) if d<0 else -d/dt*0.,pn,pt,mu,e])
        for c in cs:
            A,C,nx,ny,tx,ty,ra,rb,sa,sb,mn,mt,bi,pn,pt,mu,e=c;px,py=pn*nx+pt*tx,pn*ny+pt*ty
            A.vx-=A.im*px;A.vy-=A.im*py;A.w-=A.ii*(ra*pn+sa*pt);C.vx+=C.im*px;C.vy+=C.im*py;C.w+=C.ii*(rb*pn+sb*pt)
        for it in range(iters):
            worst=0.
            for c in (cs if it%2 else reversed(cs)):
                A,C,nx,ny,tx,ty,ra,rb,sa,sb,mn,mt,bi,pn,pt,mu,e=c
                v=(C.vx-A.vx)*nx+(C.vy-A.vy)*ny+C.w*rb-A.w*ra;q=max(0.,pn+mn*(bi-v));d=q-pn;c[13]=q
                if d:
                    px,py=d*nx,d*ny;A.vx-=A.im*px;A.vy-=A.im*py;A.w-=A.ii*ra*d;C.vx+=C.im*px;C.vy+=C.im*py;C.w+=C.ii*rb*d
                    if abs(d)>worst:worst=abs(d)
                v=(C.vx-A.vx)*tx+(C.vy-A.vy)*ty+C.w*sb-A.w*sa;lim=mu*q;q=max(-lim,min(lim,pt-mt*v));d=q-pt;c[14]=q
                if d:px,py=d*tx,d*ty;A.vx-=A.im*px;A.vy-=A.im*py;A.w-=A.ii*sa*d;C.vx+=C.im*px;C.vy+=C.im*py;C.w+=C.ii*sb*d
            if worst<tol:break
        for c in cs:J2[c[16]]=(c[13],c[14])
        w.J=J2
        for b in B:
            b.x+=b.vx*dt;b.y+=b.vy*dt
            if b.w:b.a+=b.w*dt;b.c,b.s=cos(b.a),sin(b.a)
        w.t+=dt
    def middle(w):n=len(w.books);return sum(b.x for b in w.books)/n,sum(b.y for b in w.books)/n
    def snap(w):return [[round(b.x,4),round(b.y,4),round(b.a,4)] for b in w.books]
def bell(d,T,t):
    """speed at time t of a push over distance d that lasts T: starts and ends softly"""
    return d/T*(1-cos(2*pi*t/T)) if 0<=t<=T else 0.
