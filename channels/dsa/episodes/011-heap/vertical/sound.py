from sound_kit import *
def dhol(f=95,d=.32):t=T(d);return np.sin(2*np.pi*(f*t+3*(1-np.exp(-26*t))))*np.exp(-9*t)+.18*np.pad(clap(),(0,max(0,len(t)-int(.18*sr))))[:len(t)]
def tak():t=T(.09);return (np.sin(2*np.pi*420*t)+.6*np.sin(2*np.pi*690*t))*np.exp(-48*t)
def buzz(d=.25):t=T(d);return ss.lfilter(*ss.butter(2,900/(sr/2)),ss.square(2*np.pi*120*t))*np.exp(-8*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;i=0;hush=(C['c2'][0]-.05,q('c2',.17))
    while i*bt/4<E:                                             # dangal: dhol and a low string
        t=i*bt/4;s=i%16;root=(98,98,116.54,87.31)[(i//16)%4]
        if not hush[0]<t<hush[1]:
            if s in(0,6,8,11):add(mu,t,dhol(),.5)
            if s in(3,4,10,12,14,15):add(mu,t,tak(),.2 if s in(4,12) else .12)
            if s%2==0:add(mu,t,hat(),.07)
            if s in(0,3,6,10,12):add(mu,t,pluck(root*2**((0,7,10,12,7)[(0,3,6,10,12).index(s)]/12),.26),.3)
        i+=1
    def hit(t,win):
        add(fx,t,thud(),1.);add(fx,t,clap(),.45);add(fx,t+.06,whoosh(.6),.5)
        for j,s in enumerate((0,4,7,12) if win else (7,3,0)):add(fx,t+.12+.07*j,pluck((523 if win else 262)*2**(s/12),.35),.3)
    add(fx,0,thud(),.8);hit(q('a1',.62),False);add(fx,q('a1',.62)+.05,buzz(.4),.35)
    a=C['a2'][0]-.1
    for k in range(20):add(fx,a+k*.04,pluck(392*2**(k/14),.07),.18)
    add(fx,q('a2',.27),thud(),.7);add(fx,q('a2',.5),whoosh(.35),.5)
    for k in range(7):add(fx,q('a2',.27)+k*.05,pluck(523*2**((0,2,4,7,9,12,14)[k]/12),.2),.28);add(fx,q('a2',.5)+.05+k*.05,tak(),.3)
    add(fx,q('a2',.7),thud(),.6);add(fx,C['a3'][0],whoosh(.3),.4)
    for k in range(6):add(fx,C['a3'][0]+.05+k*.18,pluck(587*2**((0,4,7)[k%3]/12),.16),.24)
    add(fx,q('a3',.8),pluck(880,.4),.4)
    for l in range(3):add(fx,C['b1'][0]+.15+l*.28,dhol(130+30*l),.5)
    add(fx,q('b1',.42),pluck(784,.3),.4);add(fx,q('b1',.74),thud(),.6)
    for c,h in((C['b2'][0]-.15,C['hit'][0]),(C['c1'][0]-.05,C['hit'][1])):
        n=5
        for k in range(n):add(fx,c+(h-c)*k/n,dhol(70,.15),.35)
    hit(C['hit'][0],False);hit(C['hit'][1],True)
    for k in range(6):add(fx,q('b3',.5)+k*.18,pluck(440*2**(k*2/12),.18),.3)
    add(fx,q('b3',.5)+.9,buzz(.3),.35)
    add(fx,C['c2'][0]-.04,thud(),.9);add(fx,C['c2'][0]-.04,buzz(.35),.3)
    for t in(q('c2',.5),C['c3'][0]):add(fx,t,pluck(494,.2),.35);add(fx,t+.12,pluck(494,.2),.35)
    add(fx,q('c2',.68),pluck(784,.3),.4)
    for k,t in enumerate(C['sw']):add(fx,t,whoosh(.55),.6);add(fx,t+.5,dhol(110),.7);add(fx,t+.5,pluck(659*(1.26 if k else 1),.35),.35)
    for j,s in enumerate((0,4,7,12)):add(fx,q('c3',.72)+.06*j,pluck(587*2**(s/12),.5),.32)
    add(fx,C['d1'][0],thud(),.9)
    for k in range(6):add(fx,C['d1'][0]+.32+k*.12,pluck(523*2**((0,2,4,7,9,12)[k]/12),.2),.3)
    k=0
    while C['stream'][0]+k/13<C['stream'][2]:
        t=C['stream'][0]+k/13
        if k%2==0:add(fx,t,tak(),.3)
        if k%4==0:add(fx,t,dhol(80,.15),.32)
        k+=1
    add(fx,C['stream'][1],thud(),1.)
    for j,s in enumerate((0,4,7,12)):add(fx,C['stream'][1]+.06*j,pluck(587*2**(s/12),.6),.3)
    add(fx,C['g1'][0]-.2,whoosh(.4),.5)
    for f,s in((.3,0),(.6,4),(.74,7),(.87,12)):add(fx,q('g1',f),pluck(523*2**(s/12),.25),.36);add(fx,q('g1',f),dhol(120),.3)
    for f,s in((.12,0),(.25,3),(.38,7)):add(fx,q('g2',f),whoosh(.25),.35);add(fx,q('g2',f)+.2,pluck(440*2**(s/12),.25),.36)
    add(fx,q('g2',.54),thud(),.6);add(fx,q('g2',.7),thud(),.7)
    for k in range(7):add(fx,C['g2'][1]-.4+k*.14,tak(),.28)
