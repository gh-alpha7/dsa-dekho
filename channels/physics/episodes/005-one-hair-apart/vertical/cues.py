"""Real simulation: two balls bounce inside a round ring. Gravity only, bounces lose nothing, the balls ignore each other.
They start GAP apart (sideways). Fixed time step 1/960 s; inside a step the flight is an exact parabola and the moment of the hit is solved exactly.
python3 cues.py = all numbers, checked once more with 60-digit arithmetic."""
from math import sqrt
G=9.81;R=1.;r=.085;C=R-r;DT=1/960;FPS=120
GAPS=[('HAIR',1e-4),('VIRUS',1e-7),('ATOM',1e-10)]
X0,Y0=-.482,.465                    # start of ball A (m from the centre), at rest
def fly(x0,y0,T,dt=DT,sq=sqrt):
    """positions every dt and hits [time,x,y]"""
    x,y,u,v=x0,y0,0*x0,0*x0;P=[(x,y)];H=[];n=round(T/dt);C2=C*C if sq is sqrt else type(x0)('0.915')**2;g=type(x0)('9.81') if sq is not sqrt else G
    for i in range(n):
        left=dt
        while True:
            nx=x+u*left;ny=y+v*left-g*left*left/2
            if nx*nx+ny*ny<=C2:x,y,v=nx,ny,v-g*left;break
            a,b=0*dt,left                          # hit inside this step: halve until exact
            for _ in range(60 if sq is sqrt else 200):
                m=(a+b)/2;px=x+u*m;py=y+v*m-g*m*m/2
                if px*px+py*py>C2:b=m
                else:a=m
            x,y,v=x+u*a,y+v*a-g*a*a/2,v-g*a;d=sq(x*x+y*y);nx,ny=x/d,y/d;k=2*(u*nx+v*ny);u-=k*nx;v-=k*ny
            left-=a;H.append((i*dt+(dt-left),x,y))
        P.append((x,y))
    return P,H
def split(PA,HA,PB,dt=DT):
    """first moment the two balls no longer overlap, and how many bounces ball A had made"""
    for i,((a,b),(c,d)) in enumerate(zip(PA,PB)):
        if (a-c)**2+(b-d)**2>=4*r*r:return i*dt,sum(h[0]<=i*dt for h in HA),i
    return None
def cues(T):
    from math import log10,hypot
    L=15.4;A,HA=fly(X0,Y0,L);k=round(1/DT/FPS);rd=[];S=[]
    for n,g in GAPS:
        B,HB=fly(X0+g,Y0,L);t,b,i=split(A,HA,B);S.append(t)
        rd.append(dict(name=n,split=t,bounces=b,B=[[round(x,4),round(y,4)] for x,y in B[::k]],
            gap=[round(log10(hypot(p[0]-q[0],p[1]-q[1])),2) for p,q in zip(A[::k],B[::k])],hits=[[round(h[0],4),round(h[1],3),round(h[2],3)] for h in HB if h[0]<L-.1]))
    assert [r_['bounces'] for r_ in rd]==[6,9,14],S
    i=round(S[2]/DT);assert fly(X0+1e-10,Y0,S[2])[0][-1][0]<A[i][0]-.15        # orange is on the left: the answer
    # video time -> round and simulation time: known bounces fast, slow motion before each split, a freeze, rewinds
    W=[];v=0.
    def seg(rn,a,b,d,kind):
        nonlocal v;W.append([round(v,4),round(v+d,4),rn,round(a,4),round(b,4),kind]);v+=d
    F=lambda t:t+.012                                                        # freeze a hair after the split
    s0,s1,s2=S
    seg(0,0,s0-.48,s0-.48,'run');seg(0,s0-.48,F(s0),1.2,'slow');seg(0,F(s0),F(s0),.5,'freeze');seg(0,F(s0),5.6,1.55,'run');seg(0,5.6,0,.6,'back')
    seg(1,0,s0,1.2,'fast');seg(1,s0,s1-.47,s1-.47-s0,'run');seg(1,s1-.47,F(s1),1.15,'slow');seg(1,F(s1),F(s1),.6,'freeze');seg(1,F(s1),8.7,1.4,'run');seg(1,8.7,0,.6,'back')
    seg(2,0,s1,1.6,'fast');seg(2,s1,s2-.5,s2-.5-s1,'run');seg(2,s2-.5,F(s2),1.45,'slow');seg(2,F(s2),F(s2),.95,'freeze');seg(2,F(s2),11.9,1.2,'run')
    T['bars']=round(v,3);seg(2,11.9,13.3,2.7,'dim');T['ask']=round(v,3);seg(2,13.3,14.8,2.9,'dim');T['loop']=round(v,3);seg(2,14.8,0,.6,'back')
    T['end']=round(v,3)
    def vid(rn,s):
        for a,b,r2,p,q,kd in W:
            if r2==rn and kd in('run','slow','fast') and p<=s<q:return round(a+(b-a)*(s-p)/(q-p),4)
    T.update(W=W,A=[[round(x,4),round(y,4)] for x,y in A[::k]],R=rd,fps=FPS,HA=[[round(h[0],4),round(h[1],3),round(h[2],3)] for h in HA],r=r,
        nA=[[vid(i,h[0]),h[1],i,round(h[0],4)] for i in range(3) for h in HA if vid(i,h[0]) is not None],
        nB=[[vid(i,h[0]),h[1],i,round(h[0],4)] for i in range(3) for h in rd[i]['hits'] if vid(i,h[0]) is not None],
        freeze=[w[0] for w in W if w[5]=='freeze'],back=[w[0] for w in W if w[5]=='back'],start=[0]+[w[1] for w in W if w[5]=='back'][:2],slow=[w[0] for w in W if w[5]=='slow'])
    return T
if __name__=='__main__':
    import sys,random
    from decimal import Decimal as D,getcontext
    def show(name,A,H,f,dt):
        for n,g in GAPS:
            B,_=f(g);t,b,i=split(A,H,B,dt);print(name,n,'split %.3f s after bounce %d, orange minus yellow: %.3f, %.3f m'%(t,b,B[i][0]-A[i][0],B[i][1]-A[i][1]))
    for dt in(DT,DT/2,DT*2):show('step 1/%d'%round(1/dt),*fly(X0,Y0,11.5,dt),lambda g:fly(X0+g,Y0,11.5,dt),dt)
    getcontext().prec=60;dt=D(1)/240;x,y,s=D(str(X0)),D(str(Y0)),lambda v:v.sqrt()
    show('60 digits',*fly(x,y,D('11.5'),dt,s),lambda g:fly(x+D(repr(g)),y,D('11.5'),dt,s),float(dt))
    if 'scan' in sys.argv:
        q=random.Random(1);S=[]
        for _ in range(400):
            x,y=q.uniform(-.6,.6),q.uniform(-.6,.6);A,H=fly(x,y,20,1/480);z=[split(A,H,fly(x+g,y,20,1/480)[0],1/480) for _,g in GAPS]
            if all(z):S.append([a[1] for a in z])
        print(len(S),'of 400 starts: all three pairs split within 20 s, mean bounces',[round(sum(c)/len(S),1) for c in zip(*S)])
