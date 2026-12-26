from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def boing(d=.3):t=T(d);return np.sin(2*np.pi*(260*t+520*t*t))*np.exp(-6*t)*.7
def fall(d=.3):t=T(d);return np.sin(2*np.pi*(900*t-1100*t*t))*np.exp(-6*t)*.6
def stab(f,d=.18):t=T(d);return sum(ss.sawtooth(2*np.pi*f*k*t) for k in(1,1.189,1.498))*np.exp(-13*t)*np.minimum(1,t*400)*.22
def bass(f,d=.2):t=T(d);return np.tanh(2*np.sin(2*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)*.7
def lead(f,d=.22):t=T(d);return ss.square(2*np.pi*(f*t+.006*np.sin(2*np.pi*6*t)),.3)*np.exp(-6*t)*np.minimum(1,t*200)*.3
def snore():t=T(.9);n=rg.standard_normal(len(t));return ss.lfilter(*ss.butter(1,[90/(sr/2),420/(sr/2)],'band'),n)*(.5+.5*ss.square(2*np.pi*27*t))*np.sin(np.pi*t/.9)**2*2.2
def scratch():
    t=T(.32);n=rg.standard_normal(len(t));f=np.sin(2*np.pi*(1500*t-2600*t*t))*.5+ss.lfilter(*ss.butter(2,[800/(sr/2),5000/(sr/2)],'band'),n);return f*np.abs(np.sin(2*np.pi*7*t))*np.exp(-2*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/124;H=lambda t,k,g=.45:add(fx,t,bell(440*2**(k/12)),g)
    hush=[(C['a3'][0]-.1,C['a3'][1]+.05),(q('b3',.5),q('c1',.56)),(C['d1'][0]-.15,q('d2',.68)),(q('e2',0),q('e2',.14))]
    go=C['d2'][1];roots=(0,0,-4,-2);tune=(12,12,15,12,19,17,15,12,10,10,15,10,12,None,7,None);i=0
    while i*bt/4<E:
        t=i*bt/4;s=i%16;bar=i//16;f=110*2**(roots[bar%4]/12);loud=go-.05<t<C['e1'][0]-.15;calm=t<C['a2'][1]
        if not any(a<t<b for a,b in hush):
            if s%4==0:add(mu,t,kick(),1.15 if loud else .85)
            if s%8==4:add(mu,t,clap(),.55 if loud else .3)
            if s%4==2:add(mu,t,hat(),.4 if loud else .22)
            if s in(2,3,6,7,10,11,14):add(mu,t,bass(f/1),.5 if loud else .34)
            if s in(0,6,12) or loud and s in(3,9):add(mu,t,stab(f*2),.7 if loud else .36)
            if (loud or bar%2) and s%2==0 and tune[s//2+(8 if bar%4>1 else 0)] is not None:add(mu,t,lead(220*2**(tune[s//2+(8 if bar%4>1 else 0)]/12)),.5 if loud else .13)
        i+=1
    add(fx,0,thud(),1.);[H(j*.06,(0,3,7,12)[j],.4) for j in range(4)];add(fx,C['a1'][1]-.9,snore(),.6)
    a=C['a2'][0];[H(a+j*.2,(3,7,0,10,5,12)[j],.28) for j in range(6)]
    add(fx,C['a3'][0]-.1,whoosh(.35),.7);add(fx,C['a3'][1]+.02,boing(.2),.6)
    s0,s1=q('b1',.3),q('b3',.44);A1=[s0+j*(s1-s0)/13 for j in range(14)];sc=(0,3,5,7,10,12,15,17,19,22,24,27,29,31)
    add(fx,C['b1'][0]-.15,whoosh(.35),.8)
    for j,t in enumerate(A1):add(fx,t,boing(.12),.35);H(t+.02,sc[j]-5,.26)
    for f in(.64,.74,.83,.91):add(fx,q('b1',f),clap(),.35)
    for j in range(3):add(fx,C['b2'][0]+.22+j*.4545,thud(),.6)
    add(fx,q('b2',.45),whoosh(.5),.7);add(fx,s1,thud(),1.2);H(s1,24,.4);add(fx,q('b3',.5),snore(),.75);H(q('b3',.8),1,.4);H(q('b3',.8)+.12,7,.4)
    add(fx,C['c1'][0]-.06,scratch(),1.1);k=q('c1',.58)
    for o in range(3):add(fx,k+o*.17,thud(),1.);add(fx,k+o*.17,stab(220*2**((0,3,7)[o]/12),.3),1.1)
    add(fx,C['c2'][0]-.12,whoosh(.35),.8)
    for o in range(3):add(fx,C['c2'][0]+o*.14,boing(.14),.5)
    t=q('c2',.82);add(fx,t,thud(),1.3);add(fx,t,fall(.35),.9)
    add(fx,C['c3'][0]-.12,whoosh(.35),.8);t=q('c3',.26);add(fx,t,thud(),1.2);[H(t+j*.03,(0,3,7)[j],.45) for j in range(3)]
    for n in range(1,6):
        t=C[f'n{n}'][0]+.02;add(fx,t-.2,whoosh(.25),.6);add(fx,t,thud(),1.);[H(t+j*.035,(0,3,7,12)[j]+n*2-2,.36) for j in range(4)]
    t=q('n5',.36);add(fx,t,boing(.4),1.);add(fx,t,clap(),.9);[H(t+.05+j*.05,12+j*3,.3) for j in range(4)]
    add(fx,C['d1'][0]-.14,scratch(),1.1);add(fx,C['d1'][0]-.02,thud(),1.2);[add(fx,x,thud(),.9) for x in(C['d1'][1]+.06,C['d1'][1]+.36,C['d2'][0]+.02,q('d2',.26))]
    t=q('d2',.52);add(fx,t,fall(.4),1.);add(fx,t,whoosh(.4),.8);t=q('d2',.68);add(fx,t,thud(),1.4);add(fx,t,scratch(),.7);[add(fx,t+j*.1,stab(220*2**((0,3,7,12)[j]/12),.2),1.) for j in range(4)]
    for j in range(4):add(fx,go+.1+j*.36,whoosh(.3),.6);add(fx,go+.3+j*.36,clap(),.6)
    H(go+.09,12,.5);H(go+.15,19,.4)
    add(fx,C['e1'][0]-.2,whoosh(.35),.8)
    for j in range(10):H(C['e1'][0]+.05+j*.075,j*2,.2)
    add(fx,q('e1',.44),whoosh(.5),.9);[(add(fx,q('e1',.72)+j*.13,thud(),.7),H(q('e1',.72)+j*.13,(0,3,7)[j],.45)) for j in range(3)]
    add(fx,C['e2'][0]-.1,whoosh(.3),.7);t=q('e2',.14);add(fx,t,thud(),1.4);add(fx,t+.18,thud(),1.2);[H(t+j*.06,(0,3,7,12)[j],.42) for j in range(4)]
    t=q('e2',.56);[H(t+.12+j*.056,12+j%7,.16) for j in range(13)];t=q('e2',.8);add(fx,t,thud(),1.3);H(t,12,.45)
    add(fx,C['e3'][0]-.1,whoosh(.35),.8);t=q('e3',.46)
    for j in range(4):add(fx,t+j*.42,fall(.22),.6);add(fx,t+j*.42,boing(.1),.4)
    add(fx,q('e3',.52),thud(),1.)
    add(fx,C['g1'][0]-.18,whoosh(.35),.8);[(add(fx,q('g1',.27)+j*.2,thud(),.8),H(q('g1',.27)+j*.2,(0,7)[j],.45)) for j in range(2)];add(fx,q('g1',.7),clap(),.9);add(fx,q('g1',.7),thud(),.8)
    t=C['g2'][0];add(fx,t,thud(),.9);H(t,12,.4)
