from sound_kit import *
PENT=[0,2,4,7,9]             # G major pentatonic, going down one step per domino: 26 hits = five octaves
note=lambda k:49*2**((PENT[k%5]+12*(k//5))/12)
def mar(f,d=.9):
    t=T(d);lo=f<130          # very low notes get their octaves, so a phone speaker still plays them
    a=np.sin(2*np.pi*f*t)*np.exp(-(3.5 if lo else 6)*t)+.3*np.sin(2*np.pi*3.93*f*t)*np.exp(-24*t)
    if lo:a+=.55*np.sin(4*np.pi*f*t)*np.exp(-4*t)+.3*np.sin(8*np.pi*f*t)*np.exp(-6*t)
    return a*np.minimum(1,t*500)
def pad(f,d):
    t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def rumble(d):
    t=T(d);n=ss.lfilter(*ss.butter(2,[40/(sr/2),240/(sr/2)],'band'),rg.standard_normal(len(t)));return n*3*np.minimum(1,t*60)*np.exp(-3.2*t/d*1.4)
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;H=C['hit'];bal,land,card=C['bal'],C['land'],C['card'];i=0
    while i*3.2<C['end']:
        v=i*3.2;g=.3 if H[-1]-2.5<v<land-.5 else 1
        add(mu,v,pad([49,65.41,73.42,55][i%4],4.4),.17*g);add(mu,v,pad([196,196,146.8,164.8][i%4],4.4),.06*g);i+=1
    add(fx,0.,whoosh(.5),.4);add(fx,H[0],pluck(note(29),.2),.3);add(fx,H[0],hat(),.12)
    for k in range(1,27):
        v=H[k];b=k/26;add(fx,v,mar(note(26-k),.8+1.4*b),.34+.22*b)
        if k>4:add(fx,v,thud(),.1+.45*b)
        if k>15:add(fx,v,rumble(.5+.7*b),.05+.3*(b-.55))
        # between two hits: a soft tick on the beat, and two quiet notes of the domino that is tipping
        if k<26:
            d=H[k+1]-v
            for q,g in((.25,.05),(.5,.09),(.75,.05)):add(mu,v+d*q,hat(),g*2)
            add(fx,v+d*.5,mar(note(26-k+5),.5),.11);add(fx,v+d*.75,mar(note(26-k+7),.4),.07)
    for n,g in((.6,.1),(1.2,.12),(1.75,.15),(2.2,.18)):add(fx,H[-1]+n,kick(.4),g)
    add(fx,land-.75,whoosh(.85),.55);add(fx,land,rumble(1.8),.6);add(fx,land,thud(),1.);add(fx,land,mar(49,2.4),.7)
    for n in(5,7,9,10,12):add(fx,land+.25,mar(note(n+5),2.),.2)
    for n in range(8):add(fx,land+.35+n*.08,mar(note(12+n),1.),.18)
    add(fx,land+1.25,thud(),.3);add(fx,land+1.25,mar(note(15),1.2),.3)
    add(fx,card-.1,whoosh(.9),.4)
    for n,d in enumerate((.25,.8,1.35)):add(fx,card+d,thud(),.3);add(fx,card+d,mar(note(10+2*n),1.4),.36)
    for n in range(5):add(fx,card+1.8+n*.3,mar(note(20-n%3*2),.5),.12)
    add(fx,C['loop'],whoosh(1.1),.6)
    for n in range(13):add(fx,C['loop']+.08*n,mar(note(4+2*n),.4),.15)
