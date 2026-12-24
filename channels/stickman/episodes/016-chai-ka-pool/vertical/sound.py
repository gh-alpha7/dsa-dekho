from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def tab(lo=True):t=T(.26);return np.sin(2*np.pi*((82 if lo else 210)*t+2.5*(1-np.exp(-30*t))))*np.exp(-(12 if lo else 20)*t)
def harm(f,d):   # small harmonium
    t=T(d);p=2*np.pi*f*t;return sum(a*np.sin(k*p) for k,a in((1,.5),(2,.35),(3,.22),(4,.1)))*np.minimum(1,t*40)*np.minimum(1,(d-t)*25)
def ting(f,d=.45):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,9),(2.76,.3,14),(5.4,.12,20)))
def plop(f):t=T(.16);return np.sin(2*np.pi*np.cumsum(f*(1+1.5*t/.16))/sr)*np.exp(-16*t)
def gulp(k=1.):t=T(.17);return np.sin(2*np.pi*np.cumsum(k*(190+230*np.exp(-((t-.08)/.03)**2)))/sr)*np.sin(np.pi*t/.17)
def water(d):t=T(d);return noise(d,300,2600,0)*(.75+.25*np.sin(2*np.pi*13*t))*np.minimum(1,t*12)*np.minimum(1,(d-t)*8)
SC=[262,294,330,392,440,523,587,659]
def band(m,a,b,mel,bt,g=1.,lead=True):
    i=0
    while a+i*bt/2<b-.05:
        t=a+i*bt/2
        if i%8 in(0,3,6):m.add(m.mu,t,tab(),.7*g)
        if i%8 in(2,4,5,7):m.add(m.mu,t,tab(False),.34*g)
        m.add(m.mu,t,hat(),.08*g);n=mel[i%len(mel)]
        if n>=0 and lead:m.add(m.mu,t,harm(SC[n],bt*.48),.17*g);m.add(m.mu,t,pluck(SC[n]*2),.14*g)
        i+=1
def march(m,a,b,bt,g=1.):   # tiny men, tiny drums
    i=0
    while a+i*bt/2<b-.05:
        t=a+i*bt/2;m.add(m.mu,t,noise(.07,1800,7000,45),(.4 if i%4==0 else .2)*g)
        if i%2==0:m.add(m.mu,t,tab(),.5*g);m.add(m.mu,t,pluck([523,523,659,784][i//2%4],.16),.28*g)
        i+=1
def sad(m,a,b):
    for i,f in enumerate([330,311,294,262]):
        t=a+i*.42
        if t<b:m.add(m.mu,t,harm(f,.4),.3);m.add(m.mu,t,harm(f/2,.4),.25)
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    pool=[0,2,3,2,4,3,2,-1,3,4,5,4,6,5,4,-1];win=[3,3,5,5,4,3,2,3,5,5,7,5,6,5,3,-1]
    march(m,0,C['a2'][0]-.1,.34);march(m,C['b1'][0],C['ATT'],.4,.7);march(m,C['ATT'],C['SNAP'],.24,1.1)
    band(m,C['CALM']+.35,C['DR0'],pool,.3,1.15);band(m,C['DR0'],C['DR1'],pool,.22,.8,False)
    sad(m,C['THUD']+.35,C['WIN']-.2);band(m,C['WIN'],C['OUT']-.05,win,.26,1.15)
    band(m,C['PUFF'],C['RIM'],win,.24,1.1);band(m,C['RIM'],C['e2'][1]-.1,[0,-1,0,-1,1,-1,0,-1],.25,.75)
    add(fx,0,thud(),.8);add(fx,0,ting(1175),.4);add(fx,C['a1'][1],whoosh(.3),.6)
    for k,f in((0.,300),(.42,360)):add(fx,C['a2'][0]+k-.05,slide(f,f*1.4,.14),.25)
    add(fx,C['SINK'],slide(520,130,.36),.5);add(fx,C['SINK']+.34,thud(),.6)
    t=C['ATT']
    while t<C['TOK']+.6:add(fx,t,noise(.03,2500,8000,60),.35);t+=.045
    for i in range(12):add(fx,C['TOK']-.1+i*.075,pluck(1300+(i*311)%500,.05),.3)
    add(fx,C['TOK'],pluck(700,.12),1.2);add(fx,C['TOK'],thud(),.7)
    add(fx,C['SNAP'],noise(.12,900,8000,28),1.3);add(fx,C['SNAP'],thud(),.8);add(fx,C['SNAP']+.12,pluck(420,.15),.5)
    add(fx,C['CAL']-.05,whoosh(.3),1.);add(fx,C['CAL']+.2,ting(880),.7);add(fx,C['CAL']+.2,thud(),.6)
    add(fx,C['GNG'],whoosh(.2),.6);add(fx,C['GNG']+.3,slide(1500,700,.32),.25)
    for i in range(3):add(fx,C['GNG']+.36+i*.13,slide(150-12*i,105,.11),.9)   # the giant chuckles
    s=C['SLAP'];add(fx,s-.15,whoosh(.18),1.1);add(fx,s,thud(),1.8);add(fx,s,clap(),1.2);add(fx,s,ting(700,.6),.7);add(fx,s+.05,slide(350,1500,.5),.4)
    for i,p in enumerate(C['PLOP']):add(fx,p,plop(260+45*((i*5)%12)),.95);add(fx,p,noise(.16,700,5000,18),.35)
    add(fx,C['IN'],water(C['CALM']-C['IN']),.35);add(fx,C['CALM'],slide(500,900,.15),.3)
    for k in range(4):
        t=C['PARTY']+.1+k*.5
        if t<C['TASTE']-.1:add(fx,t,plop(330+60*k),.6);add(fx,t,noise(.2,800,5000,14),.35)
    add(fx,C['TASTE'],ting(1568),.5)
    t=C['DR0'];i=0
    while t<C['DR1']-.05:add(fx,t,gulp(1.5+.35*(i%4)),.8);t+=.085;i+=1
    add(fx,C['DR0'],slide(700,170,C['DR1']-C['DR0']),.22)
    for i in range(6):add(fx,C['TASTE']+.35+i*.33,thud(),.35+.07*i)      # the hand comes nearer
    add(fx,C['LOOM'],whoosh(.22),1.);add(fx,C['LOOM']+.12,thud(),1.);add(fx,C['LOOM']+.12,ting(330),.5)
    add(fx,C['DEF'],slide(900,110,.62),.5);add(fx,C['DEF'],noise(.6,900,6000,2.5),.6)
    h=C['THUD'];add(fx,h,thud(),2.);add(fx,h,noise(.25,200,2500,12),1.);add(fx,h+.36,ting(1250),.45);add(fx,h+.4,ting(990),.3)
    add(fx,C['WIN'],whoosh(.2),.7)
    for i in range(5):add(fx,C['WIN']+.2+i*.45,thud(),.4)
    o=C['OUT'];add(fx,o-.05,whoosh(.35),.8);add(fx,o,slide(500,250,.4),.3);add(fx,C['POUR'],water(C['FULL']-C['POUR']+.05),1.1);add(fx,C['POUR'],slide(180,560,C['FULL']-C['POUR']),.3)
    p=C['PUFF'];add(fx,p-.05,slide(180,900,.4),.6);add(fx,p+.1,thud(),1.);add(fx,p+.12,ting(1175),.6);add(fx,p+.24,ting(1568),.6)
    add(fx,C['RIM']-.15,whoosh(.3),1.1);add(fx,C['RIM']+.05,thud(),.9)
    t=C['e2'][0]+.35
    while t<C['e2'][1]:add(fx,t,gulp(1.2),.35);t+=.3
    t=T(.36);add(fx,C['BURP'],sum(np.sin(2*np.pi*k*95*t)/k for k in range(1,9))*(.6+.4*np.sin(2*np.pi*27*t))*np.sin(np.pi*t/.36),.7)
    for i in range(3):add(fx,C['TURN']+i*.09,pluck(500-60*i,.1),.45)
    add(fx,C['e3'][1]+.06,slide(620,240,.3),.3);add(fx,C['FACE'],clap(),.9);add(fx,C['FACE'],thud(),.5)
    e=C['end'];add(fx,C['FACE']+.35,noise(e-C['FACE']-.4,400,3500,.1)*np.linspace(.1,1,int((e-C['FACE']-.4)*sr))[:len(T(e-C['FACE']-.4))],.7)   # the giant breathes in for the first sip
    add(fx,C['FACE']+.35,slide(200,520,e-C['FACE']-.4),.35)
