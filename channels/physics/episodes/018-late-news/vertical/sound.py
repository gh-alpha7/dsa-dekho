from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:185.*2**((PENT[k%5]+12*(k//5))/12)      # F sharp major pentatonic
def kal(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-26*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-60*t))*np.minimum(1,t*700)
def bell(f,d=1.6):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-e*t) for r,g,e in((1,1,2.6),(2,.4,4),(3.01,.18,7),(4.2,.08,11)))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.2)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def wood(k=1.):t=T(.2);return (np.sin(2*np.pi*(150*k*t+3*(1-np.exp(-40*t))))+.4*np.sin(2*np.pi*410*k*t)*np.exp(-30*t))*np.exp(-26*t)*np.minimum(1,t*900)
def chirp(a,b,d):t=T(d);f=a+(b-a)*(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*t/d)**.8
def tick(f=1700):t=T(.05);return np.sin(2*np.pi*f*t)*np.exp(-110*t)
def slurp(d=.6):
    t=T(d);n=rg.standard_normal(len(t));o=np.zeros(len(t));B=12;h=len(t)//B       # noise whose colour climbs, with a wet flutter
    for i in range(B):
        f=700+1900*(i/B)**1.3;w=np.zeros(len(t));a,b=max(0,i*h-h),min(len(t),i*h+h);w[a:b]=np.hanning(b-a);o+=w*ss.lfilter(*ss.butter(2,[f/(sr/2),f*1.5/(sr/2)],'band'),n)
    return o*(.55+.45*np.sin(2*np.pi*(26+20*t/d)*t))*np.sin(np.pi*t/d)**.5*3+.25*np.sin(2*np.pi*np.cumsum(330+420*(t/d)**2)/sr)*np.sin(np.pi*t/d)
def rumble(d):t=T(d);n=ss.lfilter(*ss.butter(2,[55/(sr/2),240/(sr/2)],'band'),rg.standard_normal(len(t)));return n*(t/d)**2*4
def fall(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*t/d)**.6
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t%E,a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    drops=[(V['relA'],V['hitA'],C['jA'],C['SLOW']),(V['relB'],V['hitB'],C['jA'],C['SLOW']),(V['relC'],V['hitC'],C['jA'],C['SLOW']),(V['relD'],V['hitD'],C['jD'],1)]
    # tea-time groove; thinner while a body comes down, gone after the big hit
    n=round(E/.25/8)*8;b=E/n;ch=[0,3,1,2]
    for k in range(n):
        t=k*b;h=ch[(k//8)%4]
        if V['hitE']-.05<t<V['F']-.05:continue
        thin=any(r<t<e+.3 for r,e,_,_ in drops);tea=V['relE']<t<V['hitE']
        if k%4==0:mu(t,pluck(note(h)/2,.34),.46);mu(t,kick(.26),.20 if thin else .36)
        if k%4==2:mu(t,pluck(note(h+3)/2,.26),.32)
        if not thin and not tea and k%2:mu(t,pluck(note(h+5+k%3),.16),.17)
        if tea and k%8 in(3,6):mu(t,pluck(note(h+7),.2),.15)
        mu(t+b/2,hat(),.04)
        if k%16==0:mu(t,pad(note(h)/2,b*16.4),.16)
    # one note per closing coil, down the scale, at most 11 a second
    for i,(r,e,J,s) in enumerate(drops):
        last=-1;J=sorted(J)
        for q,j in enumerate(J):
            t=r+j*s
            if t<0 or t-last<.092 or t>e-.05:continue
            last=t;p=(t-r)/(e-r);fx(t,kal(note(16-round(14*p)),.45),.40);fx(t,wood(1.9),.10)
        fx(e,wood(.8),1.0);fx(e,bell(note(2)),.42);fx(e+.02,thud(),.55);fx(e+.10,chirp(500,900,.16),.22)
        fx(r-.06 if i else E-.22,chirp(1500,2100,.09),.18);fx((r if i else E-.2)+.06,chirp(1900,1300,.12),.18)     # the bird
    fx(V['B']-.36,whoosh(.45),.4)
    # apple
    fx(V['relB'],fall(1300,420,1.6),.10);fx(V['relB'],kal(note(9)),.4)
    # arrows and the letter
    fx(V['C']+.35,kal(note(7)),.55);fx(V['C']+.85,kal(note(5)),.55);fx(V['hitC']+.08,bell(note(12)),.40);fx(V['hitC']+.20,bell(note(14)),.34)
    fx(V['hitD']+.12,thud(),.5);fx(V['hitD']+.12,whoosh(.5),.6)
    for t in(V['B'],V['C'],V['D'],V['E']):fx(t-.16,whoosh(.34),.30)
    # 1 km
    fx(V['zoom']-.1,whoosh(1.2),.55);fx(V['zoom'],fall(1500,300,1.0),.09);fx(V['zoom']+.72,bell(note(10)),.34)
    fx(V['relE']-.05,chirp(1500,2100,.09),.3);fx(V['relE']+.08,chirp(1900,1200,.16),.3);fx(V['relE'],kal(note(9)),.5)
    for i in range(1,9):fx(V['relE']+i,tick(),.34);fx(V['relE']+i,wood(2.2),.18)
    for a in C['SIPS']:t=V['relE']+a;fx(t+.17,slurp(.55),.42);fx(t+C['SIP']+.02,tick(2600),.22)
    fx(V['relE']+1.35,ss.lfilter(*ss.butter(1,300/(sr/2)),rg.standard_normal(int(2.*sr)))*np.sin(np.pi*T(2.)/2.),.45)
    for i in range(3):fx(V['relE']+3.6+i*.16,chirp(1700+200*i,2000+200*i,.07),.10)
    fx(V['relE']+4.3,kal(note(12)),.3)
    d=V['hitE']-V['relE']-6.7;fx(V['hitE']-d,rumble(d),1.0)
    for i in range(12):fx(V['hitE']-1.5+1.45*(i/12)**.8,kal(note(14-i),.3),.20+.02*i)
    fx(V['hitE'],thud(),1.3);fx(V['hitE'],kick(.5),1.1);fx(V['hitE'],whoosh(.7),1.1);fx(V['hitE']+.05,fall(900,120,.9),.20)
    fx(V['hitE']+.62,fall(1100,500,.55),.10)
    # caught: he bobs on his own spring
    fx(V['F']-.05,whoosh(.4),.35);fx(V['F']+.10,chirp(1500,2100,.09),.2)
    for i,(t,k) in enumerate(((.15,4),(1.0,1),(2.0,5),(2.6,9))):fx(V['F']+t,kal(note(k),.8),.5)
    fx(V['F']+.2,fall(700,260,.7),.16);fx(V['F']+1.0,fall(260,480,.8),.14);fx(V['F']+2.6,bell(note(12)),.30)
    for i in range(3):fx(V['relF']-1.5+i*.4,tick(),.3);fx(V['relF']-1.5+i*.4,kal(note(7+i),.4),.45)
