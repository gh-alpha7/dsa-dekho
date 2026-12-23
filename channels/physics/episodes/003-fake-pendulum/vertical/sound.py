from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:130.81*2**((PENT[k%5]+12*(k//5))/12)     # C major pentatonic, three octaves for 15 pendulums
def kal(f,d=1.3):
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.2*t)+.3*np.sin(2*np.pi*2*f*t)*np.exp(-8*t)+.13*np.sin(2*np.pi*5.4*f*t)*np.exp(-34*t))*np.minimum(1,t*300)
def pad(f,d):
    t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    i=0
    while i*3.6<C['end']:add(mu,i*3.6,pad([65.41,55,87.31,98][i%4],4.6),.16);add(mu,i*3.6,pad([130.8,110,130.8,146.8][i%4],4.6),.06);i+=1
    p=lambda i:note(14-i)
    for n in range(15):add(fx,n/15,kal(p(n),.6),.16)
    add(fx,C['rel']-.1,whoosh(.5),.5);add(fx,C['rel'],thud(),.4)
    t0=-1
    for s,k,d,v in C['hits']:
        if d<0 or v-t0<.083:continue      # never more than 12 notes a second
        t0=v;add(fx,v,kal(p(k)),.3+.008*k)
    for b in(C['s']['8.2']+1,C['s']['17']):
        for n in range(5):add(fx,b+n*.16,pluck(p(4-n)*2,.2),.2);add(fx,b+n*.16,thud(),.12)
    a=C['warp'][2][0];add(fx,a-.15,whoosh(.6),.45)
    for n in range(4):add(fx,a+.1+n*.45,kick(.4),.5)
    a=C['warp'][4][0]
    for n in range(4):add(fx,a+n*.5,kick(.4),.45+.1*n)
    e=C['meet'];add(fx,e-.35,whoosh(.7),.45);add(fx,e,thud(),.7)
    for n in(0,5,7,9,10,12,14):add(fx,e+.012*n,kal(note(n),2.4),.24)
    for n in range(3):add(fx,e+.55+n*.09,kal(note(9+n*2),1.),.2)
    for n in range(15):add(fx,C['card']+.2+n*.21,kal(p(n),.9),.36)
    add(fx,C['card'],thud(),.35);add(fx,C['loop'],whoosh(.7),.5)
