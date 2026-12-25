from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def mar(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.24):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-7*t)*np.minimum(1,t*300)
def tick(f=2600):t=T(.06);return np.sin(2*np.pi*f*t)*np.exp(-90*t)+.6*N(.06,1800,8000,120)
def tock(f):t=T(.2);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2.7*f*t)*np.exp(-30*t))*np.exp(-24*t)*np.minimum(1,t*900)
def ding(f,d=.5):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,9),(2.76,.5,14),(5.4,.25,22)))*np.minimum(1,t*2000)*.5
def snore(up):
    d=.55;t=T(d);return (N(d,120,700,0)*(.55+.45*np.sign(np.sin(2*np.pi*(34 if up else 26)*t)))*np.sin(np.pi*t/d)*1.4) if up else slide(900,520,d,.4)*np.sin(np.pi*t/d)*.35
def boing(f=200):t=T(.7);return np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(2*np.pi*11*t)*np.exp(-3*t)))/sr)*np.exp(-5*t)*np.minimum(1,t*300)
def sound(m):
    C,E=m.C,m.C['end']
    def add(t,a,g):                       # what sticks out at the end starts the film
        i=int((t%E)*sr);m.add(m.fx,t%E,a,g);o=i+len(a)-m.N
        if o>0:m.fx[:o]+=a[-o:]*g
    def ring(a,b):                        # 16 strokes a second, on the grid, so it runs over the cut
        k=0
        while a+k/16<b-.02:add(a+k/16,ding(1760 if k%2 else 1480),.42);add(a+k/16,N(.03,2500,9000,90),.22);k+=1
    ring(C['RING'],E+C['PUSH']);ring(C['TICKS'][4],C['KICK'])
    # music: morning tune while he fights with the clock, driving in the whirl, backwards while he winds
    ML=[587,740,880,740,587,740,988,880];BS=[73.4,110,73.4,98]
    def bar(t,i,g=1):
        add(t,bass(BS[(i//4)%4]),.3*g)
        if i%2==0:add(t,kick(),.5*g)
        if i%4==2:add(t,clap(),.28*g)
        add(t,hat(),.12*g)
    for i in range(48):
        t=i*.25
        if t<.5 or t>=11.25 or 2.25<=t<3.25:bar(t,i,.8)
        elif 4<=t<5.75:bar(t,i,1.1);add(t,mar(ML[i%8]*(1+(t-4)*.18),.3),.22);add(t+.125,hat(),.15)
        elif 6.5<=t<7.25:bar(t,i,.7)
        elif 7.25<=t<8:add(t,bass(73.4*2**((i%3)/12)),.35);add(t,mar(294*2**((i%3)/12),.2),.15)
        elif 9.5<=t<10.5:bar(t,i,.55);add(t,mar([587,740,880,1175][i%4],.4),.25)
    rv=np.zeros(int(1.5*sr))              # the whirl tune, reversed
    for i in range(12):
        for a,g in((mar(ML[i%8]*1.2,.24),.3),(kick(.24) if i%2==0 else clap(),.5),(bass(BS[(i//4)%4],.24),.35)):
            p=int(i*.125*sr);a=a[:len(rv)-p];rv[p:p+len(a)]+=a*g
    add(C['GRAB'],rv[::-1],.85);add(C['GRAB'],slide(1300,160,1.5,.2),.16);add(C['GRAB'],whoosh(1.5),.8)
    # push, pat, snore
    p=C['PUSH'];add(p,tock(330),.9);add(p,thud(),.9);add(p+.05,boing(260),.25)
    add(.62,N(.07,200,1600,40),.5);add(.74,N(.07,200,1600,40),.5);add(.8,slide(500,180,.25,1),.14)
    add(.72,snore(1),.35)
    for i,t in enumerate(C['TICKS']):add(t,tick(1900+i*260),.8);add(t,tock(392*2**(i*2/12)),.55+.07*i);add(t,mar(587*2**(i*2/12),.3),.18+.03*i)
    # foot and kick
    add(2.72,slide(260,620,.25,.5),.25)
    for i in range(4):add(2.86+i*.05,N(.04,300,2000,60),.25)
    add(3.02,slide(300,140,.16,.5),.25);add(C['KICK']-.12,whoosh(.16),1.0)
    k=C['KICK'];add(k,thud(),1.6);add(k,clap(),.9);add(k,ding(1480,.9),.45);add(k,tock(180),.8)
    add(3.42,slide(520,430,.25,.3),.2);add(3.7,slide(430,640,.28,.3),.2)      # creaking on the edge
    add(C['FALL'],slide(900,220,.7,.4),.22);add(C['FALL'],whoosh(1.7),1.1)
    last=-1
    for t,n in C['HOPS']:
        if t-last>.028:add(t,tock(500+n*45),.42);add(t,tick(2200),.22);last=t
    for i,s in enumerate((4.62,4.9,5.12,5.33,5.52)):add(s,mar(1175+i*130,.15),.2)
    x=C['TEN'];add(x,boing(170),.45);add(x,tock(262),.5)
    d=.8;t=T(d);add(x+.1,(np.sin(2*np.pi*4300*t)*(.5+.5*np.sign(np.sin(2*np.pi*42*t))))*np.sin(np.pi*t/d),.05)   # cicadas in the heat
    add(x+.05,N(.7,3500,9500,2),.18)
    add(C['OPEN'],mar(988,.15),.3);add(C['OPEN']+.06,mar(1318,.15),.3)
    l=C['LATE'];add(l,thud(),1.3);add(l,sum(np.sin(2*np.pi*f*T(.6)) for f in(311,440,622,880))*np.exp(-5*T(.6)),.22);add(C['UP'],slide(300,1250,.22,.3),.35);add(C['UP'],whoosh(.3),1.0)
    add(C['GRIN'],slide(330,520,.35,.5),.25)
    for i in range(4):add(C['GRIN']+.03+i*.125,tick(1300 if i%2 else 1700),.4)
    add(C['GRAB'],N(.06,300,3000,50),.9)
    b=C['BACK'];add(b,tock(392),.8);add(b,thud(),.7);add(b+.06,ding(2349,.9),.5);add(b+.18,ding(3136,.9),.4)
    for i in range(3):add(b+.3+i*.09,slide(2600,3400,.07,.3),.12)              # a bird: morning again
    y=T(.6);f=np.interp(y,[0,.2,.6],[240,430,130]);add(C['YAWN'],ss.lfilter(*ss.butter(1,[250/(sr/2),1500/(sr/2)],'band'),ss.sawtooth(2*np.pi*np.cumsum(f*(1+.02*np.sin(2*np.pi*6*y)))/sr))*np.sin(np.pi*y/.6)**.7,.55)
    add(C['DROP'],slide(700,200,.15,.3),.3);w=C['WHUMP'];add(w,thud(),1.6);add(w,N(.3,150,1200,10),.9);add(w+.12,boing(120),.2)
    add(w+.14,whoosh(.25),.5);add(10.95,snore(1),.3)
    add(C['RING'],tick(2900),.9);add(11.4,slide(240,620,.3,.4),.2)
