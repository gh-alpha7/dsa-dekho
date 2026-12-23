from sound_kit import *
def scratch(d=.16):t=T(d);return ss.lfilter(*ss.butter(2,[1800/(sr/2),5200/(sr/2)],'band'),rg.standard_normal(len(t)))*(.55+.45*np.sin(2*np.pi*31*t))*np.sin(np.pi*t/d)**.6
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/112;i=0;W=C['WR']
    stop=(q('b4',.0),C['b5'][0]);hush=(C['b5'][1],C['c1'][0]-.1)
    while i*bt/4<C['end']:
        t=i*bt/4;s=i%16;root=(130.81,174.61,196,146.83)[(i//16)%4];chalk=t>C['c1'][0]
        if not(stop[0]<t<stop[1] or hush[0]<t<hush[1]):
            if s in(0,6,10):add(mu,t,kick(.26),.5)
            if s in(4,12):add(mu,t,clap(),.24)
            if s%2==0:add(mu,t,hat(),.11)
            if s in(0,3,6,8,11,14):add(mu,t,pluck(root*(2 if s%2==0 else 3),.22),.26 if chalk else .2)
        i+=1
    # steps on the stairs in the hook: a scale that runs up, faster each day
    for a,d in zip([0,1.05,1.9,2.45,2.85,3.15,3.4,3.6],[1.2,1.05,.85,.75,.7,.65,.6,.6]):
        for k in range(8):add(fx,a+d*k/8,pluck(392*2**([0,2,4,5,7,9,11,12][k]/12),.12),.16)
    for t in [0,q('a1',.58),q('a3',.25),q('b1',.05),C['b2'][0],q('b4',.32),q('c1',.4),q('d2',.56),q('d2',.76),q('e1',.2),q('e1',.46),q('e1',.66),q('e1',.79),q('g1',.4),q('g1',.6),C['g2'][0],C['g2'][1]+.1]:add(fx,t,thud(),.48)
    for t in [q('a2',.3),C['a3'][0]-.15,C['b1'][0]-.25,C['b5'][0]-.2,C['c1'][0]-.25,W[24]-.05,C['g1'][0]-.25]:add(fx,t,whoosh(.42),.5)
    for t,f in [(C['HOPS'][0],440),(C['HOPS'][1],587),(q('b1',.48),440),(q('b1',.82),494),(q('b3',.55),440),(q('b3',.8),392),(q('c1',.45),660),(q('c1',.45)+.2,587),(q('c1',.45)+.4,523),(C['QH'][0],440),(C['QH'][0]+.45,494),(C['QH'][2],659)]:add(fx,t,pluck(f,.2),.32)
    a,b=C['b5'][0],C['b5'][1]-.2
    for k in range(46):add(fx,a+(b-a)*(k/46)**.75,pluck(880*2**(-(k*5%17)/12),.1),.15)
    add(fx,b,thud(),.6)
    for k,t in enumerate(W):
        add(fx,t-.06,scratch(.18 if k<5 else .09),.5 if k<5 else .28)
        add(fx,t,pluck(330*2**([0,2,4,7,9][k%5]/12+k//5*.5),.25),.28)
    add(fx,C['READ'],pluck(880,.4),.32)
    for j,s in enumerate([0,4,7,12]):add(fx,W[24]+.07*j,pluck(784*2**(s/12),.8),.24)
    n=T(.35);add(fx,C['QH'][1]-.22,ss.lfilter(*ss.butter(2,[200/(sr/2),1500/(sr/2)],'band'),rg.standard_normal(len(n)))*np.exp(-9*n),1.1)
