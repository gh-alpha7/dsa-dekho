from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:174.61*2**((PENT[k%5]+12*(k//5))/12)     # F major pentatonic
def kal(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-26*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-60*t))*np.minimum(1,t*700)
def box(f,d=1.):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.35*np.sin(2*np.pi*3*f*t)*np.exp(-9*t)+.12*np.sin(2*np.pi*6.1*f*t)*np.exp(-24*t))*np.minimum(1,t*900)
def bell(f,d=1.6):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-e*t) for r,g,e in((1,1,2.6),(2,.4,4),(3.01,.18,7),(4.2,.08,11)))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.2)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def gulp():t=T(.26);f=190+330*(t/.26)**2;return np.sin(2*np.pi*np.cumsum(f)/sr)*np.sin(np.pi*t/.26)**.7
def tick():t=T(.03);return np.sin(2*np.pi*1900*t)*np.exp(-160*t)
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t%E,a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    # music-box waltz; silent for the last berry
    n=round(E/.27/12)*12;b=E/n;ch=[0,3,1,2]
    for k in range(n):
        t=k*b
        if V['near']-.05<t<V['go'] or V['last']-.1<t<V['fed']:continue
        h=ch[(k//6)%4]
        if k%3==0:mu(t,pluck(note(h)/2,.4),.42);mu(t,kick(.26),.30)
        else:mu(t,box(note(h+5+(k%3)+(k//6)%2),.7),.15);mu(t,hat(),.05)
        if k%12==0:mu(t,pad(note(h)/2,b*12.4),.14)
    # lights: real hits, thinned out
    last=-1;w=(V['near0'],V['near']+.05)
    for t,r,c,v,i in sorted(C['hits']):
        if t<0 or t>E-.9 or V['freeze']-.05<t<V['go'] or t>=V['last']-.05 or t-last<.09 or v<2:continue
        last=t;fx(t,kal(note(16-int(r)+(int(c)%2)),.45),(.10 if w[0]<t<w[1] else .20)*min(1.3,v/3))
    # beaks near the start and the near miss
    for e in C['eat'][:5]:
        for t in e:
            if t<V['out']+.5:fx(t,gulp(),.16)
    for j,t in enumerate(C['nlefts']):
        if t>V['near0']-.1:fx(t,kal(note(6+j),.7),.55)
    fx(C['nright'],kal(note(8),.6),.5);fx(C['nright']+.16,kal(note(5),.7),.5);fx(C['nright']+.36,kal(note(2),.9),.5)
    for t in(V['out']-.05,V['near0'],V['freeze']-.05,V['last']+.05,V['ask']-.6):fx(t,whoosh(.45),.26)
    # the ways
    mu(V['freeze']+.1,pad(note(0),2.),.34);mu(V['many'],pad(note(2),2.4),.38)
    for j in range(12):fx(V['freeze']+.35+1.0*(j+.5)/13.2,kal(note(10),.3),.26)
    fx(V['freeze']+1.35,bell(note(10)),.32)
    for j in range(30):t=V['many']+.3+1.2*(j/29)**.55;fx(t,tick(),.20);fx(t,kal(note(5+j//3),.25),.12)
    fx(V['many']+1.5,bell(note(12)),.34);fx(V['many']+1.5,bell(note(9)),.22)
    # the last berry: only its own hits, one step higher for every left
    for t,r,c,v,i in C['hits']:
        if i==199 and v>2:fx(t,tick(),.35)
    for j,t in enumerate(C['lefts']):fx(t,kal(note(4+j),.9),.62);fx(t,box(note(9+j),.9),.10+.01*j)
    mu(V['last']+.2,pad(note(0)/2,V['fed']-V['last']-.4),.30)
    a=T(1.1);fx(C['lefts'][11]+.12,np.sin(2*np.pi*np.cumsum(note(15)*2**(-1.1*(a/1.1)))/sr)*np.sin(np.pi*a/1.1)**.8,.10)
    fx(V['fed'],gulp(),.75)
    for j,k in enumerate((5,7,9,10,12,15)):fx(V['fed']+.16+j*.07,bell(note(k)),.26)
    fx(V['fed']+.16,kick(.3),.5);fx(V['fed']+.16,clap(),.22)
    for j in range(13):fx(V['ask']-.4+j*.045,kal(note(4+j),.3),.16)
    for j in range(13):fx(V['ask']+.55+j*.16,kal(note(3+min(j,12-j)),.4),.26)
    fx(V['W']-.05,whoosh(.9),.6);fx(V['W']+.35,thud(),.35)
