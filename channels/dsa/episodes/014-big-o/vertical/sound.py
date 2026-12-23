from sound_kit import *
def bass(f,d=.3):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)
def key(f,d=.35):t=T(d);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*3*f*t)*np.exp(-20*t))*np.exp(-9*t)*np.minimum(1,t*800)
def tick(f=1900):t=T(.05);return np.sin(2*np.pi*f*t)*np.exp(-100*t)
def rise(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*(t/d)**.6*np.minimum(1,(d-t)*30)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/112;i=0
    mel=(0,None,7,None,12,None,7,10,None,7,None,5,3,None,5,None)
    while i*bt/4<E:
        t=i*bt/4;s=i%16;r=(196,155.6,174.6,146.8)[(i//16)%4]
        if s in(0,8,10):add(mu,t,kick(.25),.5)
        if s in(4,12):add(mu,t,clap(),.24)
        if s%2==0:add(mu,t,hat(),.09)
        if s in(0,3,6,11):add(mu,t,bass(r/2),.42)
        if mel[s] is not None:add(mu,t,key(r*2*2**((mel[s]%12)/12)),.12)
        i+=1
    K=lambda t,k,g=.5:add(fx,t,key(392*2**(k/12)),g)
    add(fx,.06,thud(),1.1);add(fx,.06,clap(),.5)
    for j in range(16):add(fx,.5+j*(q('a1',.88)-.5)/16,tick(1300+60*j),.35)
    add(fx,.5,rise(120,360,q('a1',.88)-.5),.16)
    add(fx,q('a1',.9),thud(),.9);K(q('a1',.9),0);K(q('a1',.9)+.08,-5)
    add(fx,C['a2'][0]-.06,whoosh(.35),.7)
    for j,k in enumerate((0,4,7,12)):K(q('a2',.22)+j*.06,k,.6)
    add(fx,q('a2',.45),tick(),.5)
    add(fx,C['b1'][0]-.1,whoosh(.45),.6);add(fx,q('b1',.6),thud(),.7)
    # Raju: 100 steps, faster and faster; at most 14 clicks a second
    a=C['b2'][0]+.29;b=C['b2'][1]-.05;last=-1
    for n in range(100):
        t=a+(b-a)*(n/100)**(1/1.7)
        if t-last>.07:add(fx,t,tick(900+8*n),.38);last=t
    add(fx,b,thud(),.8)
    a=C['b3'][0]+.22;b=q('b3',.72)
    for n in range(10):
        t=a+(b-a)*n/10;add(fx,t,tick(),.5)
        if n==0 or C['P'][n]!=C['P'][n-1]:K(t,(0,4,7,12,16)[min(4,len(set(C['P'][:n+1]))-1)],.7)
    for j,k in enumerate((12,16,19)):K(b+j*.07,k,.5)
    add(fx,C['c1'][0]-.1,whoosh(.35),.5)
    for j in range(10):add(fx,q('c1',.12)+j*.07,tick(1500+50*j),.35);add(fx,q('c1',.4)+j*(q('c1',.62)-q('c1',.4))/10,tick(700+40*j),.45)
    add(fx,q('c1',.64),clap(),.6);K(q('c1',.64),7)
    add(fx,q('c2',.3),rise(400,900,.6),.18);K(q('c2',.3)+.3,7,.6)
    add(fx,q('c2',.6),rise(90,420,.6),.4);add(fx,q('c2',.76),whoosh(.6),.8);add(fx,q('c2',.76)+.35,thud(),1.1)
    add(fx,C['c3'][0]-.05,whoosh(.3),.4)
    for j,k in enumerate((0,4,7,12)):K(q('c3',.35)+j*.05,k,.55)
    add(fx,q('c3',.6),thud(),1.2);add(fx,q('c3',.6),rise(80,240,.8),.35)
    for j in range(10):add(fx,q('c3',.6)+.2+j*.07,tick(1000),.35)
    add(fx,C['d1'][0]-.12,whoosh(.4),.6);add(fx,q('d1',.12),rise(150,900,q('d1',.93)-q('d1',.12)),.16)
    add(fx,C['d2'][0]-.06,clap(),.4);K(q('d2',.12),7,.7);add(fx,q('d2',.55),thud(),.9);K(q('d2',.55),0,.7)
    add(fx,C['g1'][0]-.1,whoosh(.4),.6);add(fx,q('g1',.27),thud(),.6);K(q('g1',.7),7,.7);add(fx,C['g2'][0],thud(),.9);K(C['g2'][0],12,.6)
    for j in range(5):add(fx,C['g2'][1]+j*.15,tick(),.35)
