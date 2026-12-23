from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def twang():t=T(.4);return sum(a*np.sin(2*np.pi*f*t*(1+.005*np.sin(2*np.pi*28*t)))*np.exp(-k*t) for f,a,k in((165,.8,11),(330,.5,14),(495,.3,18)))
def popp(f=1.):return slide(260*f,1050*f,.07,.6)
def wood(f,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-26*t)*np.minimum(1,t*900)+np.pad(N(.02,800,6000,120),(0,len(t)-int(.02*sr)))*.6
def mar(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,800/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)
def boom():t=T(1.1);return np.sin(2*np.pi*(36*t+6*(1-np.exp(-16*t))))*np.exp(-4*t)+.7*N(1.1,70,1500,5)
def clack(f):return wood(f)+.6*np.pad(wood(f*1.35),(int(.03*sr),0))[:int(.2*sr)]
PENTA=[196,220,261.6,293.7,329.6]
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g);P=C['P']
    # beat at 120 in the fight, tiptoe on the climb, again at the end
    R=[98,98,116.5,98,130.8,130.8,146.8,116.5]
    for i in range(int(E*8)):
        t=i*.125;fight=1.0<=t<6.05 or 15.75<=t<16.85;climb=8.<=t<10.2;fast=t>4.6
        if fight:
            if i%4==0 or (fast and i%2==0):mu(t,kick(),.8)
            if i%8==4:mu(t,clap(),.5)
            mu(t,hat(),.2 if i%2 else .12)
            if i%2==0:mu(t,bass(R[(i//2)%8]),.75)
        if climb and i%2==0:mu(t,mar([261.6,293.7,329.6,392,440,392,440,523][(i//2)%8]*(1+.12*((t-8)//1)),.2),.4);mu(t,bass(98 if i%4==0 else 146.8,.12),.5)
        if climb and i%2==0:fx(t+.02,wood(420 if i%4 else 520,.1),.35)
    # every hit: twang + pop at the release, TOK in the middle, clack on the stack; the TOK climbs as the wall grows
    for i,p in enumerate(P):
        k=1. if i<10 else .7;f=PENTA[i%5]*2**(i//5)
        if i:fx(p['M']-p['F'],twang(),.45*k);fx(p['M']-p['F'],popp(1+.02*i),.6*k)
        else:fx(0,whoosh(.42),1.2);fx(0,slide(300,900,.4,.3),.18)
        fx(p['M'],wood(620+18*i),1.5*k);fx(p['M'],thud(),(1.2 if i<3 else .6)*k);fx(p['M'],mar(f,.3),.6)
        fx(p['LAND'],clack(330+9*i),.8*k)
    fx(1.05,slide(330,260,.18,.8),.2);fx(1.2,whoosh(.3),.6)
    fx(C['KT']-.6,whoosh(.6),.5);fx(C['KT'],N(.18,1500,7000,16),1.)                          # kite
    # silence, hops, knocking
    for h in C['HOP']:fx(h,slide(300,620,.16,.6),.28);fx(h+.34,thud(),.45)
    for k in range(4):fx(6.62+k*.09,N(.04,400,2500,60),.6)
    for k in C['KN']:fx(k,wood(360,.25),1.7);fx(k,kick(.2),.5)
    for k in C['KN2']:fx(k,wood(270,.25),1.5);fx(k,kick(.2),.5)
    fx(7.82,whoosh(.25),.6)
    s=C['SLIP'];fx(s,slide(900,250,.3,.4),.3);fx(s+.3,thud(),.7)
    n=C['NOSE'];fx(n,boom(),.55)
    for f in(415.3,440,622.3):fx(n,mar(f,.7),.5)
    g=C['GRAB'];fx(g,N(.12,600,3000,20),.6);fx(g+.16,N(.12,600,3000,20),.6)
    for k in range(9):fx(g+.1+k*.07,N(.03,2500,8000,70),.3)                                    # moth
    c=C['CLICK'];fx(c,wood(1500,.06),1.);fx(c+.02,N(.35,1500,6000,9),.35);fx(c+.22,wood(1500,.06),.9)
    r=C['RATTLE']
    for k in range(9):fx(r+k*.05,wood(700+(k%2)*160,.07),.6)
    fx(r,mar(1319,.4),.4);fx(r+.1,mar(1760,.5),.4);fx(11.6,slide(700,300,.24,.6),.22)
    u=C['TUG'];p=C['PLOP'];per=1/1.9
    for k in range(5):
        a=u+k*per/2
        if a<p-.05:fx(a,slide(170+k*30,260+k*45,.22,.5),.4);fx(a+.05,N(.2,200,1200,10),.7)
    fx(p-.25,slide(300,700,.25,.1),.25);fx(p,popp(.8),1.5);fx(p,thud(),1.);fx(p,mar(784,.4),.5);fx(p+.1,mar(1047,.4),.4)
    k0=C['CRACK']
    for k in range(9):fx(k0+k*.03,N(.03,900,7000,70),1.2)
    fx(k0+.1,slide(140,70,.45,.4),.5);fx(13.4,N(.3,60,500,4),1.)
    f=C['FALL'];b=C['BOOM'];fx(f,slide(1000,180,.62,.5),.3);fx(f,whoosh(.7),1.2)
    for k in range(24):fx(f+.1+rnd_(k)*.75,clack(260+rnd_(k+40)*420),.5)
    fx(b,boom(),1.7);fx(b,N(1.2,100,2200,3),.9)
    for k in range(7):fx(b+.2+k*k*.018,wood(300+rnd_(k+9)*400),.35)
    for k in range(4):fx(14.95+k*.1,mar((1568,1319,1760,1175)[k],.14),.16)
    fx(15.12,slide(500,760,.16,.5),.2);fx(15.55,slide(420,640,.16,.5),.2);fx(15.62,mar(233,.4),.4)
    a=C['AIM'];fx(a,whoosh(.2),.6)
    for k in range(8):fx(a+.12+k*.05,N(.02,600,2500,60),.4)
    for k in range(8):fx(16.0+k*.1,slide(150+k*14,170+k*16,.09,.4),.16)
    z=C['FIRE'];fx(z,popp(),.9);fx(z,twang(),.8);fx(z,whoosh(.36),1.3)
    h=C['TOK'];fx(h,wood(620,.25),1.8);fx(h,thud(),1.3);fx(h,mar(392,.5),.7)
    d=C['DOWN'];fx(d,clack(330),1.3);fx(d+.14,wood(300),.6);fx(d+.24,wood(280),.35);fx(d+.02,twang(),.25)
    fx(18.0,slide(330,230,.24,.7),.16)
    fx(C['PIN'],N(.12,1500,7000,22),.8);fx(C['PIN'],mar(523,.5),.6);fx(C['PIN']+.12,mar(784,.4),.4)
def rnd_(i):x=np.sin(i*127.1+7)*43758.5453;return x-np.floor(x)
