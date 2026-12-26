from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def dhap(f=95,d=.16):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-26*t)+.35*noise(d,200,1200)*np.exp(-45*t))*np.minimum(1,t*900)
def kapda(d=.35):t=T(d);return noise(d,250,1700)*np.sin(np.pi*np.clip(t/d,0,1)**.5)**2
def jhingur(d):   # crickets, far away
    t=T(d);return np.sin(2*np.pi*4150*t)*np.clip(np.sin(2*np.pi*21*t),0,1)**2*(np.sin(2*np.pi*.62*t)>.1)*np.clip(t*2,0,1)*np.clip((d-t)*2,0,1)
def tip(f=900,d=.14):t=T(d);return np.sin(2*np.pi*np.cumsum(f+900*np.exp(-t*20)*0+f*.9*t/d)/sr)*np.exp(-26*t)*np.minimum(1,t*900)   # one drop
def chhap(d=.7,lo=350,hi=5200):t=T(d);return noise(d,lo,hi)*np.minimum(1,t*180)*(np.exp(-7*t)+.25*np.exp(-2.6*t))   # splash
def girna(d=.5):t=T(d);return np.sin(2*np.pi*np.cumsum(900-620*(t/d)**1.4)/sr)*np.sin(np.pi*np.clip(t/d,0,1)**.6)**.7*.35
def phisal(d=.62):t=T(d);return noise(d,500,3800)*np.sin(np.pi*np.clip(t/d,0,1)**.6)**1.2*.8+np.sin(2*np.pi*np.cumsum(420+620*(t/d)**2+14*np.sin(2*np.pi*13*t))/sr)*np.sin(np.pi*np.clip(t/d,0,1))*.22
def lota(f=742,d=1.3):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,5),(1.51,.7,6),(2.33,.6,8),(3.62,.4,11),(5.1,.25,15)))*np.minimum(1,t*1500)*.45
def tarr(d=.26):t=T(d);return np.sin(2*np.pi*(185+60*t/d)*t)*np.clip(np.sin(2*np.pi*34*t),0,1)**.6*np.sin(np.pi*np.clip(t/d,0,1))**.5   # frog
def kharr(d=.8):t=T(d);return noise(d,120,620)*(.6+.4*np.sin(2*np.pi*27*t))*np.sin(np.pi*np.clip(t/d,0,1))**1.5   # snore
def cheen(d=.3):t=T(d);return np.sin(2*np.pi*np.cumsum(300+90*np.sin(2*np.pi*6*t))/sr)*noise(d,200,2500)*np.sin(np.pi*np.clip(t/d,0,1))*1.2   # pulley, door
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: tanpura, now and then a slow santoor note. Nothing at all when she sees the thief
    t=0.;i=0
    while t<end:
        day=C['shukriya']<=t<C['chup'];quiet=C['chup']-.1<=t<C['aaphain']
        q=0 if quiet else 1;add(mu,t,string([130.81,196,261.63,196][i%4],3.2 if t+3.2<C['chup'] or t>C['chup'] else max(.4,C['chup']-t+.1)),.36*q)
        if i%2==1 and not quiet:add(mu,t+.3,string(([523.25,659.26,783.99,659.26] if day else [523.25,440,392,329.63,392,440])[i//2%(4 if day else 6)],1.8),.09)
        t+=1.2;i+=1
    add(fx,0,jhingur(C['ruka']),.05);add(fx,C['lapet'],jhingur(end-C['lapet']),.05)
    add(fx,0,bell(987.77,1.0),.2)
    # gaps between the lines, one thing each
    add(fx,z('a1')+.04,tok(1250,.12),.5)               # the kettle on the stove
    add(fx,z('a2')+.05,dhap(80,.16),.7);add(fx,z('a2')+.2,dhap(74,.16),.6)   # his steps outside
    add(fx,z('a3')+.03,bell(1567.98,1.2),.28)          # the coin
    add(fx,s('b1')+.6,dhap(120,.14),.5)                # the cat, in her pause
    add(fx,C['girna']+.03,girna(.45),.8)
    k=C['chhapak'];add(fx,k,chhap(1.0),1.5);add(fx,k,dhap(58,.4),1.4)
    for j,f in enumerate([1318.5,1568,2093]):add(fx,C['jhaanka']+.08+j*.09,bell(f,.9),.2)
    k=z('b3');add(fx,k+.06,cheen(),.6)
    for j in range(3):add(fx,k+.14+j*.2,tip(700+130*j),.5)
    add(fx,k+.3,kharr(.65),.8)
    add(fx,z('c1')+.04,dhap(74,.16),.7)
    add(fx,z('c2')+.02,dhap(66,.3),1.0)
    for q in(.42,.58):add(fx,C['mendhak']+q-.02,tarr(.15),.8)
    add(fx,s('c3')+.78,bell(1046.5,1.6),.25)           # the sun, in her pause
    k=z('c3');add(fx,k+.0,tok(620,.1),.5)
    for j,f in enumerate([783.99,1046.5,1318.5]):add(fx,k+.05+j*.09,bell(f,.5),.2)
    add(fx,s('d1')+.52,tok(170,.2),.7)                 # the door
    # the big moment: stillness, one drop, bare feet in the wet, the slide, the lota, the water
    add(fx,C['ruka']+.36,tip(620,.18),.9)
    a=C['paon']+.06
    while a<C['phisal']-.03:add(fx,a,chhap(.16,500,4200),.8);add(fx,a,dhap(110,.12),.7);a+=.157
    add(fx,C['phisal'],phisal(.95),1.1)
    k=C['uchhal'];add(fx,k+.02,dhap(70,.3),1.2);add(fx,k+.1,lota(742),.8);add(fx,k+.12,whoosh(.6),.35);add(mu,k+.15,string(196,1.2),.4)
    add(fx,C['takkar']+.18,dhap(56,.3),1.6);add(fx,C['takkar']+.2,chhap(.22),.7)
    k=C['barsa'];add(fx,k+.24,chhap(.9),1.7);add(fx,k+.24,dhap(62,.3),1.0);add(fx,k+.6,lota(655,.8),.45);add(fx,k+.8,lota(690,.5),.25)
    for j in range(3):add(fx,k+.85+j*.16,tip(800+170*(j%2)),.5)
    # she winds the muffler
    k=z('e1')+.02;add(mu,k,string(261.63,2.4),.4);add(mu,k+.3,string(329.63,2.4),.35)
    for j in range(3):add(fx,C['lapet']+.1+j*.17,kapda(.2),.5)
    e=z('e2')+.04
    for j,f in enumerate([392,523.25,659.26,783.99]):add(fx,e+.05+j*.13,bell(f,1.8),.24);add(mu,e+.05+j*.13,string(f/2,1.6),.4)
    for j in range(3):add(fx,e+.2+j*.3,tip(720+90*j),.3)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4*f
