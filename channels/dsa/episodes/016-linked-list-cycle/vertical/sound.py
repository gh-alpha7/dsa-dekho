from sound_kit import *
def dhin(d=.32):t=T(d);return np.sin(2*np.pi*(82*t+2.2*(1-np.exp(-26*t))))*np.exp(-11*t)*np.minimum(1,t*600)
def tak(d=.09):t=T(d);return (ss.lfilter(*ss.butter(2,[1500/(sr/2),5200/(sr/2)],'band'),rg.standard_normal(len(t)))+.5*np.sin(2*np.pi*760*t))*np.exp(-55*t)
def reed(f,d=.3):   # a small shehnai
    t=T(d);p=2*np.pi*f*t+.12*np.sin(2*np.pi*6*t)*np.minimum(1,t*5);return sum(np.sin(k*p)/k**1.1 for k in(1,2,3,4,5))*.3*np.minimum(1,t*45)*np.minimum(1,(d-t)*18)
def horn(d=.16):t=T(d);return (np.sign(np.sin(2*np.pi*415*t))+np.sign(np.sin(2*np.pi*523*t)))*.17*np.minimum(1,t*300)*np.minimum(1,(d-t)*60)
def putt(d):t=T(d);return np.sin(2*np.pi*62*t+2*np.sin(2*np.pi*23*t))*(.55+.45*np.sign(np.sin(2*np.pi*23*t)))*np.sin(np.pi*t/d)
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def buzz(d=.35):t=T(d);return np.sign(np.sin(2*np.pi*112*t))*.3*np.minimum(1,(d-t)*30)
def ghost(d=1.):t=T(d);return np.sin(2*np.pi*(520*t+26*np.sin(2*np.pi*1.4*t)))*np.sin(np.pi*t/d)**2*.6
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/104;H=lambda t,k,g=.5:add(fx,t,bell(523.25*2**(k/12)),g);MV=C['move'];gh=q('a5',.78)
    tune=(0,None,4,5,7,None,5,4,1,None,4,1,0,None,None,None);i=0
    while i*bt/4<E:       # wedding dhol (chaal); the fog holds its breath, the countdown runs on the dhol alone
        t=i*bt/4;s=i%16
        quiet=C['a3'][0]-.1<t<C['a4'][0]-.15 or gh-.05<t<C['fog'];count=C['e3'][0]<t<MV[-1][1]
        if not quiet:
            if s in(0,6,8,14):add(mu,t,dhin(),.75)
            if s in(3,4,7,11,12,15):add(mu,t,tak(),.42)
            if s%2==0:add(mu,t,hat(),.06)
            n=tune[(i//2)%16]
            if n is not None and i%2==0 and not count and (t<C['a2'][0] or C['b1'][0]<t):add(mu,t,reed(293.66*2**(n/12),bt/2*1.05),.17)
        i+=1
    for a in(C['a1'][0]-.1,C['a4'][0]-.14):add(fx,a,horn(),.8);add(fx,a+.2,horn(.26),.8);add(fx,a,putt(1.7),.4)
    out=q('a2',.44);add(fx,out,putt(1.),.6);add(fx,out+.05,whoosh(.7),.9)
    for k in range(4):add(fx,C['a3'][0]+.05+k*.33,tick(),.7)
    add(fx,C['a4'][0]-.3,whoosh(.5),1.);add(fx,q('a4',.55),thud(),.8)
    add(fx,C['a5'][0],thud(),.6)
    for k,u in enumerate((.2,.4,.55)):add(fx,q('a5',u),thud(),.8);H(q('a5',u),k*3,.4)
    add(fx,gh,ghost(),.8)
    b=C['fog'];add(fx,b-.05,whoosh(.9),1.3)
    for k in range(6):H(b+.2+k*.07,(0,4,7,12,16,19)[k],.4)
    add(fx,q('b1',.24),thud(),.7);add(fx,q('b1',.6),thud(),.9);H(q('b1',.6),12,.6);H(q('b1',.6)+.1,16,.6)
    add(fx,q('c1',.02),whoosh(.9),.6);add(fx,q('c1',.5),horn(),.45);add(fx,q('c1',.62),thud(),.9);H(q('c1',.62),7,.6);H(q('c1',.62)+.09,12,.6)
    add(fx,C['c2'][0]-.05,whoosh(.5),.9);add(fx,C['c2'][0]+.4,putt(1.3),.6);H(q('c2',.55),4,.5);H(q('c2',.55)+.12,0,.5)
    d=C['d1'][0]-.2;add(fx,d,whoosh(.4),.6)
    for k in range(10):add(fx,d+.04+k*.03,tick(),.35)
    t1=q('d1',.1);t2=C['d2'][0]-.04;u=0.;k=0;last=-9          # one tick for each step of the light, until they blur
    while t1+u<t2:
        kk=int(u*5+u**3*7)
        if kk>k and u-last>.045:add(fx,t1+u,bell(392*2**(((kk%7)*2)/12),.12),.3);k=kk;last=u
        u+=.008
    add(fx,q('d1',.54),buzz(.4),.6);add(fx,q('d1',.54),thud(),.8)
    bad=q('d2',.66)
    for k in range(9):H(t2+(bad-.1-t2)*(k+1)/9,(0,2,4,5,7,9,11,12,14)[k],.4)
    add(fx,bad+.05,buzz(.5),1.);add(fx,bad+.05,thud(),.9)
    te=C['e1'][0]-.05;H(te+.15,0,.5);H(te+.25,7,.5);add(fx,q('e1',.25),horn(),.4)
    for k,(a,b,x,y) in enumerate(MV):
        add(fx,min(a,x),whoosh(max(.25,max(b,y)-min(a,x))),.45);l=max(b,y)
        if k==0:add(fx,b,tick(),.8);H(b,0,.5);add(fx,(x+y)/2,tick(),.7);H((x+y)/2,4,.4);H(y,7,.5)
        else:add(fx,l,thud(),.6 if k<3 else 1.);H(l,(0,0,0,4,7,11,12)[k],.6 if k<3 else .9)
    add(fx,q('e2',.5),thud(),.8);
    for k in range(4):add(fx,q('e2',.6)+k*.17,tick(),.7);H(q('e2',.6)+k*.17,k*2,.35)
    H(q('e3',.08)+.15,0,.4);H(q('e3',.3)+.15,4,.4);add(fx,q('e3',.62),thud(),.6);H(q('e2',.5),2,.7)
    h=MV[-1][1]
    for k in range(6):H(h+.06*k,(12,16,19,24,19,24)[k],.6)
    add(fx,h,clap(),.8);add(fx,h+.12,horn(),.5)
    f=C['f1'][0]-.16;add(fx,f,whoosh(.9),.9)
    for k in range(18):add(fx,f+.1+k*.05,tick(),.22)
    H(q('f1',.42)+.15,7,.6);H(q('f1',.42)+.33,12,.6);add(fx,q('f1',.76),thud(),.9)
    n=C['f2'][0]-.14;add(fx,n,whoosh(.4),.7);s=q('f2',.42);add(fx,s,thud(),1.);add(fx,s,clap(),.7)
    for k in range(7):H(s+.07*k,(0,4,7,12,16,19,24)[k],.5)
    g=C['g1'][0]-.18;add(fx,g,whoosh(.4),.6)
    for k in range(8):add(fx,g+.2+k*.07,tick(),.6);H(g+.2+k*.07,(0,2,4,5,7,9,11,12)[k],.3)
    H(q('g1',.5),7,.6);H(q('g1',.5)+.1,12,.6)
    for k in range(3):H(q('g1',.74)+k*.17,(4,7,11)[k],.6);add(fx,q('g1',.74)+k*.17,tick(),.7)
    H(C['g2'][0],0,.6);H(C['g2'][0]+.25,5,.6);add(fx,q('g2',.3),thud(),.9);add(fx,q('g2',.6),thud(),.6);t=q('g2',.6)
    while t<E-.1:add(fx,t,tick(),.3);t+=.34
