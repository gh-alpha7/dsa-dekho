from sound_kit import *
import math
PENT=[0,2,4,7,9]
note=lambda k:196.*2**((PENT[k%5]+12*(k//5))/12)      # G major pentatonic
def mar(f,d=.7):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-6*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-22*t)+.12*np.sin(2*np.pi*9.2*f*t)*np.exp(-50*t))*np.minimum(1,t*600)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def glide(a,b,d,p=.6):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*np.clip(t/d,0,1))**p
def cork():t=T(.12);return np.sin(2*np.pi*np.cumsum(260+900*np.exp(-t*60))/sr)*np.exp(-28*t)
def squash():t=T(.3);n=ss.lfilter(*ss.butter(2,[250/(sr/2),2200/(sr/2)],'band'),rg.standard_normal(len(t)));return n*np.exp(-14*t)*(.6+.4*np.sin(2*np.pi*34*t))
def bleat(f=430,d=.5):t=T(d);v=1+.045*np.sign(np.sin(2*np.pi*11*t))*np.minimum(1,t*8);p=2*np.pi*np.cumsum(f*v*(1.08-.2*t/d))/sr;x=sum(np.sin(k*p)/k**.8*g for k,g in((1,.6),(2,1),(3,.9),(4,.5),(5,.3)));return np.tanh(x)*np.sin(np.pi*np.clip(t/d,0,1))**.5*(.75+.25*np.sin(2*np.pi*11*t))
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];S=C['shots'];fx=lambda t,a,g:m.add(m.fx,max(0,t),a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    over=lambda k:S[k]['s']+(len(S[k]['fr'])-1)/30
    b=E/72;far=lambda t:S['F']['s']+.6<t<V['F2']-.2 or S['G']['s']+.6<t<V['H']-.9
    ch=[0,3,1,4]
    for k in range(72):
        t=k*b;c=ch[(k//4)%4];quiet=far(t)
        if k%4==0:mu(t,pad(note(c)/2,b*4.5),.20);mu(t,pad(note(c+2)/2,b*4.5),.08)
        if quiet:continue
        if k%2==0:mu(t,kick(.28),.34);mu(t,pluck(note(c)/2,.22),.30)
        else:mu(t,pluck(note(c+2),.14),.16);mu(t,pluck(note(c+4),.12),.12)
        mu(t+b/2,hat(),.09)
        if k%4==2:mu(t,clap(),.08)
    # shots
    for k in 'BCDEFGH':
        s=S[k]['s'];fx(s,cork(),.8);fx(s,thud(),.55 if k in 'FG' else .4);fx(s+.02,whoosh(.35),.45)
    fx(0,whoosh(.45),.7);fx(0,glide(900,420,.45),.12)
    # every quarter of a lap one marimba note
    def quarters(k,g,base):
        fr=S[k]['fr'];n=1
        for i,q in enumerate(fr):
            while q[0]>=n*45:
                if n%2==0 or k in 'BCD':fx(S[k]['s']+i/30,mar(note(base+(n%8 if k in 'BCD' else n//2%4*1)+(n//8)*2)),g)
                n+=1
    quarters('B',.4,7);quarters('C',.4,7);quarters('D',.4,7);quarters('E',.36,8);quarters('S',.3,13);quarters('H',.3,9)
    for i,t in enumerate(C['laps']):fx(t-.12,whoosh(.3),.6);fx(t,mar(note(11+i*2)),.5)
    # splash, crab
    t=over('B');fx(t,squash(),.35);fx(t,glide(700,240,.2),.25)
    t=over('C');fx(t,squash(),.6);fx(t,mar(note(5)),.6);fx(t+.12,glide(900,1500,.12),.16);fx(t+.3,glide(900,1300,.1),.12)
    # bonk
    for t,g in((V['A'],1.),(V['D2'],1.),(V['F2'],1.15)):
        fx(t,mar(note(5),.5),.9*g);fx(t,pluck(note(2),.08),.5*g);fx(t,squash(),.7*g);fx(t,kick(.3),.6*g);fx(t+.10,bleat(),.17*g)
    fx(V['A']+.95,glide(420,620,.2),.14)                                       # huh?
    fx(V['D2']+.45,bleat(330,.42),.11);fx(V['D2']+.78,mar(note(8)),.35);fx(V['D2']+.92,mar(note(6)),.35)
    fx(V['E']+.65,glide(700,260,.25),.2)                                       # folds flat
    for i in range(8):fx(V['S']+i*.045,mar(note(12+i),.4),.18)
    for t in np.arange(C['laps'][0]+.3,V['F'],.12):fx(float(t),pluck(110,.04),.14)     # the barrel trembles
    for v in (V['F'],V['G']):fx(v+.05,glide(300,900,.35),.2);fx(v+.42,thud(),.5)
    # far away: glassy tick every two hours, then the whistle of the fall
    fr=S['F']['fr'];n=2
    for i,q in enumerate(fr):
        while q[2]/3600>=n:fx(S['F']['s']+i/30,mar(note(12+(n//2)%5),.5),.22);n+=2
    fx(S['F']['s']+.5,whoosh(.6),.6);fx(V['F2']-1.5,glide(500,2100,1.5,.9),.16);fx(V['F2']-.5,whoosh(.5),.8)
    for i in range(4):fx(V['F2']+.45+i*.17,mar(note(15+(i%2)*2),.4),.16)
    fx(S['G']['s']+.5,whoosh(.6),.6);fx(S['G']['s']+.5,glide(900,260,1.8,.8),.10)
    for i in range(8):fx(S['G']['s']+.85+i*.14,pluck(note(5+i%2),.07),.22)
    for i,k in enumerate((10,11,12,14,12,15)):fx(S['G']['s']+2.0+i*.11,mar(note(k)),.34)
    # question
    fx(V['H']-.1,whoosh(.4),.5)
    for i,a in enumerate((.9,1.4,1.9)):fx(V['H']+a,mar(note((7,9,12)[i])),.5);fx(V['H']+a,cork(),.35)
    fx(V['H']+1.1,glide(900,1400,.1),.12);fx(V['H']+2.2,glide(170,120,.7),.16)
