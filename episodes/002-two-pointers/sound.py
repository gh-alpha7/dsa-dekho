from sound_kit import *
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;K,V,X,Z=C['K'],C['V'],C['X'],C['Z']
    def buzz(t,f=140):add(fx,t,ss.square(2*np.pi*f*T(.16))*np.exp(-10*T(.16)),.13)
    # music: 104 bpm, bouncy off-beat bass and marimba, silent just before the match
    bt=60/104;bass=[65.41,65.41,87.31,98];mel=[0,4,7,9,7,4,12,7];i=0
    while i*bt/2<C['end']:
        t=i*bt/2;hush=V[4]-.6<t<V[4]+.3
        if not hush:
            if i%4==0 or i%8==3:add(mu,t,kick(),.5)
            if i%4==2:add(mu,t,clap(),.24)
            add(mu,t+(.03 if i%2 else 0),hat(),.14 if i%2 else .07)
            b=bass[(i//8)%4]
            if i%2:add(mu,t,ss.lfilter(*ss.butter(2,700/(sr/2)),ss.sawtooth(2*np.pi*b*T(.2),.5))*np.exp(-9*T(.2)),.55)
            if t>C['b1'][0]:add(mu,t,pluck(b*4*2**(mel[(i*3)%8]/12),.25),.1)
        i+=1
    for t in [0,q('a1',.42),q('a1',.72),q('a2',.62),q('a3',.62),q('b1',.12),q('f1',.45),q('f1',.7),q('g1',.2),q('g1',.72),C['g1'][1]+.12]:add(fx,t,thud(),.6)
    for t in [C['a2'][0]-.1,C['b1'][0]-.2,V[4]-.45,C['f1'][0]-.2,C['g1'][0]-.2]:add(fx,t,whoosh(.55),.5)
    for j in range(16):add(fx,q('a2',.1)+j*.09,pluck(262*2**(j/12),.1),.13)
    for j in range(9):add(fx,q('b1',.5)+j*.05,pluck(392*2**(j*2/12),.12),.17)
    add(fx,q('b2',.45),pluck(523,.3),.35);add(fx,q('b2',.8),pluck(784,.3),.35)
    for k in range(5):
        add(fx,K[k],pluck(440*2**(k*2/12),.25),.3)
        if k<4:
            buzz(V[k],220 if k==2 else 130);add(fx,X[k],thud(),.55);add(fx,X[k],whoosh(.35),.45)
    for j,s in enumerate([0,4,7,12,16]):add(fx,V[4]+.05*j,pluck(523.25*2**(s/12),.9),.27)
    add(fx,V[4],thud(),.7);add(fx,q('e2',.7),pluck(1047,.5),.3);add(fx,q('e2',.7),thud(),.4)
    for j,t in enumerate(Z):add(fx,t,pluck(330*2**(j/16),.1),.17)
