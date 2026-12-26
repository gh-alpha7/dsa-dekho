from sound_kit import *
SC=[0,2,4,7,9]
note=lambda k:196.*2**((SC[k%5]+12*(k//5))/12)      # G major pentatonic
def mar(f,d=.4):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-11*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-38*t)+.08*np.sin(2*np.pi*9.2*f*t)*np.exp(-90*t))*np.minimum(1,t*900)
def kal(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-7*t)+.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-26*t))*np.minimum(1,t*700)
def bell(f,d=1.5):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-e*t) for r,g,e in((1,1,2.6),(2,.4,4),(3.01,.18,7)))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.2)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def slide(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*t/d)**.7
def gulp():
    a=slide(520,170,.13);b=slide(210,430,.10);o=np.zeros(int(.32*sr));o[:len(a)]+=a;i=int(.15*sr);o[i:i+len(b)]+=.8*b;return o
def tick(f=1500):t=T(.05);return np.sin(2*np.pi*f*t)*np.exp(-100*t)
def hoot(f):t=T(.36);return (np.sin(2*np.pi*(f*t+.012*np.sin(2*np.pi*6*t)))+.2*np.sin(4*np.pi*f*t))*np.sin(np.pi*t/.36)**.6
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t%E,a,g);mu=lambda t,a,g:m.add(m.mu,max(0,t),a,g)
    # fairground tune, um-pa on top of a soft kick; silent while the donut is frozen, backwards after the ride turns round
    n=round(E/.23/16)*16;b=E/n;bass=[0,3,1,2];tune=[10,12,11,9, 10,7,8,9, 11,12,13,12, 10,9,8,7]
    for k in range(n):
        t=k*b
        if V['r3']-.03<t<V['go3']-.05:continue
        back_=t>V['F']+.9;h=bass[(k//8)%4];hold=V['r5']<t<V['h5']
        if back_:h=bass[3-(k//8)%4]
        if k%4==0:mu(t,mar(note(h)/2,.5),.55);mu(t,kick(.26),.34)
        if k%4==2:mu(t,mar(note(h+3),.25),.20);mu(t,mar(note(h+5),.25),.17);mu(t,hat(),.10)
        if k%2==0 and not hold:mu(t,mar(note(tune[15-(k//2)%16] if back_ else tune[(k//2)%16]),.35),.27)
        if k%2:mu(t,hat(),.035)
        if k%16==0:mu(t,pad(note(h)/2,b*16.4),.13)
    # throws: a whoosh and notes that bend with the donut. (start, end, notes)
    for a,e,N in((V['r1'],V['h1'],(7,8,10,11,13)),(V['r2'],V['h2'],(7,8,10,11,13)),(V['go3'],V['h3'],(7,8,9,10,11,12,13)),(V['r4'],V['h4'],(7,6,7,9,11,13)),(V['r5'],V['h5'],(7,9,11,13,14,15,15,14,13,11,9,7)),(V['r6'],V['iris']+.1,(13,11))):
        fx(a-.12,whoosh(.42),.55);fx(a-.3,slide(300,520,.2),.10)
        for i,k in enumerate(N):fx(a+(e-a)*i/len(N),kal(note(k),.5),.40)
    for i,h in enumerate((V['h1'],V['h2'],V['h3'],V['h4'],V['h5'])):
        fx(h,gulp(),.95);fx(h,thud(),.32);fx(h+.05,bell(note(12)),.34)
        if i>2:
            for j,k in enumerate((10,12,14,15)):fx(h+.2+j*.1,kal(note(k)),.40)
    # sad hippo, angry frog, owl
    fx(V['h2']+.25,slide(420,250,.5),.13);fx(V['h1']+.12,slide(400,300,.3),.10)
    fx(V['bub']+.1,slide(260,520,.16),.30);fx(V['bub']+.30,slide(520,340,.22),.30)
    fx(V['owl']-.02,whoosh(.35),.5);fx(V['owl']+.32,hoot(330),.40);fx(V['owl']+.72,hoot(262),.40);fx(V['C']-.45,whoosh(.6),.8)
    # the freeze: one note per arrow, then both together
    fx(V['r3'],tick(900),.5);fx(V['r3']+.1,kal(note(5),1.),.6);fx(V['r3']+.65,kal(note(7),1.),.6)
    for k in (5,7,10):fx(V['r3']+1.2,kal(note(k),1.),.38)
    fx(V['D']-.02,whoosh(.4),.5);fx(V['D']+1.15,kal(note(11)),.45);fx(V['D']+1.27,kal(note(13)),.45)     # the turtle wakes up
    fx(V['h4']-.45,slide(600,240,.35),.14);fx(V['E']-.05,whoosh(.45),.6);fx(V['h5']+.75,hoot(330),.28);fx(V['h5']+1.1,hoot(392),.28)
    # the ride slows down and turns round
    fx(V['F']-.1,whoosh(.45),.5);fx(V['F']+.35,slide(520,170,.6),.17);fx(V['F']+.95,slide(170,520,.6),.17);fx(V['F']+.6,bell(note(5)),.3)
    for i,k in enumerate((8,9,10)):fx(V['ask']+.75+.4*i,kal(note(k)),.6);fx(V['ask']+.75+.4*i,tick(),.35)
    for i in range(3):fx(V['r6']-1.5+i*.4,tick(1900),.4)
    fx(V['iris'],whoosh(.8),.9)
