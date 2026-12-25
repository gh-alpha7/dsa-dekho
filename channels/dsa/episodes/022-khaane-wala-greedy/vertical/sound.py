from sound_kit import *
def bell(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t))*np.exp(-8*t)*np.minimum(1,t*900)
def tick():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-100*t)
def boing(d=.3):t=T(d);return np.sin(2*np.pi*(260*t+520*t*t))*np.exp(-6*t)*.7
def fall(d=.3):t=T(d);return np.sin(2*np.pi*(900*t-1100*t*t))*np.exp(-6*t)*.6
def shehnai(f,d):                                   # band-baaja reed: nasal, slides into the note, trembles
    t=T(d);p=2*np.pi*np.cumsum(f*(1-.07*np.exp(-28*t)+.008*np.sin(2*np.pi*6*t)))/sr;x=sum(np.sin(k*p)*a for k,a in((1,.5),(2,.7),(3,.55),(4,.35),(5,.2)))
    return x*np.minimum(1,t*50)*np.minimum(1,(d-t)*18)*.3
def dhol():t=T(.3);return np.sin(2*np.pi*(74*t+5*(1-np.exp(-35*t))))*np.exp(-11*t)
def tak():t=T(.1);return (np.sin(2*np.pi*620*t)+.7*np.sin(2*np.pi*1130*t))*np.exp(-55*t)*.7
def snip():a=tak()*.6;o=np.zeros(int(.2*sr));h=hat();o[:len(h)]+=h*.9;k=int(.07*sr);o[k:k+len(h)]+=h*1.2;o[k:k+len(a)]+=a*.5;return o
def gulp():t=T(.2);return np.sin(2*np.pi*(170*t+900*t*t))*np.exp(-9*t)*np.minimum(1,t*80)
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/124;H=lambda t,k,g=.5:add(fx,t,bell(440*2**(k/12)),g)
    k0=q('a2',.38);hush=[(C['a2'][0]-.05,k0),(q('b2',.8),C['b2'][1]),(q('d2',.42),q('d2',.555)),(C['e2'][0]-.05,q('e2',.28))]
    tune=(0,0,4,5,7,7,5,4,1,1,4,1,0,None,0,None);tune2=(7,8,10,8,7,5,4,5,7,5,4,1,0,None,0,None);i=0
    while i*bt/4<E:                 # wedding dhol, shehnai phrase every fourth bar
        t=i*bt/4;s=i%16;bar=i//16
        if not any(a<t<b for a,b in hush):
            if s in(0,3,6,8,11,14):add(mu,t,dhol(),.8 if s in(0,8) else .5)
            if s in(2,4,7,10,12,15):add(mu,t,tak(),.32)
            if s%4==2:add(mu,t,hat(),.12)
            if s%4==0:add(mu,t,pluck(110*2**((0,0,1,0)[bar%4]/12),.3),.45)
            if bar%2==0 and s%2==0:
                n=(tune if bar%4==0 else tune2)[s//2+(8 if bar%8>=4 else 0)]
                if n is not None:add(mu,t,shehnai(440*2**(n/12),bt/2*.95),.14)
        i+=1
    add(fx,0,thud(),1.1);[add(fx,.02+j*.13,shehnai(440*2**(n/12),.16),.5) for j,n in enumerate((0,4,7))];add(fx,q('a1',.58),whoosh(.25),.6);H(q('a1',.58),5,.35)
    add(fx,C['a2'][0]+.12,gulp(),1.);add(fx,k0,thud(),1.4);add(fx,k0,clap(),1.);[H(k0+j*.05,(0,4,7,12,16)[j],.5) for j in range(5)];add(fx,k0+.05,boing(.4),.8)
    add(fx,C['a3'][0]-.1,whoosh(.35),.8);add(fx,C['a3'][0]+.7,thud(),1.2);tb=q('a3',.42)
    for j in range(11):add(fx,tb+.12+j*.12,boing(.12),.3);H(tb+.12+j*.12,(0,1,4,5,7,8,11,12,13,16,17)[j],.28)
    a=C['a4'][0];add(fx,a,whoosh(.4),.7);H(a,12,.4);[(add(fx,a+.35+j*.45,boing(.14),.4),H(a+.35+j*.45,(4,7,0,12,5)[j],.3)) for j in range(5)]
    add(fx,C['b1'][0]-.12,whoosh(.35),.8);u0,u1=q('b1',.12),q('b1',.78)
    for j in range(3):add(fx,u0+(u1-u0)*(.08+j*.407),gulp(),.9);H(u0+(u1-u0)*(.08+j*.407),j*4,.4)
    add(fx,u1,thud(),1.2);add(fx,u1,clap(),.7);H(u1,12,.5);H(u1+.25,7,.4)
    add(fx,C['b2'][0]-.12,whoosh(.35),.8);add(fx,C['b2'][0]+.42,thud(),.9);g0,g1=q('b2',.2),q('b2',.7)
    for w in C['W']:
        if w[0]!='L':add(fx,g0+(w[1]-8)/15*(g1-g0),fall(.22),.45)
    t=q('b2',.81);add(fx,t,thud(),1.2);H(t,1,.5);H(t+.12,-4,.5)
    add(fx,C['b3'][0]-.1,whoosh(.35),.8)
    for j in range(2):add(fx,C['b3'][0]+.5+j*.14,boing(.2),.7)
    for f in(.5,.64):t=q('b3',f);add(fx,t,thud(),1.1);add(fx,t,fall(.35),.9);add(fx,t+.06,fall(.3),.7)
    t=q('b3',.83);add(fx,t,thud(),1.2);H(t,1,.5);H(t+.12,-4,.5)
    add(fx,C['c1'][0]-.12,whoosh(.35),.8);t=q('c1',.18);add(fx,t,clap(),.9);add(fx,t,thud(),.8);f=q('c1',.42)
    for j in range(11):add(fx,f+j*.028,tick(),.7)
    s0,s1=q('c1',.52),q('c1',.92);add(fx,s0,whoosh(s1-s0),.7);H(s1,12,.6);H(s1+.08,16,.5)
    LAND=[C['c2'][0]+.1,C['c4'][0],C['c5'][0],C['c6'][0]];CT=[q('c3',.33),C['c4'][1]+.02,C['c5'][1]+.02,C['c6'][1]+.02]
    for j,(l,c) in enumerate(zip(LAND,CT)):
        add(fx,l+.18,thud(),1.);[H(l+.02+n*.05,(0,4,7,12)[n]+(0,1,5,8)[j],.42) for n in range(4)];add(fx,l+(.75 if j==0 else .3),gulp(),.9);add(fx,c-.05,snip(),1.);add(fx,c+.06,fall(.25),.7)
        if j:add(fx,l-.4,whoosh(.4),.5)
    H(q('c2',.66),12,.5);H(q('c2',.66)+.09,16,.5);b=C['c6'][0]+.5;add(fx,b,boing(.2),1.);add(fx,b,tak(),1.)
    t=C['c7'][0];add(fx,t,thud(),1.);[H(t+j*.06,(0,4,7,12,16,19)[j],.45) for j in range(6)];t=q('c7',.63);add(fx,t,thud(),1.3);add(fx,t,clap(),.9)
    add(fx,C['d1'][0]-.1,whoosh(.35),.8);t=q('d1',.5);add(fx,t,whoosh(.45),.9);H(t+.42,12,.5);H(t+.5,16,.4);H(t+.75,0,.35)
    add(fx,C['d2'][0]-.1,whoosh(.35),.8);[add(fx,C['d2'][0]+.1+j*.09,tak(),.4) for j in range(9)];t=q('d2',.555);add(fx,t,thud(),1.5);add(fx,t,clap(),1.);[add(fx,t+.03+j*.12,shehnai(440*2**(n/12),.17),.6) for j,n in enumerate((0,4,7,12))];H(q('d2',.8),5,.4)
    add(fx,C['d3'][0]-.1,whoosh(.35),.8);[add(fx,C['d3'][0]+.35+j*.06,tick(),.8) for j in range(10)];H(q('d3',.48),7,.4);[H(q('d3',.75)+j*.08,(0,4,7,12)[j],.45) for j in range(4)]
    add(fx,C['e1'][0]-.14,whoosh(.35),.8);[add(fx,C['e1'][0]+j*.12,boing(.12),.4) for j in range(3)]
    t=C['e2'][0];add(fx,t,thud(),1.1);add(fx,t,clap(),.8);t=q('e2',.28);add(fx,t,thud(),1.2);[H(t+j*.05,(0,4,7,12,16)[j],.45) for j in range(5)];add(fx,C['e2'][1]+.03,boing(.35),.8)
    add(fx,C['g1'][0]-.2,whoosh(.35),.8);w=C['g1'][0]+.02
    for j in range(5):add(fx,w+j*.12,boing(.12),.4);H(w+j*.12,(0,4,5,7,12)[j],.4)
    t=C['g2'][0];add(fx,t,thud(),.9);H(t,12,.4);t=C['g2'][1]+.1
    while t<E-.1:add(fx,t,tick(),.5);t+=.3
