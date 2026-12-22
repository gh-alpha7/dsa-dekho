"""Real simulation: one ball, gravity, 8 spinning rings with one gap each. Perfectly elastic hits: a ring wall takes no energy, a moving gap end can add or remove some.
Only + - * / and sqrt are used, so every computer gets exactly the same run. python3 cues.py [N] = how many of N random starts escape in 30 s."""
import random
from math import sqrt
LIMIT=30.;G=1600.;BR=19.;H=7.;DT=1/960;FPS=120;SEED=9335
RAD=[112+50*i for i in range(8)]
PI=3.141592653589793
def sincos(a):   # Taylor series: math.sin may differ in the last digit between machines
    while a>PI:a-=2*PI
    while a<-PI:a+=2*PI
    s=c=0.;t=1.
    for n in range(0,30):
        if n%2==0:c+=t if n%4==0 else -t
        else:s+=t if n%4==1 else -t
        t=t*a/(n+1)
    return s,c
def rings(seed):
    r=random.Random(seed);o=[]
    for i,R in enumerate(RAD):
        w=(.7+.7*r.random())*(1 if i%2 else -1)         # spin, rad/s, direction alternates
        half=(54+2*i)/R                                 # half the gap, rad
        o.append((R,w,r.random()*2*PI,half))
    a=r.random()*2*PI;s,c=sincos(a)
    return o,(780*c,780*s)
def run(seed,limit=LIMIT,after=0.,path=False):
    RG,(vx,vy)=rings(seed);x=y=0.;P=[];hits=[];brk=[];k=0;n=0;end=None
    def load(k,t):
        R,w,a,half=RG[k];s,c=sincos(a+w*t);sd,cd=sincos(w*DT);sh,ch=sincos(half);return R,w,c,s,cd,sd,ch,sh
    R,w,gc,gs,cd,sd,ch,sh=load(0,0.);last=-1.
    while True:
        t=n*DT
        if path and n%8==0:P.append((round(x,1),round(y,1)))
        if end is None and t>=limit:break
        if end is not None and t>=end+after:break
        n+=1;t=n*DT;vy+=G*DT;x+=vx*DT;y+=vy*DT
        if k==len(RG):continue
        gc,gs=gc*cd-gs*sd,gs*cd+gc*sd
        d=sqrt(x*x+y*y)
        if d<R-H-BR:continue
        ux,uy=x/d,y/d
        if ux*gc+uy*gs>ch:                               # in front of the gap
            hit=False
            for q in(1,-1):                              # the two round ends of the ring
                ex,ey=R*(gc*ch-q*gs*sh),R*(gs*ch+q*gc*sh);nx,ny=x-ex,y-ey;L=sqrt(nx*nx+ny*ny)
                if L<BR+H:
                    nx/=L;ny/=L;rv=(vx+w*ey)*nx+(vy-w*ex)*ny   # speed towards the moving end
                    if rv<0:vx-=2*rv*nx;vy-=2*rv*ny;hit=True;hits.append((round(t,3),k,round(ex,1),round(ey,1),1))
                    x,y=ex+nx*(BR+H),ey+ny*(BR+H)
            if not hit and x*x+y*y>(R+H)**2:
                brk.append(round(t,3));k+=1
                if k==len(RG):end=t
                else:R,w,gc,gs,cd,sd,ch,sh=load(k,t)
        else:
            vr=vx*ux+vy*uy
            if vr>0:vx-=2*vr*ux;vy-=2*vr*uy;hits.append((round(t,3),k,round(ux*R,1),round(uy*R,1),0))
            x,y=ux*(R-H-BR),uy*(R-H-BR)
    return dict(brk=brk,hits=hits,path=P,end=end)
def cues(T):
    r=run(SEED,after=1.,path=True);b=r['brk']
    # the texts on screen depend on this exact run, so a different run must stop the build
    assert len(b)==8 and round(r['end'],2)==29.77 and len(r['hits'])==103,(b,r['end'])
    held=[y-x for x,y in zip([0]+b,b)];assert held.index(max(held))==2
    T.update(path=r['path'],hits=r['hits'],brk=b,esc=r['end'],rings=rings(SEED)[0],fps=FPS,limit=LIMIT,G=G,BR=BR,H=H)
    T['close']=next(h[0] for h in r['hits'] if h[0]>27.7)      # hits the last ring 42 px beside the gap
    T['card']=round(r['end']+1.7,3);T['loop']=round(T['end']-.55,3)
    return T
if __name__=='__main__':
    import sys;N=int((sys.argv[1:] or [1000])[0]);o=[run(s)['end'] for s in range(1,N+1)]
    e=[x for x in o if x];print(len(e),'of',N,'escape in 30 s;',sum(29<=x for x in e),'of them in the last second')
