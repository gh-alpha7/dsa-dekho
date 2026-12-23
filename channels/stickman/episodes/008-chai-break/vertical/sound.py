"""Only the four entries of BELL ring. Everything else is wood, skin, air or a dull thump, so that the rings can be counted."""
from sound_kit import *
def slide(a,b,d,g=1.):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)
def wood(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*3.9*f*t)*np.exp(-40*t))*np.exp(-13*t)*np.minimum(1,t*500)
def ring(d=1.7):t=T(d);return sum(a*np.sin(2*np.pi*760*m*t+m)*np.exp(-k*t) for m,a,k in((1,.7,2.4),(2.0,.5,3.4),(2.74,.45,5),(4.1,.3,8),(5.43,.2,12)))*np.minimum(1,t*900)
def tom(f=110):t=T(.3);return np.sin(2*np.pi*(f*t+3*(1-np.exp(-30*t))))*np.exp(-13*t)
def fight(m,a,b,bt=.23):
    R=[98,98,116.5,98,130.8,98,116.5,87.3];i=0
    while a+i*bt<b:
        t=a+i*bt;m.add(m.mu,t,bass(R[i%8]),.6)
        if i%4 in(0,3):m.add(m.mu,t,kick(),.7)
        if i%4==2:m.add(m.mu,t,clap(),.5)
        m.add(m.mu,t,hat(),.2);i+=1
def lounge(m,a,b,bt=.3):       # tea break: lazy marimba
    R=[392,494,587,494,440,523,659,523];i=0
    while a+i*bt<b:
        t=a+i*bt;m.add(m.mu,t,wood(R[i%8]),.38)
        if i%2==0:m.add(m.mu,t,bass([98,98,110,73.4][(i//2)%4],.4),.42)
        if i%4==2:m.add(m.mu,t,tom(170),.3)
        m.add(m.mu,t+bt/2,hat(),.07);i+=1
def sound(m):
    C,fx,add=m.C,m.fx,m.add;B=C['BELL'];e=C['end'];s=lambda k:C[k][0]
    lounge(m,.75,C['DOWN']-.05);fight(m,C['DOWN'],B[1]-.03);lounge(m,B[1]+.75,C['UP2']-.05);fight(m,C['UP2'],B[2]-.03,.21);lounge(m,B[2]+.7,C['GO']+.5);lounge(m,C['REV'],C['d1'][1]+.2,.26);fight(m,C['BACK'],e-.2,.2)
    for i,b in enumerate(B):add(fx,b,ring(),1.15 if i==3 else 1.);add(fx,b,noise(.06,1500,6000,60),.5)
    add(fx,B[3],thud(),1.4)
    add(fx,C['POKE']+.1,slide(260,420,.18),.6);add(fx,C['POKE']+.35,slide(420,240,.3),.4);add(fx,C['POKE']+.7,slide(300,380,.2),.3)
    add(fx,C['SIT'],slide(220,520,.25),.35)
    for t0,n in((C['KET']-.1,5),(C['SIP'],5),(C['LIE1']+.25,4),(C['LIE2']+.25,4)):
        for i in range(n):add(fx,t0+i*.08,noise(.05,300,1600,50),.6)
    add(fx,C['KET']+.5,noise(.45,900,4000,2),.35)
    add(fx,C['SIP'],noise(.35,1500,6000,3)*np.linspace(.2,1.5,int(.35*sr)),.6);add(fx,C['SIP']+.35,slide(330,700,.5),.3)
    add(fx,C['DOWN']+.14,thud(),1.4);add(fx,C['DOWN']+.14,noise(.2,80,700,14),1.)
    for a,b in((C['UP1'],C['LIE1']),(C['UP2'],C['LIE2'])):
        for i in range(6):add(fx,a+(b-a)*i/6,wood(262*2**(i*2/12)),.45)
        add(fx,b,whoosh(.25),.6)
    for d,b in((C['DROP1'],B[1]),(C['DROP2'],B[2])):add(fx,d,slide(1300,300,b-d+.03),.45);add(fx,d,whoosh(.3),1.);add(fx,b+.02,tom(80),.8)
    for i in range(9):add(fx,C['EAT']+i*.42,noise(.07,700,3500,30),.35)
    add(fx,s('b3')+.25,slide(300,520,.2),.4);add(fx,s('b3')+1.25,slide(520,330,.25),.35);add(fx,s('b4')+.15,noise(.12,400,3000,30),.7)
    add(fx,C['DUSK'],whoosh(.9),.4);add(fx,C['COAT'],whoosh(.25),.9);add(fx,C['COAT']+.05,tom(90),.8)
    add(fx,s('c3')-.1,slide(300,600,.15),.3)
    for i in range(3):add(fx,C['c4'][0]+.1+i*.35,whoosh(.2),.3)
    for i in range(8):add(fx,C['GO']+i*.12,tom(120),.45)
    for i in range(7):add(fx,s('d1')+.12+i*.25,noise(.05,250,900,40),.55)
    for i in range(2):add(fx,C['d1'][1]+.25+i*.38,noise(.3,1800,9000,3)*(.4+.6*(rg.random(int(.3*sr))>.5)),.55)
    add(fx,C['d1'][1]+.6,slide(500,330,.3),.3)
    add(fx,C['SNAP'],slide(900,200,B[3]-C['SNAP']+.05),.5);add(fx,C['BACK'],whoosh(.4),1.2)
    for i in range(12):add(fx,C['BACK']+.45+i*.092,wood(300 if i%2 else 240,.08),.5)
