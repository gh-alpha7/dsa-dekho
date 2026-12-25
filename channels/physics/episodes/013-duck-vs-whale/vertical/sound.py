from sound_kit import *
import math
PENT=[0,2,4,7,9]
note=lambda k:155.56*2**((PENT[k%5]+12*(k//5))/12)     # E flat major pentatonic
MAJ=[-1,0,2,4,5,7,9,11,12,14]
digit=lambda d:311.13*2**(MAJ[d]/12)                    # digit of pi -> step of the major scale (1 = first step)
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-15*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def glass(f,d=1.3):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*2.01*f*t+1)+.18*np.sin(2*np.pi*4.2*f*t)*np.exp(-12*t))*np.exp(-3.6*t)*np.minimum(1,t*250)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def horn(f,d):t=T(d);return np.tanh(1.6*sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,7)))*np.sin(np.pi*np.clip(t/d,0,1))**.5
def glide(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def squeak():t=T(.13);return np.sin(2*np.pi*np.cumsum(900+700*np.sin(np.pi*t/.13))/sr)*np.sin(np.pi*t/.13)
def roll(b,g):
    """soft roll, as loud as the bumps are dense"""
    n=np.array([q[1] for q in b['fr']],float);r=np.gradient(n)*30;r=r/r.max();k=int(len(n)/30*sr);t=np.arange(k)/sr;e=np.interp(t,np.arange(len(n))/30,r)
    return (.6*ss.lfilter(*ss.butter(2,[300/(sr/2),1500/(sr/2)],'band'),rg.standard_normal(k))*(.6+.4*np.sin(2*np.pi*26*t))+.35*np.sin(2*np.pi*np.cumsum(77.8+78*e)/sr))*e*g
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    b=E/72;D=[int(x) for x in C['PI']]
    for k in range(72):
        t=k*b;calm=V['F']-.1<t<V['F']+1.1
        if k%4==0:
            c=[0,3,1,4][(k//4)%4];mu(t,pad(note(c)/2,b*4.6),.20);mu(t,pad(note(c+2),b*4.6),.06)
        if not calm:
            mu(t,glass(digit(D[k]),1.),.17)
            mu(t,kick(.3),.36 if k%2==0 else 0);mu(t+b/2,hat(),.10)
            if k%4==2:mu(t,clap(),.08)
    B=C['bouts']
    def bumps(q,g):
        for i,(t,w) in enumerate(q['hits']):
            up=int(5*(1-abs(t-q['close'])/max(q['close']-q['start'],q['end']-q['close'])))
            fx(t,kal(note((7 if w else 9)+max(0,up)),.8),g);fx(t,pluck(note(12 if w else 14),.04),g*.5)
    bumps(B[0],.42);fx(V['A']-.03,squeak(),.35);fx(V['A']+.15,whoosh(.45),.7)
    fx(0,horn(58.3,1.1),.20);fx(.0,whoosh(.4),.5)
    for q in B[1:]:
        bumps(q,.5 if q['n']<2 else .36);fx(q['start']-.12,whoosh(.45),.7)
        fx(q['end']-.35,whoosh(.5),.4)
    for q,p in zip(B[1:],(V['C'],V['D'],V['E'],V['F']-.15)):fx(p+.02,thud(),.45);fx(p+.04,kal(note(10)),.3)
    for q in B[1:3]:pass
    fx(B[2]['start']+.35,glide(420,760,.09),.18);fx(B[2]['start']+.50,glide(420,700,.09),.16)       # little woof
    fx(B[3]['start']+.2,horn(98,.7),.12);fx(B[4]['start']+.1,horn(58.3,1.4),.22)
    fx(B[3]['start'],roll(B[3],.30),1.);fx(B[4]['start'],roll(B[4],.45),1.)
    for q in B[2:]:fx(q['close']-.02,squeak(),.25);fx(q['close']+.1,glide(320,620,.22),.14)
    t=B[3]['last'];fx(t,kick(.4),1.);fx(t,clap(),.35);fx(t+.03,squeak(),.4)
    fx(B[4]['close']+.5,whoosh(.5),.6)
    t=B[4]['close']+1.7
    for i,k in enumerate((10,12,14)):fx(t+i*.09,kal(note(k)),.35)
    # the dots drop: 3 . 1 4 1
    F=V['F'];fx(F,whoosh(.4),.5);fx(F+.4,pluck(note(6),.2),.4)
    for i in range(3):fx(F+1.15+.16*i+.2,kal(digit(D[i])*2),.5)
    for k,g in((5,.45),(7,.4),(9,.35),(12,.3)):fx(F+1.65,glass(note(k),1.9),g)
    fx(F+1.65,thud(),.6)
    # half circle: every line one tick, a step higher every fifth
    fx(V['G'],whoosh(.35),.5)
    for i,(t,w) in enumerate(C['H']['hits']):fx(t,kal(note(5+i//3),.7),.42);fx(t,pluck(1864,.03),.2)
    g=V['G2']
    for a,d,k in((.1,.55,5),(1.8,.35,7),(2.2,.35,9)):fx(g+a,glide(note(k),note(k+2),d),.18);fx(g+a+d,kal(note(k+5)),.42)
    fx(g+2.7,kal(note(17)),.4)
    fx(V['H']-.1,whoosh(.4),.7);fx(V['H']+.25,horn(51.9,1.8),.34);fx(V['H']+.6,pluck(note(8),.15),.3);fx(V['H']+1.0,glide(260,170,.14),.35);fx(V['H']+2.3,horn(51.9,.8),.2)
