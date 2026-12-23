from sound_kit import *
def buzz(d=.25):t=T(d);return ss.lfilter(*ss.butter(2,900/(sr/2)),ss.square(2*np.pi*120*t))*np.exp(-8*t)
def step(k):t=T(.07);return np.sin(2*np.pi*(150+40*(k%2))*t)*np.exp(-45*t)+.35*hat()[:len(t)].sum()*0
def wind(d):t=T(d);return ss.lfilter(*ss.butter(2,[1200/(sr/2),4200/(sr/2)],'band'),rg.standard_normal(len(t)))*(np.sin(2*np.pi*17*t)>0)*np.sin(np.pi*t/d)**.5
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;bt=60/108;i=0;out=q('c4',.8);G=C['go'];hush=(G[2][1],q('c2',.62))
    while i*bt/4<C['end']:                                       # plucked, a little spooky, in D minor; opens up to D major outside
        t=i*bt/4;s=i%16;maj=t>out;root=((146.83,146.83,116.54,110) if not maj else (146.83,196,123.47,220))[(i//16)%4]
        if not hush[0]<t<hush[1]:
            if s in(0,7,10):add(mu,t,kick(.28),.5)
            if s in(4,12):add(mu,t,clap(),.24)
            if s%2==0:add(mu,t,hat(),.1)
            if s in(0,3,6,8,11,14):add(mu,t,pluck(root*2**((0,7,12,3 if not maj else 4,7,10 if not maj else 9)[(0,3,6,8,11,14).index(s)]/12),.24),.34)
        i+=1
    for l in ('a1','b1','b2','c3','d1','d2','g1','g2'):add(fx,max(0,C[l][0]-.1),whoosh(.35),.45);add(fx,C[l][0],thud(),.45)
    for k,t in enumerate(C['lap'][1:]):add(fx,t,thud(),.6);add(fx,t,pluck(440*2**(k*2/12),.3),.45)
    t=C['a3'][0];d=.22
    while t<C['a3'][1]:add(fx,t,pluck(520+1200*(t-C['a3'][0])/3,.06),.2);t+=d;d=max(.05,d*.9)
    add(fx,q('a3',.3),buzz(.4),.3)
    add(fx,q('b2',.55),thud(),.9)
    for j,s in enumerate((0,4,7,12)):add(fx,q('b2',.55)+.05*j,pluck(587*2**(s/12),.5),.28)
    add(fx,q('b3',.1),pluck(880,.2),.4)
    for a,b,i,j in G:
        n=j-i;back=C['P'][j][2]==0
        for k in range(n):add(fx,a+(b-a)*(k+.5)/n,pluck((330 if back else 392)*2**((-k*2 if back else k)/12),.1),.3)
        if back:add(fx,a,wind(b-a),.4)
    add(fx,G[0][1],thud(),.9);add(fx,G[0][1],buzz(.35),.4)
    add(fx,G[2][1]+.03,thud(),.8);add(fx,G[2][1]+.03,pluck(1175,.4),.35);add(fx,G[2][1]+.15,pluck(1175,.4),.35)
    for j in range(5):add(fx,C['c3'][0]+j*.09,pluck(587*2**(j*2/12),.2),.3)
    add(fx,out,thud(),1.)
    for j,s in enumerate((0,4,7,12,16)):add(fx,out+.07*j,pluck(587*2**(s/12),.8),.3)
    a,b=C['d1'][0]+.5,C['d1'][1]
    for k in range(26):add(fx,a+(b-a)*k/26,pluck(440*2**((k%12)/12),.07),.14)
    for k in range(len(C['uses'])):add(fx,C['d2'][0]+k*.045,pluck(660 if k%2 else 784,.06),.16)
    for k in range(7):add(fx,C['g1'][0]+k*.05,pluck(523*2**((0,2,4,7,9,12,14)[k]/12),.12),.24)
    for k in range(7):add(fx,C['g2'][1]-.5+k*.13,hat(),.25)
