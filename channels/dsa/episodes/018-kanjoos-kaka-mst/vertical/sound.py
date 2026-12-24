from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def dhin(d=.3):t=T(d);return np.sin(2*np.pi*(86*t+2.*(1-np.exp(-26*t))))*np.exp(-12*t)*np.minimum(1,t*600)
def tak(d=.08):t=T(d);return (ss.lfilter(*ss.butter(2,[1500/(sr/2),5200/(sr/2)],'band'),rg.standard_normal(len(t)))+.5*np.sin(2*np.pi*820*t))*np.exp(-60*t)
def buzz(d=.35):t=T(d);return np.sign(np.sin(2*np.pi*112*t))*.3*np.minimum(1,(d-t)*30)
def crunch():
    o=np.zeros(int(.5*sr))
    for k in range(9):
        a=ss.lfilter(*ss.butter(2,[1800/(sr/2),7500/(sr/2)],'band'),rg.standard_normal(int(.035*sr)))*np.exp(-90*T(.035));i=int((k*.045+rg.random()*.02)*sr);o[i:i+len(a)]+=a*(1-k*.07)
    return o*1.6
def squeak(d=.16):t=T(d);return np.sin(2*np.pi*(700*t+900*t*t))*.35*np.sin(np.pi*t/d)
def zap(d=.16):t=T(d);return np.sign(np.sin(2*np.pi*(180*t+900*t*t)))*.3*np.exp(-16*t)
def click():t=T(.09);return (np.sin(2*np.pi*900*t)+rg.standard_normal(len(t))*.7)*np.exp(-70*t)
def cry(d=.3):t=T(d);return np.sin(2*np.pi*(620*t-520*t*t+4/28*np.sin(2*np.pi*14*t)))*.35*np.sin(np.pi*t/d)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/108;L=C['log'];H=lambda t,k,g=.5:add(fx,t,bell(523.25*2**(k/12)),g)
    off=q('e1',.58);dark=C['g1'][0]-.2
    hush=[(C['a4'][0]-.05,q('a4',.5)),(C['b4'][0]-.05,C['c1'][0]-.05),(q('c4',.05),q('c4',.34)),(q('d1',.72),q('d1',.95)),(C['e1'][0]-.1,dark)]
    tune=(0,3,7,3,10,7,5,3,0,3,7,12,10,7,5,3);i=0
    while i*bt/4<E:      # sneaky, a miser on tiptoe: dholak, hat, plucked minor tune
        t=i*bt/4;s=i%16;lit=q('c4',.34)<t<C['d4'][0]
        if not any(a<t<b for a,b in hush):
            if s in(0,6,8,11):add(mu,t,dhin(),.75)
            if s in(4,12):add(mu,t,tak(),.45)
            if s%2==0 or lit:add(mu,t,hat(),.07)
            if s%2==0 and t>.3:add(mu,t,pluck(220*2**(tune[(i//2)%16]/12)*(2 if lit else 1),.2),.22)
        i+=1
    add(fx,.02,thud(),1.);add(fx,.02,clap(),.7)
    h=q('a1',.62);add(fx,h,thud(),1.2);add(fx,h,clap(),1.);add(fx,h,buzz(.3),.6)
    for k in range(5):add(fx,.25+k*.36,cry(),.4)
    a=C['a2'][0]-.16;add(fx,a,whoosh(.4),.8)
    for k in range(10):add(fx,a+.12+k*.07,tick(),.8);H(a+.12+k*.07,(0,2,4,5,7,9,11,12,14,16)[k],.25)
    s,e=C['a3'][0]+.25,C['a4'][0]-.04;t=s
    while t<e-.3:add(fx,t,bell(400+500*(t-s)/(e-s),.08),.3);t+=1/11
    add(fx,q('a3',.84),thud(),1.);H(q('a3',.84),12,.5)
    a=C['a4'][0]-.05;add(fx,a-.1,whoosh(.3),1.);add(fx,a+.08,thud(),1.2);add(fx,q('a4',.5),thud(),.9);add(fx,q('a4',.5),clap(),.6)
    a=C['b1'][0]-.05
    for k in range(12):add(fx,a+.35+k*.03,tick(),.6)
    AT=[q('b1',.6),q('b2',.02),q('b2',.27),q('b2',.52),q('b2',.77),q('b3',.08),q('c2',.05),q('c2',.35),q('c2',.65),C['c3'][0]-.12,q('c3',.42),C['c4'][0]-.05]
    REJ={5:C['b4'][0]+.05,9:C['c3'][0]+.1,10:q('c3',.6)};n=0
    for i,t in enumerate(AT):
        add(fx,t,zap(),.6)
        if L[i][3]:add(fx,t+.18,thud(),.7);H(t+.18,(0,2,4,5,7,9,11,12,16)[n],.6);n+=1
        else:r=REJ[i];add(fx,r,buzz(.3),.9);add(fx,r,clap(),.8);add(fx,r+.05,whoosh(.4),.9)
    add(fx,C['b3'][0]-.1,whoosh(.4),.7);add(fx,C['b4'][0]-.02,thud(),1.2)
    g=q('c1',.26);add(fx,g,whoosh(.3),.5);H(g,7,.5);H(g+.1,12,.5);d=q('c1',.56);add(fx,d,thud(),.7)
    for k in range(3):H(d+.15+k*.08,(0,4,7)[k],.5)
    t0=q('c4',.34);add(fx,t0-.04,click(),1.);H(t0,0,.6);D=max(x[2] for x in C['light'])
    for k in range(D+1):H(t0+(k+1)*.14,(4,7,12,16,19,24,28,31,36)[k%9],.55)
    add(fx,t0+.5,thud(),.9)
    a=C['d1'][0]-.2;add(fx,a,whoosh(.4),.8)
    for k in range(9):add(fx,a+.4+k*.078,tick(),.6);add(fx,a+.6+k*.078,tick(),.6)
    H(q('d1',.45),7,.6);H(q('d1',.52),7,.6);t=q('d1',.74);add(fx,t,thud(),1.2);add(fx,t,clap(),.9)
    add(fx,C['d2'][0]-.12,whoosh(.4),.8);s,e=q('d2',.2),q('d2',.35)
    for k in range(19):H(s+(e-s)*k/19,k%12,.3)
    add(fx,e,thud(),1.);H(e,12,.6);s,e=q('d2',.48)+.4,q('d2',.84);t=s
    while t<e:add(fx,t,tick(),.8);t+=.17-.11*(t-s)/(e-s)
    add(fx,e+.15,thud(),1.2);add(fx,e+.15,clap(),.9)
    for k in range(5):H(e+.17+k*.06,(0,4,7,12,16)[k],.5)
    add(fx,C['d4'][0]-.16,whoosh(.4),.8);t=q('d4',.28);add(fx,t,thud(),.8);t=q('d4',.5)
    for k in range(16):add(fx,t+k*.035,tick(),.7)
    t=q('d4',.74);add(fx,t,zap(),.7);add(fx,t+.02,thud(),1.);add(fx,t,whoosh(.5),.8)
    for k in range(4):H(t+.04+k*.07,(7,12,16,19)[k],.5)
    t=C['d5'][0]+.02;add(fx,t-.15,whoosh(.3),.8);add(fx,t+.08,thud(),1.2);add(fx,t+.08,clap(),.8)
    for k,f in enumerate((.4,.54,.67)):add(fx,q('d5',f),whoosh(.2),.6);add(fx,q('d5',f)+.14,thud(),.7);H(q('d5',f)+.14,(0,4,7)[k],.5)
    t=C['e1'][0];add(fx,t-.15,whoosh(.3),.9);add(fx,t,thud(),1.1);add(fx,off,click(),1.6);add(fx,off+.01,dhin(.5),1.)
    a=dark;add(fx,a,whoosh(.4),.8)
    for k in range(4):add(fx,a+.15+k*.09,tick(),.8);H(a+.15+k*.09,(0,4,7,12)[k],.35)
    for k in range(5):t=q('g1',.42)+k*.24;add(fx,t,zap(),.4);add(fx,t+.15,thud(),.7);H(t+.15,(0,2,4,5,7)[k],.55)
    t=C['g2'][0];add(fx,t,thud(),.9);H(t,12,.5);t+=.5
    while t<E-.1:add(fx,t,tick(),.45);t+=.34
