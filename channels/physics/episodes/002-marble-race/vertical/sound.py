from sound_kit import *
PENT=[0,3,5,7,10]            # A minor pentatonic
note=lambda k:220*2**((PENT[k%5]+12*(k//5))/12)
def mar(f,d=.8):   # marimba: round wood bar, 4th harmonic knock
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*3.93*f*t)*np.exp(-26*t)+.1*np.sin(2*np.pi*9.2*f*t)*np.exp(-60*t))*np.minimum(1,t*500)
def pad(f,d):
    t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    slow,fast=C['warp'][2][0],C['warp'][3][0]
    i=0
    while i*3.2<C['end']:
        add(mu,i*3.2,pad([55,87.31,65.41,98][i%4],4.2),.15);add(mu,i*3.2,pad([110,130.8,130.8,146.8][i%4],4.2),.06);i+=1
    # soft pulse that gets denser as the race goes on, silent in the slow finish
    t=2.
    while t<slow:
        add(mu,t,kick(.3),.3);add(mu,t+.2,hat(),.05)
        if t>C['half']:add(mu,t+.1,hat(),.035);add(mu,t+.3,hat(),.035)
        t+=.4
    # every marble has its own note; it climbs an octave for each part of the board
    t0=-1;up=[0,0,1,1,2,2,2]
    for h in C['hits']:
        v=h[7]
        if v-t0<.085 or v>C['card']:continue        # never more than 12 notes a second
        t0=v;sec=sum(h[3]>s[1] for s in C['sec']);g=min(.42,.14+h[4]/2600)
        add(fx,v,mar(note(h[1]+5*up[min(6,sec)]+(2 if h[5]==1 else 0))),g)
        if h[5]==1:add(fx,v,thud(),.16)
        if h[5]==2:add(fx,v,pluck(note(h[1])/2,.12),.14)
    add(fx,C['lead'],mar(note(9),1.4),.3);add(fx,C['lead']+.09,mar(note(11),1.4),.3)
    for n in(0,2,4):add(fx,C['half'],mar(note(n+2),1.6),.26)
    add(fx,slow-.3,whoosh(.6),.45)
    for n in range(4):add(fx,slow+.1+n*.4,kick(.4),.75);add(fx,slow+.23+n*.4,kick(.3),.4)
    w=C['win'];add(fx,w,thud(),.7);add(fx,w,whoosh(.7),.4)
    for n in range(9):add(fx,w+.05+n*.07,mar(note(5+n),1.5),.3)
    for n in(0,2,4,7):add(fx,w+.8,mar(note(n+5),2.),.22)
    for d in(1.7,3.1):add(fx,w+d,thud(),.35);add(fx,w+d,mar(note(7),1.2),.3)
    for n,d in enumerate((0,.25,.45,.65)):add(fx,C['card']+d,mar(note(5+2*n),1.3),.4);add(fx,C['card']+d,thud(),.25)
    for n in range(7):add(fx,C['card']+1.05+n*.22,mar(note(12-n%3*2),.5),.14)
    add(fx,C['loop'],whoosh(.75),.6)
    for n in range(9):add(fx,C['loop']+.06*n,mar(note(5+n),.4),.16)
