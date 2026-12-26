from sound_kit import *
def N(d,lo,hi,k):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def bell(f=2400,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,5),(1.5,.4,8),(2.4,.2,13)))
def hum(f,g,d):t=T(d);p=2*np.pi*np.cumsum(f+(g-f)*t/d+4*np.sin(2*np.pi*6*t))/sr;return sum(np.sin(h*p)/h**1.3 for h in(1,2,3,4))*np.sin(np.pi*t/d)**.6*.5
def pop(f=420):t=T(.16);return np.sin(2*np.pi*np.cumsum(f*(1+3.2*(t/.16)))/sr)*np.exp(-26*t)*np.minimum(1,t*1500)*1.5+np.pad(N(.03,900,9000,60),(0,len(t)-int(.03*sr)))*1.4
def bub(f):t=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+1.1*t/.09))/sr)*np.sin(np.pi*t/.09)
def whis(f,g,d):t=T(d);p=2*np.pi*np.cumsum(f+(g-f)*t/d+14*np.sin(2*np.pi*7*t))/sr;return (np.sin(p)+.08*N(d,1500,6000,0))*np.minimum(1,t*50)*np.minimum(1,(d-t)*40)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+i) for i,r in enumerate((1,1.004,1.5,2.003)))*np.minimum(1,t*3)*np.minimum(1,(d-t)*4)*.25
def squeak(a,b,d):t=T(d);p=2*np.pi*np.cumsum(a+(b-a)*(t/d)**2+30*np.sin(2*np.pi*23*t))/sr;return (np.sin(p)+.4*np.sin(2*p))*(.3+.7*t/d)*np.minimum(1,(d-t)*60)
def sound(m):
    C,E=m.C,m.C['end'];P=C['POPS'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # music, 120 a minute: a small march, silent for the tiny planet, the empty universe, the straw and the girl
    on=lambda t:t<.98 or 1.5<=t<3.2 or 3.5<=t<6.2 or 15.0<=t<17.2 or t>=18.5
    mel=[0,None,4,7,None,7,9,7,5,None,4,2,None,4,2,0];happy=[0,4,7,12,11,7,9,4,5,9,12,16,14,12,11,7]
    for i in range(int(E/.125)):
        t=i*.125
        if not on(t):continue
        late=15<=t<17.2;f=196*(1.122 if 3.5<=t<6.3 else 1);n=(happy if late else mel)[(i//(1 if late else 2))%16]
        if n is not None and(late or i%2==0):mu(t,piz(f*2*2**(n/12),.35),.75)
        if i%4==0:mu(t,bass(f/2*(1 if i%8==0 else .75)),1.);mu(t,kick(.2),.8)
        if i%4==2:mu(t,clap(),.28);mu(t,piz(f*1.26),.35);mu(t,piz(f*1.5),.35)
        mu(t,hat(),.16)
    # 1 tug of war
    fx(0,hum(300,190,.24),1.2);fx(.02,hum(420,280,.24),1.);fx(0,N(.2,300,4000,14),1.2)
    fx(.1,squeak(420,1150,.88),.3)
    for i in range(6):fx(.15+i*.14,N(.05,900,5000,40),.7)
    def POP(t,f,g=1.):fx(t,pop(f),1.7*g);fx(t,thud(),.9*g);fx(t+.02,bell(f*4,.4),.18*g)
    POP(P[0],330,1.2);fx(P[0]+.03,whoosh(.35),1.);fx(C['POINT'],hum(260,180,.2),1.1);fx(C['POINT']+.06,hum(390,260,.2),.9)
    # 2 trampoline
    r=C['RISE'];fx(r-.06,slide(90,260,.3,.5),.7);fx(C['SIT'],thud(),.8);fx(C['SIT']+.02,slide(180,120,.18),.6);fx(C['UNDER'],wood(420),1.2);fx(C['UNDER'],thud(),.5)
    s=C['STOMP'];fx(s,thud(),1.4);fx(s,slide(130,620,.32,1.2),1.)
    for i in range(4):fx(s+.06+i*.09,slide(210-20*i,330-20*i,.09),.4*(1-i/5))
    fx(s+.04,hum(420,900,.4),.6);fx(2.6,slide(1500,360,.3,.3),.3);l=C['LAND'];fx(l,thud(),1.2);fx(l,squeak(600,240,.33),.35);POP(P[1],240,1.4)
    for i in range(4):fx(3.32+i*.09,bell(1500+260*i,.35),.2)
    # 3 belly
    h=C['HIDE'];fx(h-.04,N(.18,400,3000,10),1.);fx(h+.05,bub(260),1.);w=C['WHIS']
    for i,(a,b,d) in enumerate([(1175,1320,.2),(1320,1175,.2),(1568,1480,.32),(1175,1320,.13),(1320,1568,.13),(1568,1760,.13),(1760,1975,.13)]):fx(w+[0,.25,.5,.87,.97,1.07,1.17][i]-(.12 if i>2 else 0),whis(a,b,d),.17)
    fx(4.15,slide(160,330,.8,.2),.3);fx(4.72,wood(900,.06),.9);POP(P[2],380,1.2);fx(P[2]+.05,slide(900,250,.25,.5),.35);fx(5.2,thud(),.5)
    # 4 5 gloves
    fx(5.17,whoosh(.35),1.1);g=C['GLOVE']
    for o in(0,.03):fx(g+o,bub(210+o*2000),1.4)
    fx(g,thud(),.8);fx(5.72,squeak(260,420,.34),.25);fx(6.05,whoosh(.22),1.8);fx(P[3],thud(),1.6);POP(P[3],300,1.3);POP(P[4],400,1.3);fx(6.5,wood(520,.1),1.3);fx(6.52,bell(1319,.4),.2)
    # 6 as small as a pea
    fx(C['TINY']+.1,bell(2093,.9),.35)
    for i,t in enumerate((7.0,7.25,7.5,7.625,7.75,7.8125,7.875,7.9375)):fx(t,wood(1150 if i%2 else 980,.05),.7)
    mu(6.8,pad(98,1.2),.5);fx(P[5],bub(1500),1.3);fx(P[5],pop(1300),.35)
    # empty
    fx(8.12,N(.9,150,900,1.5)*np.sin(np.pi*T(.9)/.9),.7)
    for t in(8.25,8.5,8.75):fx(t,piz(294 if t<8.7 else 247,.3),.6)
    # straw
    s=C['STRAW'];fx(s,whoosh(.3),2.);d=C['DOCK'];fx(d,thud(),2.);fx(d,wood(170,.3),1.5)
    t0=C['SUCK']-.1;L=C['THUP']-t0;t=T(L);n=ss.lfilter(*ss.butter(2,[350/(sr/2),2600/(sr/2)],'band'),rg.standard_normal(len(t)));fx(t0,n*(t/L)**.6*(.6+.4*np.sign(np.sin(2*np.pi*(17*t+6*t*t)))),1.5)
    fx(t0,np.sin(2*np.pi*np.cumsum(110+260*(t/L)**2+18*np.sin(2*np.pi*19*t))/sr)*(t/L),.4)
    for i in range(22):fx(t0+.1+i*.062,bub(500+45*i),.3)
    fx(9.75,hum(520,760,.45),.6);fx(9.95,hum(700,960,.4),.5);fx(C['TEAR'],N(.25,300,3000,12),1.6);fx(C['TEAR'],slide(200,700,.45,.2),.5)
    h=C['THUP'];fx(h,pop(150),2.4);fx(h,thud(),2.4);fx(h+.08,slide(220,90,.3),.7)
    # the girl: muffled sucking, nothing comes
    fx(C['OUT']+.1,whoosh(.9),1.1);fx(12.2,bell(1047,.9),.3);fx(12.2,bell(1319,.9),.2)
    for i in range(5):fx(12.3+i*.19,N(.15,250,1100,7),1.4);fx(12.3+i*.19,squeak(330+30*(i%2),380,.13),.16)
    fx(C['IDEA'],bell(2093),.6);fx(C['IDEA']+.07,bell(2637),.5)
    p=C['PUFF'];fx(p,squeak(150,260,.35),.45);fx(p,N(.35,900,5000,2),.7);fx(p+.45,squeak(240,520,.4),.5);fx(p+.45,N(.4,1200,6000,1),.7)
    # a new universe
    b=C['BLOW'];fx(b,thud(),2.4);fx(b,kick(.6),1.8);fx(b,N(.9,120,2200,2.5),2.)
    for i in range(60):fx(b+.02+i*.0145+.004*(i%3),bub(180+rg.random()*900),.75*(1-i/90))
    for i,o in enumerate((0,4,7,12,16,19,24)):fx(b+.35+i*.07,bell(523*2**(o/12),1.),.28)
    for i in(0,.12):fx(C['LIE']+i,slide(300,190,.14),.6)
    fx(15.95,hum(330,440,.16),.6);fx(16.2,hum(440,560,.18),.5)
    k=C['PLING'];fx(k,bell(1568,1.2),.8);fx(k+.02,bell(2349,1.),.4);fx(k-.1,slide(120,300,.4,.4),.4)
    # two pairs of eyes
    l=C['LOOK'];fx(l,piz(147,.5),1.1);fx(l,piz(156,.5),1.);z=C['SLIT'];fx(z,piz(147,.5),1.2);fx(z,piz(156,.5),1.2);fx(z,piz(98,.5),1.)
    for i in range(3):fx(z+.12+i*.12,wood(300+60*i,.08),.8)
    fx(C['LEAP'],whoosh(.28),2.);fx(C['LEAP'],hum(320,520,.24),.9);g=C['GRAB'];fx(g,thud(),1.5);fx(g,N(.12,400,3000,20),1.4);fx(g+.08,hum(300,190,.24),1.2);fx(g+.1,hum(420,280,.24),1.);fx(g+.15,squeak(300,420,.84),.28)
