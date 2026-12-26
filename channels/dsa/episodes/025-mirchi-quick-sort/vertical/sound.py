from sound_kit import *
def reed(f,d=.3):t=T(d);return np.tanh(2.2*(np.sin(2*np.pi*f*t+.25*np.sin(2*np.pi*5.5*t))+.45*np.sin(4*np.pi*f*t)+.3*np.sin(6*np.pi*f*t)))*np.minimum(1,t*70)*np.minimum(1,(d-t)*18)*.45   # shehnai-like
def dhol(f=95,d=.3):t=T(d);return np.tanh(2*np.sin(2*np.pi*(f*t+9*(1-np.exp(-22*t)))))*np.exp(-11*t)
def tak():t=T(.08);return ss.lfilter(*ss.butter(2,[1500/(sr/2),6000/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-55*t)*1.5
def bell(f,d=.5):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-9*t))*np.exp(-7*t)*np.minimum(1,t*800)
def fire(d=.5):t=T(d);n=rg.standard_normal(len(t));o=ss.lfilter(*ss.butter(2,[180/(sr/2),1700/(sr/2)],'band'),n);return o*np.exp(-5*t)*np.minimum(1,t*60)*1.8*(1+.5*np.sin(2*np.pi*31*t))
def kettle(d=.6):t=T(d);return np.sin(2*np.pi*(1500*t+700*t*t)+2*np.sin(2*np.pi*27*t))*np.sin(np.pi*t/d)*.35
def crunch():
    o=np.zeros(int(.16*sr))
    for k in range(5):a=tak();i=int(k*.022*sr);o[i:i+len(a)]+=a[:len(o)-i]*(1-.15*k)
    return o
def pour(d=1.8):t=T(d);n=rg.standard_normal(len(t));o=ss.lfilter(*ss.butter(2,[500/(sr/2),2200/(sr/2)],'band'),n);return o*(.6+.4*np.sin(2*np.pi*(9*t+3*t*t)))*np.sin(np.pi*t/d)**.5*.7
def hop(a=300):t=T(.2);return np.sin(2*np.pi*(a*t+900*t*t))*np.exp(-10*t)*.8
def fall(d=.45):t=T(d);return np.sin(2*np.pi*(800*t-760*t*t))*np.exp(-3.5*t)*.6
def click():t=T(.12);return tak()[:int(.08*sr)] if False else np.sin(2*np.pi*1900*t)*np.exp(-60*t)+np.pad(tak(),(0,len(t)-len(tak())))
def motor(d):t=T(d);return np.tanh(2*ss.sawtooth(2*np.pi*(95*t+60*np.minimum(t,.4)**2+3*np.sin(2*np.pi*7*t)/7)))*np.minimum(1,t*14)*np.minimum(1,(d-t)*14)*.3
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;E=C['end'];bt=60/124;H=lambda t,k,g=.35:add(fx,t,bell(523.25*2**(k/12)),g)
    hush=[(q('c4',.6)-.05,q('c4',.68)),(C['f2'][0]-.12,C['g1'][0]-.2)]
    sc=(0,1,4,5,7,8,11,12);tune=(0,None,2,1,0,None,4,None,5,4,2,None,1,2,0,None,4,None,5,6,7,None,6,5,4,2,1,2,0,None,None,None);i=0
    while i*bt/2<E:
        t=i*bt/2;s=i%8;bar=i//8;low=C['d2'][0]-.05<t<C['d3'][1]
        if not any(a<t<b for a,b in hush):
            if s in(0,3,6):add(mu,t,dhol(92 if s else 80),.75)
            if s in(2,4,5,7):add(mu,t,tak(),.3)
            if s%2:add(mu,t,hat(),.2)
            n=tune[i%32]
            if n is not None and (bar%4>1 or low or t>C['f1'][0]):add(mu,t,reed(293.66*2**(sc[n]/12),.22),.2)
            if s in(0,4):add(mu,t,pluck(73.4*2**((0,0,5,1)[bar%4]/12),.4),.55)
        i+=1
    add(fx,0,fire(.9),1.);add(fx,.05,kettle(),.7);t=q('a1',.45);add(fx,t,fire(.7),1.);add(fx,t,thud(),.9)
    add(fx,C['a2'][0]-.08,whoosh(.3),.8);add(fx,C['a2'][0]+.2,pour(2.),.6);add(fx,q('a2',.62),thud(),.8)
    for k in('b1','b2','c1','d3','e1','e3','e4','f1','g1'):add(fx,C[k][0]-.2,whoosh(.38),.8);add(fx,C[k][0]-.14,fire(.3),.35)
    for k in range(7):add(fx,C['b1'][0]+.36+k*.07,thud(),.45);H(C['b1'][0]+.36+k*.07,sc[k],.16)
    add(fx,q('b1',.4),reed(293.66,.5),.3)
    for f in(.14,.32):add(fx,q('b2',f)+.2,crunch(),.9)
    t=q('b2',.66);add(fx,t,fire(.6),1.);add(fx,t,thud(),.9);H(t,12)
    a0=C['b3'][0]+.13;a1=q('b3',.74)
    for k in range(21):t=a0+(a1-a0)*((k+1)/21)**(1/1.15);add(fx,t,pluck(196*2**(k/12),.12),.32)
    add(fx,a1,fire(.9),1.2);add(fx,a1,thud(),1.4);add(fx,a1+.02,kettle(.7),.8)
    add(fx,q('c1',.42),whoosh(.3),.7);t=q('c1',.66);add(fx,t,thud(),1.2);[H(t+j*.06,(0,4,7,12)[j],.4) for j in range(4)]
    for j,f in enumerate((.2,.32,.44,.6,.74,.88)):t=q('c2',f);add(fx,t,hop(260+j*30),.6);add(fx,t+.16,fire(.25),.6);add(fx,t+.3,tak(),.7);H(t+.28,sc[j],.26)
    add(fx,C['c3'][0]+.3,thud(),1.2);t=q('c3',.3);add(fx,t,click(),1.2);H(t+.03,12);H(t+.1,19)
    t=q('c3',.5);add(fx,t,reed(150,.35),.4);add(fx,t+.4,reed(165,.4),.4);add(fx,C['c4'][0]-.08,hop(500),.8)
    for j in range(6):add(fx,C['c4'][0]+j*.06,thud(),.5)
    for j in range(9):H(C['c4'][0]+.25+j*.09,12+j,.14)
    t=q('c4',.62);add(fx,t,thud(),1.2);[add(fx,t+j*.05,fire(.2),.4) for j in range(9)]
    t=q('d1',.08);[H(t+j*.07,(0,4,7,12)[j],.4) for j in range(4)]
    for j,x in enumerate((.3,.42,.55,.67)):add(fx,t+x,fire(.2),.6);add(fx,t+x,hop(300+j*40),.4)
    t=q('d1',.7)
    for j in range(4):add(fx,t+j*.05,click(),.7);H(t+j*.05,12+(0,4,7,12)[j],.25)
    add(fx,C['d2'][0]+.12,whoosh(.25),.9);t=q('d2',.45);add(fx,t,thud(),1.5);add(fx,t,clap(),.9);[H(t+j*.05,(0,4,7,12,16)[j],.4) for j in range(5)]
    add(fx,C['d3'][0]+.02,thud(),1.);[H(C['d3'][0]+j*.06,sc[j],.2) for j in range(7)];t=q('d3',.56);add(fx,t,thud(),1.1);H(t,12)
    t=q('e1',.42);add(fx,t,fall(.35),.7);add(fx,t+.3,thud(),1.1);H(t+.32,-5)
    t=q('e2',.24);[add(fx,t+j*.05,hop(260+j*25),.45) for j in range(6)]
    a,b=q('e2',.5),q('e2',.76)
    for k in range(6):t=a+.05+k*(b-a-.1)/6;add(fx,t,fire(.25),.7);add(fx,t,pluck(196*2**(k*2/12),.15),.5)
    add(fx,b,fire(.9),1.1);add(fx,b,thud(),1.4);add(fx,b+.05,fall(.5),.6)
    for k in range(7):H(q('e3',.12)+k*.05,sc[k],.26)
    a,b=q('e3',.44),q('e3',.8)
    for k in range(6):t=a+k*(b-a)/6;add(fx,t,click(),.7);add(fx,t,fire(.2),.5);add(fx,t,pluck(392*2**(-k/12),.15),.5)
    add(fx,q('e3',.72),thud(),1.4)
    for j in range(7):add(fx,C['e4'][0]+j*.085,tak(),.5)
    add(fx,q('e4',.3),whoosh(.35),.7);t=q('e4',.72);add(fx,t,thud(),1.2);[H(t+j*.06,(0,4,7,12,16)[j],.42) for j in range(5)]
    t=C['f1'][0]-.15
    while t<q('f1',.33):add(fx,t,clap(),.6);t+=np.pi/11
    t=q('f1',.33);add(fx,t+.15,thud(),1.2)
    for i in range(7):add(fx,t+.22+i*.1,fall(.3),.35);add(fx,t+.52+i*.1,tak(),.8)
    t=q('f1',.72);add(fx,t,click(),1.);add(fx,t,motor(C['f2'][0]-.06-t),.9)
    t=C['f2'][0]-.04;add(fx,t,thud(),1.5);add(fx,t+.22,thud(),1.1);add(fx,C['f2'][1]+.05,reed(196,.22),.5);add(fx,C['f2'][1]+.3,reed(147,.32),.5)
    for k in range(7):H(C['g1'][0]+k*.05,sc[k],.24)
    add(fx,C['g2'][0]-.05,thud(),1.);H(C['g2'][0],12);H(C['g2'][0]+.1,19)
    for k in range(9):add(fx,C['g2'][1]+.05+k*.2,tak(),.35)
    k=np.zeros(m.N)                                    # words first: while somebody talks, effects and music step back
    for id,x in C.items():
        if isinstance(x,list) and len(x)==2 and isinstance(x[0],float):k[max(0,int((x[0]-.05)*sr)):int((x[1]+.03)*sr)]=1
    k=ss.sosfiltfilt(ss.butter(1,7/(sr/2),output='sos'),k).clip(0,1);m.fx*=1-.62*k;m.mu*=1-.45*k
