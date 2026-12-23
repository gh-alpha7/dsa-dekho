from sound_kit import *
def slide(a,b,d,g=1.):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)
def bell(f,d=.6):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-k*t) for m,a,k in((1,.6,6),(2.76,.35,10),(5.4,.2,16)))
def kaching():return np.concatenate([noise(.05,2000,9000,40),bell(2093,.7)+np.roll(bell(2637,.7),int(.06*sr))])
def printer(d=.32):
    t=T(d);return noise(d,1500,7000,1)*(np.sin(2*np.pi*34*t)>0)*.7
def crash(d=.8):
    o=noise(d,200,5000,8)*1.3;t=T(d)
    for i in range(9):
        p=int((.01+.05*i)*sr);n=np.sin(2*np.pi*(300+(i*433)%1500)*t)*np.exp(-26*t);o[p:]+=.35*n[:len(o)-p]
    return o
def glass(d=.8):
    o=noise(d,2500,10000,9)*1.1;t=T(d)
    for i in range(14):
        p=int((.01+.035*i)*sr);n=np.sin(2*np.pi*(2400+(i*733)%3000)*t)*np.exp(-22*t);o[p:]+=.3*n[:len(o)-p]
    return o
def zap(d=.35):t=T(d);return ss.sawtooth(2*np.pi*np.cumsum(300+2200*np.abs(np.sin(2*np.pi*19*t)))/sr)*np.exp(-8*t)*.5
def tear(d=.3):t=T(d);return noise(d,1200,9000,2)*(.4+.6*(rg.random(len(t))>.4))
def beat(m,a,b,riff,bt,g=1.):
    i=0
    while a+i*bt/2<b:
        t=a+i*bt/2
        if i%8 in(0,3,6):m.add(m.mu,t,kick(),.45*g)
        if i%4==2:m.add(m.mu,t,clap(),.3*g)
        m.add(m.mu,t,hat(),(.15 if i%2 else .08)*g);m.add(m.mu,t,bass(riff[i%len(riff)]),.4*g)
        if i%8 in(1,3,4,7):m.add(m.mu,t,pluck(riff[i%len(riff)]*8,.12),.13*g)
        i+=1
def sound(m):
    C,fx,add=m.C,m.fx,m.add;bt=60/124
    R=[98,98,146.8,116.5,98,98,130.8,123.5];L=[73.4,73.4,110,87.3]
    beat(m,0,C['REW'],R,bt,.8);beat(m,C['REWE'],C['SL1'],L,bt*1.15,.6);beat(m,C['SL1'],C['FLIP'],R,bt,.9);beat(m,C['ZAP'],C['SET']-.5,R,bt*.88,.95)
    beat(m,C['d2'][0]-.1,C['GIVE'],L,bt*1.1,.55);beat(m,C['f1'][0],C['SINK'],L,bt*1.1,.5);beat(m,C['SINK'],C['PL'],R,bt,.8);beat(m,C['f4'][0]-.1,C['end']-.3,R,bt*1.05,.7)
    add(fx,0,thud(),1.2);add(fx,0,crash(),.7);add(fx,.03,kaching(),.5)
    for i in range(5):add(fx,.4+i*.27,noise(.12,300,1500,10),.25)
    d=C['REWE']-C['REW'];add(fx,C['REW'],slide(250,1900,d,.7),.4);add(fx,C['REW'],noise(d,800,6000,.6)*(np.sin(2*np.pi*22*T(d))>-.2),.35);add(fx,C['REWE'],thud(),.7);add(fx,C['REWE'],bell(1568),.3)
    for i in range(6):add(fx,C['a2'][0]+.45+i*.38,zap(.12),.12)
    add(fx,C['b1'][0]-.3,slide(200,700,.25),.3)
    for k in('SL1','SL2'):add(fx,C[k]-.14,whoosh(.16),.7);add(fx,C[k],thud(),1.2);add(fx,C[k],noise(.12,500,5000,25),1.)
    t=C['SL2']+.4
    while t<C['FLIP']:add(fx,t,slide(240,330,.16),.22);t+=.37
    add(fx,C['FLIP'],slide(300,1300,.45),.4);add(fx,C['FLIP'],whoosh(.4),1.)
    for at,_ in((C['TBL'],0),(C['FANL'],0)):add(fx,at,thud(),1.4);add(fx,at,crash(),1.)
    add(fx,C['ZAP'],zap(),.7);add(fx,C['ZAP'],slide(400,2400,.3),.3)
    for i in range(4):add(fx,C['THR']-.72+i*.19,whoosh(.17),.6)
    add(fx,C['THR'],whoosh(.3),1.);add(fx,C['WRAP'],bell(392,.4),.7);add(fx,C['WRAP']+.02,noise(.3,150,1500,8),.8);add(fx,C['WRAP']+.02,slide(1200,200,.55),.35)
    n=int((C['TV']-C['FANL'])/.09)
    for i in range(n):add(fx,C['FANL']+.05+i*.09,whoosh(.1),.75)
    add(fx,C['TV'],thud(),1.3);add(fx,C['TV'],glass(),1.2);add(fx,C['TV']+.05,zap(.3),.6)
    add(fx,C['TV']+.35,slide(900,180,.4),.35);add(fx,C['ROU'],thud(),1.4);add(fx,C['ROU'],crash(),1.1);add(fx,C['ROU']+.2,zap(.25),.4);add(fx,C['ROU']+.42,slide(1400,120,.5),.25)
    for _,p,at in C['items'][1:]:add(fx,at+.12,printer(),.55);add(fx,at+.38,kaching(),.55)
    add(fx,C['FULL'],printer(.4),.7)
    for i in range(3):add(fx,C['d1'][1]+.3+i*.22,pluck([392,330,262][i],.2),.35)
    add(fx,C['d2'][0]+.05,whoosh(.35),.6);add(fx,C['d3'][0]+.25,whoosh(.35),.6)
    for i in range(3):add(fx,C['d3'][1]+.25+i*.13,pluck([660,523,311][i],.16),.5)
    add(fx,C['e2'][0]+.05,slide(400,1200,.2),.35)
    for i in range(4):add(fx,C['GIVE']+i*.25,pluck(1175 if i%2 else 880,.1),.55)
    add(fx,C['RIP'],tear(),1.3);add(fx,C['RIP']+.25,slide(700,160,.5),.35)
    add(fx,C['SINK'],whoosh(.3),.7);add(fx,C['SINK'],noise(.8,400,2500,3),.4)
    for i in range(6):add(fx,C['SINK']+.25+i*.3,slide(500+90*(i%3),900,.07),.18)
    add(fx,C['f3'][0]+.1,thud(),.8);add(fx,C['PL'],glass(),1.3);add(fx,C['PL'],thud(),1.2)
    add(fx,C['f4'][0]-.35,slide(200,700,.25),.3)
    for i in range(4):add(fx,C['f4'][1]+.15+i*.28,bell(1760-180*(i%2),.2),.14)
