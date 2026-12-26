from sound_kit import *
def mar(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-30*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.24):t=T(d);return np.tanh(1.6*np.sin(2*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)*.7
def tabla(f=190,d=.22):t=T(d);return np.sin(2*np.pi*(f*t+7*(1-np.exp(-26*t))))*np.exp(-17*t)
def boing(d=.32,a=260,b=520):t=T(d);return np.sin(2*np.pi*(a*t+b*t*t))*np.exp(-6*t)*.7
def fall(d=.35):t=T(d);return np.sin(2*np.pi*(850*t-1000*t*t))*np.exp(-5*t)*.6
def sploosh(d=.45):t=T(d);n=rg.standard_normal(len(t));return ss.lfilter(*ss.butter(2,[350/(sr/2),3200/(sr/2)],'band'),n)*np.exp(-9*t)*np.minimum(1,t*120)*1.4+np.sin(2*np.pi*(240*t+500*t*t))*np.exp(-14*t)*.5
def hiss(d=.45):t=T(d);return ss.lfilter(*ss.butter(2,3800/(sr/2),'high'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)*.8
def crow():
    o=[]
    for f,g,d in((620,780,.09),(760,980,.1),(900,560,.26)):t=T(d);ph=2*np.pi*(f*t+(g-f)*t*t/2/d);o.append(ss.sawtooth(ph)*np.sin(np.pi*t/d)*.35)
    return np.concatenate(o)
def buzz(d=.3):t=T(d);return ss.square(2*np.pi*110*t)*np.exp(-5*t)*.4
def bark():t=T(.13);return ss.sawtooth(2*np.pi*(420*t-900*t*t))*np.sin(np.pi*t/.13)*.6
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;H=lambda t,k,g=.4:add(fx,t,mar(440*2**(k/12)),g)
    hush=[(C['a2'][0]-.05,C['a2'][1]),(C['c4'][0]-.05,q('c4',.55)),(q('e3',.62),q('e3',.74))]
    roots=(0,5,7,0);tune=(12,16,19,16,21,19,16,14,12,16,19,24,21,19,14,None);i=0
    while i*bt/4<E:
        t=i*bt/4;s=i%16;bar=i//16;R=roots[bar%4];party=C['f1'][1]<t<C['g1'][0]-.1;g=1.6 if party else 1
        if not any(a<t<b for a,b in hush):
            if s in(0,6,8,14):add(mu,t,kick(),.75*g**.4)
            if s in(3,4,7,11,12,15):add(mu,t,tabla(230 if s%4==3 else 180),.34*g)
            if s%2==0:add(mu,t,hat(),.18*g)
            if s in(0,4,6,8,12):add(mu,t,bass(98*2**(R/12)),.42)
            if s%2==0 and tune[s//2+8*(bar%2)] is not None and (bar%4!=1 or party):add(mu,t,mar(196*2**((tune[s//2+8*(bar%2)]+(R if R<7 else -5))/12)),.26*g)
        i+=1
    add(fx,0,thud(),1.);[H(j*.06,(0,4,7,12)[j]) for j in range(4)]
    add(fx,q('a1',.4),thud(),.8);add(fx,q('a1',.68),fall(),.6)
    add(fx,C['a2'][0]-.08,thud(),1.);[add(fx,C['a2'][0]+j*.3,bass(62),.6) for j in range(5)]
    t=q('a3',.3);add(fx,t,boing(.45),1.);add(fx,t+.5,sploosh(),.7);t=C['a3'][1];add(fx,t,thud(),.8);H(t,12);H(t+.09,7)
    for k in('b1','c1','d1','e1','e4','f1','g1'):add(fx,C[k][0]-.16,sploosh(.4),.6);add(fx,C[k][0]-.18,whoosh(.4),.7)   # the wave between pictures
    add(fx,q('b1',.3),thud(),1.)
    for j,t in enumerate([q('b2',.12),q('b2',.38),q('b2',.6)]+[q('b2',.74)+k*.09 for k in range(5)]):add(fx,t,buzz(.14),.6);H(t+.02,(0,2,4,5,7,9,11,12)[j],.34)
    J=[q('c1',.6),q('c2',.6),q('c2',.8),q('c3',.58),q('c3',.72),q('c3',.87),q('c5',.38),q('c5',.54)]
    for j,t in enumerate(J):add(fx,t-.2,boing(.25,240+j*25),.7);add(fx,t+.18,sploosh(.35),.7);H(t+.2,(0,2,4,5,7,9,11,12)[j],.42)
    for k in('c2','c3','c5'):add(fx,C[k][0]-.05,clap(),.6)
    add(fx,q('c4',.05),thud(),1.);t=q('c4',.55);[H(t+j*.07,(12,16,19,24)[j],.4) for j in range(4)];add(fx,t,clap(),.6)
    for j in range(8):H(C['c6'][0]+.1+j*.13,(0,2,4,5,7,9,11,12)[j]+12,.24)
    add(fx,q('d1',.46),whoosh(.3),.7)
    for j in range(4):t=q('d1',.66)+j*.17;add(fx,t,thud(),.7);H(t,(0,7,4,12)[j],.42)
    add(fx,C['d2'][0]-.1,whoosh(.5),.8);t=q('d2',.6);add(fx,t,thud(),1.3);[H(t+j*.05,(0,4,7,12)[j],.42) for j in range(4)]
    for j in range(2):add(fx,C['e1'][0]-.1+j*.17,bark(),.8)
    add(fx,q('e2',.1),boing(),.9);t=q('e2',.36);add(fx,t,hiss(),.9);add(fx,q('e2',.44),fall(.3),.9);add(fx,q('e2',.56),thud(),.8);add(fx,q('e2',.6),boing(),.9);t=q('e2',.8);add(fx,t,crow(),.7);add(fx,q('e2',.9),fall(.3),.9)
    for j,t in enumerate((C['e3'][0]+.05,C['e3'][0]+.2,q('e3',.12))):add(fx,t,buzz(.2),.7)
    a,e=q('e3',.48),q('e3',.74);t=a
    while t<e-.05:add(fx,t,buzz(.25),.8);add(fx,t,tabla(),.6);t+=.36
    add(fx,e,thud(),1.5);add(fx,e,buzz(.45),1.);add(fx,e+.02,fall(.4),.7)
    for n,f in((3,0),(5,.12),(7,.24)):
        t=q('e4',f)+.05
        for j in range(n):H(t+j*.62/n,(0,7)[j%2]+n,.2)
        add(fx,t+.62,buzz(.2),.7)
    add(fx,q('e4',.72),thud(),1.2)
    t=C['f1'][0]+.02;add(fx,t,sploosh(.7),1.2);t=C['f1'][1]+.02;add(fx,t,clap(),.7);[H(t+j*.09,(12,16,19,24,19,24)[j],.4) for j in range(6)]
    for j in range(6):add(fx,C['f1'][0]+.5+j*.42,sploosh(.25),.35)
    for j in range(6):H(C['g1'][0]+j*.07,j*2,.26)
    t=q('g1',.4);[(add(fx,t+j*.09,buzz(.1),.5),H(t+.1+j*.09,j*2,.26)) for j in range(7)]
    add(fx,C['g2'][0],thud(),1.);H(C['g2'][0],12);H(C['g2'][0]+.1,19)
