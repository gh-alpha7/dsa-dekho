from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:196*2**((PENT[k%5]+12*(k//5))/12)     # G major pentatonic
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def bell(f,d=1.8):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-q*t) for r,g,q in((1,.6,2.5),(2.,.4,4),(2.4,.25,5),(3.01,.2,7),(4.5,.12,11)))*np.minimum(1,t*900)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def slideup(d,a,b):t=T(d);n=ss.lfilter(*ss.butter(1,[400/(sr/2),2200/(sr/2)],'band'),rg.standard_normal(len(t)));return (n*.8+.25*np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr))*np.sin(np.pi*t/d)**.7
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;S,R,M,H=C['S'],C['R'],C['M'],C['hits'];E=C['end'];i=0
    while i*3<E:
        mo=S['moon'][0]-1<i*3
        add(mu,i*3,pad([98,82.4,65.4,73.4][i%4],4.),.22);add(mu,i*3,pad([196,164.8,196,220][i%4],4.),.07);i+=1
    # a light pulse, silent just before the big moments and on the Moon
    quiet=[(H['drop'][0]-.85,H['drop'][0]+.5),(H['cyc'][0]-.3,H['cyc'][0]+.8),(S['why'][0]-1.2,S['why'][0]+.3)];t=.55
    while t<S['moon'][0]-.1:
        if not any(a<t<b for a,b in quiet):add(mu,t,kick(.3),.45);add(mu,t+.25,hat(),.12);add(mu,t+.375,hat(),.06)
        t+=.5
    def play(mode,scale,lamps,g):
        ev=[]
        for a,b,p,q in M[mode]:
            if q<=p:continue
            for z,(n,off) in enumerate((('yellow',5),('coral',6),('green',7),('blue',8))):
                for j,l in enumerate(R[n]['lamps']):
                    l*=scale
                    if p<=l<q:ev.append((a+(b-a)*(l-p)/(q-p),off+j-(n=='yellow')*3))
        last=-1
        for t,k in sorted(ev):
            if t-last<.075:continue
            last=t;add(fx,t,kal(note(k)),g)
    play('race',1,1,.42);play('why',1,1,.32);play('moon',(9.81/1.62)**.5,1,.42)
    g=.55;add(fx,0,thud(),.6)
    for j in range(3):add(fx,.05+j*.16,pluck(note(5),.1),.25)
    add(fx,g,clap(),.5);add(fx,g,whoosh(.5),.5)
    for n,k,v in(('green',14,.6),('coral',12,.42),('blue',10,.42),('yellow',3,.6)):add(fx,g+R[n]['t'],bell(note(k)),v)
    add(fx,g+R['yellow']['t'],thud(),.8);add(fx,g+R['yellow']['t']+.18,kal(note(1),1.4),.4);add(fx,g+R['yellow']['t']+.36,kal(note(0)*.94,1.6),.35)
    w=S['why'][0];add(fx,w,slideup(.38,900,250),.5)
    for t in(w+1.45,w+2.75):add(fx,t,whoosh(.3),.4);add(fx,t,thud(),.35)
    add(fx,M['why'][-1][1]-.02,bell(note(14)),.45)
    d=S['set'][0];add(fx,d,slideup(.6,200,700),.6);add(fx,d+.05,thud(),.6)
    five=[5,7,9,10,12]
    for j in range(5):add(fx,d+.92+j*.13,kal(note(five[j])),.45);add(fx,d+.92+j*.13,kick(.15),.35)
    add(fx,d+1.6,pluck(note(9)*2,.4),.35)
    q=S['drop'][0];h=H['drop'][0];add(fx,q,clap(),.4);add(fx,q,slideup(h-q,150,900),.35)
    for j in range(7):add(fx,h-.85*(1-j/7)**1.2-.02,kick(.2),.16+.05*j)
    def chord(t,g):
        add(fx,t,thud(),g*1.7)
        for j,k in enumerate(five):add(fx,t,kal(note(k),2.),g*.5);add(fx,t,bell(note(k)*2,1.4),g*.18)
    chord(h,.6);add(fx,h+.45,whoosh(.6),.35)
    a=S['two'][0];add(fx,a,slideup(.6,800,220),.45);add(fx,a+.3,thud(),.4)
    a=S['duel'][0];add(fx,a,clap(),.4)
    for h in H['cyc']:chord(h,.42)
    for i,b in enumerate(H['cir']):
        for h in b:add(fx,h,kal(note(five[i])*1.06,.6),.34);add(fx,h,kick(.1),.2)
    add(fx,max(b[1] for b in H['cir']),thud(),.6)
    a=S['moon'][0];add(fx,a,thud(),.7);add(fx,a,pad(392,2.5),.12);add(fx,a,pad(587,3.),.08);add(fx,a+.55,whoosh(1.2),.35)
    add(fx,S['back'][0],slideup(.55,250,1000),.5)
