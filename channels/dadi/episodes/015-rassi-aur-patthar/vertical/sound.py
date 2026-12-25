from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def ghis(d=.4):t=T(d);return noise(d,500,2600)*np.sin(np.pi*t/d)**1.2*(.7+.3*np.sin(2*np.pi*34*t))   # rope over stone
def patta(d=.24):t=T(d);return noise(d,1800,6500)*np.sin(np.pi*np.clip(t/d,0,1)**.6)**2   # dry leaves sliding
def dakaar(d=.42):   # the goat: a wobbling low note
    t=T(d);p=2*np.pi*np.cumsum(150-55*t/d+26*np.sin(2*np.pi*13*t))/sr;return sum(np.sin(p*n)/n for n in range(1,9))*np.sin(np.pi*np.clip(t/d,0,1))**.6*.42
def gunj(d,f=210):   # a spinning top hums
    t=T(d);v=f*(1+.012*np.sin(2*np.pi*6*t));p=2*np.pi*np.cumsum(v)/sr;return (np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*(.75+.25*np.sin(2*np.pi*11*t))*np.clip(t*9,0,1)*np.clip((d-t)*8,0,1)*.4
def hawa(d):t=T(d);return noise(d,200,900)*(.45+.55*np.sin(2*np.pi*.11*t)**2)*np.clip(t*2,0,1)*np.clip((d-t)*3,0,1)
def chidiya(f=2600):t=T(.13);return np.sin(2*np.pi*np.cumsum(f+700*np.sin(2*np.pi*9*t))/sr)*np.sin(np.pi*t/.13)**2*.4
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: tanpura, one slow santoor note now and then, wind in the mustard
    t=0.;i=0
    while t<end:
        q=.55 if C['socha']<=t<z('d1') else 1;add(mu,t,string([130.81,196,261.63,196][i%4],3.2),.36*q)
        if i%2==1 and q==1:add(mu,t+.3,string([523.25,440,392,329.63,392,440][i//2%6],1.8),.09)
        t+=1.15;i+=1
    add(fx,0,hawa(end),.22)
    # the first tenth of a second, before the word
    add(fx,0,bell(1046.5,1.0),.22);add(fx,0,ghis(.3),.5)
    # gaps between the lines: one thing each
    add(fx,z('a1')+.02,ghis(.3),.55)
    add(fx,z('a2')+.01,patta(),.5)
    add(fx,C['dakaar']+.12,dakaar(),1.1);add(fx,C['dakaar']+.2,tok(420,.2),.35)
    add(fx,z('b3')+.06,bell(392,2.6),.28);add(fx,z('b3')+.05,patta(.3),.35)
    add(fx,z('d1')+.06,bell(784,1.6),.3);add(fx,z('d1')+.2,bell(1174.66,1.6),.22)
    # small single sounds in a pause inside a line
    add(fx,C['ladka']-.1,patta(.2),.4);add(fx,C['gehre']-.08,tok(150,.22),.45)
    # Chhotu's sixth try: hum, fall, coal on the wall, the coal drops
    k=C['chhe'];add(fx,k,gunj(.3,190),.6);add(fx,k+.27,tok(230,.2),.8);add(fx,k+.38,tok(260,.14),.45);add(fx,k+.55,ghis(.18),.9);add(fx,k+1.0,tok(700,.09),.4)
    add(fx,z('e1')+.03,bell(523.25,2.4),.34);add(fx,z('e1')+.16,bell(783.99,2.2),.26)
    add(fx,z('e2')+.05,tok(180,.2),.4)
    # the throw, and it spins
    a=C['phenk'];add(fx,z('f1')+.0,whoosh(.26),.8);b=max(a+.26,z('f1')+.12);add(fx,b,tok(300,.2),.9);add(fx,b+.02,gunj(end-b-.05),.75)
    for j,f in enumerate([523.25,659.26,783.99,1046.5]):add(fx,C['ghoom']+.06+j*.1,bell(f,1.9),.3)
    for j,f in enumerate([392,523.25,659.26]):add(mu,C['ghoom']+.05+j*.3,string(f,1.8),.5)
    for j in range(3):add(fx,C['ghoom']+.5+j*.15,chidiya(2500+150*j),.25)
    add(fx,C['aakhri']+.42,ghis(.3),.6);add(fx,C['aakhri']+.46,bell(1318.5,1.4),.25)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4
