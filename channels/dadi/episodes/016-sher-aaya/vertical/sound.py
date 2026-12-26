from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def kapda(d=.35):t=T(d);return noise(d,250,1700)*np.sin(np.pi*np.clip(t/d,0,1)**.5)**2*(.7+.3*np.sin(2*np.pi*17*t))   # thick cloth in the wind
def dhap(f=95,d=.16):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-26*t)+.35*noise(d,200,1200)*np.exp(-45*t))*np.minimum(1,t*900)   # soft step
def bhed(d=.5,f=300):   # a sheep that laughs
    t=T(d);p=2*np.pi*np.cumsum(f-50*t/d+18*np.sin(2*np.pi*11*t))/sr;return sum(np.sin(p*n)/n*(1.4 if n in(3,4) else 1) for n in range(1,10))*(.65+.35*np.sin(2*np.pi*11*t))*np.sin(np.pi*np.clip(t/d,0,1))**.5*.3
def dahaad(d=1.25):   # the lion: low, rough, no shock
    t=T(d);p=2*np.pi*np.cumsum(92-34*t/d+7*np.sin(2*np.pi*23*t))/sr;g=sum(np.sin(p*n+n)/n**.7 for n in range(1,14))*(.6+.4*np.sin(2*np.pi*27*t));return np.tanh((g*.55+noise(d,150,1400)*1.1)*1.2)*np.minimum(1,t*9)*np.clip((d-t)*1.6,0,1)**1.3*.6
def chheenk(d=.3):t=T(d);return noise(d,1400,6500)*np.minimum(1,t*60)*np.exp(-13*t)
def hawa(d):t=T(d);return noise(d,200,900)*(.45+.55*np.sin(2*np.pi*.11*t)**2)*np.clip(t*2,0,1)*np.clip((d-t)*3,0,1)
def chidiya(f=2600):t=T(.13);return np.sin(2*np.pi*np.cumsum(f+700*np.sin(2*np.pi*9*t))/sr)*np.sin(np.pi*t/.13)**2*.4
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: tanpura and now and then one slow santoor note; almost nothing while nobody comes, and when she calls in earnest
    t=0.;i=0
    while t<end:
        shaam=C['shaam']<=t<C['teesri'];quiet=C['akela']-.4<=t<C['akela']+1.2 or s('d1')<=t<C['beech']
        q=.25 if quiet else .8 if shaam else 1;add(mu,t,string([130.81,196,261.63,196][i%4]*(.8909 if shaam and i%4==2 else 1),3.2),.36*q)
        if i%2==1 and not quiet and not shaam:add(mu,t+.3,string([523.25,440,392,329.63,392,440][i//2%6],1.8),.09)
        t+=1.2;i+=1
    add(fx,0,hawa(end),.2)
    add(fx,0,bell(987.77,1.0),.2);add(fx,0,kapda(.3),.6)
    # gaps between the lines
    add(fx,z('a1')+.02,kapda(.24),.7)
    add(fx,z('a2')+.03,dhap(),.7);add(fx,z('a2')+.19,dhap(110),.6)
    add(fx,z('a3')+.06,kapda(.4),.8);add(fx,z('a3')+.1,bell(1318.5,1.0),.16)
    add(fx,C['charwaha']+.02,tok(150,.22),.8)     # the truck boards shut, in Dadi's pause
    add(fx,C['gaon']-.1,tok(190,.2),.6)          # doors, in her pause
    k=C['bhondu'];add(fx,z('b2')+.02,bhed(.34,330),.55);add(fx,k+.2,bhed(.5,280),.75);add(fx,k+.5,bhed(.32,350),.5)
    add(fx,C['shaam']-.05,bell(392,2.4),.3)
    add(fx,C['ghaas']-.1,string(98,2.2),.7)
    add(fx,C['dahaad'],dahaad(),1.5);add(fx,C['dahaad'],string(65.4,1.6),.8)
    add(fx,z('c1')+.05,dhap(120,.12),.5);add(fx,z('c1')+.2,dhap(105,.12),.45)
    add(fx,C['khidki']-.06,tok(260,.14),.55)
    add(fx,z('c2')+.3,bell(293.66,2.4),.2)
    add(fx,s('c3')+1.02,tok(900,.08),.35)
    for j in range(3):add(fx,z('c3')+.07+j*.17,dhap(120-8*j,.12),.55)
    # she really calls: needles fall, old feet run, arms close, then a sneeze
    k=C['uthi'];add(fx,k+.08,tok(1250,.1),.55);add(fx,k+.19,tok(980,.1),.45)
    a=C['pair'];n=0
    while a<C['beech']+.02:add(fx,a,dhap(100 if n%2 else 84),1.0);a+=.15;n+=1
    add(fx,C['beech']+.05,kapda(.3),.8);add(mu,C['beech']+.12,string(196,2.2),.5);add(mu,C['beech']+.12,string(261.63,2.2),.4)
    add(fx,C['chheenk']+.02,chheenk(),1.0);add(fx,C['chhotu'],kapda(.4),.9)
    for j,f in enumerate([523.25,659.26,783.99]):add(fx,C['chhotu']+.36+j*.09,bell(f,1.4),.24)
    add(mu,z('d2')+.1,string(329.63,2.4),.35)
    for q in(1.83,2.07):add(fx,s('d3')+q,dhap(62,.22),.8)     # her heart, in the pause before 'bas'
    e=z('d3')+.04;add(fx,e,kapda(.35),.6)
    for j,f in enumerate([392,523.25,659.26,783.99]):add(fx,e+.05+j*.11,bell(f,1.8),.26);add(mu,e+.05+j*.11,string(f/2,1.6),.4)
    for j in range(3):add(fx,e+.5+j*.15,chidiya(2500+150*j),.22)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4
