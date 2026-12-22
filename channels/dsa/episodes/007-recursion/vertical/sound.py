from sound_kit import *
def whisper(d=.22):t=T(d);return ss.lfilter(*ss.butter(2,[2500/(sr/2),6500/(sr/2)],'band'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**1.5*(.6+.4*np.sin(2*np.pi*19*t))
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/100;i=0;A,Q=C['ANS'],C['ASK']
    # music: a tiptoe bass while the question travels, silence when it hits the screen, full beat once the numbers return
    hush=(q('c1',.5),A[0]);jam=q('e2',.79)
    while i*bt/4<C['end']:
        t=i*bt/4;s=i%16;hot=t>A[2];root=[(110,130.81,98,110),(130.81,174.61,146.83,196)][hot][(i//16)%4]
        if not(hush[0]<t<hush[1] or jam<t<C['g1'][0]-.2):
            if s%8==0 or(hot and s==10):add(mu,t,kick(.28),.5)
            if s in(4,12):add(mu,t,clap(),.24 if hot else .1)
            if s%2==0:add(mu,t,hat(),.12 if hot else .06)
            if s in(0,3,6,10,14):add(mu,t,pluck(root*2,.26),.3)
            if s in(2,7,11):add(mu,t,pluck(root*(3 if s!=7 else 4),.2),.16 if hot else .08)
        i+=1
    for t in [0,q('a1',.42),q('a1',.57),q('a2',.05),C['b1'][0],q('b2',.05),q('b2',.36),q('b2',.68),q('b3',.18),q('b4',.6),q('c1',.78),q('e1',.12),jam,q('e2',.87),q('g1',.72),C['g2'][0]+.12,C['g2'][1]+.2]:add(fx,t,thud(),.5)
    for t in [.22,C['a2'][0]-.25,C['b3'][0]-.2,C['c1'][0]+.15,C['e1'][0]-.2,C['g1'][0]-.2]:add(fx,t,whoosh(.45),.5)
    for k,t in enumerate(Q):add(fx,t-.05,whisper(),.5);add(fx,t+.1,pluck(520*2**(-k*2/12),.2),.26)   # going down
    for k,t in enumerate(A):add(fx,t,pluck(392*2**([0,2,4,5,7,9,11,12][k]/12),.4),.38);add(fx,t,kick(.2),.25)   # a scale back up
    for j,s in enumerate([0,4,7,12]):add(fx,A[7]+.07*j,pluck(784*2**(s/12),.8),.22)
    for k in range(6):add(fx,C['d2'][0]+k*.5,pluck(660,.12),.18)
    a,b=C['e1'][0]+.4,q('e1',.86)
    for k in range(7):add(fx,a+(b-a)*(k+.5)/7,pluck(700*2**(-k*2/12),.16),.24)
    a=q('e2',.02);d=jam-a;t=T(d);add(fx,a,np.sin(2*np.pi*np.cumsum(90*8**(t/d))/sr)*(t/d)**1.6,.16)
    n=T(.7);add(fx,jam,ss.square(2*np.pi*(150*n-70*n*n))*np.exp(-5*n),.14)
    for k in range(10):add(fx,C['g1'][0]-.1+k*.07,pluck(330*2**(k*2/12),.12),.16)
    for k in range(8):add(fx,q('g1',.74)+k*.09,pluck(440*2**(k*2/12),.12),.16)
