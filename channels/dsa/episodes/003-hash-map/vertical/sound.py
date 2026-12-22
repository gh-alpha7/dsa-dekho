from sound_kit import *
def bell(f=520,d=2.2):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,1.8),(2.01,.6,2.6),(2.76,.45,3.5),(5.4,.2,7),(.5,.4,1.5)))*np.minimum(1,t*900)*.5
def dhol(hi):
    t=T(.25);f=190 if hi else 85;return np.sin(2*np.pi*(f*t+2.2*(1-np.exp(-35*t))))*np.exp(-(20 if hi else 12)*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;b0,b1=C['b1']
    # music: 100 bpm keherwa on synthesised dhol with a drone; stops for the collision
    bt=60/100;pat=[0,1,1,0,1,0,1,1];mel=[0,2,4,7,9,7,4,2];i=0
    while i*bt/2<C['end']:
        t=i*bt/2;hush=C['FALL']-.45<t<C['FALL']+.5
        if not hush:
            add(mu,t,dhol(pat[i%8]),.5 if i%4==0 else .32)
            if i%8==4:add(mu,t,clap(),.26)
            if i%2:add(mu,t,hat(),.13)
            if i%8==0:d=T(bt*4);add(mu,t,(np.sin(2*np.pi*65.41*d)+.4*np.sin(2*np.pi*98*d))*np.minimum(1,d*8)*np.exp(-.8*d),.2)
            if t>C['c1'][0] and i%2==0:add(mu,t,pluck(261.6*2**(mel[(i//2*5)%8]/12),.35),.11)
        i+=1
    add(fx,0,bell(),.4);add(fx,C['c4'][0]-.1,bell(780,1.4),.12);add(fx,q('e1',.55),bell(),.35)
    for t in [0,q('a2',.54),q('b1',.6),q('c1',.55),C['D1']+.5,C['D2']+.45,C['FALL']+.3,q('d3',.55),q('e1',.55),q('f1',.3),q('f1',.75),q('f2',.4),q('g1',.13),q('g1',.44),q('g1',.62),C['g1'][1]+.12]:add(fx,t,thud(),.55)
    for t in [.1,C['b1'][0]-.2,C['D1'],C['BACK'],C['D2'],C['d3'][0]-.15,C['e1'][0]-.2,C['f1'][0]-.2,C['PULL'],C['g1'][0]-.2]:add(fx,t,whoosh(.6),.5)
    n=26
    for j in range(n):add(fx,b0+(b1-b0)*.62*j/n,pluck(300+(j%4)*40+j*6,.07),.17)
    for t,f in [(C['N1'],523),(C['N2'],659),(C['B1'],523),(C['B2'],659),(C['R1'],523),(C['R2'],659)]:add(fx,t,pluck(f,.4),.32)
    for t0 in (C['D1']+.5,C['D2']+.45,C['K'][1]):
        for j,s in enumerate([0,4,7,12]):add(fx,t0+.05*j,pluck(523.25*2**(s/12),.6),.2)
    add(fx,C['K'][0],ss.square(2*np.pi*140*T(.16))*np.exp(-10*T(.16)),.13)
    for j in range(20):add(fx,C['PULL']+.1+j*.06,pluck(196*2**(j/10),.12),.14)
