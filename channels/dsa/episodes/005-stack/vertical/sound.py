from sound_kit import *
def clink(f=2300,d=.35):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,16),(1.51,.6,22),(2.37,.4,30)))*np.minimum(1,t*900)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/104;K=C['TICK'];i=0
    root=[98,98,116.54,87.31]
    # music: a dholak-like loop with bangle jingles; only a clock while the viewer searches
    while i*bt/4<C['end']:
        t=i*bt/4;s=i%16;clock=K[0]-.1<t<K[0]+3;stop=q('d2')-.35<t<q('d2')+.5
        if not clock and not stop:
            if s in(0,6,8):add(mu,t,kick(.28),.5)
            if s in(3,4,11,12,14):
                d=T(.12);add(mu,t,np.sin(2*np.pi*(330 if s in(3,11) else 250)*d)*np.exp(-32*d),.3)
            if s in(4,12):add(mu,t,clap(),.2)
            if s%4==2:add(mu,t,clink(3100,.12),.05)
            f=root[(i//16)%4]
            if s in(0,3,6,10):
                d=T(.26);add(mu,t,ss.lfilter(*ss.butter(2,520/(sr/2)),ss.sawtooth(2*np.pi*f/2*d))*np.exp(-7*d),.4)
        i+=1
    for k,t in enumerate(K):
        add(fx,t,thud(),.5);add(fx,t,pluck(660+110*k,.3),.35)
        for j in range(4):add(fx,t+j*.25,pluck(1500,.05),.12)
    for t in [0,q('a1',.45),q('d2'),q('d3',.86),q('e1',.3),q('g1',.45),q('g2',.5),C['g2'][1]+.32]:add(fx,t,thud(),.55)
    for t in [C['a3'][0]-.2,C['b1'][0]-.1,C['e1'][0]-.2,C['e2'][0]-.2,C['g1'][0]-.2]:add(fx,t,whoosh(.45),.5)
    for j in range(3):add(fx,q('a3',.4)+j*.16,clink(1900+250*j),.2)
    for o,c,h in C['B']:
        t=C['EV'][o];add(fx,t,whoosh(.3),.3);add(fx,t+.42,clink(1900+280*h),.32);add(fx,t+.47,clink(2500+280*h),.16)
        t=C['OFF'][str(c)];add(fx,t,clink(2700+280*h,.25),.25);add(fx,t+.05,whoosh(.35),.3)
    for t in [q('c1',.2),q('c1',.4),q('c1',.6)]:add(fx,t+.12,clink(1500,.2),.25)
    for t in [q('b4',.65),C['FIX']]:
        for j,s in enumerate([0,7]):add(fx,t+.07*j,pluck(659*2**(s/12),.35),.28)
    d=T(.4);add(fx,q('d1',.75),ss.square(2*np.pi*130*d)*np.exp(-6*d),.14)
    for j,s in enumerate([0,4,7,12]):add(fx,q('d3',.86)+.05*j,pluck(523.25*2**(s/12),.8),.24)
    for k in range(3):add(fx,q('e1',.2)+k*.22+.35,clink(1900+280*k),.25)
    add(fx,q('e1',.78),clink(3000),.3)
    for f in(.12,.62,.82):add(fx,q('e2',f),clap(),.35);add(fx,q('e2',f)+.03,pluck(420,.12),.3)
    for k in range(4):add(fx,C['e2'][0]-.05+k*.45,pluck(520+60*k,.08),.22)
