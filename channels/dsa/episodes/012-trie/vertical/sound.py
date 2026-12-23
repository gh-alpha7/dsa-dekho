from sound_kit import *
def key():t=T(.06);return (np.sin(2*np.pi*1500*t)+.7*np.sin(2*np.pi*2300*t))*np.exp(-90*t)
def snip():
    n=ss.lfilter(*ss.butter(2,3500/(sr/2),'high'),rg.standard_normal(int(.05*sr)))*np.exp(-60*T(.05));o=np.zeros(int(.2*sr));o[:len(n)]+=n;k=int(.09*sr);o[k:k+len(n)]+=1.4*n;return o
def marimba(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*4*f*t)*np.exp(-30*t))*np.exp(-12*t)*np.minimum(1,t*900)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/118;i=0;stop=[(C['press']-.35,C['press']+.25),(q('d2',.46),q('d2',.7))]
    mel=(0,None,7,None,4,None,None,7,9,None,7,None,4,2,None,None)
    while i*bt/4<E:                                     # sneaky plucked tune, light drums
        t=i*bt/4;s=i%16;r=(196,196,220,174.6)[(i//16)%4]
        if not any(a<t<b for a,b in stop):
            if s in(0,8,10):add(mu,t,kick(.25),.5)
            if s in(4,12):add(mu,t,clap(),.25)
            if s%2==0:add(mu,t,hat(),.08)
            if s in(0,3,8,11):add(mu,t,bass(r/2),.45)
            if mel[s] is not None:add(mu,t,marimba(r*2*2**(mel[s]/12)),.24)
        i+=1
    def cut(t):
        add(fx,t-.09,snip(),1.);add(fx,t,thud(),.6);add(fx,t+.05,whoosh(.7),.5)
    def step(t,k):add(fx,t,key(),.5);add(fx,t,marimba(523*2**((0,4,7)[k]/12),.4),.4)
    add(fx,0,whoosh(.4),.5)
    for k in range(5):add(fx,q('a1',.58)+k*.13,key(),.12+.05*k)
    add(fx,C['press'],key(),.8);add(fx,C['press'],thud(),1.)
    for f,s in zip((.03,.17,.32,.46,.6),(0,2,4,7,12)):add(fx,q('a2',f),marimba(523*2**(s/12)),.45);add(fx,q('a2',f),key(),.3)
    add(fx,q('a2',.76),thud(),1.);add(fx,q('a2',.76),clap(),.5)
    k=0
    while C['a3'][0]+k*.055<q('a3',.55):add(fx,C['a3'][0]+k*.055,key(),.14);k+=1
    add(fx,q('a3',.22),thud(),.7)
    for j,s in enumerate((0,4,7,12)):add(fx,q('a3',.55)+.06*j,marimba(587*2**(s/12),.5),.4)
    add(fx,q('a3',.86),marimba(880,.5),.45);add(fx,C['b1'][0]-.12,whoosh(.6),.6)
    for j in range(8):add(fx,C['b1'][0]+.05+j*.09,marimba(392*2**((0,2,4,7,9,12,14,16)[j]/12),.2),.28)
    add(fx,q('b1',.62),marimba(784,.4),.35)
    for k,l in enumerate(('b2','b3','b4')):step(C[l][0]+.1,k);cut(C['cut'][k])
    for j,s in enumerate((0,4,7,12)):add(fx,q('b4',.7)+.06*j,marimba(587*2**(s/12),.5),.38)
    add(fx,C['c1'][0],whoosh(.35),.45)
    for j in range(3):add(fx,q('c1',.18+j*.08),marimba(523*2**((0,4,7)[j]/12)),.35)
    add(fx,q('c1',.5),whoosh(.5),.6);add(fx,q('c1',.5)+.45,thud(),.8)
    for j in range(22):add(fx,C['c2'][0]+j*.065,marimba(330*2**(j/12),.12),.2)
    for j in range(3):step(C['c2'][0]+(C['c2'][1]-C['c2'][0])*(.45+.23*j/2.4),j)
    add(fx,q('c2',.7),thud(),.9);add(fx,q('c2',.7),clap(),.4)
    for j in range(4):add(fx,C['d1'][0]+.15+j*.09,marimba(523*2**((0,4,7,12)[j]/12),.4),.42)
    for j in range(3):add(fx,q('d1',.45)+.05+j*.2,key(),.5)
    for j in range(2):add(fx,q('d1',.45)+.6+j*.12,marimba(784*2**(j*4/12)),.35)
    for j in range(5):add(fx,q('d2',.28)-.28+j*.05,key(),.3)
    for j in range(7):add(fx,q('d2',.28)+j*.055,key(),.35)
    add(fx,q('d2',.48),thud(),1.);add(fx,q('d2',.72),key(),.8);add(fx,q('d2',.72),thud(),.7)
    add(fx,C['g1'][0]-.2,whoosh(.4),.5)
    for j,f in enumerate((.36,.45,.54)):add(fx,q('g1',f),marimba(523*2**((0,4,7)[j]/12)),.42)
    for j in range(2):add(fx,q('g1',.68)+j*.1,marimba(880,.2),.35)
    add(fx,q('g2',.35),thud(),.8)
    for j in range(6):add(fx,C['g2'][1]+j*.13,key(),.2)
