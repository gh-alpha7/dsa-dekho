from sound_kit import *
NOTE=[523.25,392.0,329.63]                 # yellow, coral, blue: one C major chord
def kal(f,d=1.1):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-4.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-14*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-30*t))*np.minimum(1,t*500)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def slide(a,b,d):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*t/d)
def rush(d,lo=300,hi=2400):t=T(d);n=ss.lfilter(*ss.butter(1,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(len(t)));return n*(t/d)**2.2*np.minimum(1,(d-t)*30)
def boom():t=T(1.3);return np.sin(2*np.pi*(44*t+3*(1-np.exp(-20*t))))*np.exp(-3.2*t)+.3*np.pad(thud(),(0,len(t)-int(.4*sr)))[:len(t)]
def voice(m,i,g):
    """a soft tone for one planet; g = how close it is to the others over time"""
    C=m.C;n=len(g);x=np.arange(m.N)/sr;a=np.interp(x,np.arange(n)/C['fps'],g);f=NOTE[i]/2
    return (np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*1.003*x+1)+.2*np.sin(4*np.pi*f*x))*a*(.85+.15*np.sin(2*np.pi*(4.2+.4*i)*x))
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;V=C['ev'];E=C['end'];P=np.array(C['P'])
    i=0
    while i*3<E:add(mu,i*3,pad([65.4,55,49,58.3][i%4]*2,4.2),.2);i+=1
    u=np.array(C['u']);W=np.array(C['world']);cam=np.array(C['cam'])[:,2]
    d=lambda a,b:np.hypot(*(P[:,a]-P[:,b]).T)
    n=len(P);chaos=np.arange(n)/C['fps']<V['m0'];S=np.where(chaos,cam[:n],400.)
    D=[np.minimum(d(0,1),d(0,2))/S,np.minimum(d(1,0),d(1,2))/S,np.minimum(d(2,0),d(2,1))/S]
    for j in range(3):mu+=voice(m,j,np.clip(1.25-D[j]*.55,.0,1)*np.where(chaos,1,.55))*.085
    # opening: three notes, one each
    for j,k in enumerate((2,1,0)):add(fx,.03+.2*j,kal(NOTE[k]),.5)
    for t in np.arange(.75,V['meet1']-.1,.25):add(fx,float(t),kick(.2),.18+.2*t/V['meet1'])
    add(fx,V['meet1']-1.0,rush(1.0),.6);add(fx,V['meet1'],boom(),1.);add(fx,V['meet1']+.03,whoosh(.6),.8);add(fx,V['meet1']+.05,slide(420,1300,.55),.22)
    for a in(V['meet1']+.1,V['meet1']+.6):add(fx,a,clap(),.2)
    UP=[1,1.125,1.25,1.5,1.667,2,2.25]      # the pair's notes climb while it dances
    q=0
    for t,k,_ in C['hits']:
        if k=='pair':
            add(fx,t,kal(NOTE[1]*UP[q%7]),.42);add(fx,t,kal(NOTE[2]*UP[q%7]),.36);add(mu,t,kick(.3),.6);add(mu,t+.29,hat(),.13);q+=1
        elif t<V['alone']-.2:add(fx,t,kal(NOTE[0]),.38);add(fx,t,kal(NOTE[2]),.32)
    add(fx,V['far']+.1,slide(700,350,.35),.22);add(fx,V['far']+.6,slide(350,800,.6),.2)
    for a in np.arange(V['uh'],V['meet2']-.2,.3):add(fx,float(a),kick(.25),.5+.35*(a-V['uh']))
    add(fx,V['uh']+.05,pluck(233,.3),.5);add(fx,V['uh']+.25,pluck(207,.4),.5)
    add(fx,V['meet2']-1.2,rush(1.2),.7);add(fx,V['meet2'],boom(),1.2);add(fx,V['out'],whoosh(.9),1.);add(fx,V['out'],slide(500,1700,.8),.22);add(fx,V['out']+.05,clap(),.4)
    for k,f in enumerate((392,349.2,311.1)):add(fx,V['alone']-.1+.38*k,kal(f,1.6),.45)
    add(fx,V['rew'],slide(300,1500,.6),.25);add(fx,V['rew'],rush(.6,500,3500),.5)
    add(fx,V['dive']+.25,slide(900,300,.9),.2)
    for a in np.arange(V['rep']+.1,V['mid']-.1,.3):add(fx,float(a),kick(.2),.4)
    add(fx,V['mid'],boom(),1.);add(fx,V['tight']+.05,kal(NOTE[0]*1.5),.45);add(fx,V['tight']+.12,kal(NOTE[2]*1.5),.45)
    add(fx,V['tight']+.25,pluck(NOTE[1],.3),.45);add(fx,V['gets'],pluck(NOTE[1],.3),.5);add(fx,V['gets']+.2,slide(392,1175,.6),.28);add(fx,V['gets']+.05,whoosh(.5),.5)
    for k in range(6):add(fx,V['gets']+.5+k*.13,kal(NOTE[1]*UP[k],.5),.2)
    add(fx,V['m0'],whoosh(.8),.5);add(fx,V['m0']+.05,pluck(392,.3),.4);add(fx,V['m0']+.3,pluck(523,.3),.4)
    for q,(t,j) in enumerate(C['beat']):add(fx,t,kal(NOTE[j],1.4),.55);add(fx,t,kal(NOTE[j]*2,.8),.14);add(mu,t,kick(.3),.6 if q%3==0 else .25);add(mu,t+C['Q']/12,hat(),.12)
    add(fx,V['ask']+.05,pluck(784,.3),.4);add(fx,V['x1'],whoosh(.5),.6);add(fx,V['x1']+.2,clap(),.25)
    for k in range(3):add(fx,V['ask']+.7+k*.95,pluck(1047,.25),.25)
