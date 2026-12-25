from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def dhol(d=.3):t=T(d);return np.sin(2*np.pi*(78*t+2.4*(1-np.exp(-24*t))))*np.exp(-11*t)*np.minimum(1,t*600)
def tin(d=.1):t=T(d);return (ss.lfilter(*ss.butter(2,[1300/(sr/2),4800/(sr/2)],'band'),rg.standard_normal(len(t)))+.6*np.sin(2*np.pi*640*t))*np.exp(-48*t)
def shehnai(f,d=.2):t=T(d);p=2*np.pi*f*t+.25*np.sin(2*np.pi*6*t);return sum(np.sin(k*p)/k**.9 for k in(1,2,3,4,5))*.3*np.minimum(1,t*60)*np.minimum(1,(d-t)*30)
def boing(d=.3):t=T(d);return np.sin(2*np.pi*(260*t+520*t*t))*np.exp(-6*t)*.7
def shutter():
    o=np.zeros(int(.2*sr))
    for p in(0,.07):
        a=clap()[:int(.05*sr)];i=int(p*sr);o[i:i+len(a)]+=a
    return o*1.5
def flashy(d=.5):t=T(d);return np.sin(2*np.pi*(5200*t-1800*t*t))*np.exp(-9*t)*.2
def buzz(d=.35):t=T(d);return np.sign(np.sin(2*np.pi*112*t))*.3*np.minimum(1,(d-t)*30)
def steam(d=.35):t=T(d);return ss.lfilter(*ss.butter(2,3500/(sr/2),'high'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)*.6
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;H=lambda t,k,g=.5:add(fx,t,bell(523.25*2**(k/12)),g)
    hush=[(C['a2'][0]-.1,C['a2'][0]+.35),(q('a4',.58)-.05,q('a4',.72)),(C['c2'][0]-.1,q('c2',.38)),(q('c4',.5),q('c4',.7)),(C['d2'][1]-.1,C['d3'][0]+.5)]
    tune=(0,4,7,9,7,4,2,4,0,4,7,12,11,9,7,4);i=0
    while i*bt/4<E:          # baraat groove: dhol, a small shehnai, plucks
        t=i*bt/4;s=i%16;quiz=t>C['g1'][0]-.2
        if not any(a<t<b for a,b in hush):
            if s in(0,3,6,10,12):add(mu,t,dhol(),.8)
            if s in(4,7,14,15):add(mu,t,tin(),.5)
            if s%2==0:add(mu,t,hat(),.08);n=tune[(i//2)%16];add(mu,t,pluck(261.6*2**(n/12),.2),.2)
            if s%4==0 and not quiz and (i//16)%2==0:add(mu,t,shehnai(523.25*2**(tune[(i//4)%16]/12),bt*.9),.14)
        i+=1
    add(fx,.0,thud(),1.);add(fx,.12,shutter(),1.);add(fx,.13,flashy(),.9);add(fx,.35,whoosh(.4),.7)
    for k in range(4):add(fx,.45+k*.42,boing(.22),.3)
    a=C['a2'][0]-.1;add(fx,a,clap(),1.);add(fx,a,thud(),1.3);add(fx,a,whoosh(.4),1.);add(fx,a+.2,steam(),.7);g=q('a2',.5);add(fx,g,thud(),1.);add(fx,g,steam(),.7);add(fx,g+.28,dhol(),.9);add(fx,g+.56,dhol(),.9)
    a=C['a3'][0];add(fx,a-.1,whoosh(.35),.9);add(fx,a+.3,boing(),.8);a=q('a3',.22);add(fx,a,thud(),.9);add(fx,a+.05,boing(.25),.4);a=q('a3',.6)-.1
    for k in range(14):add(fx,a+k*.036,tick(),.6);H(a+k*.036,k,.13)
    add(fx,a+.55,thud(),1.);H(a+.55,12,.5)
    s,e=C['a4'][0]+.05,q('a4',.45);t=s
    while t<e:add(fx,t,bell(300+700*(t-s)/(e-s),.08),.3);add(fx,t,tick(),.5);t+=.075
    add(fx,e,buzz(.4),.9);add(fx,e,thud(),1.);a=q('a4',.58);add(fx,a,whoosh(.4),.9);H(a+.1,5,.4);a=q('a4',.72);add(fx,a,thud(),1.3);add(fx,a,clap(),.9)
    for k in range(4):H(a+.05+k*.07,(0,4,7,12)[k],.5)
    a=C['b1'][0]-.14;add(fx,a,whoosh(.4),.7)
    for sd,o in((0,.35),(1,.75)):
        for k in range(4):t=a+.15+o+k*.07+.3;add(fx,t,thud(),.35);H(t,(0,2,4,5)[k]+sd*7,.35)
    J=[q('b2',.74),q('b3',.42),C['b3'][1]+.02,q('b5',.08),q('b5',.19),q('b5',.31),q('b5',.7),q('b5',.86)]
    for k in range(6):
        t=(q('b2',.2),C['b3'][0]-.08,q('b3',.58),C['b5'][0]-.05,J[3]+.1,J[4]+.1)[k]
        add(fx,t+.14,tick(),1.2);add(fx,t+.14,tin(),.5)
    for k,t in enumerate(J):add(fx,t,boing(.26),.55);add(fx,t+.36,thud(),.75);H(t+.36,(0,2,4,5,7,9,11,12)[k],.6)
    for k in range(3):H(C['b4'][0]+.2+k*.1,(9,7,5)[k],.35)
    t=q('b4',.36);add(fx,t,whoosh(.35),.8)
    for k in range(3):H(q('b4',.66)+k*.1,(7,11,14)[k],.5)
    t=q('b5',.38);add(fx,t,thud(),.9);add(fx,t,clap(),.7);t=J[7]+.4;add(fx,t,clap(),.8)
    a=C['c1'][0]-.1;add(fx,a,whoosh(.4),.8);H(q('c1',.36),7,.5);H(q('c1',.44),10,.5);rw=q('c1',.68);add(fx,rw,whoosh(.25),.9);add(fx,rw+.22,whoosh(.25),.9);add(fx,rw+.45,thud(),.8)
    add(fx,C['c2'][0]-.1,whoosh(.4),.6);t=q('c2',.4);add(fx,t,thud(),1.)
    for k in range(5):H(t+k*.07,(0,4,7,12,16)[k],.5)
    for r,k in((q('c3',.1),0),(q('c3',.36),4),(q('c3',.68),7)):add(fx,r,whoosh(.25),.6);add(fx,r+.24,thud(),1.);H(r+.24,k,.6);H(r+.3,k+5,.45)
    s,e=C['c4'][0]+.16,q('c4',.46)
    for k in range(10):t=s+(e-s)*(k+.7)/10;add(fx,t,dhol(),.8);H(t,(0,2,4,5,7,9,11,12,14,16)[k],.5);add(fx,t-.08,whoosh(.14),.5)
    add(fx,e,thud(),1.2);a=q('c4',.55);add(fx,a,whoosh(.2),.6);add(fx,a+.4,buzz(.18),.5);H(a+.33,7,.5);t=q('c4',.7);add(fx,t,thud(),1.3);add(fx,t,clap(),1.)
    for k in range(5):H(t+.04+k*.06,(0,4,7,12,16)[k],.5)
    add(fx,C['d1'][0]-.16,whoosh(.4),.8);t=q('d1',.4);add(fx,t,thud(),1.3);add(fx,t,clap(),.9);H(t,12,.6);H(q('d1',.55),7,.5)
    a=C['d2'][0]-.1;add(fx,a,whoosh(.4),.8)
    for k in range(3):add(fx,a+.2+k*.45,bell(1050,.12),.6)
    f=C['d2'][1];add(fx,f,shutter(),1.4);add(fx,f+.01,flashy(),1.2)
    a=C['d3'][0];add(fx,a,thud(),1.3);add(fx,a,buzz(.3),.8);t=q('d3',.3);add(fx,t,whoosh(.35),.8);add(fx,t+.3,boing(),.6);t=q('d3',.72)
    for k in range(3):add(fx,t+k*.13,shehnai(392*2**(-k*2/12),.14),.5)
    a=C['g1'][0]-.2;add(fx,a,whoosh(.4),.8)
    for sd,fr in((0,.1),(1,.56)):
        for k in range(3):t=q('g1',fr)+k*.2+.18;add(fx,t,thud(),.7);H(t,(0,2,4)[k]+sd*7,.5)
    t=C['g2'][0];add(fx,t,thud(),.9);H(t,12,.5);t+=.5
    while t<E-.1:add(fx,t,tick(),.5);t+=.34
