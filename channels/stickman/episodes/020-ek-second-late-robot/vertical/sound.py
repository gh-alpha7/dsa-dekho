from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def ting(f,d=.45):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,9),(2.76,.3,14),(5.4,.12,20)))
def clang(f,d=.5):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.5,8),(1.47,.4,10),(2.09,.3,13),(3.3,.2,18)))
def servo(a,b,d):t=T(d);f=a*(b/a)**(t/d);p=2*np.pi*np.cumsum(f)/sr;return (np.sign(np.sin(p))*.25+.5*np.sin(p))*(.7+.3*np.sin(2*np.pi*31*t))*np.minimum(1,t*30)*np.minimum(1,(d-t)*20)
def tuba(f,d=.24):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*f*t)+.6*np.sin(4*np.pi*f*t))*np.minimum(1,t*90)*np.exp(-6*t)
def tick(k):t=T(.05);return (np.sin(2*np.pi*(1900 if k else 1450)*t)+.4*np.sin(2*np.pi*4300*t))*np.exp(-95*t)
def boom():
    t=T(.75);return np.sin(2*np.pi*(38*t+3.2*(1-np.exp(-22*t))))*np.exp(-5*t)+.5*noise(.75,120,1800,9)
LINE=[0,3,5,3,7,5,3,1];BASS=[98,98,131,98,147,131,117,110]
def groove(m,a,b,bt,g=1.,mel=True):
    i=0
    while a+i*bt/2<b-.04:
        t=a+i*bt/2
        if i%2==0:m.add(m.mu,t,tuba(BASS[i//2%8]),.5*g);m.add(m.mu,t,kick(.22),.45*g)
        else:m.add(m.mu,t,clap(),.16*g)
        m.add(m.mu,t,hat(),.09*g)
        if mel and i%8 in(0,2,3,5,6):m.add(m.mu,t,pluck(392*2**(LINE[(i*3)%8]/12),.2),.3*g)
        i+=1
def wait(m,c):   # the clock is the only thing you hear
    for k in range(8):m.add(m.fx,c+k*.125,tick(k%2==0),.55+.07*k)
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;CM,H=C['CMD'],C['HIT']
    # broken robot: sparks, groaning metal
    add(fx,0,clang(160,.9),.9);add(fx,0,thud(),.9);add(fx,.02,slide(500,60,.7),.45)
    for t in(.55,1.3,1.9,2.6,3.4,5.05,5.35,5.75):add(fx,t,noise(.09,2500,9000,25),.45)
    for k in range(9):
        if k/3.2<C['a2'][0]:add(fx,k/3.2,clang(410,.16),.35)
    groove(m,.45,C['CLOSE'],.4,.75);groove(m,C['CLOSE']+.05,C['SLAP'],.3,.9)
    add(fx,C['HOP']-.02,slide(260,720,.3),.4);add(fx,C['HOP']+.34,clang(190,.35),.8);add(fx,C['HOP']+.36,servo(130,70,.28),.3)
    add(fx,C['CLOSE']-.1,whoosh(.25),.7);add(fx,C['SPOON'],ting(1050,.6),1.1);add(fx,C['SPOON'],clang(620,.3),.8);add(fx,C['SPOON'],thud(),.5)
    for i,k in enumerate(('TAPE1','TAPE2','TAPE3')):add(fx,C[k]-.1,noise(.1,1500,8000,4),.6);add(fx,C[k],clap(),1.);add(fx,C[k],pluck(300+60*i,.1),.5)
    add(fx,C['SLAP'],clap(),1.3);add(fx,C['SLAP'],clang(230,.4),.9)
    for i,f in enumerate((262,392,523,784)):add(fx,C['WAKE']+i*.085,servo(f,f*1.01,.12),.5);add(fx,C['WAKE']+i*.085,ting(f*2,.3),.4)
    add(fx,C['WIDE']+.05,servo(60,190,.55),.7);add(fx,C['WIDE']+.55,thud(),1.)
    groove(m,C['b1'][0],CM[0]-.1,.36,1.)
    for i in range(6):wait(m,CM[i]) if i in(0,4,5) else [add(fx,CM[i]+k*.25,tick(k%2==0),.45) for k in range(4)]
    wait(m,CM[6])
    add(fx,C['COIN'],slide(500,900,.18),.3)
    for i in range(6):
        h=H[i];add(fx,h-.42,servo(120,260,.28),.32);add(fx,h-.14,whoosh(.18),1.2);big=1.25 if i in(4,5) else 1.
        add(fx,h,boom(),1.7*big);add(fx,h,thud(),1.*big);add(fx,h+.01,clang(140 if i<4 else 110,.5),.45)
        for k in range(6):add(fx,h+.14+k*.07+.02*(k%2),pluck(180+(k*97)%160,.05),.45)
    add(fx,H[5],clap(),2.);add(fx,H[4]+.35,ting(1250),.4);add(fx,H[4]+.5,ting(990),.35);add(fx,H[5]+.35,ting(1250),.4);add(fx,H[5]+.5,ting(990),.35)
    groove(m,C['b2'][0]+.1,C['b2'][1],.36,.9);add(fx,C['b2'][0]+.56*(C['b2'][1]-C['b2'][0])-.05,ting(1568),.6)
    groove(m,C['m1'][0]-.02,H[3]-.02,.3,1.05)
    for i,k in((1,.42),(2,.36),(3,.62)):add(fx,CM[i]+.04,whoosh(k),.8)
    add(fx,C['JUMP'],slide(800,240,.55),.35);add(fx,C['GRAB']-.05,thud(),.8);groove(m,C['GRAB'],CM[4]-.08,.3,.8,False)
    add(fx,C['SLIP'],slide(320,900,.3),.4);add(fx,C['FREE']+.16,slide(520,700,.12),.35)
    groove(m,H[4]+.75,CM[5]-.1,.34,1.);add(fx,C['TURN'],slide(420,300,.2),.25)
    add(fx,C['DUO'],whoosh(.3),.6);groove(m,C['e1'][0],C['e1'][1]-.1,.4,.6,False)
    d=(C['e2'][1]-H[6])/4
    for i in range(6):   # the late laugh: loudspeaker honks, spoon rattles
        t=H[6]+i*d
        if t>C['end']-.12:break
        add(fx,t,servo(150-8*i,105-8*i,.2),.9);add(fx,t,kick(.2),.7)
        for k in range(3):add(fx,t+.05+k*.05,ting(1900+130*k,.1),.4)
