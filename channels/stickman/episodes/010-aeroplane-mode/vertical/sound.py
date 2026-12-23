from sound_kit import *
def slide(a,b,d,g=1.):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)
def bell(f,d=.6):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,6),(2.76,.35,10),(5.4,.2,16)))
def zap(d=.35):t=T(d);return ss.sawtooth(2*np.pi*np.cumsum(300+2200*np.abs(np.sin(2*np.pi*19*t)))/sr)*np.exp(-8*t)*.5
def engine(d,a,b):
    t=T(d);f=np.cumsum(a+(b-a)*(t/d)**.6)/sr
    o=ss.sawtooth(2*np.pi*f)*.6+ss.sawtooth(2*np.pi*f*1.01)*.4
    return ss.lfilter(*ss.butter(2,1400/(sr/2)),o)*np.minimum(1,t*12)*np.minimum(1,(d-t)*8)
def dingdong():
    o=np.zeros(int(1.3*sr))
    for i,f in enumerate((784,622)):
        b=bell(f,.8);p=int(i*.28*sr);o[p:p+len(b)]+=b
    return o
def caw():t=T(.22);return ss.sawtooth(2*np.pi*np.cumsum(620-500*t+60*np.sin(2*np.pi*45*t))/sr)*np.sin(np.pi*t/.22)*.5
def beat(m,a,b,riff,bt,g=1.):
    i=0
    while a+i*bt/2<b:
        t=a+i*bt/2
        if i%8 in(0,3,6):m.add(m.mu,t,kick(),.45*g)
        if i%4==2:m.add(m.mu,t,clap(),.3*g)
        m.add(m.mu,t,hat(),(.15 if i%2 else .08)*g);m.add(m.mu,t,bass(riff[i%len(riff)]),.4*g)
        if i%8 in(0,3,5,6):m.add(m.mu,t,pluck(riff[i%len(riff)]*8,.12),.13*g)
        i+=1
def sound(m):
    C,fx,add=m.C,m.fx,m.add;bt=60/132
    R=[110,110,164.8,130.8,146.8,146.8,196,164.8];L=[82.4,82.4,123.5,98]
    beat(m,0,C['BACK'],R,bt,.8);beat(m,C['BACK'],C['N3'],L,bt*1.1,.6);beat(m,C['GO'],C['CLOSE'],R,bt*.8,1.)
    beat(m,C['SKY'],C['STALL'],R,bt,.6);beat(m,C['STALL'],C['SHAD'],L,bt,.6);beat(m,C['AIR'],C['COURT'],R,bt*.8,1.)
    beat(m,C['COURT'],C['e3'][1],L,bt*1.15,.55);beat(m,C['BAN'],C['end']-.2,R,bt,.8)
    add(fx,0,thud(),1.);add(fx,0,slide(300,1200,.22),.4)
    for i in range(3):add(fx,.8+i*.5,pluck(988,.12),.35)
    for k in('WHIP','BACK'):add(fx,C[k],whoosh(.42),1.1)
    add(fx,C['WHIP']+.38,bell(1047),.6);add(fx,C['WHIP']+.5,bell(1568),.45)
    for i in range(3):add(fx,C['b1'][0]+.02+i*.16,pluck([520,440,330][i],.14),.4)
    for i in range(5):add(fx,C['LINK']+i*.1,pluck([523,659,784,988,1175][i],.2),.5)
    for k in('N3','N2','N1'):add(fx,C[k],pluck(660,.18),.8);add(fx,C[k],thud(),.6)
    add(fx,C['GO'],pluck(1320,.4),.9)
    for k in('Z1','Z2','Z3'):add(fx,C[k],zap(),.75);add(fx,C[k],slide(400,2400,.3),.35);add(fx,C[k]+.02,whoosh(.25),.9)
    add(fx,C['CLOSE'],whoosh(.2),.6)
    for i in range(3):add(fx,C['c1'][0]+.1+i*.36,kick(.25),.5)
    add(fx,C['PRESS'],thud(),1.5);add(fx,C['PRESS'],noise(.05,1500,8000,60),1.3);add(fx,C['PRESS']+.05,dingdong(),.6)
    add(fx,C['WING']+.05,noise(.12,500,5000,25),1.1);add(fx,C['WING']+.05,slide(200,900,.2),.6);add(fx,C['WING']+.05,thud(),1.)
    add(fx,C['WING']+.1,engine(C['SKY']-C['WING']-.1,45,150),.33);add(fx,C['LIFT'],whoosh(.6),1.1)
    add(fx,C['SKY'],engine(C['STALL']-C['SKY'],120,128),.13);add(fx,C['SKY']-.02,dingdong(),.5);add(fx,C['c3'][1]-.05,caw(),.35)
    for i in range(3):add(fx,C['STALL']+.02+i*.16,pluck(294 if i%2 else 247,.1),.35)
    add(fx,C['GRAB'],pluck(784,.3),.5);add(fx,C['GRAB']+.06,bell(1568,.5),.3)
    add(fx,C['SHAD']-.12,dingdong(),.55);d=C['SN']-C['SHAD']-.3;add(fx,C['SHAD']+.3,engine(d,60,230),.27)
    add(fx,C['SN']-.45,slide(1800,300,.45),.4);add(fx,C['SN']-.2,whoosh(.45),1.6);add(fx,C['SN'],thud(),1.4);add(fx,C['SN'],noise(.15,500,5000,22),1.1)
    add(fx,C['AIR'],engine(C['COURT']-C['AIR'],170,190),.12);add(fx,C['AIR']+1.05,whoosh(.7),1.);add(fx,C['AIR']+1.05,slide(400,1300,.6),.25)
    add(fx,C['COURT'],thud(),.8);add(fx,C['e2'][0]-.08,whoosh(.2),.6)
    for i in range(4):add(fx,C['LOOK']+.08+i*.27,pluck([392,330,277,208][i],.24),.6)
    add(fx,C['BAN'],engine(C['end']-C['BAN'],150,110),.13)
    for i in range(3):add(fx,C['e4'][1]+.15+i*.13,bell([1047,1319,1568][i],.6),.35)
