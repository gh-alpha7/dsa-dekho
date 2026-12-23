from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-k*t/d)
def twang():t=T(.7);return sum(a*np.sin(2*np.pi*f*t*(1+.004*np.sin(2*np.pi*26*t)))*np.exp(-k*t) for f,a,k in((147,.8,6),(294,.5,9),(441,.3,12),(735,.2,18)))+np.pad(N(.05,800,7000,40),(0,len(t)-int(.05*sr)))
def mar(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.22):t=T(d);return ss.lfilter(*ss.butter(2,700/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)*np.minimum(1,t*300)
def pop():return slide(300,1100,.09,1)
def crunch():
    o=N(.16,900,7000,18)*1.2
    for i in range(5):p=int(.025*i*sr);n=N(.02,1500,9000,90);o[p:p+len(n)]+=1.2*n
    return o
def sound(m):
    C,E=m.C,m.C['end']
    def add(t,a,g):                      # everything runs over the cut: what sticks out at the end starts the video
        m.add(m.fx,t%E,a,g)
        over=int((t%E)*sr)+len(a)-m.N
        if over>0:m.fx[:over]+=a[-over:]*g
    # music: 6 bars at 120, E minor pentatonic, one loop
    R=[82.4,82.4,98,82.4,110,110,123.5,98];ML=[659,0,784,659,0,587,494,0,659,0,784,988,0,880,784,0]
    wide=lambda t:C['WIDE'][0]<=t<C['WIDE'][2]+.1
    for i in range(48):
        t=i*.25;quiet=wide(t) or 7.<=t<8.
        if i%8 in(0,3,6) and not quiet:add(t,kick(),.5)
        if i%4==2 and not quiet:add(t,clap(),.24)
        add(t,hat(),.13 if i%2 else .07);add(t,bass(R[i%8]*(2 if wide(t) else 1)),.2 if quiet else .3)
        if ML[i%16] and not 9.4<t<10.4:add(t,mar(ML[i%16],.3),.11)
    add(11.05,slide(160,300,.45,.3),.10)          # string creaks
    for i in range(6):add(11.05+i*.075,N(.02,600,2500,60),.35)
    add(C['REL'],twang(),.9);add(C['REL'],whoosh(.5),.9)
    for i in range(8):add(.0+i*.25-.13,N(.05,500,3000,45),.22) if i<2 else None
    for i,(h,f) in enumerate(zip(C['hits'],(523,587,659,784))):
        add(h-.25,whoosh(.27),.55);add(h,pop(),.5);add(h,thud(),.6);add(h,mar(f),.75);add(h+.01,N(.12,400,3500,22),.6)
    b=C['hits'][1];add(b+.03,whoosh(.16),.8)
    for i in range(4):add(C['hits'][2]+.11+i*1/6,N(.03,1800,8000,70),.8);add(C['hits'][2]+.11+i*1/6,mar(1568,.08),.25)      # teeth on nothing
    for i in range(3):add(C['hits'][3]-.62+i*.2,slide(760,520,.17,.8),.12)                                                 # sobbing
    for i,f in enumerate((784,988,1175,1568)):add(C['hits'][3]+.18+i*.11,mar(f,.3),.35)                                      # joy
    add(C['WIDE'][0]-.02,slide(300,1300,.6,.8),.16);add(C['WIDE'][2],slide(1300,300,.6,.8),.16)
    for i,f in enumerate((988,1175,1319,1568,1319,1175)):add(4.8+i*.125,mar(f*2,.2),.10)
    f=C['FIRE'];add(f-.3,N(1.,90,1800,3)*np.minimum(1,T(1.)*5),1.6);add(f,N(.9,3000,9000,4),.35)
    for k in range(4):add(7.+k*.25,pluck(1175 if k%2==0 else 880,.08),.35);
    add(7.0,thud(),.25);add(7.5,slide(420,150,.36,.5),.35);add(7.55,whoosh(.45),1.)
    c=C['CATCH'];add(c,thud(),1.4);add(c,N(.1,300,3000,25),1.3);add(c,mar(330,.6),.7);add(c+.05,N(1.2,4000,9000,3),.18)
    add(8.25,slide(200,620,.28,.6),.3);add(8.6,whoosh(.35),.9)
    for i,g in enumerate((1568,1976,2349,3136)):add(9.0+i*.06,mar(g,.6),.22)
    for i,b in enumerate(C['BITE']):add(b,crunch(),1.);add(b,mar((784,659,587,523)[i],.25),.35);add(b,kick(.2),.5)
    add(10.42,whoosh(.3),.9);add(10.72,N(.03,900,6000,60),.9);add(10.72,mar(988,.2),.3)
    for i in range(6):add(10.5+i*.25,N(.06,500,3000,40),.3)      # chewing, across the cut
