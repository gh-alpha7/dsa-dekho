from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:220.*2**((PENT[k%5]+12*(k//5))/12)      # A major pentatonic
def kal(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-26*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-60*t))*np.minimum(1,t*700)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.25)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def bell(d=.8):
    t=T(d);trem=np.abs(np.sin(2*np.pi*13*t))**.5;x=sum(np.sin(2*np.pi*f*t)*g for f,g in((1175,1),(1568,.6),(2350,.35),(3140,.18)));return x*trem*np.minimum(1,t*200)*np.minimum(1,(d-t)*12)
def squeak(a=420,b=760,d=.42):
    t=T(d);f=a+(b-a)*np.sin(np.pi*t/d)**2+22*np.sin(2*np.pi*31*t);p=2*np.pi*np.cumsum(f)/sr;return np.tanh(1.6*np.sin(p)+.5*np.sin(2*p))*np.sin(np.pi*t/d)**.6
def blub(f=300):t=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+1.6*t/.09))/sr)*np.sin(np.pi*t/.09)
def cork():t=T(.13);return np.sin(2*np.pi*np.cumsum(240+900*np.exp(-t*60))/sr)*np.exp(-26*t)
def breath(d):t=T(d);n=ss.lfilter(*ss.butter(2,[350/(sr/2),1900/(sr/2)],'band'),rg.standard_normal(len(t)));return n*np.minimum(1,t*8)*(1-t/d)**.7
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,max(0,t),a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    s1,B,ring,s2,SEA,Q=(V[k] for k in('stuck1','B','ring','stuck2','SEA','Q'))
    # a light plucked groove; it stops when he is stuck, before the alarm and in the sea
    n=60;b=E/n;ch=[0,3,1,4]
    for k in range(n):
        t=k*b;c=ch[(k//8)%4]
        if s1-.05<t<B-.05 or ring-.42<t<ring+.7 or s2-.05<t<Q:continue
        if k%2==0:mu(t,kick(.26),.30);mu(t,pluck(note(c)/2,.24),.30)
        else:mu(t,pluck(note(c+2)/1,.15),.15)
        mu(t+b/2,hat(),.07)
        if k%8==0:mu(t,pad(note(c)/2,b*8.4),.34 if t>Q else .16)
    # one kalimba note per bump; the ladder climbs with every bump he could not calm down from
    last=-1
    def bumps(H,base,step,g):
        nonlocal last
        for i,h in enumerate(H):
            if h[0]-last<.075 and h is not H[-1]:continue
            last=h[0];fx(h[0],kal(note(base+int(i*step))),g);fx(h[0],thud(),.10)
    bumps(C['h1'],2,.8,.62)
    for h in C['h2']:
        fx(h[0],kal(note(2)),.6);fx(h[0],thud(),.10);u=h[0]+.5
        if u<ring-.05:fx(u,kal(note(7),.8),.26);fx(u+.06,blub(420),.16)
    bumps(C['h3'],3,1,.62)
    for t in(s1,s2):fx(t+.03,squeak(),.17);fx(t+.62,squeak(520,640,.22),.08);fx(t,thud(),.5)
    fx(B+.03,whoosh(.45),.4)
    for i in range(16):fx(ring-2.2+i*.12,pluck(note(9)*2,.03),.05+.012*i)          # the clock trembles
    fx(ring-.3,kal(note(0)/2,.3),.35);fx(ring,bell(),.17);fx(ring,thud(),.5)
    fx(SEA-.42,cork(),.85);fx(SEA-.36,whoosh(.8),.5)
    for i in range(12):fx(SEA-.3+i*.06,blub(260+45*(i*5%7)),.16)
    mu(SEA-.1,pad(note(0),3.6),.30);mu(SEA-.1,pad(note(2),3.6),.17);mu(SEA+.4,pad(note(4)/2,3.0),.22)
    fx(SEA+.35,breath(2.5),.20)
    for i in range(13):fx(SEA+.5+i*.18,blub(330+60*(i*4%5)),.10);
    for i in range(5):fx(SEA+.35+i*.5,kal(note(10-2*i)),.36)
    for i,k in enumerate((4,7,9)):fx(SEA+2.85+i*.07,kal(note(k)),.34)
    fx(Q-.35,whoosh(.7),.45)
    for H,k,g in((C['hy'],9,.55),(C['hb'],5,.42),(C['hc'],1,.5)):
        for h in H:fx(h[0],kal(note(k),.9),g);fx(h[0],thud(),.08)
    fx(E-.55,whoosh(.5),.45)
