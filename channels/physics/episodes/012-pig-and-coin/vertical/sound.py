from sound_kit import *
import math
PENT=[0,2,4,7,9]
note=lambda k:146.83*2**((PENT[k%5]+12*(k//5))/12)     # D major pentatonic
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def box(f,d=.9):t=T(d);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*3*f*t)*np.exp(-9*t)+.2*np.sin(2*np.pi*6.1*f*t)*np.exp(-25*t))*np.exp(-5.5*t)*np.minimum(1,t*700)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def clink(f=2100,d=.16):t=T(d);return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.47*t)+.4*np.sin(2*np.pi*f*2.09*t))*np.exp(-34*t)*np.minimum(1,t*2000)
def glide(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*np.clip(t/d,0,1))**.6
def pop_():t=T(.14);return np.sin(2*np.pi*np.cumsum(260+700*np.minimum(1,t/.05))/sr)*np.exp(-26*t)*np.minimum(1,t*900)
def crash():
    t=T(.8);o=ss.lfilter(*ss.butter(2,3200/(sr/2),'high'),rg.standard_normal(len(t)))*np.exp(-13*t)
    for k in range(5):c=clink(1900+k*610,.3);i=int((.03+.06*k)*sr);o[i:i+len(c)]+=c*.5
    return o
def whirr(ts,v,g):
    """soft glassy hum, pitch and loudness follow the simulated speed"""
    n=int((ts[-1]-ts[0])*sr);x=np.interp(np.arange(n)/sr+ts[0],ts,v);f=90+62*x;ph=2*np.pi*np.cumsum(f)/sr
    return (np.sin(ph)+.4*np.sin(2*ph)+.15*np.sin(5*ph))*np.clip((x-2.6)/6,0,1)*g*np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(.03*sr))
def sound(m):
    C,E=m.C,m.C['end'];V=C['V'];fx=lambda t,a,g:m.add(m.fx,t,a,g);mu=lambda t,a,g:m.add(m.mu,t,a,g)
    L,W0,W1,DA=C['LAPS'],C['W0'],C['W1'],V['DA']
    def when(s):        # film time of the first coin at simulation time s
        a=(W0-W1)/2/DA;q=s-C['S0'];return (W0-math.sqrt(max(0,W0*W0-4*a*q)))/2/a
    # music box groove
    b=E/52;tune=[0,4,2,5,4,7,5,2]
    def quiet(t):return V['TL']+.1<t<V['F'] or V['DA']-1.2<t<V['DA'] or V['LC']+.3<t<V['D']-.3
    for k in range(52):
        t=k*b
        if k%4==0:
            c=[0,3,1,4][(k//4)%4]
            if not V['E']-1<t<V['F']-.3:mu(t,pad(note(c)/2,b*4.6),.22);mu(t,pad(note(c+2)/1,b*4.6),.07)
        if not quiet(t):
            mu(t,kick(.3),.4 if k%2==0 else .16);mu(t+b/2,hat(),.12);mu(t,box(note(tune[k%8]+10),.5),.10)
            if k%4==2:mu(t,clap(),.10)
    def gulp(t,k=0):fx(t,pop_(),.75);fx(t+.03,clink(1500,.3),.35);fx(t+.05,thud(),.6);fx(t+.14,glide(520,980+60*k,.13),.22);fx(t+.27,glide(700,1240+60*k,.12),.18)
    # round 1: every lap one note, a step higher, the hum follows the speed
    fx(0,whoosh(.5),.4);fx(0,kal(note(7),.8),.4);S=C['VA'];FS=C['FS'];st=np.linspace(C['S0'],C['TA'],300)
    fx(0,whirr(np.array([when(s) for s in st]),np.array([S[min(len(S)-1,int(s*FS))] for s in st]),.20),1.)
    for k,s in enumerate(L):
        t=when(s)
        if t<DA:fx(t,kal(note(4+k),1.),.42 if k<13 else .30)
    fx(DA-.02,glide(1400,500,.1),.2);gulp(DA+.05);
    for k in range(4):fx(DA+.32+k*.09,kal(note(10+2*k),1.),.24)
    # no push
    fx(V['B']-.55,whoosh(.5),.6);fx(V['B']+.1,clink(900,.14),.3)
    fx(V['LB'],pluck(note(8),.12),.45);fx(V['LB']+.05,glide(300,1100,V['DB']-V['LB']-.05),.16);fx(V['LB']+C['AIR'][0]/C['RB'],pluck(note(13),.15),.3);gulp(V['DB']+.05,1);fx(V['DB']+.3,kal(note(5)),.4)
    # big push
    fx(V['C']-.3,whoosh(.4),.5)
    for k in range(8):fx(V['LC']-.45+k*.055,pluck(note(6+k//2),.05),.16)
    fx(V['LC'],kick(.4),1.);fx(V['LC'],clap(),.5);fx(V['LC'],whoosh(.45),1.1);fx(V['LC']+.05,glide(1500,300,.8),.16);fx(V['LC']+C['TC']/C['RC'],clink(1700,.2),.3)
    fx(V['LC']+.98,crash(),.16);fx(V['LC']+1.15,glide(420,240,.4),.2);fx(V['LC']+1.72,pluck(note(12),.12),.25)
    # no rubbing: the same note for ever, then time runs away, clocks tick
    p=C['PD']/1.5;fx(V['LD']-.35,pop_(),.4)
    fx(V['D']+.5,kal(note(9)),.35);fx(V['D']+1.05,pluck(note(12),.2),.35);fx(V['D']+p,kal(note(9)),.35)
    fx(V['TL'],whoosh(.6),.7);fx(V['TL'],glide(180,1200,1.5),.10)
    for k in range(13):fx(V['TL']+.08+k*.115,pluck(1760 if k%2 else 1320,.05),.16)
    fx(V['TL']+1.5,kal(note(15),1.6),.5);fx(V['TL']+1.5,kal(note(17),1.6),.35);fx(V['TL']+1.52,thud(),.4)
    # the Moon
    for f,g in((note(0),.34),(note(2),.22),(note(3),.18),(note(6),.10)):mu(V['E']-.2,pad(f,V['F']-V['E']+.4),g)
    fx(V['E'],whoosh(.7),.6)
    for k,n in enumerate((10,12,14,17,15)):fx(V['E']+.25+k*.42,box(note(n),1.6),.30)
    # all at once
    fx(V['F']-.1,whoosh(.35),.9);fx(V['F'],clap(),.4);last=-1;ev=[]
    for i,l in enumerate(C['LATE'][:5]):
        for k,s in enumerate(L):
            t=l+s/C['RF']
            if t>V['F']+.05:ev.append((t,k,i))
    for t,k,i in sorted(ev):
        if t-last>=.1:fx(t,kal(note(4+k),.6),.20);last=t
    for i,d in enumerate(C['DROPS']):gulp(d+.05,i);fx(d+.08,kal(note(10+2*i),1.2),.42)
    fx(V['F']+2,pluck(note(8),.15),.25);fx(V['F']+2.15,pluck(note(10),.15),.25)
    l=C['LATE'][5];fx(l,kick(.3),.6);fx(l,whoosh(.4),.7)
