from sound_kit import *
def N(d,lo,hi,k):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def wood(f,d=.15):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-28*t)*np.minimum(1,t*900)
def piz(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-12*t)+.2*np.sin(6*np.pi*f*t)*np.exp(-20*t))*np.exp(-11*t)*np.minimum(1,t*700)
def bass(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-9*t)*np.minimum(1,t*300)
def bell(f=2400,d=.9):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,.6,5),(1.5,.4,8),(2.4,.2,13)))
def boing(d=.5):t=T(d);return np.sin(2*np.pi*np.cumsum(190+70*np.sin(2*np.pi*13*t)*np.exp(-5*t)+90*t)/sr)*np.exp(-6*t)
def brass(f,d):t=T(d);return sum(np.sin(2*np.pi*f*h*t)/h for h in range(1,7))*np.minimum(1,t*40)*np.minimum(1,(d-t)*20)*.35
def bark(d=.16):
    t=T(d);p=2*np.pi*np.cumsum(520+320*np.sin(np.pi*t/d))/sr;return (np.sin(p)+.6*np.sin(2*p)+.4*np.sin(3*p)+.25*rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**.7*.6
def bonk(f=230):return wood(f,.3)*1.2+np.pad(thud(),(0,0))[:int(.3*sr)]
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    # beat 120, with holes for the jokes
    hole=[(3.95,5.95),(8.1,9.1),(12.0,12.6),(13.0,13.9),(15.45,17.15),(18.55,18.95)]
    free=lambda t:not any(a<=t<b for a,b in hole)
    mel=[0,0,3,5,6,5,3,0,0,3,5,8,6,5,3,-2]
    for i in range(int(E/.125)):
        t=i*.125
        if t<.7 or not free(t):continue
        r=146.8 if t<14.5 else 174.6
        if i%2==0:mu(t,piz(r*2*2**(mel[(i//2)%16]/12)),.7);mu(t,hat(),.25)
        if i%4==0:mu(t,kick(.25),1.05);mu(t,bass(r/2),.85)
        if i%8==4:mu(t,clap(),.55)
        if C['CLOUD']<t<C['POP']:mu(t,kick(.12),.6);mu(t+.06,hat(),.3)
    for i in range(8):fx(.02+i*.09,wood(180+14*i,.08),.45)
    fx(0,bass(73,.6),1.);fx(.3,N(.45,60,400,-3),.35)
    c=C['CRACK'];fx(c,N(.4,300,6000,9),1.6);fx(c,thud(),1.6);fx(c+.02,slide(500,2200,.4,1),.22)
    for i in range(5):fx(C['LAND']+i*.03,thud(),.5)
    p=C['PUNCH'];fx(p-.14,whoosh(.32),1.5);fx(p,wood(520,.1),.5)
    p=C['KICK'];fx(p-.14,whoosh(.32),1.5);fx(p-.16,slide(260,620,.22,1),.4);fx(p+.27,wood(420,.1),.8)
    p=C['SWEEP'];fx(p-.18,wood(200,.2),1.);fx(p-.16,whoosh(.42),2.)
    for i in range(3):fx(p+.08+i*.18,whoosh(.2),.9)
    fx(C['UP'],boing(),.9)
    for t in C['NOD']:fx(t,wood(300,.12),.8)
    # slow motion
    a=C['ALL'];t=T(1.4);fx(a,np.sin(2*np.pi*np.cumsum(120*.45**(t/1.4))/sr)*np.minimum(1,t*30)*.9,.5);fx(a,whoosh(.7),1.4)
    for i in range(3):fx(a+.1+i*.36,kick(.3),.9)
    # exactly one TING for every time he is gone
    for g,d in zip(C['GONE'],C['TURN']):fx(g-d,slide(700,2600,d,.3)*np.linspace(.2,1,int(d*sr)),.2);fx(g-.01,bell(2637),1.05)
    for b in C['BACK'][:3]:fx(b,slide(400,900,.09,1),.35);fx(b+.02,wood(700,.08),.4)
    h=C['BONK'];fx(h-.18,whoosh(.2),1.6)
    for i,f in enumerate((210,250,190,300,230)):fx(h+i*.022,bonk(f),.8)
    fx(h,N(.5,80,2500,8),1.3)
    for i in range(4):fx(h+.16+i*.1,bell(1500+170*i,.3),.12)
    for i in range(5):fx(C['SIT']+i*.035,thud(),.55)
    for t in C['LOOKS']:fx(t,whoosh(.16),.8);fx(t+.12,wood(640,.08),.6)
    fx(C['WAIT'],wood(500,.1),.5);fx(C['SEE'],piz(880,.4),.6);fx(C['SEE'],piz(1245,.4),.5);fx(C['SEE']+.17,slide(220,480,.3,.6),.3)
    h=C['MAL'];fx(h-.16,whoosh(.2),1.6);fx(h,bonk(200),1.7);fx(C['TURN4'],slide(300,180,.25,1),.35)
    for t in C['TAP']:fx(t,wood(880,.1),1.3)
    h=C['SLAP'];fx(h-.1,whoosh(.2),1.2);fx(h,bonk(260),1.5)
    # scribble
    t0=C['CLOUD'];n=int((C['POP']-t0)/.09)
    for i in range(n):fx(t0+i*.09,N(.085,1800,7000,6)*(1 if i%2 else .7),.75)
    for i in range(9):fx(t0+.1+i*.165,bonk(170+((i*53)%140)),.5)
    for i in range(3):fx(t0+.15+i*.5,N(.36,90,700,0)*np.sin(np.pi*T(.36)/.36)**2,.5)
    fx(C['PULL'],slide(700,220,.28,1),.5)
    p=C['POP'];fx(p,slide(300,1300,.07,.5),.9);fx(p,N(.15,500,5000,16),.8)
    fx(12.25,slide(620,190,C['TALLY']-12.25,.4),.3);fx(C['TALLY'],bonk(150),1.6)
    s=C['SIGN'];fx(s-.42,slide(1500,420,.42,.2),.22);fx(s,thud(),1.3);fx(s,wood(240,.2),1.);fx(s+.34,wood(300,.12),.6)
    for i in range(4):fx(C['NO']+i*.09,wood(380-40*(i%2),.08),.7)
    k=C['TOK'];fx(k,wood(760,.12),1.4);fx(k+.02,whoosh(.25),1.)
    for i,(o,d) in enumerate(((0,.12),(5,.12),(9,.12),(12,.42))):fx(k+.2+i*.13,brass(294*2**(o/12),d),.55)
    # dog
    d=C['DOG']
    for i in range(4):fx(d+i*.085,wood(900,.05),.4)
    for o in(.24,.36):fx(d+o,N(.09,1500,7000,8),.9)
    fx(C['STICK']+.04,bark(),1.);fx(C['STICK']+.24,bark(),.9)
    fx(C['GONE'][3]+.24,slide(500,820,.24,.6),.28)
    for t in C['SNIFF']:fx(t,N(.11,1500,8000,6),1.5)
    b=C['CHOMP'];fx(b-.02,wood(330,.15),1.8);fx(b,N(.09,600,4000,25),1.4);fx(b+.04,slide(300,1100,.12,.6),.6)
    for i in range(7):fx(C['CARRY']+i*.087,wood(820+70*(i%2),.05),.45)
    fx(C['DROP']+.05,bark(),.9)
    for i in range(5):fx(C['GRIN']+i*.075,slide(330+25*i,250+20*i,.07,.5),.4)
    fx(C['WIND'],slide(200,420,.28,.3),.35);t=C['THROW'];fx(t-.05,whoosh(.45),2.);fx(C['CLANG'],bell(1100,.6),.9);fx(C['CLANG'],wood(400,.2),1.)
    for i in range(3):fx(C['CLANG']+.08+i*.13,whoosh(.13),.7)
    fx(C['FLIP'],thud(),1.2);fx(C['FLIP'],wood(260,.2),1.);fx(t+.1,bark(),.7)
    a=C['ARR']
    for i in range(4):fx(C['BACKDOG']+i*.085,wood(860,.05),.45)
    fx(a+.03,bark(),1.);fx(a+.2,wood(700,.12),1.)
    for i in range(7):fx(a+.12+i*.13,slide(520+60*(i%3),760+80*(i%3),.1,.4),.2)
    for i,o in enumerate((0,5,9,12)):fx(20.25+i*.125,piz(349*2**(o/12),.5),.7)
