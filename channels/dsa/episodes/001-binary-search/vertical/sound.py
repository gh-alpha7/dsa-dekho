from sound_kit import *
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;S=C['steps']
    # music: 118 bpm, drops out for the reveal
    bt=60/118;notes=[55,55,65.41,49]
    i=0
    while i*bt/2<C['end']:
        t=i*bt/2;hot=S[2]<=t<S[30];gap=S[30]-.45<t<S[30]+.55
        if not gap:
            if i%2==0:add(mu,t,kick(),.5)
            if i%4==2 and t>C['b1'][0]:add(mu,t,clap(),.3)
            add(mu,t,hat(),.16 if i%2 else .08)
            f=notes[(i//8)%4]*(1 if i%8!=6 else 1.5)
            if i%2 or i%8==0:add(mu,t,ss.lfilter(*ss.butter(2,500/(sr/2)),ss.sawtooth(2*np.pi*f*T(.22)))*np.exp(-7*T(.22)),.42)
        i+=1
    for t in [0,q('a3',.33),C['b1'][0]+.05,C['c2'][0]+.35,S[30],S[30]+.12,C['f1'][0],q('f1',.62),C['h1'][0]+.72,q('h1',.7),C['h1'][1]+.15]:add(fx,t,thud(),.6)
    for t in [C['a2'][0]-.05,C['c1'][0]+.95,C['g1'][0]-.1,C['h1'][0]-.2]:add(fx,t,whoosh(.55),.55)
    add(fx,C['a2'][0]+.45,pluck(880,.4),.35)
    pent=[0,3,5,7,10]
    for k,t in enumerate(S[:30]):
        f=220*2**((pent[k%5]+12*(k//5)*.55)/12);add(fx,t,pluck(f),.34);add(fx,t,whoosh(.25),.22 if k<8 else .1)
    for i in range(9):add(fx,C['b1'][0]+.3+i*.16*(1+i*.02),pluck(330+i*22,.08),.2)
    d=S[30]-S[2];t=T(d);add(fx,S[2],np.sin(2*np.pi*np.cumsum(90*(5**(t/d)))/sr)*(t/d)**2,.12)
    for j,s in enumerate([0,4,7,12]):add(fx,S[30]+.05*j,pluck(523.25*2**(s/12),.9),.26)
    for t,f in [(q('f2',.35),150)]:add(fx,t-.55,ss.square(2*np.pi*f*T(.18))*np.exp(-9*T(.18)),.12)
    for j in range(9):add(fx,q('f2',.42)+.12+j*.05,pluck(392*2**(j*2/12),.12),.15)
    add(fx,C['g1'][0]+1.45,pluck(660,.4),.3);add(fx,C['g2'][0]+.85,pluck(1318,.5),.35);add(fx,C['g2'][0]+.85,thud(),.4)
