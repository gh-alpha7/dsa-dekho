from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def santoor(f,d=1.1):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*np.exp(-k*t)*a for r,a,k in((1,.7,4),(1.004,.5,4.4),(2,.35,7),(3.01,.15,11)))*np.minimum(1,t*900)*.5
def sift(d=.6):t=T(d);return ss.lfilter(*ss.butter(2,[2500/(sr/2),9000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**2
def tabla(f=170):t=T(.3);return np.sin(2*np.pi*(f*t+2*(1-np.exp(-30*t))))*np.exp(-13*t)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;F=C['f'];end=C['end'];t=0.;i=0
    while t<end:add(mu,t,string([98,146.83,146.83,73.42][i%4]),.45);t+=1.1;i+=1
    N=[293.66,329.63,369.99,440,493.88,587.33,659.26];seq=[0,2,3,None,4,3,2,None,3,5,4,3,2,1,0,None]
    k=0
    while .55*k<end-1.5:
        x=.3+.55*k;s=seq[k%16];quiet=F['zoom']<x<F['hit'] or F['dark']<x<F['bump']
        if s is not None and not quiet:add(mu,x,santoor(N[s]),.24)
        if k%4==0 and not quiet:add(mu,x,tabla(150),.22)
        if k%4==2 and not quiet:add(mu,x,tabla(230),.13)
        k+=1
    x=0.
    while x<F['fall']:add(fx,x,pluck(520+60*(int(x/.25)%2),.09),.16);x+=.25
    t=T(.5);add(fx,F['fall'],np.sin(2*np.pi*(900*t-700*t*t))*np.exp(-3*t),.16);add(fx,F['fall']+.42,thud(),.7);add(fx,F['fall']+.85,thud(),.3)
    add(fx,C['a2'][0]-.05,whoosh(.7),.3);add(fx,C['a2'][0]+.75,pluck(392,.2),.3)
    for j,k in enumerate(('p1','p2','p3')):add(fx,F[k],pluck([440,554,740][j],.25),.4)
    add(fx,F['toss'],sift(.7),.35);add(fx,F['open'],sift(1.2),.25);add(fx,F['raaz'],bell(587.33),.3);add(fx,F['raaz'],thud(),.4)
    add(fx,C['b2'][0]-.1,sift(1.4),.28);add(fx,C['b2'][0]+.1,bell(220,2.5),.22)
    for j in range(3):add(fx,F['bird']+j*.09,pluck(988+140*j,.1),.26)
    add(fx,F['aim'],bell(440,1.6),.2);add(fx,F['ask'],bell(329.63,2),.26)
    for j,k in enumerate(('s1','s2','s3','s4')):add(fx,F[k],santoor(N[j+2]*1.0,.9),.42);add(fx,F[k],sift(.3),.16)
    add(fx,F['hat'],thud(),.7);add(fx,F['hat']+.15,sift(.8),.2)
    for j in range(6):add(fx,C['b4'][0]-.05+j*.09,pluck(494*2**(j*2/12),.12),.2)
    add(fx,C['c1'][0]-.1,bell(293.66,3),.3);add(fx,F['noTree'],whoosh(1.),.5);add(fx,F['noTree'],sift(1.),.25);add(fx,F['noGuru'],whoosh(.8),.45)
    b=F['zoom']+.2
    while b<F['hit']-.15:add(fx,b,kick(.3),.42);add(fx,b+.17,kick(.25),.26);b+=.8       # heartbeat
    add(fx,F['shoot'],pluck(180,.4),.5);add(fx,F['shoot'],whoosh(max(.3,F['hit']-F['shoot'])),.7)
    add(fx,F['hit'],thud(),1.);add(fx,F['hit'],clap(),.4)
    for j,f in enumerate((293.66,440,587.33,739.99,880)):add(fx,F['hit']+j*.1,bell(f,2.4),.26)
    add(fx,C['d1'][0]-.05,thud(),.7);add(fx,F['eye'],pluck(784,.3),.4)
    add(fx,C['d2'][0]-.05,sift(.6),.2);add(fx,F['kai'],pluck(440,.3),.3)
    for j in range(3):add(fx,F['kai']+.15+j*.2,pluck(554+60*j,.12),.25)
    add(fx,F['vyas'],bell(440,2.6),.3);add(fx,F['sir2'],bell(587.33,2.6),.36);add(fx,C['e1'][0]-.2,whoosh(.6),.3)
    x=C['e1'][0]
    while x<F['bump']-.1:add(fx,x,pluck(520+60*(int((x-C['e1'][0])/.36)%2),.09),.15);x+=.36
    add(fx,F['bump'],thud(),.5);add(fx,F['bump'],whoosh(.6),.3);add(fx,F['bump']+.8,pluck(659,.3),.4)
    for j,f in enumerate((293.66,369.99,440,587.33)):add(fx,F['bump']+.8+j*.12,bell(f,2.2),.2)
