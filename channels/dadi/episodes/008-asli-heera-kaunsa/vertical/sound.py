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
    return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def gust(d,lo=300,hi=1700):
    t=T(d);return noise(d,lo,hi)*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*1.1*t))
def boing(a=150,b=330,d=.4):
    t=T(d);return np.sin(2*np.pi*np.cumsum(a+b*t/d+30*np.sin(2*np.pi*16*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def matka(f=190):   # clay pot
    t=T(.35);return (np.sin(2*np.pi*(f*t+3*(1-np.exp(-40*t))))*np.exp(-13*t)+.35*np.sin(2*np.pi*f*2.7*t)*np.exp(-26*t))*np.minimum(1,t*900)
def tap(f=900):
    t=T(.06);return (noise(.06,f,f*3)+.6*np.sin(2*np.pi*f*t))*np.exp(-70*t)
def splash(d=.5):
    t=T(d);return noise(d,500,5200)*np.exp(-8*t)*np.minimum(1,t*90)
def drop(f=500):
    t=T(.16);return np.sin(2*np.pi*np.cumsum(f+f*1.6*(t/.16)**2)/sr)*np.exp(-16*t)*np.minimum(1,t*300)
def awaaz(f=520,d=.16,w=9):   # a small paper voice that shouts: no words, only "wa wa"
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*t/d))+f*.03*np.sin(2*np.pi*w*3*t))/sr
    x=np.sign(np.sin(p))*.35+np.sin(p)+.5*np.sin(2*p);return ss.lfilter(*ss.butter(2,[f*.9/(sr/2),2600/(sr/2)],'band'),x)*np.sin(np.pi*t/d)**.6
def mendhak(d=.34):   # frog
    t=T(d);return noise(d,220,1500)*(.5+.5*np.sign(np.sin(2*np.pi*38*t)))*np.sin(np.pi*t/d)**.5+np.sin(2*np.pi*np.cumsum(150+40*np.sin(np.pi*t/d))/sr)*(.5+.5*np.sin(2*np.pi*38*t))*np.sin(np.pi*t/d)
def tota():   # the parrot
    t=T(.13);return (np.sin(2*np.pi*np.cumsum(1500+900*np.sin(np.pi*t/.13)+200*np.sin(2*np.pi*70*t))/sr)+.4*noise(.13,1800,5000))*np.sin(np.pi*t/.13)
def coin(f=2300):
    t=T(.4);return (np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.47*t)+.4*np.sin(2*np.pi*f*2.1*t))*np.exp(-15*t)*np.minimum(1,t*900)
def phat():
    t=T(.3);return (rg.standard_normal(len(t))*np.exp(-45*t)+1.2*np.sin(2*np.pi*(90*t+5*(1-np.exp(-60*t))))*np.exp(-16*t))
def squeak(d=.25):   # finger on rubber
    t=T(d);return np.sin(2*np.pi*np.cumsum(700+500*(t/d)+60*np.sin(2*np.pi*31*t))/sr)*np.sin(np.pi*t/d)
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0]
    paper=[(0,s('a2')-.12),(C['big'],s('a3')-.12),(s('b1')-.1,s('b2')-.12),(C['shy'],s('b3')-.12),(s('c1')-.12,s('c3')-.12),(C['tags'],s('c4')-.12)]
    inp=lambda t:any(a<=t<b for a,b in paper);doha=lambda t:s('c1')-.12<=t<s('c3')-.12
    hush=[(C['blow'],s('b1')),(s('c4')-.1,C['think']+.1)];quiet=lambda t:any(a<t<b for a,b in hush)
    t=0.;i=0   # drone
    while t<end:
        add(mu,t,string([146.83,220,293.66,220][i%4],3.4),.18 if quiet(t) else .42);t+=.96;i+=1
    P=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99];A=[0,2,3,5,3,2,4,3,1,2,3,4,5,3,2,0];beat=.24;t=0.;i=0
    while t<end-1.2:
        if not quiet(t):
            soft=t>C['think'] and t<s('d1')
            if soft:
                if i%4==0:add(mu,t,flute(P[[3,4,5,4,3][(i//4)%5]],beat*4),.26)
            elif doha(t):
                if i%4==0:add(mu,t,string(P[A[(i//4)%16]],1.8),.3);add(mu,t,matka(98),.3)
                if i%8==0:add(mu,t,flute(P[A[(i//8+2)%16]],beat*7.5),.17)
            elif inp(t):
                if i%8 in(0,3,6):add(mu,t,matka(150),.42)
                if i%2:add(mu,t,tap(1100),.09)
                if i%2==0:add(mu,t,pluck(P[A[(i//2)%16]]*2,.34),.2);add(mu,t+.12,pluck(P[A[(i//2)%16]]*2,.2),.08)
            else:
                if i%4==0:add(mu,t,flute(P[A[(i//4*3)%16]]*2,beat*3.8),.15)
                if i%4==2:add(mu,t,matka(130),.2)
        t+=beat;i+=1
    # the fair: murmur, a far bell, the wheel
    fair=[(s('a2')-.12,C['big']),(s('a3')-.12,s('b1')-.1),(s('b2')-.12,C['shy']),(s('b3')-.12,s('c1')-.12),(s('c3')-.12,C['tags']),(s('c4')-.12,end)]
    for a,b in fair:
        g=noise(b-a,250,1100)*(.7+.3*np.sin(2*np.pi*.9*T(b-a)))*np.clip(T(b-a)*8,0,1);add(fx,a,g,.05)
        for k in np.arange(a+.3,b-.2,1.1):add(fx,float(k),bell(1174.66,.5),.03)
    # 1 four shout, one does not
    def shouts(a,b,g,n=4):
        k=a;j=0
        while k<b:add(fx,k,awaaz([430,560,690,330][j%n]*(1+.06*(j%3)),.15),g);k+=.105;j+=1
    add(fx,0,thud(),.8);add(fx,0,bell(587.33,2),.25);shouts(0.02,C['pan'],.13)
    d=(C['a1'][1]+.05-C['pan'])*.17
    for j in range(5):
        add(fx,C['pan']+j*d-.05,whoosh(.18),.4)
        if j<4:
            for z in range(2):add(fx,C['pan']+j*d+.08+z*.15,awaaz([430,560,690,330][j],.14),.2)
    add(fx,C['pan']+4*d+.12,bell(1760,1.2),.16)
    for a in(s('a2'),s('a3'),s('b2'),s('b3'),s('c3'),s('d1'),s('d2')):add(fx,a-.14,whoosh(.2),.3)
    add(fx,C['big'],thud(),.9)
    k=C['big']+.05
    while k<s('a3')-.2:add(fx,k,awaaz(250,.24),.34);add(fx,k,matka(98),.3);k+=.36
    for z in range(2):add(fx,s('a3')+.75+z*.2,tota(),.09)
    # 2 the breath
    add(fx,C['blow'],boing(180,240,.42),.22);add(fx,C['phoo'],gust(.75,500,3800),1.3);add(fx,s('b1')-.1,gust(1.4,250,2200),.9)
    for j in range(4):add(fx,s('b1')+.12+j*.16,awaaz([330,430,560,690][j]*.8,.3)*np.linspace(1,0,len(T(.3))),.16)
    for j in range(5):add(fx,s('b1')+.45+j*.2,drop(300+60*j),.12)
    add(fx,s('b1')+.6,matka(120),.4)
    q=C['saaf'];add(fx,q-.06,whoosh(.25),.35);add(fx,q+.1,squeak(.3),.10)
    for j,f in enumerate([587.33,739.99,880,1174.66,1479.98,1760]):add(fx,q+.42+j*.06,bell(f,2.4),.17)
    add(fx,q+.42,thud(),.5);add(fx,C['shy']-.05,whoosh(.2),.25)
    for j,f in enumerate([1174.66,1479.98]):add(fx,C['shy']+.4+j*.12,bell(f,1.6),.12)
    for z in range(3):add(fx,s('b3')+1.0+z*.5,tota(),.08)
    # 3 doha: frog, then coins
    add(fx,s('c1')-.12,whoosh(.4),.35)
    for z in range(5):add(fx,s('c1')+.05+z*.604,mendhak(),.2)
    add(fx,s('c1')+.4,gust(2.2,80,380),.5);add(fx,s('c2')-.12,whoosh(.3),.35)
    for j,k in enumerate(C['coins']):add(fx,k+.34,coin(1900+170*(j*5%7)),.1)
    add(fx,s('c3')+.15,bell(1174.66,1.6),.2)
    add(fx,C['tags'],whoosh(.2),.35)
    for z in range(4):add(fx,C['tags']+.05+z*.09,tap(700),.4)
    shouts(C['tags']+.1,s('c4')-.2,.07)
    add(fx,C['lean']-.05,whoosh(.18),.2);add(fx,C['sneak']-.05,whoosh(.18),.2)
    k=C['sneak']+.12
    while k<C['peck']-.1:add(fx,k,pluck(293.66 if int(k*4.2)%2 else 220,.12),.3);add(fx,k,tap(500),.18);k+=1/4.2
    # 4 PHAT, then almost nothing
    add(fx,C['peck'],squeak(.3),.12);add(fx,C['pop'],phat(),1.25);add(fx,C['pop']+.12,tota(),.16);add(fx,C['pop']+.3,tota(),.12)
    add(fx,C['lip']+.2,drop(620),.22);add(fx,C['lip']+.5,drop(540),.2);add(fx,C['think']+.4,bell(440,2.4),.16)
    add(fx,C['give'],whoosh(.3),.18);add(fx,C['give']+.45,tap(500),.45);add(fx,C['give']+.47,bell(587.33,3),.3);add(fx,C['give']+.55,bell(880,3),.2)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['beam']+j*.07,bell(f,2),.15)
    # 5 the secret
    add(fx,C['side'],pluck(293.66,.4),.4);add(fx,s('d2'),squeak(.6),.07);add(fx,C['burst']-.03,boing(200,700,.35),.35);add(fx,C['burst'],thud(),.6)
    for j,f in enumerate([880,1174.66,1479.98]):add(fx,C['burst']+j*.05,bell(f,1.4),.14)
    add(fx,C['oops'],clap(),.8);add(fx,C['oops']+.02,matka(120),.7)
    for j,f in enumerate([293.66,369.99,440,587.33]):add(fx,C['oops']+.4+j*.09,string(f*2,1.6),.28)
    for z in range(3):add(fx,C['oops']+.62+z*.2,tota(),.13)
    add(fx,C['oops']+1.15,bell(1174.66,1),.2)
    fade=np.ones(len(fx));k=int(.12*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.25;m.mu*=1.5
