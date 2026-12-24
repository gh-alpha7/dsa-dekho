from sound_kit import *
import math
PENT=[0,2,4,7,9]
note=lambda k:130.81*2**((PENT[k%5]+12*(k//5))/12)     # C major pentatonic
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def clink(f=2100,d=.16):t=T(d);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.47*t)+.4*np.sin(2*np.pi*f*2.09*t))*np.exp(-34*t)*np.minimum(1,t*2000)
def clang(f=392):t=T(.9);return sum(np.sin(2*np.pi*f*r*t)*np.exp(-k*t)*g for r,k,g in((1,5,1),(1.52,7,.7),(2.31,9,.5),(3.7,14,.35)))*np.minimum(1,t*900)
def sizzle(d=.9):t=T(d);n=ss.lfilter(*ss.butter(2,[3500/(sr/2),11000/(sr/2)],'band'),rg.standard_normal(len(t)));c=np.repeat(rg.random(len(t)//400+1)**3,400)[:len(t)];return n*(.35+c)*np.minimum(1,t*20)*np.exp(-2.6*t)
def slide(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def boing():t=T(.5);return np.sin(2*np.pi*(190*t+9*np.sin(2*np.pi*9*t)*np.exp(-5*t)))*np.exp(-6*t)*np.minimum(1,t*300)
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    i=0
    while i*2.9375<E:mu(i*2.9375,pad([65.4,87.3,110,98][i%4],3.9),.24);mu(i*2.9375,pad([130.8,130.8,164.8,146.8][i%4],3.9),.09);mu(i*2.9375,pad([196,220,196,246.9][i%4],3.9),.05);i+=1
    quiet=lambda t:V['F1']-.05<t<V['G1'] or V['F2']-.05<t<V['G2'] or V['W3']<t<V['W4'] or V['F4']-.05<t<V['G4']
    b=E/48                                      # whole number of beats, so the loop keeps the time
    for k in range(48):
        t=k*b
        if not quiet(t):mu(t,kick(.3),.42 if k%2==0 else .2);mu(t+b/2,hat(),.14)
        if k%4==2 and not quiet(t):mu(t,clap(),.12)
    def fall(t0,t1,s0,s1,key,g=.42,gapmin=.08):
        last=-1;k=0
        for q in C['STOP'][key] if key else []:
            if q>=s1:break
            if q<s0:continue
            t=t0+(q-s0)/(s1-s0)*(t1-t0)
            if t-last>=gapmin:fx(t,kal(note(5+k),.9),g);fx(t,clink(1700+k*90),.10);last=t
            k+=1
    def go(t):fx(t,pluck(note(8),.12),.4);fx(t,clink(1300,.08),.14);fx(t+.03,whoosh(.5),.45)
    def line(t,g=.5):fx(t,kal(note(15),1.8),g);fx(t,kal(note(17),1.8),g*.7);fx(t,thud(),.5)
    def splat(t):fx(t,thud(),.9);fx(t,clang(),.26);fx(t+.02,clap(),.5);fx(t+.03,sizzle(),.5);fx(t+.1,slide(500,240,.35),.12)
    tp=(2*C['PAN']/9.81)**.5
    fx(0,whoosh(.6),.5);fx(0,kal(note(5),.7),.35)
    fall(0,V['F1'],C['S0'],C['TL'],'light');line(V['F1'])
    fx(V['F1']+.18,slide(300,900,.2),.12);fx(V['G1'],boing(),.5);fx(V['G1']-.02,whoosh(.4),.5);splat(V['G1']+(tp-C['TL'])/.45)
    for w in(V['W2'],V['W3'],V['W4'],V['W5'],V['W6']):fx(w-.2,whoosh(.42),1.)
    for k in range(9):fx(V['W2']+.05+k*.042,clink(700+(k*337)%500,.2),.26)
    fx(V['W2']+.33,thud(),.8)
    def shake(t):
        for k in range(6):fx(t-.34+k*.055,pluck(note(10),.04),.12)
    shake(V['D2']);go(V['D2']);fall(V['D2'],V['F2'],0,C['TH'],'heavy',.46);line(V['F2'],.6);fx(V['F2'],rub(),.8)
    fx(V['F2']+.18,slide(300,1200,.25),.12);fx(V['F2']+.4,kal(note(12)),.3);fx(V['G2'],boing(),.7);fx(V['G2']-.02,whoosh(.5),.7);splat(V['G2']+(tp-C['TH'])/.5)
    fx(V['W3']+.1,kal(note(7)),.4);go(V['D3']);fall(V['D3'],V['E3']-.1,0,C['TH'],'heavy',.62,.07);fx(V['D3']+.5,slide(90,520,V['E3']-V['D3']-.6),.10);fx(V['E3']-.1,kal(note(20),1.),.4)
    fx(V['W4']+.45,clink(900,.25),.4);fx(V['W4']+.62,pluck(note(8),.12),.4);fx(V['W4']+.8,kal(note(9)),.25)
    shake(V['D4']);go(V['D4'])
    for k in range(5):fx(V['D4']+.25+k*.34,kal(note(9-k),.7),.26)      # no climb this time: the notes go down
    line(V['F4'],.45);fx(V['F4']+.3,kal(note(7)),.3)
    s=V['G4']+(tp-C['FREE'])/.4;splat(s);fx(s+.04,clang(330),.2)
    for k in range(10):fx(V['G4']+.05+k*.045,clink(650+(k*271)%600,.2),.22)
    for k in range(3):fx(V['W5']+.2+k*.18,kal(note(7+2*k)),.4)
    fx(V['W5']+.65,kal(note(12)),.35)
    for k in range(5):fx(V['W5']+1.05+k*.24,pluck(note(10+(k%2)),.08),.16)
    for k in range(12):fx(V['D5']-.68+k*.056,pluck(note(10),.04),.12)
    go(V['D5']);fx(V['D5']+.05,slide(620,300,V['W6']-V['D5']-.1),.11)
    for k,q in enumerate((.35,.85,1.35,1.85)):fx(V['D5']+q,kal(note(14-2*k),.9),.3)
def rub(f=52,d=.4):t=T(d);return np.sin(2*np.pi*(f*t+f*.02*(1-np.exp(-40*t))))*np.exp(-11*t)*np.minimum(1,t*400)
