from sound_kit import *
def horn(d=1.1):
    t=T(d);w=sum(ss.sawtooth(2*np.pi*f*t) for f in(311,370,466));return ss.lfilter(*ss.butter(2,1700/(sr/2)),w)*np.minimum(1,t*14)*np.minimum(1,(d-t)*7)*.3
def clack(f=150):
    t=T(.12);return np.sin(2*np.pi*(f*t+2*(1-np.exp(-60*t))))*np.exp(-34*t)+.35*ss.lfilter(*ss.butter(2,[1500/(sr/2),5000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-60*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;S=C['S'];bt=60/112;i=0
    root=[110,110,130.81,98]
    # music: wheels over rail joints (dhak-dhak ... dhak-dhak); the train halts at the station board
    while i*bt/2<C['end']:
        t=i*bt/2;halt=C['STOP']-.1<t<C['e2'][0]-.05
        if not halt:
            if i%4==0:add(mu,t,clack(150),.55);add(mu,t+.13,clack(120),.45)
            if i%4==2:add(mu,t,kick(),.3)
            if i%8==4:add(mu,t,clap(),.22)
            add(mu,t,hat(),.12 if i%2 else .06)
            f=root[(i//16)%4];d=T(.24)
            if i%2:add(mu,t,ss.lfilter(*ss.butter(2,700/(sr/2)),ss.sawtooth(2*np.pi*f/2*d))*np.exp(-8*d),.34)
            if i%4==3 and t>C['b1'][0]:add(mu,t,pluck(f*[2,3,2.5,4][(i//4)%4],.3),.1)
        i+=1
    add(fx,0,horn(),.3);add(fx,C['STOP']-.75,horn(.8),.16)
    for t in [0,q('a1',.55),C['STOP'],q('f1',.12),q('f1',.62),q('f3',.4),q('g1',.25),q('g1',.7),q('g2',.62),C['g2'][1]+.15]:add(fx,t,thud(),.55)
    for t in [C['b1'][0]-.2,C['e1'][0]-.2,C['f1'][0]-.2,C['f2'][0],C['g1'][0]-.2,C['BACK']]+S[1:]:add(fx,t,whoosh(.4),.4)
    for j,t in enumerate(C['CNT']):add(fx,t,pluck(440*2**([0,2,4,7,9][j]/12),.3),.32)
    lose=lambda t:add(fx,t,pluck(247,.25),.3);gain=lambda t:add(fx,t,pluck(659,.3),.3)
    lose(q('c3',.6));gain(q('c4',.45))
    for t in S[2:]:lose(t+.06);gain(t+.24)
    for t0 in (q('c4',.8),C['BEST'],q('f3',.4)):
        for j,s in enumerate([0,4,7,12]):add(fx,t0+.05*j,pluck(523.25*2**(s/12),.7),.22)
    for j in range(18):add(fx,C['f2'][0]+.2+j*.1,pluck(180*2**(j/9),.1),.13)
