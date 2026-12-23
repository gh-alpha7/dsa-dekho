from sound_kit import *
N=lambda d,lo,hi,k:ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)))*np.exp(-k*T(d))
def slide(a,b,d,k=2.2):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.minimum(1,t*60)*np.exp(-k*t/d)*np.minimum(1,(d-t)*60)
def mar(f,d=.45):t=T(d);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-20*t))*np.exp(-8*t)*np.minimum(1,t*500)
def bass(f,d=.24):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-7*t)*np.minimum(1,t*300)
def bell(f,d=2.2,k=2.5):t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*q*t) for r,a,q in((1,1,1),(2.0,.6,1.4),(2.76,.5,2),(4.1,.3,3),(5.4,.2,4)))*np.minimum(1,t*900)*.55
def clang():t=T(.9);return sum(np.sin(2*np.pi*f*t)*np.exp(-k*t)*a for f,a,k in((311,.8,6),(523,.6,7),(1187,.5,9),(1913,.35,12),(2711,.25,16)))
def suck():return N(.12,250,1800,18)*1.6+slide(700,160,.12,.6)
def pop():return slide(220,1300,.1,.6)*1.2+N(.04,900,6000,60)[:1].sum()*0
def boing(f=150):
    t=T(.8);return np.sin(2*np.pi*np.cumsum(f*(1+.35*np.sin(2*np.pi*11*t)*np.exp(-3*t)))/sr)*np.exp(-5*t)*np.minimum(1,t*300)
def sound(m):
    C,E=m.C,m.C['end']
    def add(t,a,g):          # what sticks out at the end starts the video
        i=int((t%E)*sr);m.add(m.fx,t%E,a,g);over=i+len(a)-m.N
        if over>0:m.fx[:over]+=a[-over:]*g
    slow=lambda t:t<C['SNAP']-.01 or t>=C['SLOW']-.05
    R=[73.4,73.4,110,73.4,87.3,87.3,130.8,98];ML=[587,0,698,587,0,880,784,0,698,0,587,698,0,523,587,0]
    for i in range(40):
        t=i*.25
        if slow(t):          # slow motion: heartbeat and a low drone, no drums
            if i%4==0:add(t,kick(.4),.6);add(t+.17,kick(.3),.4)
            if i%2==0:add(t,mar(587 if i%4 else 440,.5),.07)
            continue
        if i%4==0:add(t,kick(),.5)
        if i%4==2:add(t,clap(),.25)
        add(t,hat(),.13 if i%2 else .07);add(t,bass(R[i%8]),.3)
        if ML[i%16]:add(t,mar(ML[i%16],.3),.12)
    # drone over the cut: whole number of waves in 4.3 s, faded at both ends
    d=C['SNAP']+E-C['SLOW'];t=T(d);dr=(np.sin(2*np.pi*73.4*t)+.5*np.sin(2*np.pi*110*t+1)+.25*np.sin(2*np.pi*146.8*t))*np.minimum(1,t*3)*np.minimum(1,(d-t)*6)*(.8+.2*np.sin(2*np.pi*1.5*t));add(C['SLOW'],dr,.17)
    air=ss.lfilter(*ss.butter(2,[250/(sr/2),900/(sr/2)],'band'),rg.standard_normal(len(t)))*np.sin(np.pi*t/d)**1.5;add(C['SLOW'],air,.55)
    add(C['SLOW']-.2,slide(520,90,.6,.5),.28)
    add(C['HAIR'][1]-E+E,slide(900,500,.3,1),.12);add(C['HAIR'][0],boing(330),.3)
    add(.25,slide(300,620,.4,1),.12)                               # its eyes roll down
    add(C['SNAP'],slide(120,900,.55,.2),.25);add(C['SNAP']+.1,whoosh(.55),1.0);add(2.3,slide(300,700,.22,.6),.2);add(2.35,mar(1175,.3),.25)
    p=C['PAN'];add(p,suck(),1.1);add(p,clang(),.65);add(p,thud(),1.0)
    for i in range(12):add(p+.25+i*.06,N(.035,500,2500,60),.35+.02*i)
    add(p+.3,slide(150,520,.7,.1),.28)
    add(C['POP'],pop(),1.0);add(C['POP'],clang(),.35);add(C['POP'],thud(),.6);add(C['POP']+.05,slide(1200,380,.8,.6),.16)
    for i in range(4):add(C['POP']+.12+i*.2,whoosh(.18),.45)
    for i in range(4):add(2.7+i*.2,N(.05,200,1500,50),.3)          # his steps
    add(C['PLACE']-.02,mar(1568,.25),.35);add(4.15,clap(),.3);add(4.3,clap(),.3)
    for i,b in enumerate(C['DINGS']):
        add(b,bell((659,622,659,622)[i]),.75);add(b,N(.05,1500,8000,50),.5);add(b,kick(.2),.45)
        for k in range(4):add(b+.03+k*.045,mar(2100+k*120,.05),.12)
    h=C['HOP'];add(h,slide(500,1500,.22,.5),.3);add(h+.2,bell(1976,1.0,4),.4)
    d=C['DROP'];add(d,mar(1760,.3),.6);add(d,N(.05,1200,7000,60),.5);add(d+.28,mar(1650,.2),.3)
    for i in range(22):add(d+.35+i*.066,N(.03,1800,6000,80),.16)
    for i in range(7):add(5.45+i*.21,N(.05,200,1500,50),.3)
    add(C['OUT'],slide(900,260,.7,.5),.2);add(C['OUT'],whoosh(.7),1.0)
    l=C['LAMP'];add(l,N(.5,2500,9000,8),.8);add(l,thud(),.8);add(l,bell(880,1.0,5),.3);add(l+.1,N(1.0,90,1500,2)*np.minimum(1,T(1.0)*4),.9);add(l+.4,N(.7,4000,9500,3),.4)
    add(l+.35,slide(180,420,.6,.1),.22);add(C['FLY'],whoosh(.4),1.0);add(C['FLY'],slide(300,800,.2,.4),.25)
    for i in range(10):add(7.05+.7*(1-(1-i/10)**.6),mar(1500+i*25,.06),.2)
    add(C['FLAT'],mar(1320,.2),.35)
    add(C['BEND'][0],slide(520,240,.9,.6),.12)
