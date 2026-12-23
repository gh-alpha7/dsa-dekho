from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def box(f,d=.8):t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*4.02*f*t)*np.exp(-14*t))*np.exp(-5*t)*np.minimum(1,t*900)
def bass(f,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def snore(d=.62):t=T(d);n=ss.lfilter(*ss.butter(2,[90/(sr/2),900/(sr/2)],'band'),rg.standard_normal(len(t)));return n*np.sin(np.pi*t/d)**1.5*(.45+.55*(np.sin(2*np.pi*27*t)>0))
def whist(d=.5):t=T(d);return np.sin(2*np.pi*np.cumsum(900-500*t/d)/sr)*np.sin(np.pi*t/d)**2
def bell(f=2400,d=.7):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,7),(1.51,.35,10),(2.4,.2,14)))
def meow(d=.45):
    t=T(d);f=520+260*np.sin(np.pi*t/d);p=2*np.pi*np.cumsum(f)/sr;return (np.sin(p)+.5*np.sin(2*p)+.35*np.sin(3*p)+.2*np.sin(4*p))*np.sin(np.pi*t/d)*.5
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # snoring, until the feather
    k=0
    while k*1.3<7.3:
        fx(k*1.3+.05,snore(),1.5 if k<2 else .8);fx(k*1.3+.72,whist(),.1);k+=1
    fx(0,N(.9,2500,9000,3),.7)                                                   # shhh
    for i in range(6):fx(.1+i*.19,wood(700+60*(i%2),.06),.3)
    fx(C['PULL'],whoosh(.4),1.)
    # sneaking tune: pizzicato, beat gets fuller while they tie
    mel=[0,3,7,3,8,7,3,2]
    for i in range(int((C['CLIMB']-1.4)/.18)):
        t=1.42+i*.18;r=196 if (i//8)%2==0 else 174.6;mu(t,piz(r*2*2**(mel[i%8]/12)),.75)
        if i%2==0:mu(t,bass(r/2),.8)
        if t>2:mu(t,hat(),.22)
        if t>3 and i%4==0:mu(t,kick(.2),.8)
        if t>3 and i%4==2:mu(t,clap(),.3)
    for i in range(6):mu(.12+i*.19,piz(392*2**(mel[i]/12)),.5)
    for i,t in enumerate(C['TIE']):fx(t-.34,whoosh(.32),.5);fx(t,wood(420+28*i,.2),1.5);fx(t,thud(),.45);fx(t,piz(330*2**(i/12),.35),.5)
    i=0
    while 2.2+i*.645<5.2:fx(2.2+i*.645,slide(180,420,.2,1.5),.22);i+=1
    for j,s in enumerate((0,4,7,12,16,19)):fx(C['DONE']+j*.07,box(523*2**(s/12),.5),.5)
    fx(C['DONE']+.05,slide(500,1500,.18,1),.2)
    for i in range(7):fx(C['CLIMB']+i*.085,wood(500+45*i,.08),.5)
    fx(C['PLANT'],thud(),1.2);fx(C['PLANT'],wood(300,.2),1.)
    for j,s in enumerate((0,0,0,5)):fx(C['PLANT']+.15+j*(.09 if j<3 else .1),piz(784*2**(s/12)),.45)
    for t in C['STROKE']:fx(t-.25,N(.5,3000,9000,4)*np.sin(np.pi*T(.5)/.5),.9);fx(t-.1,slide(900,1300,.25,1),.12)
    for t in C['TW']:fx(t,slide(140,240,.3,1)*(1+np.sin(2*np.pi*30*T(.3))),.6);fx(t,wood(200,.2),.8)
    # breath in, rising; pegs ping
    d=C['HOLD']-C['INH'];t=T(d);w=ss.lfilter(*ss.butter(2,[500/(sr/2),4500/(sr/2)],'band'),rg.standard_normal(len(t)))*(t/d)**1.3
    fx(C['INH'],w,1.7);fx(C['INH'],np.sin(2*np.pi*np.cumsum(150*4**(t/d))/sr)*(t/d)*(.7+.3*np.sin(2*np.pi*15*t)),.32)
    for i,p in enumerate(C['POP']):
        if p<C['HOLD']+.0:fx(p,bell(1100+90*i,.35),.5);fx(p,slide(600,1500,.1,1),.3)
    fx(C['HOLD']+.12,box(1568,.5),.12);fx(C['PHEW'],N(.3,1500,6000,6),.35);fx(C['PHEW']+.36,box(1046,.5),.35)
    # sneeze
    s=C['SNZ'];fx(s-.1,N(.12,700,5000,2)*np.linspace(0,1,int(.12*sr)),1.);t=T(.75);fx(s,ss.lfilter(*ss.butter(2,[250/(sr/2),6500/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-5*t),3.2)
    fx(s,slide(420,120,.35,2),.9);fx(s,np.sin(2*np.pi*(38*t+7*(1-np.exp(-14*t))))*np.exp(-5*t),1.6)
    for i in range(6):fx(s+.08+i*.08,slide(900+150*i,1700+150*i,.14,1),.13)
    # whirl
    d=C['THUD']-C['WHIRL'];n=int(d/.075)
    for i in range(n):mu(C['WHIRL']+i*.075,piz(262*2**((i%12+i//4)/12),.16),.8);fx(C['WHIRL']+i*.075,N(.06,2000,7000,40),.3)
    for i in range(4):fx(C['WHIRL']+i*.32,whoosh(.34),.9)
    h=C['THUD'];fx(h,thud(),2.);fx(h,N(.5,80,900,8),1.4);fx(h+.42,thud(),.9)
    fx(h+.75,slide(900,500,.3,1),.12);fx(C['FLAG'],box(784,.6),.5);fx(C['FLAG'],wood(500,.1),.5)
    for a in(h+.45,h+1.95,h+3.4):fx(a,snore(),.45)
    # cat
    b=C['BELL'];fx(b,bell(),.8);fx(b+.12,bell(2700),.6);fx(b+.12,wood(300,.1),.3)
    for a in range(4):mu(b+.35+a*.32,bass(82,.3),1.1);mu(b+.51+a*.32,piz(311 if a%2 else 294),.4)
    fx(C['FACE'],whoosh(.4),.5);fx(C['FACE']+.4,meow(),.65)
    for a in range(9):fx(C['DUCK']+.2+a*.083,wood(240+20*(a%2),.06),.4)
    fx(C['PAW'],whoosh(.3),.8);fx(C['PAW']+.1,bell(2500,.5),.5);fx(C['HUSH']+.05,N(.6,2500,9000,3),.8)
    d=E-C['DROP'];fx(C['DROP'],whoosh(d),1.5)
