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
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;H=lambda t,k,g=.5:add(fx,t,bell(523.25*2**(k/12)),g)
    hush=[(C['a3'][0]-.05,q('a3',.47)),(C['b3'][0]-.05,q('b3',.42)),(q('b3',.95),q('b4',.62)),(C['d3'][0]-.05,q('d3',.5))]
    tune=(0,4,7,4,9,7,4,2,0,4,7,12,9,7,4,2);i=0
    while i*bt/4<E:      # a bouncy bazaar beat: dholak, hat, marimba
        t=i*bt/4;s=i%16
        if not any(a<t<b for a,b in hush):
            if s in(0,6,8,14):add(mu,t,dhin(),.75)
            if s in(3,4,11,12):add(mu,t,tak(),.4)
            if s%2==0:add(mu,t,hat(),.07)
            if s%2==0 and t>C['b1'][0]-.15:add(mu,t,pluck(261.63*2**(tune[(i//2)%16]/12),.2),.2)
        i+=1
    for k in range(6):add(fx,.02+k*.24,squeak(),.35)
    add(fx,0.02,thud(),.9);add(fx,C['a2'][0]-.08,whoosh(.3),.8);add(fx,C['a2'][0]+.02,thud(),.9)
    for k in range(5):add(fx,C['a2'][0]+.2+k*.24,squeak(),.3)
    a=C['a3'][0];add(fx,a-.05,whoosh(.5),1.)
    for k in range(5):H(a+.25+k*.06,(12,16,19,24,28)[k],.35)
    add(fx,q('a3',.27),thud(),.7);add(fx,q('a3',.45),whoosh(.4),.8);add(fx,q('a3',.5),thud(),.9);H(q('a3',.74),7,.6);H(q('a3',.74)+.1,12,.6)
    add(fx,C['b1'][0]-.14,whoosh(.4),.7)
    for k,t in enumerate((q('b1',.3),q('b1',.56),q('b1',.86))):add(fx,t-.22,whoosh(.25),.5);add(fx,t,thud(),.7);H(t,(0,4,7)[k],.6)
    add(fx,C['b2'][0]-.1,whoosh(.4),.7)
    for k,t in enumerate((q('b2',.44),q('b2',.8))):add(fx,t-.22,whoosh(.25),.5);add(fx,t,thud(),.7);H(t,(0,7)[k],.6)
    r=C['b3'][0];add(fx,r,thud(),1.);add(fx,r+.02,buzz(.3),.7);x=q('b3',.42);add(fx,x,whoosh(.35),1.1);add(fx,x+.27,thud(),1.);add(fx,x+.27,clap(),.8)
    for k in range(5):H(x+.3+k*.06,(0,4,7,12,16)[k],.5)
    H(q('b3',.68),12,.6);H(q('b3',.68)+.1,16,.6)
    add(fx,C['b4'][0]-.08,whoosh(.35),.9);add(fx,C['b4'][0],thud(),1.);b=q('b4',.62);add(fx,b,crunch(),1.);add(fx,b+.32,crunch(),.6)
    c=C['c1'][0];add(fx,c-.2,whoosh(.4),.7);add(fx,c,thud(),1.);add(fx,c,clap(),.7)
    for k in range(5):H(c+.05+k*.06,(0,7,12,16,19)[k],.45)
    for k,f in enumerate((.42,.52,.62,.72,.8,.88)):add(fx,q('c1',f),tick(),.8);H(q('c1',f),(0,2,4,5,7,12)[k],.4)
    s=C['c2'][0]+.1;e=q('c2',.62)
    for k in range(6):H(s+(e-s)*k/6,(0,2,4,5,7,9)[k],.5)
    add(fx,e,thud(),1.);H(e,12,.7);H(e+.08,16,.6);H(q('c2',.72),19,.5)
    d=C['d1'][0]-.16;add(fx,d,whoosh(.4),.7)
    for k in range(15):add(fx,d+.08+k*.044,tick(),.35)
    h=q('d1',.55);add(fx,h,thud(),.8);H(h,9,.6);H(h+.12,14,.6)
    w0=C['d2'][0]+.25;w1=q('d2',.93);W=C['walk'];seen=0
    for k,(who,n) in enumerate(W):
        if n>seen:seen=n;add(fx,w0+(w1-w0)*(k/(len(W)-1))**(1/1.25),bell(330*2**((n%12)/12),.12),.42)
    add(fx,w1,buzz(.35),.8);add(fx,C['d3'][0]-.05,whoosh(.4),1.)
    A=q('d3',.5);add(fx,A,whoosh(.35),1.2);add(fx,A+.3,thud(),1.2);add(fx,A+.3,clap(),.8)
    for k in range(6):H(A+.34+k*.08,(0,4,7,12,16,19)[k],.5)
    add(fx,q('d3',.74),thud(),.6)
    g=C['e1'][0]-.16;add(fx,g,whoosh(.4),.7)
    for k in range(9):H(g+.05+k*.1,k*2-4,.35)
    add(fx,g+1.,buzz(.3),.5);u=q('e1',.5);add(fx,u,whoosh(.4),.8);add(fx,u+.8,thud(),.9);H(u+.8,7,.6);H(u+.95,12,.6);x=q('e1',.84);add(fx,x,thud(),.7);add(fx,x+.2,buzz(.4),1.)
    l=C['e2'][0]-.14;add(fx,l,whoosh(.4),.7);a=l+.3;b=q('e2',.64)
    for j in range(1,20):t=a+(b-a)*(j/19)**(1/1.15);add(fx,t,bell(261.63*2**(j/12),.2),.55);add(fx,t,tick(),.5)
    add(fx,b,thud(),1.1);add(fx,b,clap(),.8)
    for k in range(6):H(b+.05+k*.07,(7,12,16,19,24,28)[k],.5)
    z=C['g1'][0]-.2;add(fx,z,whoosh(.4),.7)
    for k in range(6):add(fx,z+.12+k*.07,tick(),.7);H(z+.12+k*.07,(0,2,4,5,7,9)[k],.3)
    for k in range(4):t=q('g1',.6)+k*.3;add(fx,t+.18,thud(),.8);H(t+.18,(0,4,7,2)[k],.6)
    k=C['g2'][0];add(fx,k,thud(),.9);H(k,12,.5);t=k+.5
    while t<E-.1:add(fx,t,tick(),.4);t+=.34
