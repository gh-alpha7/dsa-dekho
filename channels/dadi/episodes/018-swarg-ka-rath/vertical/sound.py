from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def kapda(d=.35):t=T(d);return noise(d,250,1700)*np.sin(np.pi*np.clip(t/d,0,1)**.5)**2
def barfpair(d=.2):t=T(d);return noise(d,900,3600)*np.exp(-20*t)*(.6+.4*np.sin(2*np.pi*46*t))*np.minimum(1,t*120)   # a step in dry snow
def hawa(d,lo=220,hi=900):t=T(d);return noise(d,lo,hi)*(.45+.55*np.sin(2*np.pi*.13*t+.6)**2)*np.clip(t*2,0,1)*np.clip((d-t)*3,0,1)
def shankh(f=233.08,d=1.9):   # a conch from far away
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.006*np.sin(2*np.pi*5*t))*(1-.06*np.exp(-9*t)))/sr;return sum(np.sin(p*n)*a for n,a in((1,1),(2,.55),(3,.3),(4,.12)))*np.minimum(1,t*5)*np.clip((d-t)*1.8,0,1)*.4
def kunkun(f=620,d=.22):t=T(d);p=2*np.pi*np.cumsum(f*(1+.35*np.sin(np.pi*t/d)))/sr;return (np.sin(p)+.3*np.sin(2*p))*np.sin(np.pi*t/d)**1.4*.4   # a small whimper
def uthaan(d=.8):   # light that rises
    t=T(d);return sum(np.sin(2*np.pi*np.cumsum(f*(1+.5*(t/d)**2))/sr) for f in(261.63,392,523.25))*(t/d)**2*np.clip((d-t)*14,0,1)*.22
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: tanpura, now and then one slow santoor note; wind in the snow; nearly nothing in the still moment before the leap
    t=0.;i=0
    while t<end:
        still=C['jhuka']+1.2<=t<C['ujala'];sad=C['bhai']<=t<C['odha'];q=.2 if still else .75 if sad else 1
        add(mu,t,string([146.83,220,293.66,220][i%4]*(.9439 if sad and i%4==2 else 1),3.2),.36*q)
        if i%2==1 and not still and not sad:add(mu,t+.3,string([587.33,493.88,440,369.99,440,493.88][i//2%6],1.8),.09)
        t+=1.2;i+=1
    add(fx,0,hawa(end),.2)
    add(fx,0,bell(880,1.4),.25);add(fx,0,kapda(.3),.4)
    add(fx,z('a1')+.02,bell(1174.66,1.4),.3)
    add(fx,z('a2')+.05,kunkun(),.8)
    add(fx,z('a3')+.02,bell(1318.5,1.2),.25)
    add(fx,z('b1')+.02,hawa(.75,300,1400),1.5);add(fx,z('b1')+.14,barfpair(),.7);add(fx,z('b1')+.4,barfpair(),.6)
    add(fx,z('b2')+.03,kunkun(560,.18),.5)
    k=C['odha'];add(fx,k+.05,kapda(.45),1.0);add(mu,k+.3,string(293.66,2),.5);add(mu,k+.42,string(369.99,2),.45)
    add(fx,s('c1')-.2,shankh(233.08,1.0),.35)
    add(fx,z('c1')+.05,kunkun(500,.3),.8)
    add(fx,z('c2')+.03,tok(420,.12),.3)
    # the big moment: steps in the snow, stillness, the leap, the light
    k=C['muda'];a=k+.4;n=0
    while a<C['ruka']-.06:add(fx,a,barfpair(),1.0 if n%2 else .8);a+=.27;n+=1
    add(fx,C['ruka']+.16,bell(1760,1.6),.3);add(mu,C['ruka']+.14,uthaan(.5),.5)
    k=C['chhal'];add(fx,k-.04,whoosh(.62),1.2);add(fx,k+.02,barfpair(.3),1.0);add(fx,k,uthaan(C['ujala']-k),.9)
    k=C['ujala'];add(fx,k,thud(),.9)
    for j,f in enumerate([293.66,440,587.33,739.99,880]):add(fx,k+.02+j*.045,bell(f,2.6),.34)
    k=C['munh'];add(mu,k,string(293.66,2.4),.4)
    for j,f in enumerate([587.33,739.99,880]):add(fx,k+.05+j*.1,bell(f,1.4),.2)
    k=C['socha'];add(fx,k+.26,tok(620,.09),.4);add(fx,k+.48,tok(760,.09),.4);add(mu,k+.56,string(369.99,2.2),.45)
    add(fx,s('e2')-.09,tok(140,.2),.7)
    k=C['chaat']
    for j in range(5):add(fx,k+.12+j*.17,kunkun(720+40*(j%2),.10),.45)
    for j,f in enumerate([440,587.33,739.99,880]):add(fx,k+.04+j*.11,bell(f,1.8),.22);add(mu,k+.04+j*.11,string(f/2,1.8),.4)
    k=C['ant'];add(fx,k+.2,kapda(.25),.6);add(fx,k+.66,barfpair(.3),1.2);add(fx,k+.7,tok(180,.16),.5)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4
