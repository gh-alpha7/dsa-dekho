from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d):   # bansuri: soft start, breath, slow vibrato
    t=T(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v*(1-.02*np.exp(-14*t)))/sr
    n=ss.lfilter(*ss.butter(2,[f*.9/(sr/2),f*2.4/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.10*n)*np.clip(t/.09,0,1)*np.clip((d-t)/.16,0,1)*.4
def noise(d,lo,hi):
    return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))
def gust(d,lo=300,hi=1700):
    t=T(d);return noise(d,lo,hi)[:len(t)]*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*1.1*t))
def boing():
    t=T(.4);return np.sin(2*np.pi*np.cumsum(150+330*t/.4+30*np.sin(2*np.pi*16*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def matka(f=190):   # clay pot
    t=T(.35);return (np.sin(2*np.pi*(f*t+3*(1-np.exp(-40*t))))*np.exp(-13*t)+.35*np.sin(2*np.pi*f*2.7*t)*np.exp(-26*t))*np.minimum(1,t*900)
def tik():
    t=T(.03);return noise(.03,3000,9000)[:len(t)]*np.exp(-140*t)
def chirp():
    t=T(.12);return np.sin(2*np.pi*np.cumsum(2600+900*np.sin(2*np.pi*14*t))/sr)*np.sin(np.pi*t/.12)
def wave(d):
    t=T(d);return noise(d,200,1500)[:len(t)]*np.sin(np.pi*t/d)**1.5
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end']
    hush=[(C['c1'][1]-.1,C['enter']),(C['c3'][1]-.2,C['arms'])];quiet=lambda t:any(a<t<b for a,b in hush);cos=lambda t:C['enter']<=t<C['c3'][1]
    # santoor drone and bansuri; inside the mouth only slow deep strings
    t=0.;i=0
    while t<end:
        if cos(t):add(mu,t,string([73.42,110][i%2],4),.5)
        elif not quiet(t):add(mu,t,string([146.83,220,293.66,220][i%4]),.4)
        t+=.96;i+=1
    P=[293.66,329.63,369.99,440,493.88,587.33,659.26];tune=[(0,.5),(2,.5),(3,1),(4,.5),(3,.5),(2,1),(3,.5),(5,1.5),(None,.5),(4,.5),(3,.5),(2,.5),(1,1),(2,.5),(0,1.5),(None,1)]
    t=.4;i=0
    while t<end-1:
        n,d=tune[i%len(tune)];d*=.62
        if n is not None and not quiet(t) and not quiet(t+d) and not cos(t) and not cos(t+d):
            if i%2 or C['d1'][0]<t<C['e1'][0]:add(mu,t,flute(P[n]*2 if t<C['d1'][0] or t>C['e1'][0] else P[n],d*1.1),.2)
            for q in range(2):add(mu,t+q*.09,pluck(P[n]*2,.3),.12)
        t+=d;i+=1
    room=[(0,C['b1'][0]-.3),(C['same'],C['b3'][0]-.2),(C['c1'][0]-.1,C['peek']),(C['e1'][0]-.1,end)]
    for a,b in room:      # birds outside, ants on the table
        for k in np.arange(a+.5,b-.4,1.7):
            for z in range(3):add(fx,float(k)+z*.14,chirp(),.035)
        for k in np.arange(a,b,.115):add(fx,float(k),tik(),.05)
    # 1 the shut mouth
    add(fx,0,matka(),.7);add(fx,.02,whoosh(.25),.3)
    for j in range(3):add(fx,.12+j*.42,boing(),.16)
    add(fx,C['glass'],whoosh(.3),.45);add(fx,C['glass']+.27,bell(1760,1),.2)
    add(fx,C['a2'][0]-.12,whoosh(.25),.3)
    for j in range(5):add(fx,C['a2'][0]+.3+j*.42,noise(.16,1800,5000)*np.hanning(int(.16*sr)),.1)
    add(fx,C['toy'],matka(240),.6)
    for j,f in enumerate([293.66,369.99,440,587.33,739.99]):add(fx,C['toy']+.1+j*.1,bell(f*2,2.4),.15)
    add(fx,C['dive'],gust(.7,300,3000),.8)
    # 2 clay village
    add(fx,C['b1'][0]-.08,matka(150),.8)
    for j in range(9):add(fx,C['b1'][0]+.05+j*.1,matka(260+40*(j%3)),.22)
    for z in range(3):add(fx,C['b1'][0]+.55+z*.18,matka(330),.35)
    for j in range(3):add(fx,C['near']+.06+j*.08,whoosh(.18),.3);add(fx,C['near']+.2+j*.08,matka(300+50*j),.45)
    add(fx,C['b2'][0]-.12,whoosh(.2),.3)
    for j in range(3):add(fx,C['b2'][0]+.1+j*.35,matka(210),.2)
    add(fx,C['same'],matka(130),.6);add(fx,C['same']+.03,boing(),.3)
    add(fx,C['b3'][0]-.12,whoosh(.2),.3);add(fx,C['show'],boing(),.3);add(fx,C['show']+.05,matka(230),.45)
    add(fx,C['c1'][0]-.12,whoosh(.2),.25)
    # 3 the mouth opens, then one long fall
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['peek']+.3+j*.08,bell(f,3),.12)
    add(fx,C['enter']-.1,gust(C['chand']-C['enter']+.3,200,2600),1.1);add(fx,C['enter'],bell(73.42,4),.5)
    add(fx,C['chand'],bell(440,3.5),.3);add(fx,C['chand']+.02,bell(880,3),.12)
    for j in range(14):add(fx,C['tare']+j*.055,bell([1174.66,1479.98,1760,2217.46,2349.32][j%5]*(1 if j<7 else 1.5),.9),.07)
    add(fx,C['pahad']-.55,gust(.7,150,1800),.8);add(fx,C['pahad'],thud(),1.0)
    for j in range(4):add(fx,C['pahad']+j*.1,matka(90+12*j),.6)
    add(fx,C['samandar']-.4,gust(.55,300,2600),.7);add(fx,C['samandar'],wave(2.0),.8)
    add(fx,C['samandar']+.35,pluck(660,.12),.25)
    add(fx,C['gaon']-.6,gust(.8,250,2600),.8);add(fx,C['gaon']+.1,bell(293.66,3),.25)
    for z in range(3):add(fx,C['gaon']+.35+z*.15,chirp(),.06)
    add(fx,C['khud']-.6,gust(.75,250,2600),.8);add(fx,C['khud']+.05,bell(587.33,3),.25);add(fx,C['khud']+.05,bell(739.99,3),.15)
    for k in np.arange(C['khud']+.6,C['c4'][1]+.2,.62):add(fx,float(k),thud(),.3);add(fx,float(k)+.17,thud(),.18)
    # 4 only a child
    add(fx,C['arms'],matka(260),.3)
    for j,f in enumerate([587.33,440,369.99]):add(fx,C['arms']+1.0+j*.1,bell(f*2,1.6),.08)
    for j,f in enumerate([146.83,293.66,369.99,440,587.33]):add(fx,C['lap']+.1+j*.08,bell(f,4),.2)
    # 5 gud
    add(fx,C['e1'][0]-.15,whoosh(.3),.4);add(fx,C['openm'],pluck(196,.3),.6);add(fx,C['openm']+.1,bell(1318.5,1),.14)
    add(fx,C['gasp']+.12,thud(),.7);add(fx,C['gasp']+.12,matka(120),.6)
    add(fx,C['gud']-.08,whoosh(.2),.45);add(fx,C['gud']+.05,boing(),.4);add(fx,C['pot'],matka(140),.7)
    for z in range(3):add(fx,C['pot']+.25+z*.14,matka(300+60*z),.3)
    add(fx,C['e2'][0]-.15,whoosh(.2),.25)
    for j,f in enumerate([587.33,739.99,880,1174.66,1479.98]):add(fx,C['duniya']-.05+j*.08,bell(f,3),.13)
    add(fx,C['last'],whoosh(.18),.3);add(fx,C['last']+.42,pluck(330,.2),.55);add(fx,C['last']+.45,matka(260),.5)
    for j,f in enumerate([293.66,440,587.33]):add(fx,C['last']+.5+j*.07,bell(f*2,1.6),.18)
    fade=np.ones(len(fx));k=int(.12*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.25;m.mu*=1.6
