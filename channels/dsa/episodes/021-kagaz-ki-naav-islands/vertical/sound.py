from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.9*f*t)*np.exp(-22*t))*np.exp(-9*t)*np.minimum(1,t*900)      # marimba
def tick():t=T(.05);return np.sin(2*np.pi*1700*t)*np.exp(-95*t)
def bloop(f=420,d=.16):t=T(d);return np.sin(2*np.pi*(f*t+f*3.2*t*t))*np.exp(-17*t)*np.minimum(1,t*500)                                       # water drop
def splosh(d=.4):t=T(d);n=ss.lfilter(*ss.butter(2,[500/(sr/2),3800/(sr/2)],'band'),rg.standard_normal(len(t)));return n*np.exp(-9*t)*np.minimum(1,t*120)*.9
def rip(d=.34):t=T(d);n=ss.lfilter(*ss.butter(2,[1500/(sr/2),8000/(sr/2)],'band'),rg.standard_normal(len(t)));return n*(.35+.65*(np.sin(2*np.pi*46*t)>0))*np.minimum(1,t*60)*(1-t/d)**.4
def crease():t=T(.09);n=ss.lfilter(*ss.butter(2,3000/(sr/2),'high'),rg.standard_normal(len(t)));return n*np.exp(-40*t)
def fall(d=.45):t=T(d);return np.sin(2*np.pi*(620*t-560*t*t))*np.exp(-4*t)*.6
def buzz(d=.35):t=T(d);return np.sign(np.sin(2*np.pi*118*t))*np.exp(-5*t)*.35
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;H=lambda t,k,g=.5:add(fx,t,bell(523.25*2**(k/12)),g)
    hush=[(C['a2'][0]-.05,C['a2'][1]),(C['d1'][0]-.05,q('d2',.5)),(q('c3',.76),q('c3',.86))]
    bass=(0,0,5,5,-3,-3,7,7);tune=(0,4,7,9,7,4,2,4,0,4,7,12,9,7,4,2);i=0
    while i*bt/4<E:                 # sunny morning after rain
        t=i*bt/4;s=i%16
        if not any(a<t<b for a,b in hush):
            if s in(0,6,8):add(mu,t,kick(),.75)
            if s in(4,12):add(mu,t,clap(),.35)
            if s%2==0:add(mu,t,hat(),.09)
            if s in(0,6,8,14):add(mu,t,pluck(130.8*2**(bass[(i//8)%8]/12),.32),.5)
            if s%2==0 and s!=10:add(mu,t,bell(523.25*2**((tune[(i//2)%16]+bass[(i//8)%8]*0)/12),.25),.15)
        i+=1
    add(fx,0,thud(),1.1);add(fx,.02,splosh(),1.)
    for k in range(6):add(fx,.25+k*.37,bloop(380+60*(k*5%4)),.35)
    H(q('a1',.65),7,.5)
    for f,k in((0,0),(.38,0),(.7,0)):t=q('a2',f)-.03;add(fx,t,thud(),1.);add(fx,t,bloop(300),.7);H(t,k,.5)
    H(C['a3'][0],5,.4);t=q('a3',.52);add(fx,t,buzz(),1.);add(fx,t,thud(),1.2);add(fx,t,clap(),.8)
    add(fx,C['a4'][0],fall(),.7);t=q('a4',.5);add(fx,t,whoosh(.55),1.);add(fx,t+.42,splosh(),.9);[H(t+.4+k*.06,(0,4,7,12)[k],.4) for k in range(4)]
    add(fx,C['b1'][0]-.16,whoosh(.35),.8);t=q('b1',.42);add(fx,t-.03,rip(),1.5)
    for f in(.54,.62):add(fx,q('b1',f),crease(),1.3);add(fx,q('b1',f),tick(),.6)
    t=q('b1',.7);[H(t+k*.06,(0,4,7,12,16)[k],.45) for k in range(5)];add(fx,t,thud(),.8)
    add(fx,C['b2'][0]-.14,whoosh(.35),.8)
    last=-1
    for t,_,_ in C['scan']:
        if t-last>.03:add(fx,t,tick(),.6)
        last=t
    for i,(d,(f,s),p) in enumerate(zip(C['drop'],C['fill'],C['ponds'])):
        add(fx,d-.2,whoosh(.22),.5);add(fx,d,splosh(),1.1);add(fx,d,bloop(260),.9);H(d+.03,(0,2,4,5,7,9)[i],.5)
        for k in range(max(c[2] for c in p['cells'])+1):add(fx,f+k*s,bloop(360*2**(k/12*2)),.45)
    t=q('b3',.63);add(fx,t,thud(),.8);H(t,12,.4)
    H(q('c1',.16),5,.4);t=q('c1',.31);add(fx,t,thud(),1.);[add(fx,q('c1',.5)+k*.07,tick(),.4) for k in range(10)];add(fx,q('c1',.84),whoosh(.25),.6)
    H(q('c2',.38),12,.4);add(fx,q('c2',.62),rip(.2),.9)
    add(fx,C['c3'][0]-.15,whoosh(.4),.8);H(q('c3',.19),3,.4)
    for k in range(4):add(fx,q('c3',.5)+.24+k*.483,thud(),.55)
    t=q('c3',.8);add(fx,t,buzz(),.9);add(fx,t,thud(),1.1)
    t=q('c4',.55);add(fx,t,thud(),.9);add(fx,q('c4',.62),rip(.16),1.);H(t,7,.45);add(fx,C['c5'][0]-.4,whoosh(.35),.7)
    for k in range(6):H(C['c5'][0]+.12+k*.09,(0,2,4,7,9,12)[k],.45)
    t=q('c5',.45);add(fx,t,clap(),.9);add(fx,t,thud(),1.);H(t,16,.5)
    t=C['d1'][0]-.14;add(fx,t,whoosh(.3),.9)
    for k in range(4):add(fx,t+.2+k*.33,thud(),.9)
    add(fx,C['d2'][0]-.12,whoosh(.35),.8)
    for k in range(4):add(fx,q('d2',.5)+k*.17,bloop(330+k*60),.5)
    t=q('d2',.97);[H(t+k*.1,(4,0)[k],.4) for k in range(2)]
    add(fx,C['e1'][0]-.14,whoosh(.35),.8);t=C['e1'][0]+.35;add(fx,t,thud(),1.);add(fx,t,clap(),.6);t=q('e1',.5);add(fx,t,thud(),1.1);H(t,7,.5);add(fx,t+.18,thud(),1.);H(t+.18,12,.5)
    add(fx,C['e2'][0]-.12,whoosh(.35),.7);a=q('e2',.05);s=(q('e2',.72)-a)/9
    for k in range(10):add(fx,a+k*s,bloop(340*2**(k/6)),.5);H(a+k*s,(0,2,4,5,7,9,11,12,14,16)[k],.28)
    t=q('e2',.8);add(fx,t-.06,whoosh(.3),.8);add(fx,t+.05,thud(),1.1);[H(t+.05+k*.05,(0,4,7,12,16)[k],.35) for k in range(5)]
    add(fx,C['e3'][0]-.12,whoosh(.35),.7)
    for k,f in enumerate((.2,.45,.62,.79)):t=q('e3',f);add(fx,t,splosh(.3),.8);add(fx,t,bloop(300+k*50),.7);H(t,(0,4,7,12)[k],.4)
    add(fx,C['g1'][0]-.14,whoosh(.4),.8);H(C['g1'][0],0,.45);t=q('g1',.58);add(fx,t,thud(),1.);[H(t+k*.07,7,.25) for k in range(4)]
    t=C['g2'][0];add(fx,t,thud(),1.);H(t,12,.5);t+=.5
    while t<E-.1:add(fx,t,tick(),.6);t+=.3
