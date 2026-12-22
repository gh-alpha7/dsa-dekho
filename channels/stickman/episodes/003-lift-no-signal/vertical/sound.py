from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)
def boing(d=.8):t=T(d);return np.sin(2*np.pi*np.cumsum(190+90*np.sin(2*np.pi*13*t)*np.exp(-3*t)+120*t)/sr)*np.exp(-4*t)
def gong(d=1.6):t=T(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-k*t) for f,a,k in((410,.6,2),(663,.5,2.6),(1108,.4,3.5),(1790,.3,5),(2650,.2,8)))
def whistle(d):t=T(d);n=noise(d,2500,8000,.2);v=1+.012*np.sin(2*np.pi*7*t);return (.5*n+.35*sum(np.sin(2*np.pi*np.cumsum(f*v)/sr) for f in(622,784,988)))*np.minimum(1,t*14)*np.minimum(1,(d-t)*8)
def crack():return np.concatenate([noise(.03,900,9000,2)*1.3,noise(.22,400,5000,16)])
def smack():return np.concatenate([noise(.02,700,8000,3)*1.5,np.zeros(int(.38*sr))])+.8*thud()[:int(.4*sr)]
def beat(m,a,b,riff,bt,g=1.):
    i=0
    while a+i*bt/2<b:
        t=a+i*bt/2
        if i%8 in(0,3,6):m.add(m.mu,t,kick(),.45*g)
        if i%4==2:m.add(m.mu,t,clap(),.3*g)
        m.add(m.mu,t,hat(),(.15 if i%2 else .08)*g);m.add(m.mu,t,bass(riff[i%len(riff)]),.4*g)
        if i%8 in(1,4,7):m.add(m.mu,t,pluck(riff[i%len(riff)]*8,.12),.12*g)
        i+=1
def zap(d=.32):t=T(d);f=300+2600*(t/d)**.5;return (.5*ss.square(2*np.pi*np.cumsum(f)/sr)*.5+.5*np.sin(2*np.pi*np.cumsum(f*1.5)/sr))*np.exp(-9*t)*np.minimum(1,t*200)
def fizzle(d=.55):t=T(d);return slide(520,70,d)*.6+noise(d,300,2500,5)*.7
def ding(f=1320):return pluck(f,.9)+.7*np.pad(pluck(f*.794,.7),(int(.2*sr),0))[:int(.9*sr)]
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;bt=60/126
    R=[73.4,73.4,110,73.4,87.3,73.4,130.8,110]
    beat(m,0,C['WIDE']-.1,R,bt,.7);beat(m,C['WIDE'],C['Z1'],R,bt);beat(m,C['Z1'],C['DROP'],[82.4,82.4,123.5,82.4,98,82.4,146.8,123.5],bt)
    beat(m,C['c2'][0],C['ARR']-.05,[55,55,82.4,55],bt*1.1,.7);beat(m,C['RISE'],C['F'][0],R,bt,.8);beat(m,C['F'][0],C['GR'],R,bt*.8);beat(m,C['f1'][0]-.2,C['end']-.2,[55,82.4,65.4,82.4],bt*1.1,.6)
    # lift music while nobody talks about the fight
    tune=[523,659,784,659,587,698,880,698];t=C['ARR']+.6;i=0
    while t<C['OPEN']-.1:add(mu,t,pluck(tune[i%8],.4),.34);(i%2==0) and add(mu,t,pluck(tune[(i//4*4)%8]/2,.5),.3);i+=1;t+=.3
    add(fx,.0,whoosh(.4),.7);add(fx,.3,thud(),.6)
    for z in(.42,1.35,*C['TRY']):add(fx,z,fizzle(),.55)
    for k in range(5):add(fx,.34+k*.16,pluck(780-k*110,.12),.4);add(fx,C['DROP']+.1+k*.15,pluck(780-k*110,.14),.5);add(fx,C['RISE']+.05+k*.13,pluck(520*1.19**(k*1.3),.25),.5)
    for z in(*C['HOP'],C['Z1'],C['Z2'],C['H2']-.36,C['Z3'],C['Z4'],C['GR']+.12):add(fx,z-.03,zap(),.36)
    for f in C['F']:add(fx,f-.17,zap(.2),.28)
    add(fx,C['CHASE'],noise(.2,300,2500,12),.6)
    for k in range(9):add(fx,C['CHASE']+.3+k*.3,pluck(196 if k%2 else 233,.1),.3)
    for h in(C['H1'],C['H2']):
        add(fx,h-.2,whoosh(.2),.8);add(fx,h,smack(),1.3);add(fx,h,thud(),1.);add(fx,h+.1,slide(900,200,.4),.22)
        for k in range(4):add(fx,h+.46+k*.11,thud(),.7-.12*k)
        add(fx,h+.8,noise(.2,900,6000,14),.4)
    add(fx,C['MISS']-.15,whoosh(.4),1.2)
    for k in range(5):add(fx,C['MISS']+.2+k*.1,thud(),.3)
    add(fx,C['c1'][0]+.4,thud(),.6);add(fx,C['SHUT'],noise(.3,300,3000,5),.5);add(fx,C['SHUT']+.24,thud(),.8)
    for a in(C['ARR'],C['GR']):add(fx,a-.04,ding(),.75);add(fx,a+.02,noise(.3,300,3000,6),.4)
    add(fx,C['ARR']-.14,whoosh(.2),.6);add(fx,C['SHUT2']+.2,thud(),.6)
    w=C['d2'][1]+.62;add(fx,w,slide(300,700,.2),.25);add(fx,w+.5,slide(700,300,.15),.2)
    add(fx,C['OPEN']-.05,noise(.2,600,5000,12),.6)
    for k in range(5):add(fx,C['OPEN']+.06*k,pluck(988+k*90,.15),.25)
    for i,f in enumerate(C['F']):add(fx,f,smack(),1.2);add(fx,f,thud(),.9)
    add(fx,C['F'][3]+.02,gong(.7),.3)
    add(fx,C['f2'][1]+.02,whoosh(.35),.8);add(fx,C['PUSH']+.42,thud(),.9);add(fx,C['PUSH']+.42,boing(.6),.4)
