from sound_kit import *
def N(d,lo,hi,k):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def bell(f=2400,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,5),(1.5,.4,8),(2.4,.2,13)))
def hum(f,g,d):t=T(d);p=2*np.pi*np.cumsum(f+(g-f)*t/d+4*np.sin(2*np.pi*6*t))/sr;return sum(np.sin(h*p)/h**1.3 for h in(1,2,3,4))*np.sin(np.pi*t/d)**.6*.5
def clang(d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-k*t) for f,a,k in((523,.6,5),(817,.5,6),(1340,.4,8),(2210,.3,11),(3370,.2,16)))*np.minimum(1,t*900)
def bub(f):t=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+1.1*t/.09))/sr)*np.sin(np.pi*t/.09)
def tak(f):return np.pad(N(.03,1500,8000,70),(0,int(.12*sr)-int(.03*sr)))*1.3+wood(f,.12)*.9
def crowd(notes,d,wob=0):   # many small voices: a hummed chord
    t=T(d);o=np.zeros(len(t))
    for i in range(14):f,g=notes;q=.94+.012*i+(.5 if i%3==0 else 0);p=2*np.pi*np.cumsum((f+(g-f)*np.minimum(1,t/d*1.6))*q*(1+.012*np.sin(2*np.pi*(5+i*.2)*t+i)))/sr;o+=sum(np.sin(h*p+i)/h**1.4 for h in(1,2,3))*(1+wob*np.sin(2*np.pi*(4+i%4)*t+i))
    return o/9*np.minimum(1,t*30)*np.minimum(1,(d-t)*8)
def scrape(d):t=T(d);n=ss.lfilter(*ss.butter(2,[2600/(sr/2),7000/(sr/2)],'band'),rg.standard_normal(len(t)));return (n+.12*np.sin(2*np.pi*np.cumsum(2300+260*np.sin(2*np.pi*3.1*t))/sr))*(.55+.45*np.sin(2*np.pi*7*t))*np.minimum(1,t*40)*np.minimum(1,(d-t)*40)
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # music, 120 a minute: a pompous little march for the army, a dance tune for the man
    march=[0,0,7,None,5,4,2,None,0,0,9,None,7,5,4,None];dance=[12,None,16,19,None,16,12,None,14,None,17,21,None,17,14,11]
    def on(t):return .75<=t<1.98 or 2.5<=t<5.2 or 6.25<=t<8.7 or 11.7<=t<13.2 or 14.4<=t<14.95 or 15.75<=t<17.2 or 18.25<=t<19.45 or 20.5<=t<22.45
    for i in range(int(E/.125)):
        t=i*.125
        if not on(t):continue
        d=3.6<=t<5.2 or 11.7<=t<12.7 or 14.4<=t<15 or 15.75<=t<17.2 or t>=20.5;n=(dance if d else march)[i%16]
        if n is not None:mu(t,piz(196*2**(n/12)*(1 if d else 1.0),.32),.8);mu(t,piz(392*2**(n/12),.25),.35)
        if i%4==0:mu(t,bass(98*(1 if i%8==0 else .75)),1.);mu(t,kick(.2),.85)
        if i%4==2:mu(t,clap(),.28);mu(t,piz(247),.3);mu(t,piz(294),.3)
        mu(t,hat(),.18 if i%2 else .12)
    # 0 knees knocking, hundred bows creaking
    for i in range(11):fx(.02+i*.064,wood(620+90*(i%2),.06),.75)
    fx(0,crowd((98,104),.7),.5);fx(0,N(.7,200,900,0)*np.linspace(.3,1,int(.7*sr)),.35)
    def fire(t):fx(t,thud(),1.);fx(t,N(.16,500,5000,22),1.5);fx(t+.01,slide(300,120,.14),.8);fx(t+.02,whoosh(.4),2.)
    for t in C['FIRE']:fire(t)
    fx(.62,hum(150,230,.22),1.3);fx(6.38,hum(150,230,.22),1.3)
    # volley 1
    for i,t in enumerate(C['V1'][3:]):
        if i%2==0:fx(t,tak(300+260*rg.random()),.55)
    a,b,h=C['V1'][:3];fx(a,N(.25,900,6000,14),1.8);fx(a,wood(900,.2),1.);fx(b,np.pad(N(.05,300,9000,30),(0,1)),2.6);fx(b,thud(),1.);fx(1.36,slide(300,900,.13,.5),.6);fx(h,tak(260),1.5);fx(h,bell(1100,.6),.4)
    fx(C['EYE'],bub(520),1.);[fx(1.88+i*.05,wood(400+60*i,.05),.6) for i in range(4)]
    # proud
    p=C['PROUD'];fx(p,crowd((262,392),.46,.4),1.5);fx(p,bell(1568,.5),.3)
    # rage, stamp, chalk
    r=C['ANGRY'];fx(r,N(.26,1500,7000,1),1.);fx(r,slide(500,1500,.24,.2),.25);fx(r,hum(120,180,.25),1.3);s=C['STOMP'];fx(s,thud(),2.4);fx(s,kick(.5),1.8)
    for i in range(26):fx(s+.25+i*.021+.008*rg.random(),wood(500+700*rg.random(),.05),.4)
    fx(3.3,clang(.4),.4);k=C['CHALK'];fx(k,bub(300),1.4);fx(k,wood(700,.08),1.)
    for (a,b),g in zip(C['DRAW'],(.32,.34,.32)):fx(a,scrape(b-a),g);fx(b,bell(1760,.4),.45)
    fx(3.66,bell(2093,.7),.5);fx(3.72,bell(2637,.7),.35)
    for t in C['TAP']:fx(t,wood(480,.12),1.5);fx(t,thud(),.8);fx(t+.02,hum(210,170,.16),1.1)
    # ohhh
    for a,o,nod in((C['CROWD'],C['OHH'],C['NOD']),(C['CROWD2'],C['OHH2'],C['NOD2'])):
        fx(a+.05,wood(1200,.05),.7);fx(a+.13,wood(1200,.05),.6);fx(o,crowd((233,175),.5),1.9)
        for t in nod:fx(t,wood(260,.12),1.1);fx(t,crowd((165,150),.12),1.1)
    # volley 2: sewing machine, pitch goes up along the line
    for i,t in enumerate(C['V2'][:-1]):
        if i<30 or i%2==0:fx(t,tak(260*2**(i/50)),.8)
    fx(6.7,whoosh(.5),1.2);g=C['TING'];fx(g,tak(1100),1.2);fx(g,bell(2093,1.3),.9)
    fx(9.0,slide(420,150,.3,.4),.35)
    # portrait, crack, door
    fx(C['STEP'],wood(330,.08),.8);fx(C['STEP']+.12,wood(370,.08),.8);k=C['KISS'];fx(k,bub(700),1.3);fx(k+.1,bell(1319,.6),.4);fx(k+.18,bell(1760,.6),.35)
    for i in range(5):fx(k+.06+i*.08,N(.03,1500,6000,60),.5)
    fx(C['TOK'],wood(640,.12),1.8)
    for i in range(34):fx(C['TOK']+.1+.6*(i/34)**.7,N(.04,700,5000,60),.8+.3*(i%3))
    fx(C['DOOR'],N(.45,80,500,1.5),1.3);h=C['THUD'];fx(h,thud(),2.4);fx(h,kick(.6),2.);fx(h,N(.5,150,1500,8),1.4)
    for i,o in enumerate((0,4,7,12)):fx(h+.1+i*.05,bell(784*2**(o/12),.8),.22)
    fx(11.48,slide(220,520,.24,.6),.7);fx(C['HOP'],wood(420,.1),1.);fx(11.87,whoosh(.2),1.2);fx(12.15,hum(330,440,.14),.8);fx(12.35,hum(330,440,.14),.8)
    # charge and bonk
    r=C['RUN'];[fx(r-.05+i*.07,wood(190,.07),1.2) for i in range(7)];fx(r-.1,hum(170,330,.58),1.5);b=C['BONK'];fx(b,thud(),2.6);fx(b,kick(.5),2.2);fx(b,clang(.8),.9);fx(b+.02,slide(900,1800,.4,.5),.3)
    for i in range(30):fx(b+.22+i*.02+.008*rg.random(),wood(500+700*rg.random(),.05),.45)
    for i in range(4):fx(13.5+i*.11,bell(1800+240*(i%2),.25),.22)
    t0=C['THINK'];fx(t0,piz(147,.5),1.);fx(t0+.2,piz(156,.5),1.);fx(14.3,bell(2093,.8),.6);fx(14.36,bell(2637,.8),.45)
    fx(14.6,slide(200,480,.24,.6),.8);k=C['KLANG'];fx(k,clang(1.2),1.7);fx(k,thud(),1.6)
    for i in range(4):fx(15.26+i*.11,hum(200+50*(i%2),260,.1),1.);fx(15.26+i*.11,clang(.12),.35)
    fx(C['TOP'],slide(260,700,.2,.5),.7);fx(16.6,hum(260,400,.3),.6);fx(17.05,hum(300,520,.2),.8)
    for i in range(4):fx(C['NONO']+i*.07,hum(420,330,.07),1.2)
    for i,t in enumerate(C['V3']):
        if i%2==0:fx(t,tak(300*2**(i/50)),.85)
    l=C['LOOSE'];fx(l,N(.3,90,700,2),2.);fx(l,slide(240,90,.25,.5),1.);fx(l+.05,hum(500,820,.2),.9)
    # home
    for t in C['NAIL']:fx(t,wood(880,.12),1.8);fx(t,clang(.2),.5)
    fx(C['STRAIGHT']-.1,slide(500,700,.12,.3),.4);fx(C['STRAIGHT'],bell(2349,.6),.5);k=C['KISS2'];fx(k,bub(700),1.3);fx(k+.1,bell(1319,.6),.4);fx(k+.18,bell(1760,.6),.35)
    fx(C['IDEA']+.02,slide(520,260,.18,.6),.6);fx(21.2,wood(300,.1),1.);[fx(21.15+i*.05,wood(500-60*i,.06),.6) for i in range(3)]
    for d in(0,.12,.2,.32,.4,.5,.56,.62):fx(C['PEEP']+d,bub(330+500*d),.8)
    fx(C['OHH3'],crowd((233,175),.45),1.7)
    for t in C['NOD3']:fx(t,wood(260,.12),1.1);fx(t,crowd((165,150),.12),1.)
    fx(C['EYE2'],bub(480),1.2);r=C['RING'];fx(r-.05,whoosh(.25),2.);fx(r+.05,thud(),1.6);fx(r+.05,clang(.5),.5);fx(r+.1,piz(98,.6),1.4);fx(r+.1,piz(104,.6),1.2)
    for i in range(10):fx(23.36+i*.064,wood(620+90*(i%2),.06),.75)
    fx(23.35,N(.62,200,900,0)*np.linspace(.3,1,int(.62*sr)),.35)
