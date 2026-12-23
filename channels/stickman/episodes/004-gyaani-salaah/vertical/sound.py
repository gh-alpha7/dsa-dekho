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
def freeze(d=.7):t=T(d);return sum(a*np.sin(2*np.pi*f*t)*np.exp(-k*t) for f,a,k in((2093,.4,7),(2637,.35,8),(3520,.3,10),(4186,.2,12)))+noise(d,2500,9000,9)*.5
def shatter(d=.7):
    o=noise(d,1500,9500,7)*1.1;t=T(d)
    for i in range(12):
        p=int((.01+.04*i)*sr);n=np.sin(2*np.pi*(2200+(i*733)%2600)*t)*np.exp(-24*t);o[p:]+=.3*n[:len(o)-p]
    return o
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;bt=60/118
    R=[82.4,82.4,123.5,98,82.4,82.4,110,103.8];L=[65.4,65.4,98,77.8]
    beat(m,0,C['J'],R,bt,.75);beat(m,C['FALL']+.24,C['B3']-.35,L,bt*1.1,.5);beat(m,C['B3'],C['HIT']-.35,R,bt*.7,.85);beat(m,C['HIT']+.4,C['MID']-.1,R,bt*.9,.7)
    beat(m,C['MID']+.4,C['TOP'],L,bt,.6);beat(m,C['LAND']+.6,C['end']-.3,L,bt*1.25,.5)
    # the clock ticks once a second, higher in the last ten
    k=1
    while C['MID']-k>C['b1'][0]:add(fx,C['MID']-k,pluck(1175 if k<=10 else 784,.12),.42 if k<=10 else .16);k+=1
    add(fx,0,whoosh(.25),.9);add(fx,.02,freeze(),.75);add(fx,.02,thud(),.8)
    add(fx,C['b1'][0]-.1,noise(.2,300,3000,10),.4);add(fx,C['b1'][0]+.2,thud(),.4)
    a=C['a2'];w=a[1]-a[0]
    for i in range(3):add(fx,a[0]+w*(.36+.13*i),freeze(.4),.4)
    for b in('B1','B2','B3'):add(fx,C[b]-.42,noise(.35,1500,8000,4),.4);add(fx,C[b],shatter(),.85);add(fx,C[b],thud(),.9)
    add(fx,C['B1']+.45,slide(120,420,1.9,.5),.35)
    for z in(C['K'],C['J'],C['ICE']):add(fx,z-.32,whoosh(.32),.9);add(fx,z,freeze(),.9);add(fx,z,thud(),.7)
    add(fx,C['a3'][0],whoosh(.25),.6);add(fx,C['a3'][0]+.42*(C['a3'][1]-C['a3'][0]),slide(500,120,.6),.35)
    add(fx,C['FALL'],slide(700,200,.24),.35);add(fx,C['FALL']+.24,thud(),1.2);add(fx,C['FALL']+.24,noise(.2,300,3000,14),.6)
    add(fx,C['c2'][0]+.1,slide(110,520,C['HIT']-C['c2'][0]-.25,.8),.4)
    h=C['HIT'];add(fx,h-.18,whoosh(.18),1.);add(fx,h,smack(),1.5);add(fx,h,thud(),1.3);add(fx,h,noise(.5,60,900,6),1.1);add(fx,h+.12,slide(400,1900,.5),.35)
    add(fx,h+.85,slide(1500,500,1.35),.12);add(fx,C['THUD']-.45,slide(1800,300,.45),.35);add(fx,C['THUD'],thud(),1.2);add(fx,C['THUD'],smack(),.6);add(fx,C['THUD']+.1,boing(.6),.3)
    add(fx,C['MID'],gong(1.6),.6);add(fx,C['MID']+.1,slide(500,90,1.1),.4)
    add(fx,C['TOP'],slide(600,160,.45),.4);add(fx,C['LAND'],thud(),1.4);add(fx,C['LAND'],noise(.35,80,2500,9),1.)
    for z in(C['LAND']+.35,C['e2'][1]+.15):add(fx,z,noise(.5,90,420,1.5)*np.sin(np.pi*T(.5)/.5)*(.6+.4*np.sign(np.sin(2*np.pi*28*T(.5)))),1.1)   # snore
    add(fx,C['ICE']+.12,boing(.6),.3)
