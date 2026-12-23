from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def santoor(f,d=1.5):   # two quick hammer strokes
    t=T(d);o=sum(np.sin(2*np.pi*f*n*(1+.0006*n)*t)*np.exp(-(2.4+1.3*n)*t)/n for n in range(1,6));return (o+.45*np.pad(o,(int(.09*sr),0))[:len(o)])*.4
def drip(f=900):
    t=T(.11);return np.sin(2*np.pi*np.cumsum(f*(1+1.6*t/.11))/sr)*np.exp(-30*t)*np.minimum(1,t*500)
def water(d,lo=500,hi=3800):
    n=int(d*sr);x=ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(n));t=np.arange(n)/sr
    return x*(.7+.3*np.sin(2*np.pi*7*t+2*np.sin(2*np.pi*1.7*t)))*np.minimum(1,t*8)*np.minimum(1,(d-t)*6)
def powder(d):
    n=int(d*sr);t=np.arange(n)/sr;return ss.lfilter(*ss.butter(2,5200/(sr/2),'high'),rg.standard_normal(n))*(.4+.6*np.abs(np.sin(2*np.pi*2.2*t)))*np.sin(np.pi*t/d)
def quack():
    t=T(.2);return np.sign(np.sin(2*np.pi*np.cumsum(520-900*t)/sr))*np.sin(np.pi*t/.2)*.4
def sound(m):
    # even out the voice (soft words up, loud ones down) so that the mix can reach the target loudness
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;end=C['end'];t=0.;i=0
    while t<end:add(mu,t,string([98,146.83,196,98][i%4]),.48);t+=1.0;i+=1
    P=[196,246.94,293.66,329.63,392,493.88,587.33];seq=[4,None,5,4,3,2,None,3,4,3,2,1,None,2,3,4,6,None,5,4]
    for k in range(int(end/.75)):
        s=seq[k%20]
        if s is not None:add(mu,.4+k*.75,santoor(P[s]),.24)
    n=rg.standard_normal(int(end*sr));add(mu,0,ss.lfilter(*ss.butter(1,[200/(sr/2),900/(sr/2)],'band'),n)*(.5+.5*np.sin(2*np.pi*.1*np.arange(len(n))/sr)),.05)
    add(fx,0,bell(587.33),.28)
    for j in range(6):add(fx,.35+j*.8,drip(760+90*(j%3)),.22)
    add(fx,.95,quack(),.16);add(fx,1.05,drip(420),.3);add(fx,q('a1',.36),whoosh(.7),.35)
    add(fx,q('a1',.76),pluck(196,.35),.35);add(fx,C['a2'][0]-.15,whoosh(.35),.35)
    add(fx,C['a3'][0]-.1,whoosh(.4),.35);add(fx,C['a3'][0]+.45,water(C['b1'][0]-C['a3'][0]-.4),.2)
    for j in range(9):add(fx,C['sau']-.05+j*.07,pluck(330*2**(j/12),.12),.2);add(fx,C['sau']+j*.07,thud(),.16)
    add(fx,C['flood'],water(C['b1'][0]-C['flood']+.3,150,1500),.45)
    add(fx,C['b1'][0]-.3,whoosh(.6),.35);add(fx,C['b1'][0]+.2,powder(C['c1'][0]-C['b1'][0]-.3),.1);add(fx,q('b1',.26),bell(392),.24)
    for k,f in(('c1',587.33),('c2',440)):add(fx,C[k][0]-.08,bell(f,3),.32)
    add(fx,q('c1',.52),bell(493.88,2),.18)
    for j in range(20):add(fx,C['pots']+j*.0425,pluck(440*2**((j%10)*2/12*.6),.08),.13)
    add(fx,C['jump']-.1,whoosh(.3),.4)
    for j in range(5):add(fx,C['jump']+.35+j*.35,thud(),.25)
    add(fx,C['finger'],bell(784,1.4),.25)
    for j,f in enumerate([293.66,392,493.88,587.33,783.99]):add(fx,C['ritu']+j*.1,bell(f,2.4),.18)
    for j in range(9):add(fx,C['phal']+j*.06,pluck(587*2**(j/12),.2),.12)
    add(fx,C['d1'][0]-.25,whoosh(.4),.3)
    n=16
    for j in range(n):add(fx,C['wheel']+(C['garmi']-C['wheel'])*(j/n),pluck(1200,.04),.22)
    for j,f in enumerate([392,493.88,587.33]):add(fx,C['garmi']+j*.08,bell(f,2),.26)
    for j in range(5):add(fx,C['d1'][0]+j*.45,drip(620),.16)
    add(fx,C['d2'][0]-.25,whoosh(.45),.3);add(fx,C['d3'][0]-.1,whoosh(1.0),.4);add(fx,C['d3'][0]+.6,bell(98,3),.3)
    for j in range(19):add(fx,C['day0']+(C['day1']-C['day0'])*(j+1)/19,pluck([523,659][j%2],.06),.12)
    add(fx,C['crack'],clap(),.4);add(fx,C['crack']+.05,bell(293.66,3),.26);add(fx,C['crack']+.3,santoor(587.33,2),.2)
    add(fx,C['e1'][0]-.3,whoosh(.5),.3)
    for b in C['bump']:add(fx,b,thud(),.8);add(fx,b+.08,quack(),.22)
    for u in C['up']:
        for j in range(3):add(fx,u+j*.07,pluck(392*2**(j*4/12),.12),.18)
    for j in range(8):add(fx,C['dash']+j*.12,thud(),.16)
    for j,f in enumerate([392,493.88,587.33,783.99]):add(fx,C['catch']+j*.08,bell(f,2),.18)
    add(fx,C['e2'][0]-.25,whoosh(.5),.3);add(fx,C['climb']-.1,whoosh(1.1),.35)
    for j in range(14):add(fx,C['rewind']+j*.09,pluck(784*2**(-j/12),.1),.13)
    add(fx,C['small'],bell(587.33,2.6),.28)
    for j in range(5):add(fx,C['small']+.3+j*.3,drip(820),.18)
    for j in range(14):add(fx,C['forward']+j*.06,pluck(330*2**(j/12),.1),.14)
    add(fx,C['forward'],whoosh(.95),.4)
    for j in range(7):add(fx,C['pour']+j*.28,drip(700+60*(j%3)),.15)
    for j in range(6):add(fx,C['nights']+j*.225,bell([293.66,392][j%2],1.2),.13)
    add(fx,C['nights'],whoosh(1.3),.3)
    add(fx,C['sprout'],pluck(294,.3),.5);add(fx,C['sprout']+.04,drip(500),.4)
    for j,f in enumerate([392,493.88,587.33,783.99]):add(fx,C['sprout']+.15+j*.12,bell(f,2),.26)
    m.fx*=1.3;m.mu*=1.6
