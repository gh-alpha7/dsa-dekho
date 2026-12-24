from sound_kit import *
def mal(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*3.93*f*t)*np.exp(-22*t))*np.exp(-10*t)*np.minimum(1,t*900)
def bass(f,d=.26):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def boing(d=.5):t=T(d);return np.sin(2*np.pi*(170*t+55/(2*np.pi*11)*np.sin(2*np.pi*11*t)*np.exp(-4*t)*2))*np.exp(-6*t)*np.minimum(1,t*300)
def beep(f,d=.09):t=T(d);return np.sign(np.sin(2*np.pi*f*t))*.22*np.minimum(1,(d-t)*80)*np.minimum(1,t*400)
def buzz(d=.35):t=T(d);return np.sign(np.sin(2*np.pi*112*t))*.3*np.minimum(1,(d-t)*30)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;i=0;W=C['wear'];S=C['snap'];N=C['enter'];hero=q('c4',.79)
    arp=(0,4,7,9,12,9,7,4,0,4,7,12,16,12,9,7);H=lambda t,k,g=.5:add(fx,t,mal(523.25*2**(k/12)),g)
    while i*bt/4<E:                          # a cheeky marimba groove; it holds its breath on KAISE and before HERO
        t=i*bt/4;s=i%16;r=(130.8,110,146.8,98)[(i//16)%4]
        if not(q('a3',.8)<t<C['b1'][0]-.15 or hero-.35<t<hero):
            if s in(0,8,10):add(mu,t,kick(.25),.5)
            if s in(4,12):add(mu,t,clap(),.25)
            if s%2:add(mu,t,hat(),.06)
            if s in(0,3,6,8,11,14):add(mu,t,mal(r*2**(arp[s]/12)*4,.3),.17)
            if s in(0,3,8,11):add(mu,t,bass(r/2 if r>120 else r),.4)
        i+=1
    for j,k in enumerate((0,7,12)):add(fx,.02+j*.08,beep(660*2**(k/12)),.5)
    add(fx,.85,boing(),.9);add(fx,q('a1',.45),whoosh(.3),.5);add(fx,q('a1',.7),boing(),1.);add(fx,q('a1',.7)+.3,boing(),.6)
    add(fx,C['a2'][0]-.1,whoosh(.35),.8);add(fx,q('a2',.42),thud(),.7);add(fx,q('a2',.62),buzz(),.7)
    a=C['a3'][0]-.12;st=(q('a3',.62)-.95-a)/14
    for j in range(14):add(fx,a+j*st,beep(440+j*45,.05),.35);add(fx,a+j*st,tick(),.4)
    add(fx,q('a3',.42),thud(),1.);H(q('a3',.42),7,.6);H(q('a3',.42)+.09,12,.6)
    add(fx,q('a3',.72),thud(),.6);add(fx,q('a3',.88),thud(),.9);add(fx,q('a3',.88),boing(),.5)
    b=C['b1'][0]-.18
    for j in range(8):add(fx,b+.05+j*.075,whoosh(.2),.35);H(b+.4+j*.075,(12,9,7,4,2,0,-3,-5)[j],.3);add(fx,b+.78+j*.13,tick(),.45)
    H(q('b2',.2),0,.8);add(fx,q('b2',.6),thud(),.6);H(q('b2',.6),4,.6);H(q('b2',.68),7,.6);H(q('b2',.84),9,.6)
    for j in range(6):add(fx,C['b2'][1]-.1+j*.055,tick(),.4)
    add(fx,C['b3'][0]-.05,whoosh(.35),.7)
    for j,(g,t) in enumerate(sorted(N.items(),key=lambda x:x[1])):add(fx,t,whoosh(.25),.35);H(t+.28,(0,4,7,9,12,14,16,19)[j],.8)
    for t in W:add(fx,t+.28,thud(),.7);add(fx,t,whoosh(.28),.45)
    for t in S.values():add(fx,t,clap(),.45);add(fx,t,tick(),.5)
    add(fx,C['stop'],buzz(),.9);add(fx,C['stop'],thud(),.6)
    for j,k in enumerate((0,4,7,12,16,19)):H(hero+j*.06,k,.7)
    add(fx,hero,thud(),1.);add(fx,hero,clap(),.7);add(fx,hero+.4,tick(),.8)
    d=C['d1'][0]-.14;add(fx,d,whoosh(.4),.6)
    for j in range(8):H(d+.14+j*.07,(0,2,4,7,9,12,14,16)[j],.45);add(fx,d+.62+j*.1,whoosh(.2),.25)
    add(fx,q('d1',.48),thud(),.9);add(fx,q('d1',.8),thud(),.9)
    f=C['d2'][0]-.14;add(fx,f,whoosh(.4),.5)
    for j in range(4):H(f+.15+j*.25,j*4,.6)
    g,h=q('d2',.3),q('d2',.5);add(fx,g+.12,thud(),1.);add(fx,h+.1,buzz(),.8);add(fx,h+.1,thud(),.6);add(fx,h+1.25,whoosh(.3),.5);H(h+1.3,7,.7);H(h+1.9,12,.8)
    add(fx,C['g1'][0]-.16,whoosh(.4),.6)
    for j,u in enumerate((.36,.46,.6,.7)):H(q('g1',u),j*3,.6);add(fx,q('g1',u),tick(),.5)
    add(fx,q('g1',.82),thud(),.6);add(fx,C['g2'][0],thud(),.8);t=q('g1',.82)
    while t<E-.1:add(fx,t,tick(),.28);t+=.34
