"""Real simulation: 5 equal marbles race down one long board (pegs, spinners, ramps, bumpers, funnel, pegs, finish).
Only + - * / and sqrt are used, so every computer gets exactly the same race. python3 cues.py [N] = statistics of N random races."""
import random
from math import sqrt
G=1500.;R=32.;DT=1/480;FPS=120;WALL=500.;PEG=13.;TH=9.;E=.55;KICK=620.;SEED=29
NAMES=['YELLOW','RED','WHITE','BLUE','GREEN']
PI=3.141592653589793
def sincos(a):   # Taylor series: math.sin may differ in the last digit between machines
    while a>PI:a-=2*PI
    while a<-PI:a+=2*PI
    s=c=0.;t=1.
    for n in range(30):
        if n%2==0:c+=t if n%4==0 else -t
        else:s+=t if n%4==1 else -t
        t=t*a/(n+1)
    return s,c
def board():
    P=[];S=[];W=[];sec=[]                     # pegs (x,y,r,kick) | bars (x1,y1,x2,y2) | spinners (x,y,arm,speed,start)
    def pegs(y,n,dy=135,odd=0):
        for i in range(n):
            for x in((-400,-240,-80,80,240,400) if (i+odd)%2 else (-480,-320,-160,0,160,320,480)):P.append((float(x),y+i*dy,PEG,0))
        return y+(n-1)*dy
    y=pegs(330.,10);sec.append(('PEGS',330.))
    y+=330;sec.append(('SPINNERS',y-170))
    W+=[(-250.,y,165.,2.6,.3),(250.,y,165.,-2.6,1.)];y+=350;W.append((0.,y,190.,-2.3,.2));P+=[(-390.,y,40.,0),(390.,y,40.,0)]
    y+=350;W+=[(-250.,y,165.,-2.8,.9),(250.,y,165.,2.8,0.)]
    y+=330;sec.append(('RAMPS',y-20))
    for i in range(5):
        q=1 if i%2 else -1;S.append((q*WALL,y,-q*300.,y+190.));y+=245
    y+=170;sec.append(('BUMPERS',y-120))
    for i in range(5):
        for x in((-250,250) if i%2 else (-460,0,460)):P.append((float(x),y+i*230,62.,1))
    y+=4*230+260;sec.append(('FUNNEL',y-60))
    S+=[(-WALL,y,-115.,y+300),(WALL,y,115.,y+300)];y+=300+190
    sec.append(('LAST PEGS',y-60));y=pegs(y,6,odd=1);y+=230
    return P,S,W,sec,y
P,S,W,SEC,FIN=board();FLOOR=FIN+520.
CELL=100.;NC=int(FLOOR/CELL)+3
def buckets():
    B=[([],[],[]) for _ in range(NC)]
    def put(k,o,a,b):
        for c in range(max(0,int((a-R-25)/CELL)),min(NC-1,int((b+R+25)/CELL))+1):B[c][k].append(o)
    for i,p in enumerate(P):put(0,(p[0],p[1],p[2]+R,p[3],i),p[1]-p[2],p[1]+p[2])
    for s in S:
        dx,dy=s[2]-s[0],s[3]-s[1];put(1,(s[0],s[1],dx,dy,1/(dx*dx+dy*dy)),min(s[1],s[3]),max(s[1],s[3]))
    for i,w in enumerate(W):put(2,(i,w[0],w[1],w[2],w[3]),w[1]-w[2],w[1]+w[2])
    return B
B=buckets()
def start(seed):
    r=random.Random(seed);slot=[-320.,-160.,0.,160.,320.];r.shuffle(slot)
    return [[s+(r.random()-.5)*24,120.+(r.random()-.5)*10,(r.random()-.5)*60,0.] for s in slot]
def run(seed,path=False,extra=0.,maxt=60.):
    M=start(seed);n=0;pos=[];hits=[];fin=[None]*5;ys=[];rot=[list(sincos(w[4])) for w in W];stp=[sincos(w[3]*DT) for w in W]
    RT=R+TH;stop=None
    while True:
        t=n*DT
        if n%4==0:
            ys.append([m[1] for m in M])
            if path:pos.append([round(v,1) for m in M for v in m[:2]])
        if stop is None and None not in fin:stop=max(fin)+extra
        if (stop is not None and t>=stop) or t>maxt:break
        n+=1;t=n*DT
        for i,(sd,cd) in enumerate(stp):s,c=rot[i];rot[i]=[s*cd+c*sd,c*cd-s*sd]
        for i,m in enumerate(M):
            x,y,vx,vy=m;vy+=G*DT;x+=vx*DT;y+=vy*DT
            def hit(nx,ny,sx,sy,e,kick,kind,j):
                nonlocal vx,vy
                rv=(vx-sx)*nx+(vy-sy)*ny
                if rv<0:
                    out=-e*rv if rv<-40 else 0.
                    if kick and out<KICK:out=KICK
                    vx+=(out-rv)*nx;vy+=(out-rv)*ny
                    if rv<-110:hits.append((round(t,3),i,round(x-nx*R,1),round(y-ny*R,1),round(-rv),kind,j))
            if x>WALL-R:x=WALL-R;hit(-1.,0.,0.,0.,E,0,3,0)
            elif x<R-WALL:x=R-WALL;hit(1.,0.,0.,0.,E,0,3,0)
            if y>FLOOR-R:y=FLOOR-R;hit(0.,-1.,0.,0.,.35,0,4,0);vx*=1-2*DT
            b=B[min(NC-1,max(0,int(y/CELL)))]
            for px,py,q,k,j in b[0]:
                dx,dy=x-px,y-py;d2=dx*dx+dy*dy
                if d2<q*q:d=sqrt(d2) or 1e-9;dx/=d;dy/=d;x=px+dx*q;y=py+dy*q;hit(dx,dy,0.,0.,E,k,k,j)
            for ax,ay,ux,uy,il in b[1]:
                u=((x-ax)*ux+(y-ay)*uy)*il;u=0. if u<0 else 1. if u>1 else u
                dx,dy=x-ax-u*ux,y-ay-u*uy;d2=dx*dx+dy*dy
                if d2<RT*RT:d=sqrt(d2) or 1e-9;dx/=d;dy/=d;x=ax+u*ux+dx*RT;y=ay+u*uy+dy*RT;hit(dx,dy,0.,0.,.4,0,3,0)
            for j,wx,wy,arm,w in b[2]:
                s,c=rot[j]
                for ax,ay in((c,s),(-s,c)):
                    u=(x-wx)*ax+(y-wy)*ay;u=-arm if u<-arm else arm if u>arm else u
                    qx,qy=wx+u*ax,wy+u*ay;dx,dy=x-qx,y-qy;d2=dx*dx+dy*dy
                    if d2<RT*RT:d=sqrt(d2) or 1e-9;dx/=d;dy/=d;x=qx+dx*RT;y=qy+dy*RT;hit(dx,dy,-w*(qy-wy),w*(qx-wx),E,0,2,j)
            m[0]=x;m[1]=y;m[2]=vx;m[3]=vy
        for i in range(4):
            a=M[i]
            for k in range(i+1,5):
                b=M[k];dy=b[1]-a[1]
                if dy>2*R or dy<-2*R:continue
                dx=b[0]-a[0];d2=dx*dx+dy*dy
                if d2<4*R*R:
                    d=sqrt(d2) or 1e-9;dx/=d;dy/=d;o=(2*R-d)/2
                    a[0]-=dx*o;a[1]-=dy*o;b[0]+=dx*o;b[1]+=dy*o
                    rv=(b[2]-a[2])*dx+(b[3]-a[3])*dy
                    if rv<0:
                        j=-(1+(.8 if rv<-40 else 0.))*rv/2;a[2]-=j*dx;a[3]-=j*dy;b[2]+=j*dx;b[3]+=j*dy
                        if rv<-110:hits.append((round(t,3),i,round(a[0]+dx*R,1),round(a[1]+dy*R,1),round(-rv),5,k))
        for i,m in enumerate(M):
            if fin[i] is None and m[1]>=FIN:fin[i]=t
    return dict(fin=fin,hits=hits,path=pos,ys=ys)
def facts(r):
    f=r['fin']
    if None in f:return None
    o=sorted(range(5),key=lambda i:f[i]);h=f[o[0]]/2;y=r['ys'][int(h*FPS)];half=sorted(range(5),key=lambda i:-y[i])
    lead=[max(range(5),key=lambda i:q[i]) for q in r['ys'][:int(f[o[0]]*FPS)]]
    return dict(order=o,win=f[o[0]],gap=f[o[1]]-f[o[0]],last=f[o[4]],half=half,lead=lead,rank=half.index(o[0])+1,ymid=[y[i] for i in half])
def one(s):
    r=run(s);f=facts(r)
    if f:f['ch']=sum(a!=b for a,b in zip(f['lead'],f['lead'][1:]));f['share']=[f['lead'].count(i)/len(f['lead']) for i in range(5)];del f['lead'];f['seed']=s
    return f
def cues(T):
    r=run(SEED,path=True,extra=2.);f=facts(r);L=f['lead']
    # last long stretch in front: green, until red passes just before the line
    e=len(L)-1
    while L[e]==1:e-=1
    b=e
    while L[b]==4:b-=1
    # the texts on screen depend on this exact race, so a different race must stop the build
    assert f['order']==[1,4,0,3,2] and f['half'][4]==1 and round(f['win'],2)==23.77 and round(f['gap'],2)==.05 and len(r['hits'])>300,f
    assert round((e-b)/FPS,1)==19.9,(b,e)
    # video time -> race time: slow start, real speed, slow finish, real speed
    warp=[[0,0]];
    for dv,v in((2.,.45),(None,23.45),(2.5,.2),(None,27.75)):
        a=warp[-1]
        warp.append([a[0]+dv,a[1]+dv*v] if dv else [a[0]+v-a[1],v])
    warp=[[round(x,4),round(y,4)] for x,y in warp]
    def sim(t):
        for (a,x),(c,y) in zip(warp,warp[1:]):
            if t<=c:return x+(y-x)*(t-a)/(c-a)
        return warp[-1][1]
    def vid(s):
        for (a,x),(c,y) in zip(warp,warp[1:]):
            if s<=y:return a+(c-a)*(s-x)/(y-x)
        return warp[-1][0]
    card=warp[-1][0];nf=int(card*30)+2;cam=[];rk=[]
    for i in range(nf):
        t=i/30;s=sim(t);y=r['ys'][int(s*FPS)];o=sorted(range(5),key=lambda q:-y[q]);rk.append([o.index(q) for q in range(5)])
        a,b2=max(y),min(y);z=min(1.,max(.84,1000/(a-b2+1)));c=max((a+b2)/2,a-250/z)
        if t<2.1:z,c=1.4,150.
        elif s>23.3 and s<24.05:z,c=1.1,FIN-260.
        elif s>=24.05:z,c=.92,FIN+30.
        cam.append((c,z))
    def smooth(L,h):return [[round(sum(L[min(len(L)-1,max(0,i+d))][j] for d in range(-h,h+1))/(2*h+1),3) for j in range(len(L[0]))] for i in range(len(L))]
    cam=smooth(smooth(cam,9),7);cam[0]=cam[1]=[150.,1.4]
    paint={}
    for h in r['hits']:
        if h[5] in(0,1):paint.setdefault(h[6],[]).append([h[0],h[1]])
    T.update(path=r['path'],hits=[list(h)+[round(vid(h[0]),3)] for h in r['hits']],paint=paint,pegs=P,bars=S,spin=W,sec=SEC,finY=FIN,floor=FLOOR,R=R,TH=TH,fps=FPS,warp=warp,cam=cam,rank=smooth(rk,3),
        win=vid(f['win']),second=vid(f['win']+f['gap']),third=vid(r['fin'][0]),half=vid(f['win']/2),lead=vid((b+1)/FPS),passed=vid((e+1)/FPS),card=card,loop=round(T['end']-.75,3))
    return T
if __name__=='__main__':
    import sys,pickle;from multiprocessing import Pool
    N=int((sys.argv[1:] or [200])[0])
    with Pool() as p:o=p.map(one,range(1,N+1),chunksize=4)
    ok=[f for f in o if f];print(len(ok),'of',N,'races finish; board',FIN)
    if len(sys.argv)>2:pickle.dump(ok,open(sys.argv[2],'wb'))
    w=sorted(f['win'] for f in ok);l=sorted(f['last'] for f in ok);m=len(ok)//2;print('winner time median %.1f, last %.1f'%(w[m],l[m]))
    print('wins by colour',[sum(f['order'][0]==i for f in ok) for i in range(5)]);print('winner was 1st..5th at half time',[sum(f['rank']==k for f in ok) for k in range(1,6)])
    print('gap under 0.1 s:',sum(f['gap']<.1 for f in ok))
