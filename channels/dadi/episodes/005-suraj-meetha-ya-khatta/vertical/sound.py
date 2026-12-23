from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d):   # bansuri: soft start, breath, slow vibrato
    t=T(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v*(1-.02*np.exp(-14*t)))/sr
    n=ss.lfilter(*ss.butter(2,[f*.9/(sr/2),f*2.4/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.10*n)*np.clip(t/.09,0,1)*np.clip((d-t)/.16,0,1)*.4
def noise(d,lo,hi):
    return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))
def gust(d,lo=300,hi=1700):
    t=T(d);return noise(d,lo,hi)[:len(t)]*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*1.1*t))
def cricket():
    t=T(.42);return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t)>.1)*np.sin(np.pi*t/.42)*.5
def stitch():
    t=T(.05);return noise(.05,2500,8000)[:len(t)]*np.exp(-80*t)
def boing():
    t=T(.4);return np.sin(2*np.pi*np.cumsum(150+330*t/.4+30*np.sin(2*np.pi*16*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def meow():
    t=T(.55);f=520+260*np.sin(np.pi*np.clip(t/.55,0,1))-120*t;p=2*np.pi*np.cumsum(f)/sr
    return (np.sin(p)+.6*np.sin(2*p)+.35*np.sin(3*p)+.2*np.sin(4*p))*np.sin(np.pi*t/.55)**.8*.3
def purr(d):
    t=T(d);return noise(d,80,420)[:len(t)]*(.5+.5*np.sign(np.sin(2*np.pi*24*t)))*np.sin(np.pi*t/d)**.4
def sound(m):
    # even out the voice (soft words up, loud ones down) so that the mix can reach the target loudness
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;end=C['end'];hush0,hush1=C['c3'][1]-.1,C['fold']
    quiet=lambda t:hush0<t<hush1
    # drone and bansuri; they fall silent while the sun looks at the child
    t=0.;i=0
    while t<end:
        if not quiet(t):add(mu,t,string([110,164.81,220,164.81][i%4]),.42)
        t+=1.0;i+=1
    P=[220,246.94,277.18,329.63,369.99,440,493.88,554.37];tune=[(3,1),(4,.5),(5,1.5),(4,.5),(3,.5),(2,1),(1,.5),(2,1.5),(None,1),(2,.5),(3,.5),(4,1),(5,.5),(6,.5),(5,1.5),(3,.5),(4,.5),(3,1.5),(None,1)]
    t=.5;i=0
    while t<end-1:
        n,d=tune[i%len(tune)];d*=.8
        if n is not None and not quiet(t) and not quiet(t+d):add(mu,t,flute(P[n]*2,d*1.08),.2)
        t+=d;i+=1
    for a,b in((0,C['b1'][0]),(C['c1'][0]-.15,C['c2'][0]-.2),(C['c3'][0]-.15,C['c4'][0]-.3),(C['jump'],end)):   # room: crickets
        for k in np.arange(a+.2,b-.4,.95):add(fx,float(k),cricket(),.05)
    # 1 the ball
    add(fx,0,bell(880,2),.3);add(fx,.02,whoosh(.3),.3);add(fx,.34,pluck(523,.2),.35);add(fx,.08,boing(),.2)
    for j in range(3):add(fx,.75+j*1.2,pluck(1320,.06),.12)
    add(fx,C['bite'],whoosh(.3),.35);add(fx,C['bite']+.28,pluck(392,.25),.4)
    add(fx,C['a2'][0]-.12,whoosh(.25),.35);add(fx,C['duo'],whoosh(.25),.3)
    add(fx,C['tuck'],noise(.5,300,2500)*np.hanning(int(.5*sr)),.35)
    for j,f in enumerate([440,554.37,659.26,880]):add(fx,C['tuck']+.35+j*.09,bell(f,2),.2)
    add(fx,C['stare'],whoosh(.2),.3);add(fx,C['stare']+.25,purr(1.2),.3)
    for j in range(2):add(fx,C['stare']+.4+j*1.05,pluck(700,.08),.25)
    add(fx,C['dive'],gust(.8,300,3000),.7);add(fx,C['b1'][0]-.1,bell(329.63,3),.3)
    # 2 cloth world
    for j in range(10):add(fx,C['b1'][0]+.05+j*.09,stitch(),.4)
    t=C['b1'][0]+1.1;gr=T(.5);growl=np.sin(2*np.pi*np.cumsum(85+35*np.sin(2*np.pi*7*gr))/sr)*np.sin(np.pi*gr/.5)
    add(fx,t,growl,.4);add(fx,C['maa']-.1,whoosh(.25),.25)
    for j in range(5):add(fx,C['maa']+.1+j*.42,pluck(1760,.05),.14)
    for j,f in enumerate([220,277.18,329.63,440,554.37,659.26]):add(fx,C['rise']+j*.14,bell(f,3),.22)
    for j in range(14):add(fx,C['rise']+j*.1,stitch(),.3)
    add(fx,C['b3'][0]-.12,whoosh(.2),.3);add(fx,C['b3'][0]+.02,pluck(659,.2),.35)
    add(fx,C['fruit'],pluck(330,.3),.6);add(fx,C['fruit']+.12,pluck(880,.2),.4);add(fx,C['fruit']+.2,bell(1108.7,1.5),.2)
    add(fx,C['leap']-.42,boing()[::-1],.22);add(fx,C['leap'],boing(),.5);add(fx,C['leap'],gust(1.0,400,4000),.9);add(fx,C['leap'],thud(),.5)
    for j in range(12):add(fx,C['leap']+j*.055,pluck(440*2**(j/12),.1),.2)
    add(fx,C['sky'],gust(C['c1'][0]-C['sky'],300,2200),.6)
    for j in range(3):add(fx,C['sky']+.35+j*.25,pluck(1568,.05),.25);add(fx,C['sky']+.43+j*.25,pluck(1976,.05),.2)
    add(fx,C['c1'][0]-.15,thud(),.4)
    add(fx,C['c2'][0]-.15,noise(1.4,1500,6000)*np.hanning(int(1.4*sr)),.16)
    add(fx,C['blow']-.2,gust(C['c3'][0]-C['blow'],250,1300),1.0)
    for j in range(12):add(fx,C['blow']+.1+j*.2,bell([1760,2217.5,1975.5,2637][j%4],.8),.07)
    add(fx,C['cool']-.05,whoosh(.4),.3)
    add(fx,C['c3'][0]-.15,whoosh(.2),.2)
    # 3 almost silence, then the flames become petals
    add(fx,C['c4'][0]-.3,bell(110,4),.5);add(fx,C['eyes'],bell(659.26,3),.12)
    add(fx,C['child'],bell(880,2.5),.1)
    for j in range(16):add(fx,C['fold']+j*.068,pluck([440,554.37,659.26,739.99,880,1108.7][j%6]*(1 if j<8 else 1.5),.16),.13);add(fx,C['fold']+j*.068,stitch(),.2)
    for j,f in enumerate([220,277.18,329.63,440]):add(fx,C['cheek']-.05+j*.07,bell(f,4),.24)
    # 4 Malai
    add(fx,C['jump'],meow(),.35);add(fx,C['jump']+.08,whoosh(.3),.45);add(fx,C['land'],thud(),1.0);add(fx,C['land']+.02,boing(),.35);add(fx,C['land']+.14,pluck(150,.3),.6)
    for j in range(3):add(fx,C['land']+.45+j*.16,thud(),.2/(j+1))
    add(fx,C['light'],pluck(1500,.03),.5);add(fx,C['light']+.13,pluck(1500,.03),.4);add(fx,C['light']+.15,bell(554.37,2),.25)
    add(fx,C['soft']+.4,purr(C['d2'][0]-C['soft']-.3),.35)
    for j,f in enumerate([440,554.37,659.26]):add(fx,C['d2'][0]-.12+j*.09,bell(f,3),.17)
    add(fx,C['trio'],purr(end-C['trio']),.3)
    for j,f in enumerate([440,554.37,659.26,880]):add(fx,C['d2'][1]-.05+j*.1,bell(f,2.4),.24)
    fade=np.ones(len(fx));k=int(.12*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.25;m.mu*=1.6
