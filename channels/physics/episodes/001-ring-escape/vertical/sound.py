from sound_kit import *
PENT=[0,2,4,7,9]
note=lambda k:261.63*2**((PENT[k%5]+12*(k//5))/12)
def kal(f,d=1.1):   # soft kalimba: warm tone, quick bright tine, round attack
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-5*t)+.28*np.sin(2*np.pi*2*f*t)*np.exp(-9*t)+.16*np.sin(2*np.pi*5.4*f*t)*np.exp(-32*t))*np.minimum(1,t*350)
def pad(f,d):
    t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.4),(2,3,.25)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add
    seg=4.2;i=0
    while i*seg*.8<C['end']:
        for r in(1,1.5):add(mu,i*seg*.8,pad([65.41,55,87.31,98][i%4]*r,seg),.13)
        i+=1
    t0=-1
    for t,k,x,y,cap in C['hits']:
        if t-t0<.083:continue      # never more than 12 notes a second
        t0=t;R=C['rings'][k][0]
        add(fx,t,kal(note(round((1-y/R)*2.5)+(3 if k<3 else 2 if k<6 else 1)+(5 if k==0 else 0))),.34 if not cap else .45)
    S=lambda s:s if s<=C['esc'] else C['esc']+(s-C['esc'])/.5
    for j,b in enumerate(C['brk']):
        for n,s in enumerate([0,2,4,5+j%3]):add(fx,b+.045*n,kal(note(s+j//2),1.6),.26)
        add(fx,b,whoosh(.6),.35);add(fx,b,thud(),.38)
    for s in range(25,30):add(fx,s,pluck(1046.5 if s<29 else 1318.5,.09),.2);add(fx,s,thud(),.18)
    e=C['esc']
    for n in range(10):add(fx,e+.1+n*.075,kal(note(5+n),1.8),.24)
    for n in(0,2,4,7):add(fx,e+.95,kal(note(n+3),2.2),.2)
    for n,d in enumerate((0,.25,.55)):add(fx,C['card']+d,kal(note(4+2*n),1.3),.4);add(fx,C['card']+d,thud(),.25)
    for n in range(10):add(fx,C['card']+1+n*.2,kal(note(9-n%5),.6),.13)
    add(fx,C['loop'],whoosh(.5),.45)
