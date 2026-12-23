from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d=1.8):
    t=T(d);v=2*np.pi*np.cumsum(f*(1+.006*np.sin(2*np.pi*5*t)*np.minimum(1,t*2)))/sr
    n=ss.lfilter(*ss.butter(1,[f/(sr/2),min(.9,3*f/(sr/2))],'band'),rg.standard_normal(len(t)))
    return (np.sin(v)+.22*np.sin(2*v)+.06*n)*np.sin(np.pi*np.clip(t/d,0,1))**.5*.4
def crunch():
    t=T(.13);return ss.lfilter(*ss.butter(2,[900/(sr/2),5000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-26*t)*(.5+.5*(np.sin(2*np.pi*55*t)>0))
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;end=C['end'];t=0.;i=0
    while t<end:add(mu,t,string([110,146.83,146.83,73.42][i%4]),.5);t+=1.05;i+=1
    notes=[293.66,329.63,392,440,493.88,587.33];seq=[3,4,3,2,1,2,0,None,2,3,4,5,4,3,2,None]
    for k in range(int(end/2.1)):
        s=seq[k%16]
        if s is not None:add(mu,.4+k*2.1,flute(notes[s],2.2),.2)
    n=rg.standard_normal(int(end*sr));add(mu,0,ss.lfilter(*ss.butter(1,[200/(sr/2),800/(sr/2)],'band'),n)*(.5+.5*np.sin(2*np.pi*.1*np.arange(len(n))/sr)),.05)
    add(fx,0,bell(587.33),.28);add(fx,q('a1',.45),crunch(),.3)
    add(fx,C['a2'][0]-.2,whoosh(.8),.4);add(fx,C['a2'][0]+.3,bell(293.66),.25);add(fx,C['name'],pluck(587,.4),.25)
    add(fx,C['guru'],bell(220,3),.28)
    for j in range(8):add(fx,C['point']+j*.09,pluck(440*2**(j*2/12),.12),.12)
    add(fx,C['leave'],whoosh(.7),.3)
    for j,x in enumerate(C['flowers']):add(fx,x,pluck([440,494,587,659,740,880,988][j],.25),.2)
    for x in C['pick']:add(fx,x+.35,pluck(330,.12),.28)
    a,b=C['b3'][0],q('b4',.75)
    for j in range(8):add(fx,a+(b-a)*(j+.5)/8,bell([392,440][j%2],1.),.1)
    d=T(1.9);r=ss.lfilter(*ss.butter(2,[1500/(sr/2),7000/(sr/2)],'band'),rg.standard_normal(len(d)))*np.sin(np.pi*d/1.9);add(fx,C['rain'],r,.13)
    add(fx,q('b4',.8),bell(196,3),.22)
    for x,s in C['taste']:add(fx,x+.42,crunch(),.45);add(fx,x+1.08,pluck(523 if s else 196,.25),.26)
    add(fx,q('c2',.3),bell(784,1.4),.2);add(fx,C['c2'][0]-.2,whoosh(.4),.3)
    add(fx,C['d1'][0]-.2,whoosh(.6),.3)
    for j,f in enumerate([293.66,440,587.33,739.99]):add(fx,C['ram']+j*.22,bell(f,3),.26)
    for j in range(10):add(fx,C['ram']+.3+j*.33,thud(),.1)
    add(fx,C['d2'][0]-.2,whoosh(.4),.3);add(fx,q('d2',.4),thud(),.35)
    for j,x in enumerate(C['eat']):add(fx,x+.4,crunch(),.25);add(fx,x+.65,bell([587.33,739.99,880,987.77,1108.7,1174.7][j],1.8),.16)
    add(fx,C['e1'][0]-.3,whoosh(.6),.3);add(fx,C['bite'],crunch(),.45)
    for j,f in enumerate([587.33,739.99,880]):add(fx,C['bite']+.5+j*.16,bell(f,2.4),.2)
    add(fx,C['e2'][1]+.1,bell(293.66,2.),.25)
