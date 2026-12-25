from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d):
    t=T(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v*(1-.02*np.exp(-14*t)))/sr
    n=ss.lfilter(*ss.butter(2,[f*.9/(sr/2),f*2.4/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.10*n)*np.clip(t/.09,0,1)*np.clip((d-t)/.16,0,1)*.4
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def saans(d,lo=300,hi=1700):t=T(d);return noise(d,lo,hi)*np.sin(np.pi*t/d)**.8
def splash(d=.9):t=T(d);return (noise(d,400,5200)*np.exp(-5*t)+1.3*noise(d,90,420)*np.exp(-9*t))*np.minimum(1,t*120)
def drop(f=500):t=T(.16);return np.sin(2*np.pi*np.cumsum(f+f*1.6*(t/.16)**2)/sr)*np.exp(-16*t)*np.minimum(1,t*300)
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def boing(a=330,b=-170,d=.45):t=T(d);return np.sin(2*np.pi*np.cumsum(a+b*t/d+24*np.sin(2*np.pi*15*t))/sr)*np.exp(-6*t)*np.minimum(1,t*200)
def gull(d=.3,f=1250):
    t=T(d);p=2*np.pi*np.cumsum(f*(1+.35*np.sin(np.pi*t/d)))/sr;return (np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*np.sin(np.pi*t/d)**.7*.5
def nadi(d):   # the river: slow water against wood
    t=T(d);return noise(d,120,900)*(.35+.65*np.clip(np.sin(2*np.pi*.42*t),0,1)**2)*np.clip(t*2,0,1)*np.clip((d-t)*3,0,1)
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: tanpura and a very slow santoor
    t=0.;i=0
    while t<end:
        q=.5 if z('d2')<=t<C['bada'] else 1;add(mu,t,string([130.81,196,261.63,196][i%4],3.2),.36*q)
        if i%2==1 and q==1:add(mu,t+.3,string([523.25,392,440,329.63,392,293.66][i//2%6],1.8),.10)
        t+=1.1;i+=1
    add(fx,0,nadi(end),.30)
    # opening
    add(fx,0,bell(1046.5,1.2),.3)
    # gaps between the lines: one thing each
    add(fx,z('a2')+.02,drop(620),.35)
    add(fx,z('b2')+.03,tok(240,.2),.45)
    k=C['chhapak']+.03;add(fx,k,splash(1.1),1.5);add(fx,k,thud(),.7)
    P=[392,440,523.25,587.33,659.26,783.99];x=k+.42
    for j,(n,d) in enumerate([(2,.42),(3,.3),(4,.62),(5,.55)]):add(mu,x,flute(P[n],d),.62);x+=d*.92
    for j in range(5):add(fx,C['upar']+.02+j*.35,splash(.3),.42);add(fx,C['upar']+.2+j*.35,saans(.16,500,1900),.3)
    for j in range(4):add(mu,k+.4+j*.46,string([130.81,196,174.61,196][j],1.4),.55)
    a=C['haash']-.03;add(fx,a,saans(.42,350,2400),1.0)
    for j,f in enumerate([523.25,659.26,783.99]):add(fx,a+.06+j*.09,bell(f,1.6),.34)
    add(fx,z('d1')+.03,bell(784,1.4),.26)
    add(fx,z('d2')+.06,bell(392,3),.30)
    add(fx,z('e1')+.05,bell(523.25,2.4),.34);add(fx,z('e1')+.2,bell(783.99,2.2),.24)
    for j,f in enumerate([523.25,587.33,659.26,783.99]):add(fx,z('e2')+.04+j*.09,pluck(f,.4),.34)
    # one small sound in a pause inside a line
    add(fx,C['thap']-.02,tok(200,.2),.5);add(fx,C['bada']-.12,tok(150,.25),.6);add(fx,C['patte'],bell(1567.98,1.2),.2)
    # the end: he stops, the gulls laugh
    e=z('e3')+.05;add(fx,e,boing(),.6);add(fx,e+.02,tok(190,.25),.6)
    for j in range(4):add(fx,e+.42+j*.17,gull(.15,1300-60*j),.26)
    for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(fx,e+.62+j*.08,bell(f,1.8),.26)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4
