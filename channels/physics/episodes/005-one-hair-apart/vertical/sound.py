from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:146.83*2**((PENT[k%5]+12*(k//5))/12)     # D major pentatonic
def mar(f,d=.9):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-5.5*t)+.32*np.sin(2*np.pi*3.93*f*t)*np.exp(-17*t)+.1*np.sin(2*np.pi*9.2*f*t)*np.exp(-40*t))*np.minimum(1,t*400)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def rewind(d):
    t=T(d);f=300*(6**(t/d));n=ss.lfilter(*ss.butter(2,[700/(sr/2),5000/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (.5*n*(np.sin(2*np.pi*26*t)>-.3)+.35*np.sin(2*np.pi*np.cumsum(f)/sr))*np.sin(np.pi*t/d)**.6
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;E=C['end']
    key=lambda x:max(0,min(14,round(7+x*7.5)))          # left = low, right = high
    i=0
    while i*3.2<E:add(mu,i*3.2,pad([73.4,61.7,98,82.4][i%4],4.2),.2);add(mu,i*3.2,pad([146.8,123.5,146.8,164.8][i%4],4.2),.07);i+=1
    # a light pulse that quickens round by round, silent in the freezes
    quiet=[(a-1.,a+.95) for a in C['freeze']]
    for a,b,bt in((0,C['back'][0],.6),(C['start'][1],C['back'][1],.5),(C['start'][2],C['bars'],.4),(C['bars'],C['loop'],.6)):
        t=a
        while t<b-.1:
            if not any(p<t<q for p,q in quiet):add(mu,t,kick(.3),.42);add(mu,t+bt/2,hat(),.1)
            t+=bt
    ev=[(v,x,i,s,0) for v,x,i,s in C['nA']]+[(v,x,i,s,1) for v,x,i,s in C['nB'] if s>=C['R'][i]['split']];last=-1
    for v,x,i,s,b in sorted(ev):
        if v-last<.07 and not b:continue
        last=v;add(fx,v,mar(note(key(x))),.5 if v<C['bars'] else .2)
        if b:add(fx,v,mar(note(key(x))*2,.6),.16)
    for s in C['slow']:add(fx,s,whoosh(.9),.5)
    for k,f in enumerate(C['freeze']):
        for j in range(4):add(fx,f-1.+j*.25,kick(.25),.3+.08*j)
        add(fx,f,thud(),.9)
        for j,n in enumerate((0,4,7,9,12)):add(fx,f+.02*j,mar(note(n)*(1 if k<2 else 1.0),2.),.3)
        add(fx,f+.35,mar(note(14)*1.0,1.2),.22)
    for b in C['back']:add(fx,b,rewind(.6),.55)
    for s in C['start'][1:]:add(fx,s,thud(),.6);add(fx,s+.05,pluck(note(12),.3),.4)
    add(fx,0,thud(),.7);add(fx,0,mar(note(12),1.5),.35);add(fx,.06,mar(note(12)*1.01,1.5),.3)
    for j in range(3):add(fx,C['bars']+.15+j*.28,mar(note(5+3*j),.8),.45);add(fx,C['bars']+.15+j*.28,whoosh(.3),.4)
    add(fx,C['bars']+1.,thud(),.4);add(fx,C['bars']+1.3,mar(note(14),1.4),.4)
    add(fx,C['ask'],thud(),.5)
    for j in range(6):add(fx,C['ask']+.2+j*.4,mar(note(5 if j%2 else 9),.5),.35)
