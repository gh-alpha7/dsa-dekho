from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:164.81*2**((PENT[k%5]+12*(k//5))/12)     # E major pentatonic
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def click():t=T(.16);return sum(np.sin(2*np.pi*f*t)*np.exp(-d*t)*g for f,d,g in((3150,45,.5),(4720,60,.35),(6900,90,.25),(1480,55,.3)))
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;S=C['seg'];E=C['end'];c=click();i=0
    while i*3<E:add(mu,i*3,pad([82.4,69.3,110,123.5][i%4],4.),.2);add(mu,i*3,pad([164.8,138.6,164.8,185][i%4],4.),.07);i+=1
    R=[('r1',1),('r2',2),('r3',3),('r3b',3),('r4',4),('r5',3)];h=C['p']/4
    for r,n in R:
        a,b=S[r]
        ks=[k for k in C['K'] if a<=k[0]<b]
        for j,k in enumerate(ks):
            add(fx,k[0],c,.5);add(mu,k[0],kick(.35),.6)
            for q in range(n):add(fx,k[0]+.028*q,kal(note([5,7,9,11][q]+(2 if (j+(r=='r3b'))%2 else 0))),.34)
            for dt in(-h/2,h/2,h):add(mu,k[0]+dt,hat(),.12 if dt!=h else .2)
    for q,s in enumerate(('m2','m3','m4','m5')):add(fx,S[s][0]+.02,whoosh(.4),.35);add(fx,S[s][1]-.07,pluck(note(10+q),.25),.4);add(fx,S[s][1]-.07,c,.15)
    a,b=S['big'];add(fx,a,thud(),.6);t=T(1.);add(fx,a+.1,np.sin(2*np.pi*np.cumsum(70+60*t)/sr)*np.sin(np.pi*t)**.6,.35);add(fx,b-.55,whoosh(.5),.5)
    a,b=S['r6'];ks=[k for k in C['K'] if a<=k[0]<b];h0=ks[0][0]
    for j in range(6):add(fx,h0-1.1*(1-j/6)**1.3,kick(.2),.18+.06*j)
    add(fx,h0,thud(),1.);add(fx,h0,c,.8)
    for q in range(5):add(fx,h0+.06*q,kal(note(14-2*q),1.6),.3)
    last=h0
    for t,x,v in ks[1:]:
        if t-last<.085:continue
        last=t;g=min(1,.3+v/2);add(fx,t,c,.42*g);add(fx,t,kal(note([4,8,6,11][x])*(1.0 if x%2 else 1.03),.5),.26*g)
    a,b=S['ask']
    for w in range(3):
        for q in range(5):add(fx,a+.1+w*.75+q*.13,kal(note(5+q),.6),.3)
    a,b=S['loop'];add(fx,a,whoosh(.6),.45);add(fx,b-.1,pluck(note(10),.2),.3)
