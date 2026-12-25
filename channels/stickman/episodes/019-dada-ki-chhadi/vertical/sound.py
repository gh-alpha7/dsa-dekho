from sound_kit import *
def N(d,lo,hi,k):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def bell(f=2400,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,5),(1.5,.4,8),(2.4,.2,13)))
def reed(f,d):   # bassoon-like walk tune
    t=T(d);v=2*np.pi*f*t+.12*np.sin(2*np.pi*5.5*t);return sum(a*np.sin(h*v) for h,a in((1,.6),(2,.55),(3,.4),(4,.2),(5,.12)))*np.minimum(1,t*60)*np.minimum(1,(d-t)*30)*.45
def tab(f,d=.2):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-40*t)))/sr)*np.exp(-16*t)*np.minimum(1,t*800)   # small hand drum
def hum(f,g,d):t=T(d);p=2*np.pi*np.cumsum(f+(g-f)*t/d+4*np.sin(2*np.pi*6*t))/sr;return sum(np.sin(h*p)/h**1.3 for h in(1,2,3,4))*np.sin(np.pi*t/d)**.6*.5
def bonk(f=230):return wood(f,.3)*1.2+thud()[:int(.3*sr)]
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # walk music, 120 a minute, silent where the jokes land
    hole=[(0,1.95),(3.55,4.95),(6.3,7.3),(10.6,11.55),(12.45,14.95),(16.75,17.2),(18.2,18.7),(19.4,20.2)]
    free=lambda t:not any(a<=t<b for a,b in hole)
    f0=98.;mel=[0,None,7,None,5,4,2,None,0,None,4,7,9,None,7,None];mel2=[12,None,11,9,7,None,4,None,5,4,2,4,0,None,None,None]
    for i in range(int(E/.125)):
        t=i*.125
        if not free(t):continue
        up=1.122 if 5<=t<8.75 else 1.26 if 8.75<=t<12.4 else 1.
        q=(i//2)%16;n=(mel if (i//32)%2==0 else mel2)[q]
        if i%2==0 and n is not None:mu(t,reed(f0*2*up*2**(n/12),.2),.62)
        if i%4==0:mu(t,bass(f0*up*(1 if i%8==0 else .75)),.95);mu(t,kick(.2),.7)
        if i%4==2:mu(t,piz(f0*4*up),.35);mu(t,piz(f0*5.04*up),.3)
        if i%2==0:mu(t,tab(230 if i%8==4 else 320),.4)
        if i%4==3:mu(t,tab(410,.1),.28)
        mu(t,hat(),.12)
    # 0: the last blow, the hand
    fx(0,bonk(180),1.6);fx(0,N(.5,200,5000,7),1.5);fx(.02,bell(1300,.5),.4)
    for i in range(3):fx(.08+i*.13,whoosh(.3),1.1)
    fx(.32,slide(300,140,.42,.2),.4);g=C['GRAB'];fx(g-.12,whoosh(.16),1.5);fx(g,thud(),1.2);fx(g,N(.12,300,2500,20),1.3);fx(g+.05,slide(500,1300,.16,.4),.4)
    fx(1.02,hum(190,150,.2),.5)
    for t in C['TEST']:fx(t,wood(700,.14),1.7);fx(t,thud(),.35)
    fx(1.58,hum(170,230,.14),.7);fx(1.75,hum(230,170,.18),.7)
    for k in('TOKS','TOK1','TOK2','TOK3','TOK4'):
        for t in C[k]:fx(t,wood(640,.12),1.15)
    for t in(17.5,17.85):fx(t,wood(540,.12),1.1)
    h=C['HEAP']
    for i in range(3):fx(h+i*.05,slide(260+60*i,420+60*i,.09,.5),.3)
    for i in range(5):fx(2.3+i*.25,wood(980,.04),.35)
    # 1: scratching
    fx(C['JUMP'],slide(300,760,.36,.3),.35);fx(3.5,whoosh(.45),1.9)
    for t,f,g in zip(C['POK'],(210,300,300),(1.9,1.4,1.4)):fx(t,bonk(f),g);fx(t,wood(820,.1),.9)
    fx(4.02,hum(150,210,.22),.8);fx(4.3,hum(190,150,.4),.9)
    for i in range(4):fx(4.1+i*.13,bell(1500+170*i,.3),.13)
    fx(4.74,slide(420,140,.2,.8),.4);fx(4.9,thud(),.7)
    # 2: mango
    for t in C['SNIFF']:fx(t,N(.12,1500,7500,6),1.3)
    a,b=C['POKE'];fx(a-.12,whoosh(.16),1.3);fx(a,wood(420,.12),1.6);fx(a+.02,slide(420,2300,.42,.5),.55);fx(b-.12,whoosh(.16),1.);fx(b,wood(760,.1),1.4)
    fx(C['BAG'],thud(),.7);fx(C['BAG'],bell(1760,.4),.3);fx(C['BAG']+.02,hum(180,240,.18),.7)
    f=C['FALL'];fx(f-.34,slide(1700,300,.34,.2),.35);fx(f,thud(),1.7);fx(f,N(.3,80,1200,10),1.2)
    for t,k in zip(C['RAIN'],(500,560,640)):fx(t,wood(k,.14),1.6);fx(t,tab(200),.7)
    # 3: the boss
    for t in C['STAMP']:fx(t,thud(),2.);fx(t,kick(.4),1.5);fx(t,N(.25,60,600,9),1.)
    fx(C['ARM'],whoosh(.22),1.4);fx(C['ARM']+.06,hum(95,85,.2),.9)
    fx(9.7,hum(170,250,.22),.8);h=C['HANG'];fx(h,wood(480,.12),1.);fx(h+.02,N(.2,400,2500,12),.6);fx(h+.2,slide(300,420,.2,.5),.35)
    c=C['CRUNCH'];fx(c,N(.2,900,6000,16),1.9);fx(c,bonk(160),1.6);t=T(C['YELL']-c-.06);fx(c+.06,np.sin(2*np.pi*np.cumsum(300+900*(t/t[-1])**2+20*np.sin(2*np.pi*18*t))/sr)*(.1+.9*t/t[-1]),.34)
    y=C['YELL'];fx(y,hum(420,760,.5),1.3);fx(y,slide(500,2400,.5,.6),.3);fx(y,whoosh(.4),1.5);fx(y+.22,thud(),.6)
    # home, glasses, his own stick
    fx(12.42,thud(),.5);fx(12.7,hum(180,230,.14),.6);k=C['CLICK'];fx(k,wood(1500,.05),1.6);fx(k+.02,bell(2637),.7)
    for t in C['BLINK']:fx(t+.05,wood(1100,.05),1.1);fx(t+.14,wood(900,.05),.8)
    fx(C['REACH'],slide(200,330,.42,.2),.3)
    for i in range(6):fx(C['REACH']+i*.08,tab(240+20*i,.08),.45)
    p=C['PULL'];fx(p,slide(500,1500,.1,.4),.6);fx(p,wood(620,.12),1.4);fx(p+.05,whoosh(.25),1.4);fx(p+.26,bell(1320,.4),.25)
    for t in C['LOOKS']:fx(t,wood(900,.06),.7)
    for i,t in enumerate(C['PHOTO']):fx(t,thud(),1.5);fx(t,clap(),1.4);fx(t+.03,N(.07,2500,9000,20),1.);fx(t+.16,slide(700+150*i,1300+150*i,.16,.3),.25)
    s=C['SLAB'];fx(s,thud(),1.7);fx(s,kick(.5),1.4)
    for o in(0,4,7,12):fx(s,reed(392*2**(o/12),.55),.35)
    s=C['SLAP'];fx(s,clap(),2.);fx(s,wood(400,.1),1.)
    for i in range(5):fx(s+.05+i*.075,hum(230-10*i,170,.065),.75)
    fx(C['PLANT'],wood(700,.14),1.5)
    for i in range(6):fx(17.4+i*.1,wood(980+40*(i%2),.04),.45)
    # one lifted stick is enough
    a=C['ITCH'];fx(a,whoosh(.3),1.7);z=C['FREEZE'];fx(z,piz(196,.5),1.);fx(z,piz(277,.5),1.);fx(z,piz(392,.5),.7)
    for t in(18.3,18.55,18.8,19.):fx(t,N(.09,700,4000,14),.8)
    fx(18.45,hum(160,220,.25),.6)
    f=C['FLEE'];fx(f-.06,hum(500,820,.32),1.1);fx(f,whoosh(.5),2.2)
    for i in range(10):fx(f+.04+i*.05,wood(620+80*(i%2),.05),.7*(1-i/12))
    fx(f+.42,slide(900,400,.3,.4),.18)
    # he comes by himself
    fx(C['HANDLOOK'],piz(588,.4),.5);fx(C['HOP'],slide(260,620,.2,.6),.5);l=C['LANDS'];fx(l,wood(700,.14),1.6);fx(l,thud(),.4)
    for i,o in enumerate((0,4,7,12)):fx(l+.1+i*.07,bell(784*2**(o/12),.5),.25)
    fx(l+.32,hum(170,220,.3),.6)
    for i,o in enumerate((7,9,11,12)):fx(20.25+i*.125,reed(196*2**(o/12),.12 if i<3 else .32),.45)
