from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:196.*2**((PENT[k%5]+12*(k//5))/12)      # G major pentatonic
def kal(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-26*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-60*t))*np.minimum(1,t*700)
def bell(f,d=1.6):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-e*t) for r,g,e in((1,1,2.6),(2,.4,4),(3.01,.18,7),(4.2,.08,11)))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.2)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def slide(d):t=T(d);n=ss.lfilter(*ss.butter(2,[260/(sr/2),1500/(sr/2)],'band'),rg.standard_normal(len(t)));return n*np.sin(np.pi*t/d)**1.3
def wood(k=1.):t=T(.2);return (np.sin(2*np.pi*(150*k*t+3*(1-np.exp(-40*t))))+.4*np.sin(2*np.pi*410*k*t)*np.exp(-30*t))*np.exp(-26*t)*np.minimum(1,t*900)
def mrow():t=T(.42);f=430+230*np.sin(np.pi*t/.42)**1.2-90*t/.42;p=2*np.pi*np.cumsum(f)/sr;return (np.sin(p)+.45*np.sin(2*p)+.2*np.sin(3*p))*np.sin(np.pi*t/.42)**.8
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t%E,a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    B,over,c,D,full,Q,P,o2,W=(V[k] for k in('B','over','C','D','full','Q','P','over2','W'));pu=V['push']
    # tiptoe groove; it holds its breath when a pile is about to fall or has just not fallen
    n=round(E/.225/8)*8;b=E/n;ch=[0,3,1,2]
    for k in range(n):
        t=k*b;h=ch[(k//8)%4]
        if V['past']<t<V['past']+.8 or over-.1<t<over+1.6 or P-.1<t<W:continue
        soft=.6 if Q<t<P else 1
        if k%2==0:mu(t,pluck(note(h)/2,.26),.42*soft)
        if k%4==0:mu(t,kick(.26),.34*soft)
        if k%4==3:mu(t,pluck(note(h+2+k%3),.14),.17*soft)
        mu(t+b/2,hat(),.05*soft)
        if k%16==0:mu(t,pad(note(h)/2,b*16.5),.15)
    # pushes
    for t,d in((-C['PRE'],1.3),(B+1.0,1.0),(P,.6)):
        if t<0:m.add(m.fx,0,slide(1.2)[int(.3*sr):],.55);m.add(m.fx,E+t,slide(1.2)[:int(.4*sr)],.55)
        else:fx(t,slide(d),.6)
    for j,t in enumerate(pu):fx(t,slide([.8,.62,.55,.5,.5][j]),.55);fx(t+.32,kal(note(5+j)),.55)
    fx(V['past'],bell(note(12)),.40);fx(V['past'],kal(note(7)),.45)
    fx(2.15,mrow(),.10)
    fx(pu[4]+.42,bell(note(12)),.36)
    for t in(B,c,D):fx(t-.16,whoosh(.34),.30)
    fx(over,kal(note(0),.8),.6);fx(over+.12,kal(note(0)/2,.9),.5)
    # building up: at most 12 notes a second
    last=-1;L=[]
    for i in range(36):
        t=D+.25+(full-D-.4)*(i/35)**(1/1.35)
        if t-last>=.085:L.append((t,i));last=t
    for t,i in L:fx(t,kal(note(3+int(i*.34)),.4),.36);fx(t,wood(1.3),.16)
    fx(full,bell(note(10)),.36)
    for i in(0,1):fx(full+.75+i*.35,kal(note(7+2*i)),.5)
    fx(Q-.1,whoosh(.5),.35)
    for i in range(4):fx(P-.5-4+i+.0,kal(note(8-i),.5),.42);fx(P-4.0+i,wood(1.8),.14)
    fx(P-.5,whoosh(.4),.30)
    fx(o2,kal(note(0),.8),.6);fx(o2+.12,kal(note(0)/2,.9),.5)
    fall=T(1.7);f=note(9)*2**(-1.6*(fall/1.7)**2);m.add(m.fx,o2+.25,np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*fall/1.7)**.8,.10)      # the long fall
    # crashes, on the real knocks, thinned out
    for F,g in((C['B'],.62),(C['D'],.55)):
        last=-1;i=0
        for h in sorted(F['hits']):
            if h[0]>E-.05 or h[0]-last<.085:continue
            last=h[0];s=min(1,h[3]/12);fx(h[0],wood(.7+.12*(i%4)),g*(.35+.65*s));fx(h[0],kal(note([9,7,5,8,4,6,3,5,2][i%9]),.5),g*.7*(.4+.6*s))
            if i==0:fx(h[0],thud(),.75)
            i+=1
    # the fan of 40 books comes to rest: a long soft rattle of pages, then a pleased little meow
    k=min(h[0] for h in C['D']['hits'] if h[3]>4);fx(k,slide(1.0)[int(.35*sr):],.7);fx(k,wood(.55),.9);fx(k+.02,kal(note(0)/2,1.),.6)
    mu(k,pad(note(0),1.6),.35);fx(k+.72,mrow(),.13);fx(k+1.0,kal(note(9),.7),.4)
    fx(W-.05,whoosh(.6),.55)
