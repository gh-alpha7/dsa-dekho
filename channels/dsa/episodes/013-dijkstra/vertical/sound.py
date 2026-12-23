from sound_kit import *
def harp(f,d=.5):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-9*t)+.25*np.sin(6*np.pi*f*t)*np.exp(-16*t))*np.exp(-7*t)*np.minimum(1,t*700)
def bass(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)
def tick():t=T(.05);return np.sin(2*np.pi*1900*t)*np.exp(-100*t)
def horn():
    t=T(.16);return np.sign(np.sin(2*np.pi*430*t))*.25*np.sin(np.pi*t/.16)+.3*np.sin(2*np.pi*540*t)*np.sin(np.pi*t/.16)
def creak(d):t=T(d);return np.sin(2*np.pi*(150*t+90*t*t/d))*.4*np.sin(np.pi*t/d)*(.6+.4*np.sin(2*np.pi*17*t))
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/104;i=0;quiet=(q('b3',.6),C['pop']['CHAI'])
    arp=(0,7,12,16,12,7,4,7,0,7,12,19,16,12,7,4)
    while i*bt/4<E:                       # plucked strings over a light beat; almost silent before the first lift
        t=i*bt/4;s=i%16;r=(174.6,146.8,196,130.8)[(i//16)%4]
        if not quiet[0]<t<quiet[1]:
            if s in(0,6,8):add(mu,t,kick(.25),.45)
            if s in(4,12):add(mu,t,clap(),.22)
            if s%2==0:add(mu,t,hat(),.07);add(mu,t,harp(r*2**(arp[s]/12)*2,.35),.16)
            if s in(0,8,11):add(mu,t,bass(r/2),.42)
        i+=1
    H=lambda t,k,g=.5:add(fx,t,harp(392*2**(k/12)),g)
    for j,k in enumerate((0,4,7,12)):H(.02+j*.06,k,.4)
    add(fx,q('a1',.3),tick(),.4);add(fx,q('a1',.6),whoosh(.35),.8);add(fx,q('a1',.64),thud(),1.)
    for j,k in enumerate((0,4,7,12)):H(q('a2',.1)+j*.3,k,.6);add(fx,q('a2',.1)+j*.3,tick(),.3)
    add(fx,q('a2',.77),thud(),.8)
    add(fx,C['b1'][0]-.1,whoosh(.4),.6)
    for j in range(7):add(fx,C['b1'][0]-.02+j*.13,tick(),.4)
    for j in range(9):H(q('b1',.33)+j*.09,(0,2,4,7,9,12,14,16,19)[j],.25);add(fx,q('b1',.64)+j*.09,tick(),.35)
    add(fx,C['b2'][0],thud(),.6);add(fx,q('b2',.33),horn(),.5);add(fx,q('b2',.33)+.2,horn(),.5)
    for j in range(17):add(fx,q('b2',.38)+j*(q('b2',.9)-q('b2',.38))/17,tick(),.16)
    add(fx,q('b2',.93),thud(),.7)
    add(fx,C['b3'][0],whoosh(.6),.7);add(fx,C['b3'][0]+.5,thud(),.6);add(fx,q('b3',.45),clap(),.3);add(fx,q('b3',.62),creak(C['pop']['CHAI']-q('b3',.62)),.35)
    for n,k in zip(('CHAI','BANK','SCHOOL','PARK','MALL'),(0,4,7,9,12)):
        t=C['pop'][n];H(t,k,.8);H(t+.04,k+12,.3);add(fx,t,thud(),.7)
    g=C['pop']['GHAR'];add(fx,g-.45,creak(.45),.35);add(fx,g,thud(),1.);add(fx,g,clap(),.5)
    for j,k in enumerate((12,16,19,24)):H(g+j*.07,k,.6)
    add(fx,q('c3',.5),whoosh(.3),.4)
    for j in range(2):add(fx,q('d1',.24)+j*.22,harp(110,.4)*np.sin(2*np.pi*9*T(.4)),.6)
    for j,k in enumerate((0,4,7,12)):H(q('d1',.54)+j*.12,k,.6)
    add(fx,q('d1',.6),whoosh(1.2),.5)
    add(fx,C['d2'][0]-.06,thud(),.8);add(fx,C['d2'][0]+.2,thud(),1.);H(C['d2'][0]+.2,12,.6)
    add(fx,C['e1'][0]-.1,whoosh(.4),.5);H(C['e1'][0],0);H(C['e1'][0]+.1,7)
    s0=q('e1',.3);st=(C['e1'][1]-s0+.1)/6
    for j,k in enumerate((0,4,7,9,12,16)):H(s0+j*st,k,.6);add(fx,s0+j*st,tick(),.5)
    add(fx,C['g1'][0]-.12,whoosh(.4),.6)
    for j in range(5):add(fx,C['g1'][0]+.33+j*.12,tick(),.5)
    add(fx,q('g1',.42),thud(),.6);add(fx,C['g2'][0],thud(),.8)
    for j in range(5):add(fx,C['g2'][1]+j*.15,tick(),.35)
