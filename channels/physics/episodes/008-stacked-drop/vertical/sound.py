from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:146.83*2**((PENT[k%5]+12*(k//5))/12)     # D major pentatonic
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def rub(f,d=.35):t=T(d);return np.sin(2*np.pi*(f*t+f*.02*(1-np.exp(-40*t))))*np.exp(-13*t)*np.minimum(1,t*400)     # soft rubber thump
def rise(a,b,d,g=1.):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*np.clip(t/d,0,1))**.6*g
def chirp():t=T(.5);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0.1)*np.exp(-5*t)*np.minimum(1,t*80)
N=[5,7,9,11,14]
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    i=0
    while i*3<E:mu(i*3,pad([73.4,98,61.7,110][i%4],4.),.24);mu(i*3,pad([146.8,146.8,123.5,164.8][i%4],4.),.09);mu(i*3,pad([220,246.9,185,277.2][i%4],4.),.05);i+=1
    for k in range(int(E*2)):
        t=k*.5
        if 2.7<t<8.2 or 15.6<=t<18.6 or 19.4<t<21.6:mu(t,kick(.3),.35 if k%2==0 else .16);mu(t+.25,hat(),.12)
    def ladder(t,n,dt=.045,g=.5):
        fx(t,rub(62),1.1);fx(t,thud(),.45)
        for k in range(n):fx(t+k*dt,kal(note(N[k]),1.4),g)
    fx(0,rise(1300,520,.42),.22);fx(0,kal(note(5),.6),.35);fx(0,whoosh(.4),.4)
    h=V['HIT'];ladder(h,5);fx(h+.1,whoosh(.9),1.2);fx(h+.15,rise(400,1700,1.1),.13)
    for k in range(6):fx(h+.42+k*.13,kal(note(12+k),.4),.16)          # floors go by
    fx(V['FZ'],kal(note(16),1.2),.35)
    fx(V['REW'],rise(1500,250,.5),.16);fx(V['REW'],whoosh(.5),.8)
    d=.4515-.08
    for v,n,pk in((V['ONE'],1,.81),(V['TWO'],2,2.91),(V['THREE'],3,8.17)):
        ladder(v+d,n,.06);p=v+d+(2*pk/9.81)**.5;fx(p-.05,pluck(note(9+n),.3),.45);fx(p+.02,kal(note(7+n)),.3)
        if n>1:fx(v+d+.05,whoosh(.3+.15*n),.35*n)
    fx(V['ONE']+d+.813,rub(70),.7);fx(V['ONE']+d+.813,kal(note(5),.6),.2)
    fx(V['TWO']-.06,whoosh(.2),.3);fx(V['THREE']-.06,whoosh(.2),.3)
    f=V['FLIP'];fx(f,rise(300,620,.3),.2);fx(f+.02,whoosh(.35),.5);g=V['GO']+.4515
    fx(g,rub(48,.5),1.5);fx(g,thud(),1.)
    for k in range(5):fx(g+.03+k*.07,rub(150-k*17,.16),.5)
    fx(g+.05,rise(330,190,.5),.12);fx(10.25,rub(98),.6);fx(10.25,rub(73,.5),.5)
    fx(g+.95,rub(58,.4),.9)
    for t in(10.55,10.75):fx(t,chirp(),.07)
    s=V['SLOW'];fx(s+.05,whoosh(.5),.5);fx(11.95,rise(420,75,.45),.3)
    for i in range(5):
        t=V['L0']+i*V['DL'];fx(t,rub(60+i*9,.5),.9);fx(t,kal(note(N[i]),1.8),.7);fx(t,kal(note(N[i]+5),1.2),.2);fx(t-.2,rise(120+i*60,240+i*120,.22),.10)
        for q in range(2):fx(t+.18+q*.18,pluck(note(N[i]),.08),.10)
    fx(V['APART']-.05,rise(180,900,.85),.16);fx(V['APART']+.3,whoosh(.8),1.1);fx(V['REAL']-.05,whoosh(1.2),.9)
    y=0;top=3.07;base=V['REAL']-(.56-.4515)
    for k in range(1,16):                                              # one note per floor, slower and slower
        import math
        u=(30.27-math.sqrt(max(0,30.27**2-2*9.81*(k*3-.7))))/9.81;t=base+u
        if t>V['REAL']+.05:fx(t,kal(note(6+k),.9),.32)
    fx(base+top,kal(note(20),2.),.3);fx(base+top,kal(note(15),2.),.35);fx(base+top+.08,kal(note(17),2.),.3)
    a=V['ASK'];fx(a+.1,pluck(note(7),.4),.4);fx(a+.55,kal(note(9)),.5);fx(a+.65,kal(note(12)),.4)
    t=T(.6);meow=np.sin(2*np.pi*np.cumsum(520+260*np.sin(np.pi*np.clip(t/.55,0,1))**.8)/sr);fx(a+1.5,(meow+.35*np.roll(meow,30)**3)*np.sin(np.pi*np.clip(t/.6,0,1))**.7,.2)
    fx(a+.5,whoosh(.7),.4);fx(a+2.1,whoosh(.6),.5)
    for k,q in enumerate((.5,.62,.75,.9,1.1,2.1,2.25,2.4,2.55)):fx(a+q,kal(note(15-k),.7),.2)
    fx(V['LIFT'],whoosh(.6),.5)
    for k in range(5):fx(V['LIFT']+.1+k*.09,kal(note(N[k]),.5),.22)
