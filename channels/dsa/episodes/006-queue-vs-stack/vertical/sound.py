from sound_kit import *
def paper(d=.16):t=T(d);return ss.lfilter(*ss.butter(1,[1800/(sr/2),7000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**.7*np.exp(-9*t)
def stamp():a=thud();n=clap();a[:len(n)]+=.5*n;return a
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/108;i=0
    st=C['c2'][1]+.1,C['c3'][0]-.2
    # music: sleepy office tick-tock while the stack runs, a full beat once the queue starts
    while i*bt/4<C['end']:
        t=i*bt/4;s=i%16;happy=t>C['d2'][0];g=t>C['g1'][0]-.2
        root=[(110,110,130.81,98),(130.81,164.81,174.61,196)][happy][(i//16)%4]
        if s%8==0 or(happy and s==10):add(mu,t,kick(.28),.5)
        if s in(4,12):add(mu,t,clap(),.22 if happy else .12)
        if s%4==0:add(mu,t,pluck(1700 if s%8 else 1250,.05),.12)
        if s%2==0 and(happy or st[0]<t<st[1]):add(mu,t,hat(),.12)
        if s in(0,3,6,10,14):add(mu,t,pluck(root*2,.3),.3)
        if happy and s in(2,7,11):add(mu,t,pluck(root*(3 if s!=7 else 4),.25),.16)
        i+=1
    for t in [0,q('a2',.05),q('a2',.75),q('a3',.05),q('a3',.32),q('a3',.75),q('d1',.05),q('d4',.02),q('d5',.66),q('g1',.3),C['g2'][1]+.3]:add(fx,t,thud(),.5)
    for t in [C['b1'][0]-.2,C['d1'][0]-.2,C['d2'][0]-.2,C['g1'][0]-.2,C['g2'][0]-.1]:add(fx,t,whoosh(.45),.5)
    for t in C['PUT']:add(fx,t+.18,paper(),.5);add(fx,t+.2,pluck(180,.1),.25)
    for k in range(12):add(fx,q('a2',.05)+k*.1,paper(.09),.3)
    for P in('S','Q'):
        n=0
        for a,b,c in zip(C[P]['TAKE'],C[P]['DONE'],C[P]['IN']):
            slow=n<(2 if P=='S' else 4)
            if slow:add(fx,a,paper(),.6);add(fx,b,stamp(),.6);add(fx,c,paper(),.5);add(fx,c+.02,pluck(180,.1),.25)
            else:add(fx,a,paper(.07),.22);n%3 or add(fx,b,pluck((330 if P=='S' else 440)*2**([0,2,4,7,9][n//3%5]/12),.1),.16)
            n+=1
    d=T(.5);add(fx,q('c3',.6),(np.sin(2*np.pi*(220*d-90*d*d))+.4*np.sin(2*np.pi*(330*d-135*d*d)))*np.exp(-5*d),.3)
    for j,s in enumerate([0,4,7,12]):
        add(fx,q('d3',.55)+.06*j,pluck(523.25*2**(s/12),.7),.24);add(fx,q('d5',.66)+.06*j,pluck(659.25*2**(s/12),.6),.16)
    for k in range(4):add(fx,q('g2',.02)+k*.42,pluck(520+70*k,.15),.3)
