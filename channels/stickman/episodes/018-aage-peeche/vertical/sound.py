from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def mar(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.24):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-7*t)*np.minimum(1,t*300)
def tock(f):t=T(.2);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-24*t)*np.minimum(1,t*900)
def tick(f=2600):t=T(.06);return np.sin(2*np.pi*f*t)*np.exp(-90*t)+.6*N(.06,1800,8000,120)
def ding(f,d=.6):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,7),(2.76,.4,12),(5.4,.2,20)))*np.minimum(1,t*2000)*.5
def boing(f=200,d=.6):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(2*np.pi*11*t)*np.exp(-3*t)))/sr)*np.exp(-5*t)*np.minimum(1,t*300)
def pop(f=420):t=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+2.2*t/.09))/sr)*np.exp(-26*t)*np.minimum(1,t*900)
def growl(f,d):t=T(d);return ss.lfilter(*ss.butter(2,[180/(sr/2),1300/(sr/2)],'band'),ss.sawtooth(2*np.pi*np.cumsum(f*(1+.06*np.sin(2*np.pi*19*t)))/sr))*np.sin(np.pi*t/d)**.6
def sound(m):
    C,E=m.C,m.C['end']
    def add(t,a,g):                       # what sticks out at the end starts the film
        t%=E;m.add(m.fx,t,a,g);o=int(t*sr)+len(a)-m.N
        if o>0:m.fx[:o]+=a[-o:]*g
    # chase tune in D minor, quarter beat steps; a fifth higher when the roles are changed
    ME=[587,0,698,587,880,0,784,698,587,0,698,880,1047,880,784,698];BS=[73.4,73.4,110,73.4,87.3,87.3,98,110]
    def bar(t,i,g=1,up=1,thin=False):
        add(t,bass(BS[i%8]*(1.06 if up>1 else 1)),.36*g)
        if i%2==0:add(t,kick(),.52*g)
        else:add(t,clap(),.24*g)
        for h in(0,.125):add(t+h,hat(),.12*g)
        if not thin:
            for j in(0,1):
                f=ME[(i*2+j)%16]
                if f:add(t+j*.125,mar(f*up,.28),.2*g)
    for i in range(48):
        t=i*.25
        if t<3.0:bar(t,i,.95)
        elif 5.25<=t<7.25:bar(t,i-21,.95,1.122)
        elif 7.5<=t<8.5:                  # tiptoe: plucked, soft
            add(t,pluck([147,175,165,196][i%4]*2,.18),.5);add(t+.125,tick(1500),.18)
        elif t>=11.25:bar(t,i,.7 if t<11.5 else .95)
    # steps, both men, from the same list as the picture; short and soft
    last={}
    for t,w in C['STEPS']:
        if 3<t<5.25 or 8.75<t<10.6 or t-last.get(w,-1)<.07:continue
        last[w]=t;add(t,tock(190 if w=='h' else 270),.13);add(t,N(.03,400,2600,110),.12)
    # belan misses twice
    for h,z in((C['HIT'],C['ZOOM']),(C['HIT2'],C['ZOOM2'])):
        add(h-.16,whoosh(.2),1.0);add(h,thud(),1.7);add(h,tock(240),1.0);add(h,clap(),.8);add(h+.05,boing(150,.4),.3)
        add(h-.12,slide(420,980,.22,.6),.28)                       # the hop
        for i in range(7):add(h+.2+i*.045,tock(300+i*45),.3)        # legs winding up
        add(z,slide(260,1700,.42,1.2),.4);add(z,whoosh(.6),1.2)
    # laughing thief races round: ha-ha-ha, louder as he comes
    for i,t in enumerate((1.5,1.62,1.74,2.0,2.12,2.24,2.5,2.62)):add(t,slide(760-(i%3)*90,560-(i%3)*70,.09,.6),.12+.012*i)
    add(1.55,whoosh(1.3),.5)
    # signs flip: click-clack
    for f in(C['FLIP'],C['FLIP2']):
        for i in range(4):add(f-.18+i*.045,tick(1500+i*120),.3)
        add(f,tick(2300),1.1);add(f,mar(1175,.3),.42);add(f+.08,mar(1568,.35),.42)
    # bump, things in the air
    b=C['BONK'];add(b,thud(),2.0);add(b,tock(130),1.2);add(b,clap(),1.0);add(b+.02,boing(220,.7),.55)
    add(b+.12,slide(380,900,.38,.4),.2);add(b+.5,slide(900,420,.3,.4),.18)
    for i in range(4):add(b+.18+i*.13,mar([1318,1568,1396,1661][i],.16),.12)
    add(C['TOK'],tock(330),1.2);add(C['TOK'],tick(1200),.6);add(C['PLOP'],pop(300),1.0);add(C['PLOP'],thud(),.5)
    add(4.25,mar(440,.4),.26);add(4.37,mar(415,.5),.26)
    # slow evil grin, gulp
    for i in range(3):add(C['SEE']+i*.125,bass(73.4*2**(i/12),.3),.45)
    add(C['SEE']+.1,slide(220,330,.38,.5),.22);add(C['GULP'],slide(520,180,.16,.6),.5);add(C['GULP']+.1,pop(260),.5)
    # idea on the ceiling
    add(C['BULB'],ding(1760,.8),.6);add(C['BULB']+.07,ding(2349,.8),.5)
    for i in range(5):add(6.62+i*.06,tick(1900+i*180),.25)
    add(C['FLIP2']-.05,N(.42,1700,5200,5),1.0);add(C['FLIP2']-.05,slide(1900,900,.4,.8),.16)   # skreee
    # plucked away
    add(C['PLUCK'],pop(520),1.3);add(C['PLUCK']+.06,slide(500,1150,.18,.6),.25)
    add(C['EMPTY'],mar(349,.3),.35);add(C['EMPTY']+.125,mar(330,.4),.35)
    add(C['TURN'],thud(),1.1)
    for i,f in enumerate((587,740,880,1175)):add(C['TURN']+i*.09,mar(f,.4),.32)
    for i in range(8):add(9.18+i*.045,tock(520),.1)                 # knees
    # soft: harp for the laddoo, then a long aaaa
    for i,f in enumerate((587,740,880,1109,1175,1480,1760)):add(C['SOFT']+i*.06,pluck(f,.5),.26)
    d=.5;t=T(d);add(C['SHUT']-.02,ss.lfilter(*ss.butter(1,[400/(sr/2),1400/(sr/2)],'band'),ss.sawtooth(2*np.pi*np.cumsum(np.linspace(170,250,len(t))*(1+.015*np.sin(2*np.pi*6*t)))/sr))*np.sin(np.pi*t/d)**.6,.5)
    add(10.12,slide(300,420,.3,.4),.12)
    add(C['SNATCH'],whoosh(.18),1.3);add(C['SNATCH'],pop(480),1.1)
    add(C['CLACK'],tock(900),1.1);add(C['CLACK'],tick(1700),1.2);add(C['CLACK'],clap(),.5)
    add(C['OPEN'],mar(988,.15),.35);add(C['OPEN']+.12,mar(740,.2),.35)
    for i in range(3):add(10.95+i*.1,slide(760-i*80,560-i*60,.08,.6),.16)
    r=C['RAGE'];add(r,growl(105,.5),.7);add(r,N(.55,2500,8000,4),.4);add(r,slide(500,1500,.45,.5),.16)
