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
    return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def gust(d,lo=300,hi=1700):
    t=T(d);return noise(d,lo,hi)*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*1.1*t))
def boing(a=150,b=330,d=.4):
    t=T(d);return np.sin(2*np.pi*np.cumsum(a+b*t/d+30*np.sin(2*np.pi*16*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def matka(f=190):   # clay pot
    t=T(.35);return (np.sin(2*np.pi*(f*t+3*(1-np.exp(-40*t))))*np.exp(-13*t)+.35*np.sin(2*np.pi*f*2.7*t)*np.exp(-26*t))*np.minimum(1,t*900)
def tap(f=900):
    t=T(.06);return (noise(.06,f,f*3)+.6*np.sin(2*np.pi*f*t))*np.exp(-70*t)
def splash(d=.5):
    t=T(d);return noise(d,500,5200)*np.exp(-8*t)*np.minimum(1,t*90)
def drop(f=500):
    t=T(.16);return np.sin(2*np.pi*np.cumsum(f+f*1.6*(t/.16)**2)/sr)*np.exp(-16*t)*np.minimum(1,t*300)
def snore(d=1.0):
    t=T(d);return noise(d,90,620)*(.55+.45*np.sign(np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d)**1.4+.25*np.sin(2*np.pi*np.cumsum(760+260*t/d)/sr)*np.clip((t-d*.7)*6,0,1)*np.clip((d-t)*12,0,1)*.4
def chatter():   # the monkey
    t=T(.09);return (np.sin(2*np.pi*np.cumsum(900+700*np.sin(np.pi*t/.09))/sr)+.5*noise(.09,1500,4500))*np.sin(np.pi*t/.09)
def whistle(d=1.4):  # far-off engine
    t=T(d);return (np.sin(2*np.pi*392*t)+np.sin(2*np.pi*494*t)+.6*np.sin(2*np.pi*587*t))*np.clip(t*6,0,1)*np.clip((d-t)*3,0,1)*.3
def sound(m):
    env=np.sqrt(ss.lfilter(*ss.butter(1,5/(sr/2)),m.v**2).clip(1e-9));m.v=np.tanh(m.v*np.clip((.12/env)**.5,.5,2.2)*1.6)*1.36
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end']
    hush=[(C['c2'][0]-.1,C['d1'][0]+.1),(C['yahin']-.3,C['f1'][0]-.1)];quiet=lambda t:any(a<t<b for a,b in hush)
    paint=[(0,C['a2'][0]-.1),(C['b1'][0]-.1,C['c2'][0]-.12),(C['d1'][0]-.12,C['d2'][0]-.12),(C['d3'][0]-.12,C['f1'][0]-.18)]
    inp=lambda t:any(a<=t<b for a,b in paint);tense=lambda t:t<C['a2'][0]-.1 or C['c1'][0]+.6<t<C['c2'][0]
    # drone; a clay-pot and tap groove belongs to the painting, the bansuri to the train
    t=0.;i=0
    while t<end:
        add(mu,t,string([146.83,220,293.66,220][i%4]*(.5 if tense(t) else 1),3.4),.18 if quiet(t) else .42);t+=.96;i+=1
    P=[293.66,329.63,369.99,440,493.88,587.33,659.26,739.99];A=[0,3,5,4,3,4,2,3,1,2,3,5,4,2,1,0];B=[0,1,0,3,0,1,0,2];beat=.24;t=0.;i=0
    while t<end-.8:
        if not quiet(t):
            if inp(t):
                if tense(t):
                    if i%2==0:add(mu,t,pluck(P[B[(i//2)%8]]/2,.3),.42)
                    if i%4==0:add(mu,t,matka(98),.5)
                else:
                    if i%8 in(0,3,6):add(mu,t,matka(150),.42)
                    if i%2:add(mu,t,tap(1100),.09)
                    if i%2==0:add(mu,t,pluck(P[A[(i//2)%16]]*2,.34),.2);add(mu,t+.12,pluck(P[A[(i//2)%16]]*2,.2),.08)
            elif i%4==0:add(mu,t,flute(P[A[(i//4*3)%16]]*2,beat*3.8),.17)
        t+=beat;i+=1
    for a,b in paint:      # water
        g=noise(b-a,250,1100)*(.55+.45*np.sin(2*np.pi*.6*T(b-a)))*np.clip(T(b-a)*8,0,1);add(fx,a,g,.05)
        for k in np.arange(a+.2,b-.2,.55):add(fx,float(k),drop(420+90*(int(k*7)%4)),.05)
    room=[(C['a2'][0]-.1,C['b1'][0]-.1),(C['c2'][0]-.12,C['d1'][0]-.12),(C['d2'][0]-.12,C['d3'][0]-.12),(C['f1'][0]-.18,end)]
    for a,b in room:       # platform: steam and glasses
        add(fx,a,noise(b-a,180,900)*np.clip(T(b-a)*6,0,1),.05)
        for k in np.arange(a+.35,b-.2,.9):add(fx,float(k),bell(2350,.3),.03)
    add(fx,C['a2'][0]+.1,whistle(),.12)
    # 1 the dare
    add(fx,0,splash(.7),.55);add(fx,0,thud(),.8);add(fx,C['roll']-.05,whoosh(.25),.4);add(fx,C['roll']+.3,boing(90,60,.5),.5)
    add(fx,C['gulp'],matka(120),.6);add(fx,C['gulp']+.4,drop(260),.5)
    for a in (C['a2'][0],C['a3'][0],C['c2'][0],C['d2'][0]):add(fx,a-.14,whoosh(.2),.3)
    add(fx,C['a2'][0]+.45,boing(),.25)
    for z in range(3):add(fx,C['a2'][0]+.75+z*.1,chatter(),.07)
    add(fx,C['snore']-.05,snore(1.1),.55)
    for z in range(3):add(fx,C['snore']+.3+z*.3,tap(500),.25)
    # 2 jamun
    add(fx,C['b1'][0]-.1,bell(587.33,2),.22);add(fx,C['b1'][0]-.1,matka(170),.5)
    for z in range(4):add(fx,C['b1'][0]-.1+.186+z*.62,whoosh(.16),.22);add(fx,C['b1'][0]-.1+.5+z*.62,tap(420),.35)
    for z in range(4):
        k=C['catch_']+z*.5
        if k<C['cheeks']-.1:add(fx,k,boing(420,260,.3),.13);add(fx,k+.39,matka(210),.55);add(fx,k+.4,tap(700),.4)
    for z in range(5):add(fx,C['cheeks']+.05+z*.21,tap(330),.3)
    add(fx,C['b2'][0]-.1,whoosh(.2),.25);add(fx,C['b2'][0]+.72,bell(2637,1.2),.2)
    add(fx,C['hop']+.12,boing(220,420),.3);add(fx,C['hop']+.62,matka(130),.7);add(fx,C['hop']+.64,splash(.45),.35);add(fx,C['off'],splash(.5),.2)
    # 3 deep water
    add(fx,C['c1'][0]+.4,gust(1.3,90,500),.9)
    for z in range(5):add(fx,C['c1'][0]+.68+z*.07,drop(600+90*z),.2)
    add(fx,C['wife']-.05,whoosh(.25),.4);add(fx,C['wife']+.1,drop(330),.35);add(fx,C['wife']+.2,bell(1480,.8),.1)
    add(fx,C['dil'],thud(),1.)
    for k in np.arange(C['dil']+.35,C['c2'][0]-.1,.698/2):add(fx,float(k),thud(),.45);add(fx,float(k)+.12,thud(),.28)
    for z in range(2):add(fx,C['c2'][0]+.8+z*.7,thud(),.22);add(fx,C['c2'][0]+.95+z*.7,thud(),.13)
    # 4 the trick
    add(fx,C['hole'],boing(300,300),.3)
    for j,f in enumerate([587.33,739.99,880,1174.66]):add(fx,C['hole']+j*.07,bell(f,2),.14)
    add(fx,C['ped'],whoosh(.3),.35);add(fx,C['ped']+.25,bell(880,2.2),.2);add(fx,C['ped']+.32,bell(1174.66,2),.14)
    add(fx,C['tug']-.05,snore(.95),.5)
    for z in range(2):add(fx,C['tug']+.05+z*.6,noise(.2,300,1400)*np.hanning(len(T(.2))),.35)
    for z in range(3):add(fx,C['tug']+.35+z*.1,chatter(),.09)
    add(fx,C['d3'][0]-.12,matka(150),.5)
    for z in range(3):add(fx,C['d3'][0]+.13+z*.14,pluck(440*1.26**z,.2),.35)
    add(fx,C['turn'],splash(1.1),.5);add(fx,C['turn'],gust(1.3,250,1500),.6)
    add(fx,C['leap']-.05,boing(180,620,.6),.4);add(fx,C['leap'],whoosh(.7),.7);add(fx,C['leap']+.45,tap(300),.7);add(fx,C['leap']+.47,matka(110),.6)
    add(fx,C['land'],thud(),.9)
    for z in range(12):add(fx,C['land']+.12+z*.085,matka(230+37*(z*5%7)),.2)
    for j,f in enumerate([587.33,739.99,880,1174.66,1479.98]):add(fx,C['land']+.05+j*.06,bell(f,2.4),.12)
    # 5 almost silence
    add(fx,C['yahin']+.25,bell(293.66,4),.3);add(fx,C['yahin']+.3,bell(440,3.6),.18);add(fx,C['yahin']+.3,thud(),.3);add(fx,C['yahin']+.47,thud(),.2)
    add(mu,C['alone']+.1,flute(293.66,1.0),.34);add(mu,C['alone']+1.05,flute(246.94,.9),.3);add(fx,C['alone']+1.35,drop(700),.3)
    # 6 bananas
    add(fx,C['f1'][0]-.18,whoosh(.2),.35)
    for z in range(3):add(fx,C['f1'][0]-.02+z*.1,chatter(),.09)
    add(fx,C['sly'],boing(260,200,.3),.2);add(fx,C['wake'],snore(.3),.4);add(fx,C['wake']+.05,boing(200,500),.4)
    for j,f in enumerate([587.33,739.99,880]):add(fx,C['wake']+.15+j*.07,bell(f*2,1.2),.16)
    for z in range(5):add(fx,C['snatch']-.25+z*.085,chatter(),.14)
    add(fx,C['snatch'],whoosh(.2),.8);add(fx,C['snatch']+.15,tap(600),.9);add(fx,C['snatch']+.16,matka(160),.7)
    add(fx,C['eat'],matka(98),.8);add(fx,C['eat'],pluck(293.66,.4),.5)
    for z in range(3):add(fx,C['eat']+.12+z*.22,tap(420),.45)
    for j,f in enumerate([293.66,440,587.33]):add(fx,C['eat']+.35+j*.07,bell(f*2,1.4),.16)
    fade=np.ones(len(fx));k=int(.12*sr);fade[-k:]=np.linspace(1,0,k);m.fx*=fade*1.25;m.mu*=1.5
