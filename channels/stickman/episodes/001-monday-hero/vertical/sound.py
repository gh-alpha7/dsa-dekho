from sound_kit import *
def slide(a,b,d,g=1.):
    t=T(d);f=a*(b/a)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,t*60)*np.exp(-2.2*t/d)*g
def noise(d,lo,hi,k):t=T(d);return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-k*t)
def smack(low=1.):return np.concatenate([noise(.02,500,6000,3)*1.3,np.zeros(int(.38*sr))])+low*thud()[:int(.4*sr)]
def bass(f,d=.2):t=T(d);return ss.lfilter(*ss.butter(2,600/(sr/2)),ss.sawtooth(2*np.pi*f*t))*np.exp(-8*t)
def snore(d=.8):t=T(d);return ss.lfilter(*ss.butter(2,420/(sr/2)),ss.sawtooth(2*np.pi*(62+9*np.sin(2*np.pi*1.2*t))*t))*np.sin(np.pi*t/d)**2*(.6+.4*np.sin(2*np.pi*26*t))
def sound(m):
    C,fx,mu,add,q=m.C,m.fx,m.mu,m.add,m.q;H=C['H'];MID=C['MID']
    # fight beat, stops dead when the day changes
    bt=60/140;i=0;riff=[55,55,82.4,55,65.4,55,73.4,82.4]
    while i*bt/2<MID-.55:
        t=i*bt/2
        if i%4==0:add(mu,t,kick(),.5)
        if i%4==2 and t>2.9:add(mu,t,clap(),.32)
        add(mu,t,hat(),.16 if i%2 else .09)
        if t>2.9 or i%2==0:add(mu,t,bass(riff[(i//2)%8]),.42)
        i+=1
    # lazy Monday tune, then a small fanfare for the winner
    t=C['FALL']+.25;k=0
    while t<C['f1'][0]-.2:
        add(mu,t,bass([55,41.2][k%2],.5),.4);add(mu,t+.36,pluck([220,196][k%2],.3),.3);add(mu,t+.36,pluck([277,247][k%2],.3),.2);t+=.72;k+=1
    W=C['WIN']
    for j,(d,s) in enumerate([(0,0),(.16,4),(.32,7),(.48,12)]):
        for h in(0,4,7):add(mu,W+d,pluck(261.6*2**((s+h)/12),.7),.22)
        add(mu,W+d,kick(),.5)
    for j in range(3):add(mu,W+.8+j*bt,kick(),.45);add(mu,W+.8+j*bt+bt/2,clap(),.3)
    # the 15 s countdown ticks
    for s in range(15):
        t=MID-15+s;hot=s>=10;add(fx,t,pluck(1500 if hot else 1100,.05),.34 if hot else .2);add(fx,t+.5,pluck(800,.04),.16 if hot else 0)
    for h in(0,.12):add(fx,h,thud(),.5)
    add(fx,.4,whoosh(.3),.6);add(fx,.62,thud(),.4);add(fx,q('a1',.6),slide(520,110,.5),.3);add(fx,q('a1',.6)+.78,pluck(700,.25),.3);add(fx,q('a1',.64),smack(),.6);add(fx,C['a2'][0]-.05,whoosh(.5),.5);add(fx,q('a2',.5),smack(),.45)
    for j in range(10):add(fx,C['a2'][0]+.1+j*.07,pluck(330*2**(j/12),.08),.16)
    for n,h in enumerate(H):
        if n==6:continue
        add(fx,h-.2,whoosh(.26),.6);add(fx,h,smack(1.1),1.0)
        add(fx,h+.1,slide(300,900 if n!=8 else 120,.35),.10)
    add(fx,H[7]+.1,slide(260,1500,.6),.22);add(fx,H[7]+1.0,slide(1500,220,max(.2,H[8]-H[7]-1.0)),.22)
    # the big one: riser into silence, paper tear, air going out, tiny boop
    d=MID-C['c1'][1];t=T(d);add(fx,C['c1'][1],np.sin(2*np.pi*np.cumsum(80*(7**(t/d)))/sr)*(t/d)**2,.2)
    add(fx,MID-.5,whoosh(.5),.8)
    add(fx,MID,noise(.45,1500,9000,6),.75);add(fx,MID+.02,thud(),.5)
    add(fx,MID+.36,slide(620,70,.95)*(1+.35*np.sign(np.sin(2*np.pi*22*T(.95)))),.34);add(fx,MID+.36,noise(.9,900,4000,3),.3)
    add(fx,q('d1',.74),smack(),.5)
    add(fx,C['FALL']-.02,thud(),1.0);add(fx,C['QUILT']-.5,whoosh(.5),.3);add(fx,C['QUILT'],noise(.2,200,1500,16),.6)
    for k in range(3):
        t=C['QUILT']+.35+k*1.75
        if t<C['FLOP']:add(fx,t,snore(),.3)
    add(fx,q('e1',.55),whoosh(.35),.5)
    add(fx,C['WHAT'],pluck(740,.3),.4);add(fx,C['WHAT']+.12,pluck(988,.4),.4)
    add(fx,C['e3'][0]-.35,slide(330,150,.5),.22);add(fx,C['FLOP']-.4,whoosh(.4),.5);add(fx,C['FLOP'],thud(),.9);add(fx,C['FLOP']+.15,snore(.6),.3)
    add(fx,W-.42,whoosh(.45),.7);add(fx,W,smack(1.3),1.0)
