from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def ting(f,d=.45):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,9),(2.76,.3,14),(5.4,.12,20)))
def clang(f,d=.5):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.5,8),(1.47,.4,10),(2.09,.3,13),(3.3,.2,18)))
def boing(d=.5):t=T(d);f=190+130*np.sin(2*np.pi*11*t)*np.exp(-5*t)+260*t;return np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-5*t)*np.minimum(1,t*200)
def boom(d=.9):t=T(d);return np.sin(2*np.pi*(38*t+3.2*(1-np.exp(-22*t))))*np.exp(-4.5*t)+.55*noise(d,120,1800,7)
def horn(d=.34,f=311):
    t=T(d);return np.tanh(2.*sum(np.sin(2*np.pi*f*m*t)/n for n,m in((1,1),(1.3,1.26),(2.,2.)))*.6)*np.minimum(1,t*50)*np.minimum(1,(d-t)*25)
def engine(d,a,b):
    t=T(d);f=a+(b-a)*t/d;p=2*np.pi*np.cumsum(f)/sr;return np.tanh(1.6*(np.sin(p)+.6*np.sin(2*p)+.3*np.sin(3*p+1)))*np.minimum(1,t*3)*np.minimum(1,(d-t)*2)*(.8+.2*np.sin(2*np.pi*9*t))
def cluck(f=620):t=T(.11);k=f*(1+.5*np.sin(np.pi*t/.11));return np.tanh(2*np.sin(2*np.pi*np.cumsum(k)/sr))*np.sin(np.pi*t/.11)**.6
def reed(f,d):   # harmonium-like lead
    t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.33*np.sin(6*np.pi*f*t)+.2*np.sin(8*np.pi*f*t))*np.minimum(1,t*40)*np.minimum(1,(d-t)*25)*.5
BASS=[110,110,146.8,110,164.8,110,146.8,98];MEL=[0,4,7,9,7,4,2,4,0,-3,0,4,2,0,-1,0]
def groove(m,a,b,bt=.4,g=1.,lead=True):
    i=0
    while a+i*bt/2<b-.05:
        t=a+i*bt/2
        if i%2==0:m.add(m.mu,t,kick(.24),.5*g);m.add(m.mu,t,pluck(BASS[i//2%8],.3),.6*g)
        else:m.add(m.mu,t,clap(),.15*g)
        if i%4==3:m.add(m.mu,t+bt/4,kick(.15),.25*g)
        m.add(m.mu,t,hat(),.09*g)
        if lead and i%8 not in(3,7):m.add(m.mu,t,reed(440*2**(MEL[i%16]/12),bt*.42),.15*g)
        i+=1
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    add(fx,0,thud(),1.);add(fx,.02,horn(.2),.35);add(fx,C['POP']-.02,slide(300,900,.2),.4)
    for i in range(6):add(fx,.3+i*.5,noise(.08,300,1500,20),.35)
    for d in(0,.13):add(fx,C['a1'][0]+1.5+d,cluck(600),.3)
    groove(m,.2,C['SIT']-.05,.4,.85)
    add(fx,C['LAY'],noise(.14,900,5000,14),.6)
    add(fx,C['SIT'],boom(.6),1.3);add(fx,C['SIT'],thud(),.9);add(fx,C['SIT']+.04,boing(),.75);add(fx,C['SIT']+.05,slide(280,1000,.5),.3);add(fx,C['RACK'],clang(240,.4),.8);add(fx,C['RACK'],thud(),.7)
    groove(m,C['b2'][0],C['SHUT']-.1,.4,.85);add(fx,C['TOSS'],whoosh(.3),.6)
    add(fx,C['SHUT']-.16,noise(.16,800,5000,1),.8);add(fx,C['SHUT'],clang(150,.5),1.3);add(fx,C['SHUT'],thud(),1.2)
    add(fx,C['PUNCH']-.12,whoosh(.18),1.);add(fx,C['PUNCH'],clang(210,.4),1.);add(fx,C['PUNCH'],thud(),1.2)
    for i in range(9):   # the brawl
        t=C['BRAWL']+i*.115
        if t<C['PEACE']-.05:add(fx,t,thud() if i%2 else clap(),.75);add(fx,t+.05,pluck(200+(i*83)%260,.07),.4)
    n=C['STALL']-C['SLIDE'];add(mu,C['SLIDE'],engine(n+.2,48,96),.42);add(fx,C['SLIDE']+.05,horn(.22),.55);add(fx,C['SLIDE']+.33,horn(.3),.55)
    add(fx,C['PEACE'],pluck(660,.2),.6);groove(m,C['c1'][0]+.25,C['STALL']-.05,.36,1.)
    # silence: only a drip of the stall and one cluck
    add(mu,C['STALL'],slide(300,120,.7),.5)
    for i in range(3):add(fx,C['STALL']+.55+i*.4,ting(1500-90*i,.25),.3)
    for d in(0,.13,.3):add(fx,C['STALL']+.95+d,cluck(560+80*(d>.2)),.45)
    add(fx,C['WIDE']-.05,whoosh(.4),.9);add(fx,C['WIDE']+.05,boom(.7),.8)
    for i,f in enumerate((392,370,349,262)):add(fx,C['c3'][1]+.05+i*.24,reed(f,.22 if i<3 else .4),.6)
    add(fx,C['c3'][1]+.36,pluck(330,.2),.7);groove(m,C['d1'][0],C['PUSH']-.1,.36,.85)
    add(fx,C['OUT'],slide(300,700,.25),.35)
    for k,f in(('CHAP1',520),('CHAP2',390)):add(fx,C[k],clap(),1.4);add(fx,C[k],clang(f,.4),1.);add(fx,C[k],thud(),.5)
    add(fx,C['d3'][1]+.1,slide(260,800,.3),.35)
    add(fx,C['PUSH']-.1,noise(.35,150,900,5),.8);groove(m,C['PUSH']+.1,C['W1'],.32,1.05)
    for i in range(12):   # the plates rattle faster and faster
        t=C['PUSH']+2.3*(1-(1-i/12)**.6)
        if t<C['W1']-.05:add(fx,t,clang(700+60*(i%3),.12),.28)
    for k,f in(('W1',520),('W2',390)):
        add(fx,C[k],clang(f,.6),1.3);add(fx,C[k],thud(),1.)
    add(fx,C['W1'],noise(C['CRASH']-C['W1'],1500,7000,.6),.5);add(fx,C['W1']+.1,slide(900,300,.7),.35)
    add(fx,C['CRASH'],boom(1.2),2.);add(fx,C['CRASH'],thud(),1.4);add(fx,C['CRASH'],clang(110,.9),1.)
    for i in range(9):add(fx,C['CRASH']+.1+i*.1,thud() if i%3 else clang(260+i*40,.3),.7*(1-i/12))
    for k in range(6):add(fx,C['CRASH']+.75+.12*k*(1+.12*k),ting(1100-60*k,.2),.35)   # the plate spins to rest
    for d in(0,.13):add(fx,C['CLEAR']-.02+d,cluck(600),.45)
    for h in(C['e1'][0]+.12,m.q('e1',.5)):add(fx,h,ting(1318,.4),.45);add(fx,h,pluck(660,.15),.4)
    add(fx,m.q('e2',.36),reed(147,.4),.8);add(fx,m.q('e2',.36),thud(),.8)
    add(mu,C['f1'][0]-1.1,engine(C['end']-C['f1'][0]+1.1,100,62),.45);add(fx,C['f1'][0]-.55,horn(.18),.5);add(fx,C['f1'][0]-.3,horn(.24),.5)
    for i,f in enumerate((523,494,440,392,330)):add(fx,C['f1'][1]+.05+i*.16,reed(f,.15 if i<4 else .3),.5)
