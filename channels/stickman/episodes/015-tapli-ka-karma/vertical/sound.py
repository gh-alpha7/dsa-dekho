from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def mar(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.24):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-7*t)*np.minimum(1,t*300)
def clang(p=1.,d=.9):t=T(d);return sum(np.sin(2*np.pi*f*p*t)*np.exp(-k*t)*a for f,a,k in((311,.8,5),(523,.6,6),(1187,.5,8),(1913,.35,11),(2711,.25,16)))*np.minimum(1,(d-t)*30)
def tok(p=1.):t=T(.25);return np.sin(2*np.pi*(520*p*t+6*(1-np.exp(-40*t))))*np.exp(-26*t)*1.3+np.pad(N(.03,900,6000,120),(0,len(t)-int(.03*sr)))*1.2
def boing(f=150,d=.8):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(2*np.pi*11*t)*np.exp(-3*t)))/sr)*np.exp(-5*t)*np.minimum(1,t*300)
def ha(f,d=.105):    # one syllable of a cartoon laugh: buzzy tone through two mouth resonances
    t=T(d);x=ss.sawtooth(2*np.pi*np.cumsum(f*(1.12-.25*t/d))/sr)+.25*rg.standard_normal(len(t))
    y=sum(ss.lfilter(*ss.iirpeak(q,4,fs=sr),x)*g for q,g in((820,1.),(1350,.7),(2700,.25)))
    return y*np.sin(np.pi*np.minimum(1,t/d))**.7
def sound(m):
    C,E=m.C,m.C['end']
    def add(t,a,g):          # what sticks out at the end starts the video
        i=int(round((t%E)*sr));m.add(m.fx,t%E,a,g);over=i+len(a)-m.N
        if over>0:m.fx[:over]+=a[-over:]*g
    hits=C['TOK'];Z=C['ZOOM']
    quiet=lambda t:any(h<=t<h+.95 for h in hits) or C['PEEK']<=t<4.0 or C['THINK']<=t<C['PAN'] or 8.45<=t<9.5
    R=[110,0,110,130.8,98,0,98,82.4];ML=[659,0,523,0,587,659,0,440,523,0,440,0,494,523,494,0]
    for i in range(48):      # sneaky little tune, silent whenever somebody listens
        t=i*.25
        if quiet(t):continue
        if i%4==0:add(t,kick(),.45)
        if i%4==2:add(t,clap(),.2)
        add(t,hat(),.12 if i%2 else .06)
        if R[i%8]:add(t,bass(R[i%8]),.28)
        if ML[i%16]:add(t,mar(ML[i%16],.3),.13)
    def laugh(a,b,f,g):
        t=a;i=0
        while t<b-.08:
            if i%7!=6:add(t,ha(f*(1.12-.035*(i%7)+.03*((i//7)%2))),g)
            t+=.125;i+=1
    laugh(10.25,10.88,330,.42);laugh(11.5,12.45,330,.5)              # Cap, also over the cut
    laugh(2.0,C['PEEK'],185,.5);laugh(4.0,4.5,185,.55)               # Moustache
    laugh(5.35,C['THINK'],245,.5);laugh(8.25,9.5,245,.5)             # Cook
    # the camera falls outwards: the same three notes every time, so it seems to sink for ever
    for a,b in Z:
        d=b-a+.35
        for o,g in((1,.16),(2,.13),(4,.08)):add(a-.05,slide(420*o,105*o,d,.4),g)
        add(a,whoosh(b-a+.2),1.2);add(b-.05,thud(),.7);add(b-.05,boing(95,.6),.22)
    # fingers creeping in: a creaking string, tighter and tighter
    for h,s in((hits[0],11.45),(3.25,2.6),(hits[1],3.95),(C['DONG'],7.5),(hits[2],9.15)):
        L=(h-s)%E;n=max(3,int(L/.075))
        for i in range(n):add(s+L*(i/n)**.85,N(.03,300+60*i,1800+160*i,70),.28)
        add(s+L*.4,slide(180,420,L*.55,.1),.13)
    for i,h in enumerate(hits):
        p=(1.15,.95,.8)[i];add(h,tok(p),1.25);add(h,thud(),.9+.15*i);add(h+.04,boing((260,190,150)[i]),.45)
        for k in range(6):add(h+.35+k*.12,mar((1568,1760,1976)[k%3]*p,.12),.1)
    for i in range(16):add(.55+.03*i*(1+i*.12),N(.03,500,2600,60),.4*(1-i/18))    # the propeller whirrs
    for t,f in((1.0,700),(1.25,620),(1.5,520)):add(t,slide(f,f*1.35,.12,.8),.22)     # eyes right, left, up
    add(C['PEEK'],slide(420,900,.13,.6),.25);add(C['DODGE'],whoosh(.22),1.3);add(C['DODGE'],slide(500,1900,.12,.5),.22)
    add(3.5,mar(1318,.3),.2);add(C['SHRUG'],slide(300,230,.22,.6),.22)
    add(hits[1]+.06,slide(500,1500,.24,.5),.25);add(C['SPECS']-.02,clap(),.45);add(C['SPECS']-.02,mar(1175,.2),.35)
    add(C['THINK'],mar(440,.3),.25);add(6.5,slide(500,680,.15,.8),.22);add(C['GRAB'],N(.08,1500,7000,40),.45);add(C['GRAB'],mar(1760,.3),.2);add(C['GRAB']+.03,whoosh(.22),.7)
    add(C['PAN'],clang(),.65);add(C['PAN'],thud(),.6)
    for t in C['TINK']:add(t,clang(2.1,.3),.4)
    add(C['DONG'],clang(.62,1.4),.95);add(C['DONG'],thud(),1.0);add(C['DONG']+.1,slide(300,820,.3,.2),.22)
    add(C['LIFT']+.12,N(.16,1800,7000,14),.35);add(C['LIFT']+.2,slide(300,1100,.35,.4),.16);add(C['GONE']-.12,whoosh(.25),.6)
    add(C['CLONK']-.28,slide(1500,420,.27,.2),.2);add(C['CLONK'],clang(.8),.8);add(C['CLONK'],thud(),.9)
    for i,f in enumerate((523,659,784,1047)):add(10.5+i*.0625,mar(f,.5),.26)          # it is him
    for i in range(3):add(10.98+i*.16,N(.15,600,2600,6)*np.sin(np.pi*T(.15)/.15),1.0)   # blows on his finger
