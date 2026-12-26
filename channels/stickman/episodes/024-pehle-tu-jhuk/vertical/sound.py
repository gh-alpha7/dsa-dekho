from sound_kit import *
def N(d,lo,hi,k):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def bell(f=2400,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,5),(1.5,.4,8),(2.4,.2,13)))
def hum(f,g,d):t=T(d);p=2*np.pi*np.cumsum(f+(g-f)*t/d+4*np.sin(2*np.pi*6*t))/sr;return sum(np.sin(h*p)/h**1.3 for h in(1,2,3,4))*np.sin(np.pi*t/d)**.6*.5
def bub(f):t=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+1.1*t/.09))/sr)*np.sin(np.pi*t/.09)
def string(f,d=1.4,k=2.6,wob=.012):   # a long plucked string that wobbles
    t=T(d);p=2*np.pi*f*np.cumsum(1+wob*np.exp(-2*t)*np.sin(2*np.pi*7*t))/sr;return sum(np.sin(h*p)*np.exp(-k*h**.6*t)/h for h in range(1,9))*np.minimum(1,t*800)*.7
def boing(f,d=.7):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-3*t)*np.sin(2*np.pi*13*t)))/sr)*np.exp(-4*t)*np.minimum(1,t*400)
def wet(g=1):return N(.2,200,2600,17)*2.2*g+np.pad(thud(),(0,1))[:int(.2*sr)]*1.1
def whistle(f,g,d):t=T(d);x=np.minimum(1,t/.07);p=2*np.pi*np.cumsum((f+(g-f)*x)*(1+.008*np.sin(2*np.pi*6*t)*np.minimum(1,t*4)))/sr;return (np.sin(p)+.08*np.sin(2*p)+.03*rg.standard_normal(len(t)))*np.minimum(1,t*30)*np.minimum(1,(d-t)*14)
def wind(d):t=T(d);return ss.lfilter(*ss.butter(1,[250/(sr/2),900/(sr/2)],'band'),rg.standard_normal(len(t)))*(.6+.4*np.sin(2*np.pi*.7*t))*np.minimum(1,t*4)*np.minimum(1,(d-t)*4)
def cricket(d):t=T(d);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*28*t)>0)*(np.sin(2*np.pi*2.2*t)>.1)*np.minimum(1,(d-t)*20)
def chirp(f):return slide(f,f*1.5,.07,.4)
def coo():return np.concatenate([hum(330,300,.16),hum(300,350,.24)])*.9
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # ---- the stare: a slow plucked line, a whistle, a heart
    for t,n in((0,0),(.5,3),(.75,0),(1.0,-2),(1.5,0),(2.0,0),(2.45,1),(3.0,3)):mu(t,string(98*2**(n/12),1.2),1.1);mu(t,string(196*2**(n/12),.8),.35)
    mu(.05,whistle(784,988,.62),.32);mu(2.05,whistle(740,784,.38),.25)
    for i in range(8):fx(.05+i*.09,wood(900+60*(i%2),.03),.3)
    for t in(0,.18,2.0,2.18,2.45,2.63,3.0,3.15):fx(t,kick(.22),.9)
    fx(.7,whoosh(.25),1.6);fx(0,wind(4),.8)
    a=C['TANG'];fx(a,string(330,.6,5),1.5);fx(a,slide(900,200,.2),.7);a=C['SPLASH'];fx(a,N(.4,500,6000,9),2.2);fx(a,wet(),1.);[fx(a+.1+i*.06,bub(420+90*i),.6) for i in range(4)];fx(1.6,hum(300,230,.3),1.)
    [fx(C['HANDS']+i*.045,wood(1100-120*(i%4),.03),.55) for i in range(9)]
    b=C['BLINK'][0][1];fx(b,wood(1500,.06),1.3);fx(b+.13,wood(1900,.05),.8)
    for i in range(6):fx(C['CU2']+i*.05,wood(700+50*(i%2),.03),.5)
    fx(3.36,slide(500,820,.36,.2),.16);p=C['PLIP'];fx(p,bub(950),2.);fx(p+.01,bell(3100,.3),.25)
    d=C['DRAW'];fx(d,whoosh(.12),2.);fx(d+.07,thud(),2.6);fx(d+.07,N(.3,300,5000,12),2.2);fx(d+.07,kick(.5),2.)
    for i in range(5):fx(d+.12+i*.05,N(.08,1200,5000,30),.7)
    a=C['PLOP'];fx(a,bub(260),2.4);fx(a+.04,bub(330),2.);fx(a+.1,boing(300,.5),.5)
    fx(a+.05,cricket(.95),.10);mu(C['PEEK'],piz(196),.9);mu(C['PEEK']+.25,piz(185),.9);fx(C['PEEK']+.1,coo(),.5)
    a=C['WAKE'];fx(a,bell(1568,.4),.35);fx(a+.2,hum(150,260,.28),1.2)
    # ---- the flags fight: a quick dance in the minor
    dance=[0,None,7,8,None,7,3,None,5,None,8,12,None,8,7,3];wash=[0,4,7,None,9,7,4,None,5,9,12,None,11,7,4,2]
    def on(t):return 6<=t<11.4 or 14.98<=t<16.95 or 19.0<=t<19.7 or 21.84<=t<22.45
    for i in range(int(E/.125)):
        t=i*.125
        if not on(t):continue
        f=t<12;n=(dance if f else wash)[i%16]
        if n is not None:mu(t,piz((220 if f else 262)*2**(n/12),.3),.8);mu(t,piz((440 if f else 524)*2**(n/12),.25),.4)
        if i%4==0:mu(t,bass((110 if f else 131)*(1 if i%8==0 else .75)),1.);mu(t,kick(.2),.8)
        if i%4==2:mu(t,clap(),.3)
        mu(t,hat(),.18 if i%2 else .12)
    for h,w in C['SLAP']:
        fx(h-.12,whoosh(.14),1.6);fx(h,N(.12,700,6000,34),2.8);fx(h,wood(420 if w else 340,.12),1.4);fx(h+.05,hum(520 if w else 430,300,.13),.7)
    s=C['SHAKE'];[fx(s+i*.25,wood(500,.08),1.4) for i in range(2)]
    for h,g in((C['STONE'],thud()),(C['SCIS'],bell(2600,.4)),(C['PAPER'],N(.25,1500,8000,12))):fx(h-.2,wood(500,.06),.9);fx(h-.1,wood(560,.06),.9);fx(h,g,1.4);fx(h,wood(300,.15),1.6)
    a=C['PAPER'];fx(a+.2,hum(280,220,.24),.9)
    a=C['JUMP'];fx(a,hum(180,420,.2),1.4)
    for i in range(34):t=a+.1+1.12*(i/34);fx(t,wood(240+500*rg.random(),.07),.9);(i%5==0) and fx(t,N(.1,600,5000,30),1.4)
    for i in range(6):fx(a+.1+i*.19,whoosh(.22),1.3)
    a=C['TWANG'];fx(a,string(147,1.4,1.6,.03),2.);fx(a,string(294,1.,2.4,.03),1.);fx(a,thud(),1.8);[fx(a+.15+i*.12,bell(1900+300*(i%2),.2),.2) for i in range(4)]
    for i,h in enumerate(C['PULL']):fx(h-.06,hum(150+30*i,250+40*i,.36),1.4);fx(h,string(165+15*i,.6,4,.05),1.2)
    for t,n in((13.0,0),(13.5,-2),(14.0,3)):mu(t,string(98*2**(n/12),1.),1.1)
    a=C['SAG'];fx(a,slide(620,300,.42,.4),.8);[fx(a+.1+i*.09,hum(420+30*i,480+30*i,.08),.9) for i in range(4)];a=C['CATCH'];fx(a-.05,slide(300,900,.12,.2),.9);fx(a+.02,thud(),1.);fx(a+.02,hum(260,200,.2),1.3)
    # ---- washing
    for i,(h,k,u) in enumerate(C['HANG']):
        big=k==6;fx(h-.14,whoosh(.14),1.);fx(h,wet(),2.2 if big else 1.5);fx(h,string((110 if big else 196*2**(-i/12)),.8,3,.05),1.2 if big else .6)
        for j in range(3):fx(h+.12+j*.07,bub(700+130*j),.35)
        if big:fx(h,boing(130,.9),1.8);fx(h,kick(.6),2.2);fx(h+.05,hum(200,120,.3),1.5)
    fx(14.62,slide(420,300,.3,.4),.4);a=C['PEG'];fx(a,wood(1400,.08),1.8);fx(a+.04,hum(700,560,.16),1.)
    for i in range(6):fx(17.38+i*.06,wood(700+50*(i%2),.03),.6)
    a=C['HEAVE'];fx(a-.3,hum(130,200,.28),1.4);fx(a,hum(200,340,.24),1.8);fx(a+.02,string(196,.6,4,.05),1.)
    # ---- night in one second
    n=C['NIGHT'];fx(n,slide(900,220,.3,.3),.5);fx(n+.2,cricket(.5),.13);fx(n+.3,hum(120,100,.32),.7);fx(18.42,bell(1760,.4),.4);fx(18.44,chirp(2300),.4);fx(18.62,slide(300,1100,.32,.2),.5)
    for i in range(8):fx(n+i*.12,wood(1000 if i%2 else 800,.04),.5)
    for i,f in enumerate((523,659,784,1047)):fx(C['MORN']-.1+i*.05,bell(f,.6),.28)
    a=C['SWEEP'];fx(a,whoosh(.3),2.4);[fx(a+i*.05,wood(1200+100*i,.05),1.) for i in range(5)];fx(a+.25,boing(220,.4),.8);[fx(a+.1+i*.1,chirp(2400+200*i),.4) for i in range(4)]
    for i in range(2):fx(C['PAT']+.1+i*.21,wood(380,.1),1.3)
    # ---- one, two, three ... nothing
    for i,h in enumerate(C['COUNT']):fx(h,bell(880*2**(i*4/12),.5 if i<2 else .9),.6);fx(h,wood(500,.08),1.)
    fx(20.62,wind(.95),1.1);fx(20.75,cricket(.72),.08);mu(20.98,string(110,.5,4),1.);mu(21.19,string(117,.5,4),1.)
    a=C['THUD'];fx(a-.1,slide(700,300,.1,.2),.5);fx(a,thud(),2.8);fx(a,kick(.5),2.2);fx(a,N(.3,300,3000,12),1.4);fx(a+.12,bell(1319,.5),.3)
    a=C['PULLB']+.1;fx(a,whoosh(.35),1.6)
    for i in range(12):f=240+30*(i%5);fx(a+.02+i*.045,hum(f,f*1.25,.16),.45)
    a=C['US'];fx(a,thud(),1.);mu(a,string(98,1.,2.5),1.2);mu(a+.02,string(104,1.,2.5),1.);[fx(a+.1+i*.055,wood(720+70*(i%2),.03),.6) for i in range(6)]
    a=C['SHEET'];fx(a-.2,whoosh(.26),2.4);fx(a,wet(),2.4);fx(a,thud(),1.4);fx(a+.12,hum(210,150,.24),1.3);fx(a+.16,hum(170,120,.24),1.2)
    fx(a+.62,chirp(2300),.55);fx(a+.72,chirp(2700),.55);fx(a+.84,piz(131,.16),1.2)
