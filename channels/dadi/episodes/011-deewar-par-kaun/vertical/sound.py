from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d):   # bansuri: soft start, breath, slow vibrato
    t=T(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v*(1-.02*np.exp(-14*t)))/sr
    n=ss.lfilter(*ss.butter(2,[f*.9/(sr/2),f*2.4/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.10*n)*np.clip(t/.09,0,1)*np.clip((d-t)/.16,0,1)*.4
def noise(d,lo,hi):
    return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def gust(d,lo=300,hi=1700):
    t=T(d);return noise(d,lo,hi)*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*1.1*t))
def boing(a=150,b=330,d=.4):
    t=T(d);return np.sin(2*np.pi*np.cumsum(a+b*t/d+30*np.sin(2*np.pi*16*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def matka(f=190):   # clay pot
    t=T(.35);return (np.sin(2*np.pi*(f*t+3*(1-np.exp(-40*t))))*np.exp(-13*t)+.35*np.sin(2*np.pi*f*2.7*t)*np.exp(-26*t))*np.minimum(1,t*900)
def tap(f=900):
    t=T(.06);return (noise(.06,f,f*3)+.6*np.sin(2*np.pi*f*t))*np.exp(-70*t)
def splash(d=.5):
    t=T(d);return noise(d,500,5200)*np.exp(-8*t)*np.minimum(1,t*90)
def drop(f=500):
    t=T(.16);return np.sin(2*np.pi*np.cumsum(f+f*1.6*(t/.16)**2)/sr)*np.exp(-16*t)*np.minimum(1,t*300)
def tota():   # the parrot
    t=T(.13);return (np.sin(2*np.pi*np.cumsum(1500+900*np.sin(np.pi*t/.13)+200*np.sin(2*np.pi*70*t))/sr)+.4*noise(.13,1800,5000))*np.sin(np.pi*t/.13)
def coin(f=2300):
    t=T(.4);return (np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.47*t)+.4*np.sin(2*np.pi*f*2.1*t))*np.exp(-15*t)*np.minimum(1,t*900)
def squeak(d=.25):   # finger on rubber
    t=T(d);return np.sin(2*np.pi*np.cumsum(700+500*(t/d)+60*np.sin(2*np.pi*31*t))/sr)*np.sin(np.pi*t/d)
def dhol(f=88):   # big drum
    t=T(.32);return np.sin(2*np.pi*(f*t+4*(1-np.exp(-34*t))))*np.exp(-9*t)*np.minimum(1,t*700)+.18*noise(.32,300,1400)*np.exp(-40*t)
def creak(d=.3):   # wooden doors
    t=T(d);return (np.sign(np.sin(2*np.pi*np.cumsum(70+60*t/d+14*np.sin(2*np.pi*9*t))/sr))*.3+.5*noise(d,200,900))*np.sin(np.pi*t/d)
def shank(d=1.1):   # conch, far away
    t=T(d);f=392*(1+.03*np.exp(-9*t))+3*np.sin(2*np.pi*5*t);p=2*np.pi*np.cumsum(f)/sr;return (np.sin(p)+.5*np.sin(2*p)+.3*np.sin(3*p))*np.clip(t/.15,0,1)*np.clip((d-t)/.3,0,1)*.4
def sizzle(d):   # pan on the fire
    t=T(d);return noise(d,3000,9000)*(.55+.45*ss.lfilter(*ss.butter(1,9/(sr/2)),rg.standard_normal(len(t)))*6).clip(.1,1.6)*np.clip(t*6,0,1)*np.clip((d-t)*8,0,1)
def ting(k=1.):   # small brass temple bell
    return bell(1174.66*k,2.2)+.4*bell(2349.3*k,2.2)
def dil():   # heart
    a=np.zeros(int(.5*sr));t=T(.2);b=np.sin(2*np.pi*(52*t+2*(1-np.exp(-30*t))))*np.exp(-16*t);a[:len(b)]+=b;k=int(.2*sr);a[k:k+len(b)]+=b*.6;return a
def jhilmil(d=.9):   # many small lamps catching fire
    o=np.zeros(int((d+.6)*sr))
    for i in range(16):
        b=bell([1174.66,1318.5,1479.98,1760,1975.5,2349.3][int(rg.integers(6))],.5)*(.4+.6*rg.random());p=int(d*(i/16+rg.random()*.05)*sr);o[p:p+len(b)]+=b[:len(o)-p]
    return o
def miau():
    d=.42;t=T(d);f=620+260*np.sin(np.pi*(t/d)**.8);p=2*np.pi*np.cumsum(f)/sr;return (np.sin(p)+.6*np.sin(2*p)+.35*np.sin(3*p)+.15*np.sin(4*p))*np.sin(np.pi*t/d)**.6*.4
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0]
    inn=lambda t,L:any(a<=t<b for a,b in L)
    room=[(0,C['om']),(s('b2')-.1,s('b3')-.1),(s('c1')-.1,C['lift'])];light=[(C['om'],s('b2')-.1),(s('b3')-.1,s('b4')-.1),(C['kshan']+.18,s('c1')-.1)];storm=[(s('b4')-.1,C['kshan']+.18)]
    happy=[(s('d1')-.1,s('e2')-.35)];soft=[(s('e2')-.35,end)]
    # drone, thinner before the quiet line
    t=0.;i=0
    while t<end:add(mu,t,string([146.83,220,293.66,220][i%4],3.4),.12 if inn(t,soft) and t<C['shrine'] else .4);t+=.96;i+=1
    P=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99];A=[0,2,4,5,4,3,2,3,4,2,1,2,0,1,2,0];beat=.24;t=0.;i=0
    while t<end-.9:
        if inn(t,light):
            if i%4==0:add(mu,t,flute(P[A[(i//4)%16]]*2,beat*4.2),.26)
            add(mu,t,pluck(P[[0,3,5,3][i%4]]*2,.34),.16)
            if i%8==0:add(mu,t,bell(293.66,3),.2)
        elif inn(t,storm):
            add(mu,t,dhol([66,92,66,80][i%4]),.5 if i%4==0 else .24)
            if i%4==0:add(mu,t,flute([293.66,311.13,349.23,311.13][(i//4)%4],beat*4),.2)
        elif inn(t,happy):
            add(mu,t,dhol(92 if i%4 in(0,3) else 140),.36 if i%4==0 else .18);add(mu,t,pluck(P[A[i%16]]*2,.26),.24)
            if i%2:add(mu,t,tap(1300),.08)
        elif inn(t,room):
            if i%8==0:add(mu,t,flute([293.66,349.23,311.13,293.66][(i//8)%4],beat*7),.15)
            if i%4==2:add(mu,t,pluck([293.66,311.13][(i//4)%2],.4),.13)
        elif t>C['shrine'] and i%2==0:
            add(mu,t,flute(P[[4,5,7,5][(i//2)%4]],beat*2.4),.22);add(mu,t,string(P[[0,3,5,3][(i//2)%4]],2),.22)
        t+=beat;i+=1
    # crickets of the winter night, only in the room
    k=.0
    while k<end:
        if inn(k,room+soft):
            for z in range(3):add(fx,k+z*.055,pluck(4300,.045),.022)
        k+=.62
    # hearts: while the thing stands there
    for a,b,d in ((0,s('a2')-.1,.62),(C['big'],s('c2')-.1,.5),(C['muh'],C['lift']-.15,.52)):
        k=a
        while k<b:add(fx,k,dil(),.7);k+=d
    # the bell that rings by itself
    for h in C['ting']:
        g=.2 if s('b3')<h<s('b4') or C['om']<h<s('b2')-.1 else .34;add(fx,h,ting(),g);add(fx,h,tap(2600),.12);add(fx,h-.12,whoosh(.16),.14)
    # 1 the wall
    add(fx,0,thud(),.9);add(fx,0,gust(1.2,90,420),.7);add(fx,C['eyes']-.05,whoosh(.5),.5);add(fx,C['eyes'],bell(73.4,1.6),.5)
    # 2 Dadi
    add(fx,s('a2')-.12,whoosh(.2),.25)
    for z in range(4):add(fx,C['grab']-.05+z*.08,tap(420),.35)
    add(fx,C['grab']+.28,thud(),.35);add(fx,s('b1')+.05,clap(),.12)
    # 3 lamps
    add(fx,C['om']-.05,gust(.7,300,2600),.5);add(fx,C['om'],jhilmil(1.),.26);add(fx,C['om'],bell(146.83,4),.5);add(fx,C['om']+.75,jhilmil(.5),.16)
    add(fx,C['jag']-.05,whoosh(.4),.3);add(fx,C['jag'],jhilmil(1.1),.24);add(fx,C['jag']+.2,shank(1.3),.17);add(fx,C['face'],bell(587.33,3),.26)
    a=s('b3')-.1;add(fx,a,jhilmil(1.),.22);add(fx,a+.3,gust(2.2,200,1200),.35)
    for j,f in enumerate([293.66,369.99,440,587.33,739.99,880]):add(fx,a+.35+j*.3,bell(f,2.2),.15)
    add(fx,a+1.75,jhilmil(.6),.24)
    # 4 trouble, and one moment
    a=s('b4')-.1;add(fx,a,thud(),.7);add(fx,a,gust(2.2,200,2200),.9);add(fx,a+.7,splash(.6),.4);add(fx,a+1.5,splash(.6),.45)
    add(fx,C['porter']-.05,thud(),.6);add(fx,C['porter'],gust(2.1,300,3000),.7)
    for j in range(4):add(fx,C['porter']+.15+j*.46,matka(90),.45)
    k=C['kshan']+.18;add(fx,k-.3,whoosh(.4),.5);add(fx,k,bell(293.66,3.4),.6);add(fx,k,jhilmil(.7),.4);add(fx,k,thud(),.4)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,k+.05+j*.07,bell(f,2.4),.18)
    # 5 it grows
    add(fx,s('c1')-.12,whoosh(.2),.25);b=C['big'];t=T(1.3);add(fx,b,np.sin(2*np.pi*np.cumsum(58+46*(t/1.3)**2)/sr)*np.sin(np.pi*t/1.3)**.7,.34);add(fx,b+.35,boing(300,760,.35),.16);add(fx,b+.1,creak(.5),.22)
    # 6 the lamp goes from hand to hand; walk; lift
    add(fx,s('c2')-.1,whoosh(.2),.2);add(fx,s('c2')+.4,bell(880,1.5),.2);add(fx,s('c2')+.72,bell(1108.7,1.5),.16);add(fx,C['muh']+.55,drop(240),.35)
    k=C['walk'];j=0
    while k<C['lift']-.1:add(fx,k,tap(300+40*(j%2)),.4);k+=.285;j+=1
    d=C['lift']-C['walk'];t=T(d);add(fx,C['walk'],(np.sin(2*np.pi*np.cumsum(70+80*(t/d)**2)/sr)+.5*np.sin(2*np.pi*np.cumsum(105+122*(t/d)**2)/sr))*(t/d)**1.4*(.8+.2*np.sin(2*np.pi*11*t)),.55)
    L=C['lift'];add(fx,L,whoosh(.35),.7);t=T(.5);add(fx,L+.08,np.sin(2*np.pi*np.cumsum(520*np.exp(-3.4*t))/sr)*np.sin(np.pi*t/.5),.3)
    for j,f in enumerate([587.33,739.99,880]):add(fx,L+.3+j*.06,bell(f,2),.14)
    # 7 Malai
    a=s('d1')-.1;add(fx,a,ting(),.36);add(fx,a,boing(200,620,.35),.34);add(fx,a+.02,clap(),.4);add(fx,a+.62,miau(),.3)
    add(fx,C['pair']-.05,whoosh(.18),.25);add(fx,C['pair']+.1,pluck(1174,.3),.25);add(fx,s('d2')-.1,whoosh(.2),.2);add(fx,C['bare'],bell(880,1.6),.16);add(fx,C['bare']+1.0,miau()*.8,.16)
    add(fx,s('e1')-.05,whoosh(.25),.4)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,s('e1')+.02+j*.05,pluck(f,.3),.26)
    # 8 the answer
    add(fx,s('e2')-.3,whoosh(.25),.14);add(fx,C['shrine'],bell(293.66,3),.42);add(fx,C['shrine']+.05,jhilmil(.7),.26)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['shrine']+.1+j*.09,bell(f,2.4),.17)
    add(fx,C['last'],ting(.75),.24);add(fx,C['last']+.35,miau()*.7,.14)
    # the voice always comes first
    e=np.clip(ss.lfilter(*ss.butter(1,5/(sr/2)),np.abs(m.v))/.09,0,1);m.fx*=1-.6*e
    fade=np.ones(len(fx));k=int(.2*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.2;m.mu*=1.5
