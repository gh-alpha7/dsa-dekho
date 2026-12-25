from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def boing(d=.3):t=T(d);return np.sin(2*np.pi*(260*t+520*t*t))*np.exp(-6*t)*.7
def stretch(d=.4):t=T(d);return np.sin(2*np.pi*(150*t+330*t*t/d)+3*np.sin(2*np.pi*17*t))*np.sin(np.pi*t/d)**.6*.55          # rubber arm
def grab():a=clap()[:int(.12*sr)];o=np.zeros(int(.3*sr));o[:len(a)]=a;b=boing(.28);o[:len(b)]+=b*.7;return o
def groan(d=.8,f=92):t=T(d);p=2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*t/d)))/sr;x=sum(np.sin(k*p)/k for k in range(1,9))*(1+.4*np.sin(2*np.pi*23*t));return ss.lfilter(*ss.butter(2,[260/(sr/2),1100/(sr/2)],'band'),x)*np.sin(np.pi*t/d)*.8
def ghost(f,d):t=T(d);return np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*5.5*t))*np.sin(np.pi*t/d)*.5                                    # theremin
def knock():t=T(.12);return (np.sin(2*np.pi*430*t)+.6*np.sin(2*np.pi*910*t))*np.exp(-42*t)
def fall(d=.3):t=T(d);return np.sin(2*np.pi*(900*t-1100*t*t))*np.exp(-6*t)*.6
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/118;H=lambda t,k,g=.5:add(fx,t,bell(440*2**(k/12)),g)
    hush=[(C['c2'][0]-.05,C['c2'][1]),(q('d1',.12),q('d1',.42)),(C['c3'][0],q('c3',.17))]
    bass=(0,0,3,0,-4,-4,-2,-5);tune=(0,3,7,8,7,3,2,-1,0,3,7,12,11,8,7,2);i=0
    while i*bt/4<E:                 # sneaky minor groove
        t=i*bt/4;s=i%16
        if not any(a<t<b for a,b in hush):
            if s in(0,7,10):add(mu,t,kick(),.8)
            if s in(4,12):add(mu,t,clap(),.45)
            if s%2==0:add(mu,t,hat(),.1)
            if s%4==0 or s==14:add(mu,t,pluck(110*2**(bass[(i//8)%8]/12),.35),.5)
            if s%2==0:add(mu,t,pluck(440*2**(tune[(i//2)%16]/12),.16),.16)
            if s==0 and (i//16)%2==0:add(mu,t,ghost(880*2**(tune[(i//8)%16]/12),bt*3),.1)
        i+=1
    add(fx,0,thud(),1.2);add(fx,.02,groan(.9),1.);add(fx,.15,stretch(.5),.8);add(fx,.62,thud(),.7);a=q('a1',.42)
    for k in range(7):add(fx,a+.04+k*.05,boing(.16),.35);H(a+.04+k*.05,(0,3,7,12,15,19,24)[k],.2)
    add(fx,C['a2'][0]-.14,whoosh(.7),1.);H(q('a2',.42),12,.5);add(fx,q('a2',.42),thud(),.7)
    add(fx,C['a3'][0]-.12,whoosh(.4),1.);add(fx,q('a3',.3),thud(),.7);H(q('a3',.3),7,.5);a=q('a3',.72);add(fx,a,whoosh(.3),.9);add(fx,a+.2,thud(),1.);add(fx,a+.2,clap(),.7)
    a=C['b1'][0]
    for k in range(4):add(fx,a+.05+k*.2,boing(.14),.35)
    add(fx,q('b1',.24),stretch(.45),.9);add(fx,q('b1',.52),groan(.7,80),.7);a=q('b1',.62);add(fx,a-.05,whoosh(.35),.7)
    for k in range(7):H(a+.05+k*.05,(0,2,3,5,7,8,12)[k],.25)
    H(q('b1',.84),19,.5)
    CT=[q('b2',.34),q('b4',.44),q('b4',.89),q('c1',.875),q('c1',.945),q('c2',.72),q('c3',.97)];LT=[C['b2'][0]+.06,q('b4',.26),q('b4',.72),q('c1',.8),q('c1',.885),C['c2'][0]-.02,q('c3',.86)]
    for k,(l,t) in enumerate(zip(LT,CT)):add(fx,l,stretch(max(.18,t-l)),.75);add(fx,t,grab(),1.);add(fx,t,thud(),1.);add(fx,t+.06,groan(.4,100+k*9),.55)
    a=q('b3',.38)
    for k in range(6):add(fx,a+k*.05,tick(),.9);H(a+k*.05,12-2*k,.25)
    for t in(CT[1]+.12,CT[2]+.12):
        for k in range(3):H(t+k*.05,7-2*k,.25)
    a=C['c1'][0]-.12;add(fx,a,whoosh(.35),.8)
    for k in range(5):add(fx,a+.2+k*.2,boing(.12),.4)
    add(fx,q('c1',.26),thud(),.8)
    for k,f in enumerate((.47,.52,.57)):t=q('c1',f);add(fx,t,fall(),.7);add(fx,t,thud(),.8);add(fx,t+.03,groan(.35,95+k*12),.5)
    add(fx,q('c1',.61),whoosh(.3),.8)
    for k,t in enumerate((q('c1',.79),CT[3],CT[4])):add(fx,t,fall(),.6);H(t,7-k*4,.5)
    a=C['c3'][0]-.15;add(fx,a,whoosh(.4),.8);H(q('c3',.26),3,.4);t=q('c3',.6);add(fx,t,thud(),1.1);add(fx,t,clap(),.8)
    for k in range(5):H(t+k*.07,(0,4,7,12,16)[k],.5)
    a=C['d1'][0]-.12;add(fx,a,whoosh(.35),.8);op=q('d1',.42)
    for k in range(3):add(fx,op-.36+.09+k*.12,knock(),1.6)
    add(fx,op,ghost(520,.9),.7);add(fx,op,thud(),1.)
    for k in range(3):H(op+.25+k*.16,(3,1,-2)[k],.4)
    f=q('e1',.27);add(fx,C['e1'][0]-.14,whoosh(.35),.7)
    for k in range(5):H(C['e1'][0]+k*.06,(0,3,7,12,15)[k],.35)
    add(fx,f,whoosh(.5),1.)
    for k in range(7):H(f+.3+k*.05,(0,2,3,5,7,8,12)[k],.35)
    add(fx,f+.55,thud(),1.);add(fx,q('e1',.6),stretch(.5),.6);t=q('e1',.77);add(fx,t,thud(),1.1);add(fx,t,clap(),.8);H(t,12,.5)
    t=C['e2'][0];add(fx,t-.1,whoosh(.25),.7);add(fx,t+.1,thud(),1.4);add(fx,t+.1,clap(),1.);H(t+.1,12,.6);H(t+.18,19,.5)
    a=C['e3'][0]-.12;add(fx,a,whoosh(.5),.9)
    for k in range(7):add(fx,a+.6+k*.04,tick(),.7)
    H(q('e3',.2),7,.5);t=q('e3',.37);add(fx,t,thud(),.8);H(t,3,.5);t=q('e3',.67);add(fx,t,stretch(.45),.9);add(fx,t+.42,thud(),1.1);H(t+.42,12,.5);H(t+.5,15,.45);H(q('e3',.8),7,.35)
    a=C['g1'][0]-.16;add(fx,a,whoosh(.4),.8);add(fx,q('g1',.18),groan(.4),.7)
    for k in range(5):t=q('g1',.45)+k*.2+.12;add(fx,t,thud(),.6);H(t,(0,3,7,8,12)[k],.45)
    t=C['g2'][0];add(fx,t,thud(),1.);H(t,12,.5);t+=.45
    while t<E-.1:add(fx,t,tick(),.5);t+=.3
