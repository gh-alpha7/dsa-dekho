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
def squeak(d=.25):   # finger on rubber
    t=T(d);return np.sin(2*np.pi*np.cumsum(700+500*(t/d)+60*np.sin(2*np.pi*31*t))/sr)*np.sin(np.pi*t/d)
def veena(f,d=1.6):   # plucked, with a small bend at the start
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.03*np.exp(-22*t)+.004*np.sin(2*np.pi*5*t)))/sr;return sum(np.sin(n*p+n)*np.exp(-(1.6+.7*n)*t)/n**.8 for n in range(1,8))*np.minimum(1,t*500)*.34
def mridang(lo=True):
    t=T(.32);f=82 if lo else 235;return (np.sin(2*np.pi*(f*t+(5 if lo else 1.2)*(1-np.exp(-32*t))))*np.exp(-(10 if lo else 17)*t)+(.1 if lo else .5)*np.sin(2*np.pi*f*2.76*t)*np.exp(-34*t))*np.minimum(1,t*900)
def lehar(d):   # sea
    t=T(d);return noise(d,160,1300)*(.45+.55*np.sin(2*np.pi*.33*t-1.2)**2)
def baarish(d):
    x=noise(d,900,7000)*.55+noise(d,250,900)*.4;return x*(.85+.15*np.sin(2*np.pi*.4*T(d)))
def khik(f=300):   # one "ha" of a laughing vaanar, no words
    t=T(.13);p=2*np.pi*np.cumsum(f*(1.25-.5*t/.13))/sr;x=np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p)+.35*noise(.13,600,2400);return x*np.sin(np.pi*t/.13)**.7*.5
def saras(d,lo=2600,hi=8000):   # sand
    t=T(d);return noise(d,lo,hi)*np.sin(np.pi*t/d)**.6*(.75+.25*rg.standard_normal(len(t)).clip(-1,1))
def chirp(f=3300):
    t=T(.07);return np.sin(2*np.pi*np.cumsum(f+1100*np.sin(np.pi*t/.07))/sr)*np.sin(np.pi*t/.07)
def ting(f=1244.5):   # drop in a brass bowl
    t=T(1.8);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,3),(2.71,.6,5),(5.1,.3,9)))*np.minimum(1,t*900)*.5
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*2.2)*2.0
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];pre=.12
    ghar=[(0,C['cloth']),(s('b3')-pre,s('b4')-pre),(s('c2')-pre,s('c3')-pre),(C['asli'],end)]
    kap=[(C['cloth'],s('b3')-pre),(s('b4')-pre,s('c2')-pre),(s('c3')-pre,C['asli'])]
    def bed(a,b,f,g):
        x=f(b-a+.3);k=int(.15*sr);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);add(fx,a,x,g)
    for a,b in ghar:bed(a,b,baarish,.075)
    for a,b in kap:bed(a,b,lehar,.05 if a>C['haath']-8 and a>s('c2') else .13)
    chup=[(C['tup2']-.3,C['tup2']+.35),(C['daraar'],C['haath']+.2)];hush=lambda t:any(a<t<b for a,b in chup)
    dheere=lambda t:C['haath']-.1<t<C['asli'];kapda=lambda t:any(a<=t<b for a,b in kap)
    t=0.;i=0
    while t<end:
        add(mu,t,string([146.83,220,293.66,220][i%4],3.4),.16 if hush(t) else .36);t+=.96;i+=1
    P=[293.66,311.13,369.99,440,466.16,554.37,587.33,622.25,739.99];A=[0,2,3,4,3,2,1,0,2,3,5,6,5,4,3,2];beat=.22;t=0.;i=0   # a warm southern scale for the cloth of Andhra
    B=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99]
    while t<end-1.0:
        if not hush(t):
            if dheere(t):
                if i%4==0:add(mu,t,flute(B[[3,4,5,4,3,2,3,5][(i//4)%8]],beat*4.2),.26)
                if i%8==4:add(mu,t,veena(B[[0,2,3][(i//8)%3]],2),.2)
            elif kapda(t):
                if i%8 in(0,3,6):add(mu,t,mridang(True),.55)
                if i%8 in(2,4,5,7):add(mu,t,mridang(False),.2)
                if i%2==0:add(mu,t,veena(P[A[(i//2)%16]],.9),.34)
            else:
                if i%2==0:add(mu,t,pluck(B[[0,3,5,4,2,3,1,2][(i//2)%8]]*2,.4),.16)
                if i%4==0:add(mu,t,matka(130),.18)
                if i%16==8:add(mu,t,flute(B[[5,4][(i//16)%2]],beat*6),.12)
        t+=beat;i+=1
    # 1 the back, the shake, three fingers
    add(fx,0,bell(587.33,2),.3);add(fx,0,thud(),.6);k=C['shake']
    for j in range(9):add(fx,k+j*.055,splash(.16),.34*(1-j*.07))
    add(fx,k-.03,whoosh(.5),.5)
    for j in range(6):add(fx,k+.2+j*.07,drop(500+90*(j%3)),.12)
    add(fx,C['teen']-.05,whoosh(.2),.35)
    for j in range(3):add(fx,C['teen']+.44+j*.13,bell([880,1108.73,1318.5][j],1.4),.2)
    for a in(s('a2'),s('b3'),s('c2'),C['soch']+.1):add(fx,a-.16,whoosh(.2),.25)
    tup=lambda t,g=.5:(add(fx,t,drop(430),g),add(fx,t+.01,tap(700),g*.5))
    tup(C['tup1'],.6)
    # 2 the cloth
    c=C['cloth'];add(fx,c,gust(.5,300,2600),.9);add(fx,c+.38,thud(),.9);add(fx,c+.4,bell(293.66,3),.3);add(fx,c+.6,splash(.7),.2)
    def steps(a,b,g,w=.449):
        k=a
        while k<b-.1:add(fx,k,thud(),g);add(fx,k,matka(70),g*.6);k+=w
    steps(s('b1')-.05,C['gira'],.75)
    g=C['gira'];add(fx,g,boing(500,160,.32),.2);add(fx,g+.32,thud(),1.3);add(fx,g+.32,splash(1.1),.95);add(fx,g+.36,gust(.8,90,500),.8)
    for j in range(7):add(fx,g+.6+j*.06,drop(300+70*(j%4)),.14)
    d=C['dive'];add(fx,d,whoosh(.9),.5)
    for j in range(2):add(fx,d+1.25+j*.13,chirp(),.16)
    k=C['loti']
    while k<C['daud']-.1:add(fx,k,saras(.24),.16);add(fx,k+.1,pluck(587.33+110*((k*4)%3),.12),.14);k+=.22
    k=C['daud']
    while k<C['jhaad']-.05:add(fx,k,tap(1300),.26);k+=.085
    j0=C['jhaad'];add(fx,j0,squeak(.4),.05)
    for j in range(8):add(fx,j0+j*.075,saras(.16),.3)
    for j in range(10):add(fx,j0+.1+j*.085,bell(1760+[0,350,880,1240][j%4],.6),.06)
    # 3 they laugh, the stone rocks, the sand holds it
    h=s('b4')-.05;j=0
    while h<C['dagmag']:add(fx,h,khik([250,330,205][j%3]*(1+.05*(j%2))),.2);h+=.105;j+=1
    q=C['dagmag'];add(fx,q,matka(85),1.)
    for j in range(5):add(fx,q+.02+j*.2,matka(78+18*(j%2)),.75);add(fx,q+j*.2,noise(.16,120,700)*np.exp(-9*T(.16)),.45)
    add(fx,q+.2,boing(330,620,.5),.16)
    e=C['daraar'];add(fx,e,saras(.75,2000,7000),.42)
    for j in range(12):add(fx,e+.05+j*.05,pluck(700+60*j,.07),.09)
    add(fx,e+.66,thud(),1.);add(fx,e+.66,matka(98),.8);add(fx,C['thama']+.1,bell(587.33,2.4),.2);add(fx,C['thama']+.34,chirp(2900),.12)
    # 4 the hand
    a=C['haath'];add(fx,a,gust(.7,200,900),.3)
    for j,f in enumerate([293.66,440,587.33]):add(fx,a+.35+j*.12,bell(f,3.4),.2)
    for j in range(4):add(fx,a+.66+j*.08,tap(900),.16)
    add(fx,a+1.0,saras(.9),.07)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['ram']+j*.08,bell(f,3),.17)
    add(fx,C['jhuke']-.03,whoosh(.2),.15);[add(fx,C['jhuke']+.35+k*.28,bell([440,554.37,659.26][k],2.6),.13) for k in range(3)]
    p0,p1=C['phere'],C['bas']
    for j in range(16):add(fx,p0+(p1-p0)*j/16,bell(B[j%8]*(2 if j<8 else 4),1.6),.055)
    for j in range(3):add(fx,C['bas']+.25+j*.12,bell([880,1108.73,1318.5][j],2),.16)
    add(fx,C['asli']-.02,whoosh(.25),.3);add(fx,C['asli'],bell(1174.66,2.4),.24)
    # 5 the bowl
    tup(C['tup2'],.85)
    for j,f in enumerate([880,1174.66,1479.98]):add(fx,C['soch']+.5+j*.06,bell(f,1.2),.15)
    k=C['chupke']+.05
    while k<s('d1')-.05:add(fx,k,pluck(293.66 if int(k*7)%2 else 246.94,.13),.32);k+=.18
    add(fx,C['rakha'],ting(830),.12);add(fx,C['ting'],ting(),.62);add(fx,C['ting'],drop(700),.25)
    add(fx,C['jaaga'],boing(180,360,.3),.22);add(fx,C['chhalka'],ting(620),.3);add(fx,C['chhalka']+.08,splash(.6),.8)
    for j in range(5):add(fx,C['chhalka']+.2+j*.07,drop(380+60*(j%3)),.16)
    for j in range(5):add(fx,C['hansi']+.02+j*.115,khik(420 if j%2 else 520),.10)
    w=C['wapas'];add(fx,w,whoosh(.25),.45);add(fx,w+.16,thud(),.6);add(fx,w+.18,splash(.25),.25)
    for j,f in enumerate([587.33,880,1174.66]):add(fx,w+.2+j*.06,bell(f,1),.2)
    fade=np.ones(len(fx));k=int(.12*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.45;m.mu*=1.75
