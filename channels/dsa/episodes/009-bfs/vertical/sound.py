from sound_kit import *
def psst(d=.28):t=T(d);return ss.lfilter(*ss.butter(2,[3000/(sr/2),9000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**.5
def buzz(d=.22):t=T(d);return ss.lfilter(*ss.butter(2,900/(sr/2)),ss.square(2*np.pi*130*t))*np.exp(-9*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/116;i=0;D=C['D'];A=C['ASK']
    hush=(q('c3',.74),A[3]+.1)                                   # silence before the name
    while i*bt/4<C['end']:                                       # a sneaking detective bass in A minor
        t=i*bt/4;s=i%16;root=(110,110,130.81,98)[(i//16)%4]
        if not hush[0]<t<hush[1]:
            if s in(0,8,11):add(mu,t,kick(.26),.48)
            if s in(4,12):add(mu,t,clap(),.22)
            if s%2==0:add(mu,t,hat(),.11 if s%4 else .07)
            if s in(0,3,6,10,13):add(mu,t,pluck(root*(1,1.189,1.335,1.498,1.782)[(0,3,6,10,13).index(s)],.26),.34)
            if s in(7,15):add(mu,t,pluck(root*6,.1),.07)
        i+=1
    for t in [0,q('a1',.12),C['a2'][0],q('a3',.69),q('b1',.14),q('b1',.5),q('c1',.36),q('c1',.62),C['e1'][0],q('g1',.2),q('g1',.55),C['g2'][0],q('g2',.79)]:add(fx,t,thud(),.5)
    for k in range(3):t=q('a1',.5)+.05+k*.26;add(fx,t,psst(),.35);add(fx,t+.1,pluck(523*2**(k*3/12),.16),.3)
    for k in range(5):add(fx,q('a2',.6)+k*.17,pluck(660 if k%2 else 554,.1),.26)
    for t in [C['a3'][0]-.15,C['b1'][0]-.15,D[1]-.3,C['c1'][0]-.15,A[0]-.15,A[1]-.15,A[2]-.15,C['d1'][0]-.12,C['g1'][0]-.25]:add(fx,t,whoosh(.4),.5)
    a,b=C['a3'][0],q('a3',.44)
    for k in range(18):add(fx,a+(b-a)*k/18,pluck(440*2**(k/12),.08),.2)
    N=[0,3,6,6,5,5]
    for d in range(1,6):
        add(fx,D[d],kick(),.5)
        for k in range(N[d]):add(fx,D[d]+.3+k*.045,pluck(392*2**((d*2+(0,3,7,10,12,15)[k])/12),.14),.24)
    for k in range(3):add(fx,q('b3',.45)+k*.06,buzz(),.22)
    add(fx,D[5]+.42,thud(),.9);add(fx,D[5]+.42,buzz(.5),.35)
    for k,t in enumerate(A[:3]):add(fx,t+.1,thud(),.45);add(fx,t+.12,pluck((587,659,740)[k],.35),.35)
    for k in range(5):add(fx,q('c3',.8)+k*.11,hat(),.35)
    add(fx,A[3]+.12,thud(),1.0)
    for j,s in enumerate([0,4,7,12]):add(fx,A[3]+.14+.07*j,pluck(784*2**(s/12),.8),.26)
    for k in range(6):add(fx,C['d1'][0]+.05+k*.14,pluck(523*2**((0,2,4,7,9,12)[k]/12),.16),.26)
    add(fx,q('d1',.55),buzz(.3),.4);add(fx,q('d1',.55),thud(),.4)
    for k in range(7):add(fx,C['e1'][0]-.1+.55+k*.42,pluck(392*2**((0,2,4,7,9,12,14)[k]/12),.4),.34)
    for k,f in enumerate((.08,.17,.26,.33)):add(fx,q('g2',f)+.15,pluck((523,587,659,784)[k],.2),.36)
    add(fx,q('g2',.62),whoosh(.3),.35)
