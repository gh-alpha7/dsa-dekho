from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):   # soft tanpura-like pluck
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def snap():
    t=T(.16);return ss.lfilter(*ss.butter(2,1800/(sr/2),'high'),rg.standard_normal(len(t)))*np.exp(-55*t)+np.sin(2*np.pi*(700*t-1500*t*t))*np.exp(-30*t)
def creak(d):
    t=T(d);return np.sin(2*np.pi*np.cumsum(140+170*(t/d)**2)/sr)*(t/d)**2*(.6+.4*np.sin(2*np.pi*31*t))
def rip():
    t=T(.5);return ss.lfilter(*ss.butter(2,[1500/(sr/2),8000/(sr/2)],'band'),rg.standard_normal(len(t)))*(.4+.6*(np.sin(2*np.pi*38*t)>0))*np.sin(np.pi*t/.5)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;end=C['end'];t=0.;i=0
    while t<end:                                   # drone: Pa Sa Sa Sa(low)
        add(mu,t,string([98,130.81,130.81,65.41][i%4]),.5);t+=.95;i+=1
    n=rg.standard_normal(int(end*sr));air=ss.lfilter(*ss.butter(1,[180/(sr/2),700/(sr/2)],'band'),n)   # evening breeze
    add(mu,0,air*(.5+.5*np.sin(2*np.pi*.11*np.arange(len(n))/sr)),.07)
    pent=[261.63,293.66,329.63,392,440,523.25]     # a slow plucked tune, quiet under the voice
    for k in range(int(end/1.9)):add(mu,.5+k*1.9,pluck(pent[[2,4,3,1,0,2,5,3][k%8]],1.2)*np.exp(-2*T(1.2)),.22)
    add(fx,0,bell(523.25),.3);add(fx,C['noknot'],pluck(196,.4),.35);add(fx,C['noknot']+.5,thud(),.3)
    for p in C['push']:add(fx,p+.18,pluck(880,.1),.22)
    add(fx,C['drop'],pluck(294,.4),.35)
    add(fx,C['rip'],rip(),.5);add(fx,C['katti'],thud(),.5)
    add(fx,C['b2'][0]-.2,whoosh(.7),.35);add(fx,q('b2',.4),bell(392),.22)
    for k,f in(('c1',523.25),('c2',392)):add(fx,C[k][0]-.08,bell(f,3),.36);add(fx,q(k,.6),bell(f*1.5,2),.16)
    for s in('snap1','snap2'):add(fx,C[s],snap(),.6)
    add(fx,C['knot1'],pluck(196,.5),.4);add(fx,C['c3'][0]-.2,whoosh(.5),.4)
    add(fx,C['yank'],creak(C['snap2']-C['yank']),.2);add(fx,C['snap2']+.02,thud(),.45)
    add(fx,C['tie'],pluck(440,.3),.35);add(fx,C['big'],thud(),.5);add(fx,C['big'],bell(196,2),.25)
    add(fx,C['e1'][0]-.25,whoosh(.6),.35)
    add(fx,C['pull'],whoosh(.6),.45);add(fx,C['pull']+.3,creak(C['dheel']-C['pull']-.3),.08)
    for j in range(9):add(fx,C['dheel']+j*.07,pluck(620-j*22,.05),.14)
    add(fx,C['dheel']+.1,whoosh(1.),.35);add(fx,C['loose'],bell(659.25),.22)
    for j in range(5):add(fx,C['call']+.15+j*.17,thud(),.13)
    for j,f in enumerate([523.25,659.25,784]):add(fx,C['meet']+j*.1,bell(f,2),.2)
    for k,f in((.33,523.25),(.76,784)):add(fx,q('f2',k),bell(f,2.4),.24)
