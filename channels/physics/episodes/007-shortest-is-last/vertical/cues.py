"""Real simulation: beads slide on stiff wires, gravity only, no friction, no air. Step 1/1920 s along the wire (velocity Verlet), no random numbers.
python3 cues.py = all numbers, with half and double the step, and against the exact formulas."""
from math import sin,cos,pi,sqrt,hypot,asin
from bisect import bisect_right
G=9.81;MOON=1.62;DT=1/1920;FPS=120
A=6.;W=pi*A;H=2*A                       # race: 12 m down, 18.85 m across; the cycloid ends flat at the finish
B=2.                                    # bowls: 4 m deep, 12.57 m wide
class Wire:
    def __init__(s,f,n=40000):
        P=[f(i/n) for i in range(n+1)];s.P=P;s.S=[0.]
        for p,q in zip(P,P[1:]):s.S.append(s.S[-1]+hypot(q[0]-p[0],q[1]-p[1]))
        s.L=s.S[-1]
    def at(s,x):
        """place (x, metres below the start) and slope dy/ds after x metres of wire"""
        x=max(0.,min(s.L,x));k=min(len(s.P)-2,max(0,bisect_right(s.S,x)-1));d=s.S[k+1]-s.S[k] or 1e-12;q=(x-s.S[k])/d;p,r=s.P[k],s.P[k+1]
        return p[0]+(r[0]-p[0])*q,p[1]+(r[1]-p[1])*q,(r[1]-p[1])/d
def arc(R=3.8):
    """straight down, a round corner, then flat"""
    a=H-R;b=pi/2*R;c=W-R;L=a+b+c
    def f(u):
        x=u*L
        if x<a:return 0.,x
        if x<a+b:t=(x-a)/R;return R-R*cos(t),a+R*sin(t)
        return R+x-a-b,H
    return f
RACE=dict(yellow=Wire(lambda u:(W*u,H*u)),
    coral=Wire(lambda u:(W*u,H*(1-(1-u)**2.0))),
    green=Wire(lambda u:(A*(pi*u-sin(pi*u)),A*(1-cos(pi*u)))),
    blue=Wire(arc()))
def slide(w,s0,T,g=G,dt=DT,stop=True):
    """bead let go at rest s0 metres along the wire: list of s every dt, and the moment it reaches the end"""
    s,v=s0,0.;a=g*w.at(s)[2];O=[s]
    for i in range(round(T/dt)):
        n=s+v*dt+.5*a*dt*dt;b=g*w.at(n)[2];v+=.5*(a+b)*dt
        if stop and n>=w.L:return O,(i+(w.L-s)/(n-s))*dt
        s,a=n,b;O.append(s)
    return O,None
# bowls as full valleys; distance is measured along the wire
CYC=Wire(lambda u:(B*(2*pi*u-sin(2*pi*u))-pi*B,B*(1-cos(2*pi*u))))
Rc=((pi*B)**2+(2*B)**2)/(4*B);TH=asin(pi*B/Rc)   # round bowl: same width, same depth
CIR=Wire(lambda u:(Rc*sin(-TH+2*TH*u),2*B-Rc+Rc*cos(-TH+2*TH*u)))
FR=[-1,-.55,-.2,.35,.8]                 # start: part of the way from the bottom to the rim (minus = left)
def bowl(w,T,dt=DT):
    """five beads; positions, and for every bead the moments it passes the bottom"""
    O=[];X=[]
    for f in FR:
        o,_=slide(w,w.L/2*(1+f),T,dt=dt,stop=False);O.append(o);m=w.L/2
        X.append([(i+(m-p)/(q-p))*dt for i,(p,q) in enumerate(zip(o,o[1:])) if (p-m)*(q-m)<0])
    return O,X
def cues(T):
    F=lambda w,o,k:[[round(c,3) for c in w.at(s)[:2]] for s in o[::k]]
    k=round(1/DT/FPS);R={}
    for n,w in RACE.items():o,t=slide(w,1e-9,4);m,tm=slide(w,1e-9,8,MOON);R[n]=dict(path=[[round(c,3) for c in w.at(w.L*i/160)[:2]] for i in range(161)],p=F(w,o,k),t=round(t,4),moon=F(w,m,k),L=round(w.L,2),lamps=[round(next(i for i,s in enumerate(o+[w.L]) if s>=w.L*j/8)*DT,4) for j in range(1,8)])
    z=sorted(R,key=lambda n:R[n]['t']);assert z==['green','coral','blue','yellow'],[(n,R[n]['t']) for n in z]
    assert min(R,key=lambda n:R[n]['L'])=='yellow'
    V={}
    for n,w in(('cyc',CYC),('cir',CIR)):o,x=bowl(w,8.2);V[n]=dict(path=[[round(c,3) for c in w.at(w.L*i/160)[:2]] for i in range(161)],p=[F(w,q,k) for q in o],x=[[round(t,4) for t in q] for q in x])
    q=pi*sqrt(B/G);assert all(abs(t-q*(1+2*i))<.002 for x in V['cyc']['x'] for i,t in enumerate(x))
    # video time
    v=0.;S={}
    def seg(n,d):
        nonlocal v;S[n]=[round(v,3),round(v+d,3)];v+=d
    seg('race',.55+R['yellow']['t']+1.25)            # gate opens after 0.55 s, real time
    seg('why',4.3)                                   # the same race again in slow motion, stopped half way
    seg('set',2.5);seg('drop',q*1.0+.62+1.75)        # five beads on the winning curve; last bit in slow motion, then a freeze
    seg('two',.95);seg('duel',1.27+.9+5.35-1.49)   # first arrival (1.27 to 1.49 s) takes 0.9 s
    seg('moon',4.0);seg('back',.55)
    # video time -> simulation time, straight pieces [from, to, simulation from, simulation to]
    r0,w0,d0,t0,u0,m0,b0=(S[n][0] for n in('race','why','drop','two','duel','moon','back'));ty=R['yellow']['t']
    M=dict(race=[[0,.55,0,0],[.55,.55+ty,0,ty]],why=[[w0,w0+.35,ty,0],[w0+.35,w0+4.0,0,R['green']['t']]],
        drop=[[d0,d0+q-.2,0,q-.2],[d0+q-.2,d0+q+.62,q-.2,q],[d0+q+.62,d0+q+1.07,q,q],[d0+q+1.07,t0,q,q+t0-d0-q-1.07],[t0,t0+.6,q+t0-d0-q-1.07,0]],
        duel=[[u0,u0+1.27,0,1.27],[u0+1.27,u0+2.17,1.27,1.49],[u0+2.17,m0,1.49,5.35]],moon=[[m0,m0+.55,0,0],[m0+.55,b0,0,b0-m0-.55],[b0,b0+.36,b0-m0-.55,0]])
    def vt(n,x):return next((round(a+(b-a)*(x-p)/(r-p),4) for a,b,p,r in M[n] if r>p and p<=x<=r),None)
    T['hits']=dict(drop=[vt('drop',q)],cyc=[vt('duel',q),vt('duel',3*q)],cir=[[vt('duel',x) for x in b if x<4.6] for b in V['cir']['x']])
    T.update(M=M,FR=FR,R=R,V=V,S=S,q=q,fps=FPS,W=W,H=H,B=B,gate=.55,end=round(v,3));return T
if __name__=='__main__':
    for dt in(DT,DT*2,DT/2):
        print('step 1/%d'%round(1/dt))
        for g,n in((G,'Earth'),(MOON,'Moon')):print('  race on',n,{k:round(slide(w,1e-9,9,g,dt)[1],3) for k,w in RACE.items()})
        for n,w in(('winning curve',CYC),('round bowl',CIR)):print('  ',n,'passes the bottom at',[[round(t,3) for t in x] for x in bowl(w,8.2,dt)[1]])
    print('lengths m',{k:round(w.L,2) for k,w in RACE.items()},' exact: straight',2*hypot(W,H)/sqrt(2*G*H),'cycloid',pi*sqrt(A/G),'bowl',pi*sqrt(B/G))
    i=round(1.2/DT);print('speed after 1.2 s',{k:round(sqrt(2*G*w.at(slide(w,1e-9,1.2)[0][-1])[1]),1) for k,w in RACE.items()},'way covered',{k:round(slide(w,1e-9,1.2)[0][-1]/w.L,2) for k,w in RACE.items()})
    c=cues({});print(c['S'],c['end'])
