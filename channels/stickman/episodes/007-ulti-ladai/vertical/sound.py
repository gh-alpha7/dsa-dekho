from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*200)*np.exp(-k*t/d)
def pew(w,d=.24):a=(1500,1900)[w];o=slide(a,a*.16,d,2.5);return o+.4*np.sign(o)*np.exp(-9*T(d))
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,800/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)
def mar(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def boom():t=T(.9);return np.sin(2*np.pi*(38*t+6*(1-np.exp(-16*t))))*np.exp(-5*t)+.6*N(.9,80,1800,7)
def bonk():t=T(.35);return (np.sin(2*np.pi*420*t)+.7*np.sin(2*np.pi*1130*t)+.4*np.sin(2*np.pi*1870*t))*np.exp(-14*t)
def pad(d):t=T(d);return (np.sin(2*np.pi*110*t)+.7*np.sin(2*np.pi*165.2*t)+.5*np.sin(2*np.pi*220.6*t+np.sin(2*np.pi*.4*t)))*np.minimum(1,t*2)*np.minimum(1,(d-t)*2)
def sound(m):
    C,E=m.C,m.C['end'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g);OUT=C['OUT'];P=C['POP'];CK=C['CLONK'];BM=C['BOOM']
    m.add(m.fx,0,pad(E),.05)
    # surf bass in E at 120; stops with the first shot's flash, and when the two are gone
    R=[82.4,82.4,98,110,82.4,82.4,73.4,77.8];i=0
    while i*.125<E:
        t=i*.125;on=(t<.7 or 1.5<=t<CK-.02 or 8<=t<10.1 or P+.1<t<13.9)
        if on:
            if i%2==0:mu(t,bass(R[(i//2)%8]*(2 if t>8 else 1)),.75)
            if i%8==0 or (t>3.4 and i%4==0):mu(t,kick(),.75)
            if i%8==4:mu(t,clap(),.45)
            mu(t,hat(),.2 if i%2 else .12)
        i+=1
    for k in range(6):fx(k*.12,slide(180+k*25,230+k*30,.11,.5),.16)                         # growling
    n={}
    for s,w,d,x,v in C['shots']:
        if s>=OUT[w]:continue
        if s in(.75,BM):fx(s,pew(w,.3),.5);continue
        out=3.4<s<5;fx(s,pew(w,.13 if s>8.9 else .2),.62 if s<8.9 else .42);fx(s,kick(.2),.5)
        if out:                                                                              # pitch tells the speed: down, stop, up again
            n[w]=n.get(w,0)+1;fx(s+.03,mar(330*2**((abs(v)*2+w*3)/12) if v else 165,.25),.5)
    fx(.75,boom(),1.2);fx(.77,whoosh(.7),1.0);fx(1.0,slide(700,260,.6,1.2),.16)
    for i,(t,w) in enumerate(C['hits']):fx(t,bonk(),.9);fx(t,thud(),1.);fx(t+.05,slide(300,1200,.5,1.4) if i else slide(900,500,.4,1.4),.2)
    for a in(3.18,3.62):fx(a,mar(1319),.5);fx(a+.09,mar(1976),.5)
    fx(4.6,whoosh(.9),.8);fx(CK-.3,whoosh(.32),.9);fx(CK,bonk(),1.3);fx(CK,boom(),.7)
    for k in range(5):fx(CK+.12+k*.07,mar((1568,1319,1760,1175,1397)[k],.15),.2)
    for k in range(8):fx(C['GRAB']+.05+k*.13,slide(240+k*26,300+k*30,.12,.4),.15)            # antennas stretch
    fx(BM,boom(),1.4);fx(BM+.02,slide(400,1600,.16,.8),.4);fx(BM+.04,slide(1600,300,.5,1.5),.25)
    for w in(0,1):fx(OUT[w]-.25,slide(1400,200,.6,1.2),.22)
    for a,w in C['LATE']:fx(a-.16,slide(2200,260,.34,1.),.42);fx(a-.1,whoosh(.24),.5)
    fx(C['LOOK'],mar(392,.2),.28);fx(C['LOOK']+.28,mar(494,.2),.28);fx(C['SHRUG']+.05,slide(330,250,.25,.8),.16);fx(C['SHRUG']+.05,mar(330,.3),.2)
    for k in range(4):fx(C['SHRUG']+.3+k*.045,N(.02,1500,7000,60),.5)
    fx(P,slide(260,1300,.08,.6),.9);fx(P,thud(),.8)
    d=1.5;t=T(d);fx(P+.02,ss.lfilter(*ss.butter(2,[1200/(sr/2),9000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.minimum(1,t*40)*np.exp(-1.3*t),1.0);fx(P+.05,slide(300,1500,1.2,1.0),.24)
    K=C['TINK'];fx(K-.3,slide(1500,500,.3,.3),.16);fx(K,mar(2093,.7),.8);fx(K,mar(3136,.7),.5);fx(K,kick(),.6);fx(K+.03,slide(700,2400,.5,1.2),.14)
    fx(14.95,mar(262,.3),.3)
