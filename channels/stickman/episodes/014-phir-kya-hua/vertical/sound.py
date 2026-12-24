from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def reed(f,d):   # a small wedding shehnai
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.008*np.sin(2*np.pi*6*t)))/sr;return sum(a*np.sin(k*p) for k,a in((1,.5),(2,.45),(3,.35),(4,.2),(5,.12)))*np.minimum(1,t*30)*np.minimum(1,(d-t)*20)
def dhol(lo=True):t=T(.3);return np.sin(2*np.pi*((78 if lo else 190)*t+3*(1-np.exp(-30*t))))*np.exp(-(11 if lo else 22)*t)+.25*np.pad(clap(),(0,len(t)))[:len(t)]*(0.4 if lo else 1)
def freeze(d=.7):t=T(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-k*t) for f,a,k in((2093,.4,7),(2637,.35,8),(3520,.3,10),(4186,.2,12)))+noise(d,2500,9000,9)*.5
def ting(f):t=T(.5);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,8),(2.76,.3,12),(5.4,.15,18)))+noise(.5,3000,9000,22)*.5
def shatter(d=.7):
    o=noise(d,1500,9500,7)*1.1;t=T(d)
    for i in range(12):
        p=int((.01+.04*i)*sr);n=np.sin(2*np.pi*(2200+(i*733)%2600)*t)*np.exp(-24*t);o[p:]+=.3*n[:len(o)-p]
    return o
def creak(d):t=T(d);return noise(d,900,5000,.3)*(np.sin(2*np.pi*23*t*(1+t*.4))>.75)*np.minimum(1,t*4)
def gulp():t=T(.28);return np.sin(2*np.pi*np.cumsum(170+260*np.exp(-((t-.13)/.05)**2))/sr)*np.sin(np.pi*t/.28)
SCALE=[392,440,494,587,659,784]
def band(m,a,b,mel,bt=.29,g=1.):
    i=0
    while a+i*bt/2<b-.05:
        t=a+i*bt/2
        if i%8 in(0,3,6):m.add(m.mu,t,dhol(),.62*g)
        if i%8 in(2,4,5,7):m.add(m.mu,t,dhol(False),.3*g)
        m.add(m.mu,t,hat(),.09*g)
        if i%2==0 and mel[(i//2)%len(mel)]>=0:m.add(m.mu,t,reed(SCALE[mel[(i//2)%len(mel)]],bt*.9),.12*g)
        i+=1
def tense(m,a,b,bt=.42,g=1.):   # tiptoe plucks while the ice climbs
    i=0
    while a+i*bt<b-.05:
        m.add(m.mu,a+i*bt,pluck([196,233,196,277][i%4],.25),.5*g);m.add(m.mu,a+i*bt+bt/2,pluck([98,98,117,98][i%4],.2),.35*g);m.add(m.mu,a+i*bt,kick(),.3*g);i+=1
def crowd(m,k,voices,g):   # the same three words from more and more throats
    a,b=m.C[k];s=m.v[int(a*sr):int((b+.05)*sr)].copy()
    for i,(p,d) in enumerate(voices):
        n=np.arange(0,len(s)-1,p);y=np.interp(n,np.arange(len(s)),s);m.add(m.fx,a+d,y,g*(1 if i%2 else .85))
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    M=[0,2,3,-1,4,3,2,-1,3,4,5,4,3,2,0,-1]
    band(m,0,C['W1'],M);tense(m,C['a2'][0],C['k1'][0]);band(m,C['CRK'],C['k2'][0],M[4:]+M[:4],.29,.6)
    band(m,C['k2'][0],C['ARR'],M,.27,.75);band(m,C['ARR'],C['k4'][0]-.1,M[8:],.24,1.);tense(m,C['u6'][0],C['FZ']-.25,.26,1.1)
    band(m,C['FZ']+.35,C['k5'][0]-.1,M[8:]+M[:8],.24,1.1);tense(m,C['a4'][0]-.1,C['end']-.6,.42,.7)
    add(fx,0,whoosh(.25),.8);add(fx,.02,thud(),.8);add(fx,.02,ting(1568),.5)
    add(fx,C['a1'][1]-.05,whoosh(.3),.6)
    add(fx,.1,noise(C['MOTH']-.1,300,900,.1)*(np.sin(2*np.pi*30*T(C['MOTH']-.1))>0),.25);add(fx,C['MOTH'],freeze(.5),.8);add(fx,C['MOTH']+.45,ting(1976),.7);add(fx,C['MOTH']+.92,ting(1568),.4)
    # the wave runs down the queue
    add(fx,C['W1'],noise(1.1,500,5000,1.2),.8);add(fx,C['W1'],slide(900,240,1.),.22)
    for i,f in enumerate(C['F1']):add(fx,f,ting(1175*2**(i/6)),.75);add(fx,f,thud(),.5)
    a,b=C['u2'];add(fx,C['DROP'],whoosh(.3),.7);add(fx,C['DROP']+.38,thud(),.7);add(fx,a+.3*(b-a),creak(C['CRK']-a-.3*(b-a)),1.1)
    for k in('u2','u3','u4','u5'):add(fx,C[k][0],ting(988),.3)
    add(fx,a+.62*(b-a),noise(.12,800,6000,20),.9)
    add(fx,C['CRK'],shatter(),.8);add(fx,C['CRK'],thud(),.7)
    for k in('M1','M2','M3'):
        add(fx,C[k]-.35,creak(.33),1.);add(fx,C[k],shatter(),.85);add(fx,C[k],thud(),.9)
    add(fx,C['M2']+.12,shatter(.5),.6);add(fx,C['M3']+.1,shatter(.5),.6)
    for u,g in zip(C['UP'],(.5,.65,.8)):add(fx,u,freeze(.5),g);add(fx,u,creak(.3),1.)
    for i in range(3):add(fx,C['a3'][0]+.2+i*.5,slide(900,1500,.07),.2)
    crowd(m,'k2',[(.8,.02)],.95)
    crowd(m,'k3',[(.8,.02),(.92,.05),(.72,.035),(1.1,.0)],.8)
    crowd(m,'k4',[(.8,.02),(.92,.05),(.72,.035),(1.12,.0),(.66,.06),(.86,.08),(1.02,.045)],.95)
    for k,g in(('k1',.5),('k2',.7),('k3',.9),('k4',1.3)):add(fx,C[k][0],thud(),g)
    add(fx,C['k4'][0]+.3,thud(),1.2)
    add(fx,C['ARR'],ting(1319),.5);add(fx,C['ARR']+.12,ting(1760),.5)
    t=C['u6'][0]
    while t<C['QM']:add(fx,t,pluck(880,.09),.35);t+=1/6
    add(fx,C['QM'],slide(420,180,.4),.4);add(fx,C['DARK'],noise(.35,200,3000,5)*np.sign(np.sin(2*np.pi*50*T(.35))),.5)
    z=C['FZ'];add(fx,z-.2,whoosh(.2),1.);add(fx,z,freeze(1.),1.1);add(fx,z,thud(),1.4);add(fx,z,noise(.3,300,5000,12),1.)
    for i in range(5):add(fx,z+.36+i*.09,ting(1400+i*170),.25);add(fx,z+1.5+i*.07,noise(.1,1500,8000,30),.5)
    add(fx,C['k5'][0]-.3,slide(300,700,.2),.3);add(fx,C['k5'][0]-.05,thud(),.6)
    add(fx,C['W2'],noise(.6,700,6000,2.5),.8)
    for i,f in enumerate(C['F2']):add(fx,f,ting(1175*2**(i/6)),.75);add(fx,f,thud(),.55)
    add(fx,C['TRAY'],noise(.25,1200,5000,3),.6);add(fx,C['TRAY']+.22,ting(1760),.2)
    add(fx,C['GULP']-.3,slide(300,900,.25),.22);add(fx,C['GULP'],gulp(),1.1)
    add(fx,C['TEAR'],slide(1300,800,.5),.16);add(fx,C['TEAR']+.58,ting(2637),.7);add(fx,C['TEAR']+.58,freeze(.45),.3)
