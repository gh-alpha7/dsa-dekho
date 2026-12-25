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
def tok(f=620,d=.16):   # wood on wood
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-34*t)+.6*np.sin(2*np.pi*f*2.76*t)*np.exp(-60*t)+.35*noise(d,f,f*5)*np.exp(-120*t))*np.minimum(1,t*1500)
def dham(f=95):   # a big wooden doll falls over
    t=T(.5);return np.sin(2*np.pi*(f*t+3*(1-np.exp(-30*t))))*np.exp(-9*t)*np.minimum(1,t*800)+.5*np.pad(tok(260,.3),(0,len(t)-len(tok(260,.3))))
def katak(f=1500):   # a dry stick snaps
    t=T(.22);n=rg.standard_normal(len(t));x=ss.lfilter(*ss.butter(2,[900/(sr/2),9000/(sr/2)],'band'),n)*np.exp(-55*t);k=int(.018*sr);y=np.zeros(len(t));y[k:]=x[:-k]*.55
    return x+y+.7*np.sin(2*np.pi*f*t)*np.exp(-70*t)
def charr(d=.5,f=52):   # wood groans under strain
    t=T(d);p=np.cumsum(f+26*t/d+9*np.sin(2*np.pi*7*t))/sr;return ss.lfilter(*ss.butter(2,[260/(sr/2),1700/(sr/2)],'band'),((p%1)<.12).astype(float)-.12)*np.clip(t*12,0,1)*np.clip((d-t)*12,0,1)*2.2
def aagki(d):   # bonfire: low roar and crackles
    n=len(T(d));x=noise(d,90,520)*.5*(1+.3*np.sin(2*np.pi*.7*T(d)))
    for _ in range(int(d*9)):
        i=int(rg.random()*(n-900));c=noise(.016,1500,8000)*np.exp(-300*T(.016));x[i:i+len(c)]+=c[:n-i]*(1.5+3*rg.random())
    return x*np.clip(T(d)*8,0,1)*np.clip((d-T(d))*8,0,1)
def jhingur(d):   # crickets
    t=T(d);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t)>0)*(np.sin(2*np.pi*1.4*t)>.2)*np.clip(t*8,0,1)*np.clip((d-t)*8,0,1)
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0]
    fire=[(s('a2')-.12,C['pita']),(s('b2')-.12,s('b3')-.12),(s('c2')-.12,s('d1')-.12),(s('d2')-.12,s('e1')-.12),(s('e2')-.12,s('e3')-.12),(C['ghar'],end)]
    soft=[(C['dekha'],s('e3')-.12),(C['ghar'],end)];still=[(C['lo']+1.2,C['snap'][0]),(C['zor'][0],s('d2')-.12),(s('e1')-.12,C['dekha'])];fast=[(0,s('a2')-.12),(C['atka'],s('b2')-.12),(s('b3')-.12,s('c1')-.12),(s('e3')-.12,C['ghar'])]
    inn=lambda t,L:any(a<=t<b for a,b in L)
    t=0.;i=0
    while t<end:
        add(mu,t,string([130.81,196,261.63,196][i%4],3.2),.12 if inn(t,still) else .34);t+=.96;i+=1
    P=[261.63,293.66,329.63,392,440,523.25,587.33,659.26];A=[0,2,3,4,3,2,4,5,7,5,4,3,2,1,2,0];b=.2;t=0.;i=0
    while t<end-.8:
        f=P[A[i%16]]
        if inn(t,still):pass
        elif inn(t,soft):
            if i%4==0:add(mu,t,flute(P[A[(i//4*3)%16]]*(2 if i%16==8 else 1),b*4.2),.3)
            if i%2==0:add(mu,t,string(P[A[(i//2+3)%16]],1.6),.12)
        elif inn(t,fast):   # wooden xylophone and dholak
            add(mu,t,tok(f*2,.2),.34);add(mu,t,pluck(f*2,.2),.14)
            if i%4 in(0,3):add(mu,t,dhol(96),.42)
            if i%2:add(mu,t,tap(1300),.1)
        else:
            if i%2==0:add(mu,t,tok(f*2,.2),.2);add(mu,t,pluck(f,.3),.14)
            if i%8==0:add(mu,t,flute(P[A[(i//8*5)%16]]*2,b*6),.12)
            if i%4==0:add(mu,t,dhol(98),.16)
        t+=b;i+=1
    for a,z in fire:add(fx,a,aagki(z-a),.34);add(fx,a,jhingur(z-a),.012);add(fx,a-.1,whoosh(.2),.25)
    hit=lambda t,g=.5:(add(fx,t,dham(),g),add(fx,t+.02,tok(300,.3),g*.7))
    # 1 he loses
    add(fx,0,charr(1.0,46),.55);add(fx,.95,charr(1.15,62),.6);add(fx,0,dhol(70),.5);add(fx,0,tok(420,.3),.4)
    add(fx,C['gir'],boing(330,120,.45),.4);add(fx,C['gir'],whoosh(.4),.5);hit(C['gir']+.34,1.0)
    for j in range(3):add(fx,C['gir']+.45+j*.05,tok(500+130*j),.3)
    add(fx,C['gir']+.62,tok(1100,.3),.5);add(fx,C['gir']+.62,bell(1568,1.2),.24)
    # 2 the father
    add(fx,C['pita']-.05,whoosh(.2),.3)
    for z in(.29,.66):add(fx,C['pita']+z,gust(.16,300,1500),.7)
    add(fx,C['pita']+1.35,bell(2093,1),.22);add(fx,C['pita']+1.42,bell(2637,.8),.14)
    # 3 work and fight
    for j in range(2):add(fx,s('b1')+.35+j*.95,tap(330),.6);add(fx,s('b1')+.35+j*.95,matka(120),.2)
    add(fx,C['atka'],coin(1500),.45);add(fx,C['atka'],tok(700,.3),.5);add(fx,C['bhid']-.05,whoosh(.25),.6)
    k=C['bhid']
    while k<s('b2')-.2:add(fx,k,tok(260+rg.random()*800),.36);add(fx,k+.05,tap(400+rg.random()*900),.2);k+=.075+rg.random()*.05
    add(fx,C['chheen'],whoosh(.2),.55)
    add(fx,s('b3')-.1,charr(.85,70),.3);add(fx,C['phati'],squeak(.12),.15);add(fx,C['phati'],clap(),.7);add(fx,C['phati']+.03,boing(200,420,.3),.3)
    add(fx,C['khaat'],creak(.4),.4);add(fx,C['khaat']+.3,creak(.25),.35);add(fx,C['gira'],boing(420,150,.36),.4);hit(C['gira']+.36,.8)
    for j in range(8):add(fx,C['kisne']+.05+j*.21,tok([392,523,659,784][j%4]),.36)
    add(fx,C['naak'],tok(300,.3),.7);add(fx,C['naak'],dhol(80),.5)
    # 4 one by one
    add(fx,s('c1')+.13,whoosh(.22),.35);add(fx,s('c1')+.4,tok(600),.4)
    for j in range(4):add(fx,C['lo']+.08+j*.24,tok([392,440,523,659][j]*1.5),.42)
    add(fx,C['todo'],charr(.45,60),.3)
    for j,a in enumerate(C['tak']):
        add(fx,C['snap'][j],charr(.13,90),.35);add(fx,a,katak(1300+j*180),1.25);add(fx,a,dhol(110+j*14),.55);add(fx,a+.03,bell([1046.5,1174.66,1318.51,1568][j],.7),.2)
    add(fx,C['tut'],katak(1900),1.0);add(fx,C['kheench'],whoosh(.3),.6);add(fx,C['kheench']+.33,thud(),.3);add(fx,C['kheench']+.4,drop(500),.2)
    # 5 tied together
    for j in range(4):add(fx,s('d1')-.05+j*.17,tok([392,440,523,659][j]*1.2),.5)
    k=s('d1')+.65
    while k<C['kas']-.25:add(fx,k,whoosh(.12),.26);add(fx,k+.05,tap(1800),.1);k+=.14
    add(fx,C['kas']-.03,squeak(.2),.16);add(fx,C['kas'],clap(),.5);add(fx,C['kas'],tok(330,.3),.6)
    add(fx,C['thama']-.03,whoosh(.2),.3);add(fx,C['thama']+.3,dhol(70),.5)
    z=C['zor'];add(fx,z[0],charr(.42,55),.8);add(fx,z[0]+.42,boing(500,190,.3),.6);add(fx,z[0]+.45,tok(800,.2),.4)
    add(fx,z[1],whoosh(.2),.4);add(fx,z[1]+.2,boing(110,520,.45),.75);add(fx,z[1]+.2,tok(280,.3),.6)
    k=z[2]+.08
    while k<z[3]-.03:add(fx,k,tok(1500,.05),.55);k+=.0714
    add(fx,z[3],charr(.3,48),.9);add(fx,z[3]+.34,drop(900),.2);add(fx,C['dham']-.0,boing(300,110,.3),.35);hit(C['dham']+.22,1.15);add(fx,C['dham']+.4,tok(1100,.3),.5);add(fx,C['dham']+.4,bell(1568,1),.2)
    add(fx,s('d2')-.08,pluck(1174,.3),.3)
    # 6 what it means
    add(fx,s('e1')-.1,bell(392,3),.16)
    for j in range(3):add(fx,C['dekha']+.05+j*.12,tok(330-40*j),.12)
    for j in range(4):add(fx,C['saath']+.05+j*.27+.1,tok([262,330,392,523][j],.3),.5);add(fx,C['saath']+.15+j*.27,bell([523.25,659.26,783.99,1046.5][j],2.4),.2)
    for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(fx,C['saath']+1.35+j*.03,bell(f,2.6),.12)
    add(fx,C['chheenk']-.35,gust(.3,900,3000)*np.linspace(.2,1,len(gust(.3))),.25);add(fx,C['chheenk'],gust(.22,900,6000),.7);add(fx,C['chheenk'],drop(700),.2)
    # 7 they still fight
    for j in range(10):add(fx,s('e3')+j*.21,tok([392,523,330,659][j%4]),.24)
    for j in range(4):add(fx,s('e3')+.2+j*.48,tap(300),.3)
    for j in range(4):add(fx,C['ghar']+.1+j*.24,whoosh(.16),.2)
    for j,f in enumerate([523.25,659.26,783.99,1046.5,1318.51]):add(fx,C['andar']+.15+j*.08,bell(f,2.2),.16)
    fade=np.ones(len(fx));k=int(.16*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.2;m.mu*=1.5
