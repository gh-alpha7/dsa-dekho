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
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;H,B=C['H'],C['B'];bt=60/118
    R=[65.4,65.4,98,65.4,77.8,65.4,87.3,98]
    beat(m,0,H[0],R,bt);beat(m,B[0]+.2,C['H'][1],R,bt);beat(m,C['c1'][0],C['THROW'],[73.4,73.4,110,73.4,87.3,73.4,98,110],bt*.9)
    beat(m,C['d1'][0],H[3]-.1,[55,55,82.4,55],bt*1.15,.7);beat(m,C['e1'][0]-.1,C['FAN'],[55,82.4,65.4,82.4],bt*1.15,.6)
    add(fx,0,whoosh(.5),.8);add(fx,.35,noise(.12,300,3000,20),.6);add(fx,C['a2'][0]-.02,thud(),.8);add(fx,C['a2'][0],pluck(523,.4),.3);add(fx,C['a2'][0]+.1,pluck(784,.5),.3)
    # the second itself: four rising ticks, then the break
    for h,b in zip(H,B):
        for k in range(4):add(fx,h+.2+k*.2,pluck(900+k*170,.06),.32)
        add(fx,b,crack(),1.0);add(fx,b+.06,slide(500,120,.45),.2)
    add(fx,H[0]-.28,whoosh(.28),.9);add(fx,H[0],thud(),1.0);add(fx,H[0]+.02,boing(),.55);add(fx,H[0]+.62,thud(),.7)
    add(fx,C['EXIT'],whoosh(.35),.6);add(fx,C['EXIT']+.4,noise(.3,1500,7000,6),.35);add(fx,C['BACK'],whoosh(.3),.6)
    for k in range(5):add(fx,H[1]-.62+k*.12,thud(),.3)
    add(fx,H[1],gong(),.75);add(fx,H[1],smack(),.8);add(fx,H[1]+.12,whistle(.95),.4);add(fx,B[1]+.3,gong(.5),.3)
    for k in range(3):add(fx,C['b2'][0]-.25+k*.14,pluck([659,523,784][k],.3),.3)
    t=C['c2'][0]+.15
    for k,f in enumerate((262,330,392,523)):add(fx,t+k*.09,pluck(f,.9),.26)
    add(fx,C['RUN'],slide(300,900,.4),.2);add(fx,C['THROW'],whoosh(.5),.9);add(fx,H[2],smack(),1.3);add(fx,H[2]+.02,clap(),.9);add(fx,H[2]+.62,thud(),.8)
    add(fx,C['LOOK'],pluck(740,.3),.35);add(fx,C['LOOK']+.12,pluck(988,.4),.35)
    add(fx,H[3],thud(),.9);add(fx,H[3]+.5,noise(.25,700,4000,10),.4)
    add(fx,B[3]+.1,noise(1.5,40,500,1.6),2.2)
    for k in range(16):add(fx,B[3]+.3+k*.065,thud(),.75*(1-k/22))
    add(fx,C['POP'],pluck(520,.12),.45);add(fx,C['POP']+.25,pluck(390,.12),.45)
    add(fx,C['FAN']-.4,slide(900,300,.4),.25);add(fx,C['FAN'],gong(1.1),.8);add(fx,C['FAN'],smack(),.7)
