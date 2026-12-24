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
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0]
    ktch=[(s('a2')-.12,C['feet']),(s('a3')-.12,s('a4')-.12),(s('b2')-.12,s('b3')-.12),(s('d2')-.12,end)]
    fast=[(0,s('a2')-.12),(C['hide'],C['eat'])];soft=[(C['meet'],s('b1')),(C['eat'],C['stare']),(C['near']-.3,end)]
    inn=lambda t,L:any(a<=t<b for a,b in L);still=[(C['want'],C['land']-.05)]
    t=0.;i=0   # drone
    while t<end:add(mu,t,string([146.83,220,293.66,220][i%4],3.4),.15 if inn(t,still) else .4);t+=.96;i+=1
    P=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99];A=[0,2,3,4,5,4,3,2,1,2,4,3,2,1,0,2];beat=.22;t=0.;i=0
    while t<end-.9:
        if not inn(t,still):
            if inn(t,soft):
                if i%4==0:add(mu,t,flute(P[A[(i//4)%16]]*(2 if i%16==8 else 1),beat*4.1),.3);add(mu,t,string(P[A[(i//4+3)%16]],1.8),.2)
            elif inn(t,fast):
                add(mu,t,dhol(92 if i%4 in(0,3) else 140),.55 if i%4==0 else .26);add(mu,t,pluck(P[A[i%16]]*2,.24),.22)
                if i%2:add(mu,t,tap(1300),.1)
            elif inn(t,ktch):
                if i%4==0:add(mu,t,flute(P[A[(i//4*3)%16]]*2,beat*3.8),.14)
                if i%4==2:add(mu,t,matka(130),.2)
                if i%2==0:add(mu,t,pluck(P[A[(i//2)%16]],.3),.12)
            else:
                if i%4 in(0,3):add(mu,t,dhol(98),.24)
                if i%2==0:add(mu,t,pluck(P[A[(i//2)%16]]*2,.34),.2);add(mu,t+.11,pluck(P[A[(i//2)%16]]*2,.2),.07)
        t+=beat;i+=1
    for a,b in ktch:add(fx,a,sizzle(b-a),.035)
    door=lambda t,g=.4:(add(fx,t,creak(.3),g*.5),add(fx,t-.02,thud(),g),add(fx,t+.05,bell(880,.9),g*.2))
    # 1 he runs
    add(fx,0,thud(),.9);add(fx,0,creak(.4),.3);add(fx,.02,shank(1.2),.24);add(fx,0,bell(587.33,2),.3)
    k=.05
    while k<s('a2')-.2:add(fx,k,bell(2349 if int(k*8)%2 else 2093,.18),.09);add(fx,k,tap(420),.34);k+=.2244
    add(fx,.55,bell(1318,.9),.2);add(fx,.62,matka(210),.35)
    for z in range(3):add(fx,.75+z*.12,drop(300+90*z),.16)
    add(fx,C['side']-.06,whoosh(.3),.55)
    for z in range(5):add(fx,C['side']+.12+z*.25,whoosh(.16),.28)
    # 2 who is it
    for a in(s('a2'),s('a3'),s('b2'),s('d2'),s('e1')):add(fx,a-.14,whoosh(.2),.3)
    add(fx,C['a2'][0]+.35,tap(700),.3);add(fx,C['a2'][0]+.92,tap(760),.3)
    add(fx,C['feet']-.05,whoosh(.25),.3);add(fx,C['feet']+.45,tap(330),.7);add(fx,C['feet']+.95,thud(),.35);add(fx,C['feet']+.95,matka(105),.3)
    add(fx,C['gate']-.03,dhol(66),.7);add(fx,C['gate'],bell(220,2),.25)
    # 3 the hug
    add(fx,s('a4')-.12,whoosh(.4),.4);add(fx,C['meet'],thud(),.7)
    for j,f in enumerate([587.33,739.99,880,1174.66,1479.98]):add(fx,C['meet']+.03+j*.07,bell(f,2.6),.18)
    add(fx,C['face'],bell(1174.66,2),.12);add(fx,C['face']+.5,drop(700),.14)
    # 4 the grain, the bundle
    door(C['grain']);add(fx,C['grain']+.1,matka(170),.35);add(fx,C['grain']+.62,bell(2093,.7),.3);add(fx,C['grain']+.9,bell(2093,.4),.13);add(fx,C['grain']+1.18,bell(1174,1.4),.12)
    door(C['knot'])
    k=C['knot']+.22
    while k<C['knot']+.9:add(fx,k,tap(2200),.13);k+=.055
    add(fx,C['tie']-.02,squeak(.18),.1);add(fx,C['tie']+.04,clap(),.35);add(fx,C['tie']+.45,tap(500),.4)
    add(fx,s('b2')+.12,bell(1568,.6),.13);add(fx,C['tap'],bell(1244,1.0),.42);add(fx,C['tap'],clap(),.6);add(fx,C['tap'],matka(150),.4)
    # 5 hide and snatch
    door(s('b3')-.12);add(fx,C['hide']-.04,whoosh(.18),.25)
    add(fx,C['h1'],boing(180,330,.3),.34);add(fx,C['h2'],boing(330,170,.3),.34);add(fx,C['h2']+.5,pluck(880,.2),.3)
    add(fx,C['snatch']-.05,whoosh(.24),.8);add(fx,C['snatch']+.05,boing(200,640,.4),.38);add(fx,C['snatch']+.02,clap(),.6)
    add(fx,C['khul']-.03,whoosh(.2),.3);add(fx,C['phoot'],thud(),.6)
    for j in range(16):add(fx,C['phoot']+.03+j*.045,tap(1500+rg.random()*1500),.13)
    for j,f in enumerate([880,1108.73,1318.51,1760]):add(fx,C['phoot']+j*.05,bell(f,1.4),.13)
    add(fx,C['phoot']+.62,gust(.2,300,1500),.4)
    add(fx,C['eat'],bell(440,3),.25)
    for z in range(4):add(fx,C['eat']+.5+z*.21,tap(900),.16)
    for j,f in enumerate([587.33,880,1174.66]):add(fx,C['eat']+.75+j*.12,bell(f,2.6),.14)
    # 6 the way home, the palace
    door(s('d1')-.12,.3);add(fx,s('d1'),gust(2.2,120,700),.4)
    k=s('d1')
    while k<C['stare']-.1:add(fx,k,tap(260),.2);k+=.48
    for j,f in enumerate([1174.66,1479.98,1760]):add(fx,C['stare']+.35+j*.08,bell(f,2),.12)
    door(C['grow']);b=C['bada']-.35
    add(fx,b,gust(.5,200,2000),.7)
    for j in range(7):add(fx,b+.1+j*.2,dhol(80+j*9),.6);add(fx,b+.12+j*.2,creak(.16),.14);add(fx,b+.14+j*.2,bell(P[j]*2,1.9),.2)
    add(fx,b+1.45,shank(.9),.22)
    # 7 nobody asks
    for j in range(4):add(fx,s('d2')-.1+j*.42,pluck(880+110*j,.15),.2)
    add(fx,C['smile'],bell(587.33,2.2),.14);add(fx,C['smile']+.12,tap(300),.2);add(fx,C['smile']+.38,tap(300),.2)
    add(fx,C['want']+.1,matka(84),.4);add(fx,C['want']+.2,matka(70),.3);add(fx,C['aah'],flute(440,.4)*np.linspace(1,.6,len(T(.4))),.2);add(fx,C['aah']+.5,boing(300,130,.4),.2)
    add(fx,C['plate'],whoosh(.3),.5);add(fx,C['land'],bell(1396.91,1.2),.35);add(fx,C['land'],matka(180),.4)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['lift']+j*.08,bell(f,2),.16)
    add(fx,s('e1')+.02,pluck(1174,.3),.4);add(fx,C['point'],pluck(880,.25),.3);add(fx,C['point']+.72,pluck(1174,.25),.3)
    add(fx,s('e2')-.3,whoosh(.25),.2);add(fx,C['near'],bell(440,3),.16)
    add(fx,C['bite'],tap(900),.4)
    for j,f in enumerate([587.33,739.99,880,1174.66,1479.98]):add(fx,C['bite']+.2+j*.06,bell(f,1.8),.17)
    fade=np.ones(len(fx));k=int(.14*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.25;m.mu*=1.5
