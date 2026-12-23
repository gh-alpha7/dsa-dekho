from sound_kit import *
SC=[196.0,246.9,293.7,392.0,493.9]          # five notes that make one G major chord
def kal(f,d=.8):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-5.5*t)+.28*np.sin(2*np.pi*2.76*f*t)*np.exp(-16*t)+.1*np.sin(2*np.pi*5.4*f*t)*np.exp(-32*t))*np.minimum(1,t*600)
def wood(f=1150):t=T(.07);return np.sin(2*np.pi*f*t)*np.exp(-75*t)+.4*np.sin(2*np.pi*f*2.3*t)*np.exp(-110*t)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*r*t+p)*g for r,p,g in((1,0,1),(1.004,1,.7),(1.5,2,.35),(2,3,.3)))*np.sin(np.pi*np.clip(t/d,0,1))**.7
def roll(d):t=T(d);n=ss.lfilter(*ss.butter(2,[180/(sr/2),1100/(sr/2)],'band'),rg.standard_normal(len(t)));return n*(.6+.4*np.sin(2*np.pi*13*t))*np.sin(np.pi*t/d)**.6
def slide(a,b,d=.25):t=T(d);return np.sin(2*np.pi*np.cumsum(a*(b/a)**(t/d))/sr)*np.sin(np.pi*t/d)
def bell(f,d=1.2):t=T(d);return sum(np.sin(2*np.pi*f*r*t)*g*np.exp(-q*t) for r,g,q in((1,.6,3.5),(2.4,.25,6),(4.5,.12,12)))*np.minimum(1,t*900)
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;order=[1,3,0,4,2]                 # notes mixed over the row
    together=lambda t:C['sync']-.05<=t<C['off']+1.2 or C['cut']<=t<C['lit']
    last=-1
    for t,j,d in C['K']:
        g=.5 if t<C['r1'] or t>C['lit'] else .6
        if d:add(fx,t,kal(SC[order[j]]*2),g);add(fx,t,wood(1500+90*j),.12)
        elif together(t) or t-last>.05:add(fx,t,wood(950+70*j),.2);last=t
    i=0
    while i*3<C['r1']-1:add(mu,i*3,pad([98,82.4,65.4,73.4][i%4],4.),.16);i+=1
    # a low heartbeat joins once they agree
    a=[t for t,j,d in C['K'] if j==4 and d and C['sync']<=t<C['off']]
    for t in a:add(mu,t,kick(.3),.8)
    add(fx,.1,roll(1.25),.8);add(fx,.4,slide(260,620),.3);add(fx,C['T0']-.2,thud(),.7);add(fx,C['T0']-.25,whoosh(.25),.4)
    for i,f in enumerate((784,988,1175)):add(fx,C['sync']+.05+i*.07,bell(f),.22)
    add(fx,C['sync']+1.0,whoosh(.35),.6);add(fx,C['sync']+1.2,bell(1568),.3)
    add(fx,C['off']-.36,roll(.4),.9);add(fx,C['off']+.07,thud(),1.3)
    add(fx,C['cut'],clap(),.3);add(fx,C['cut']+.2,whoosh(.3),.4)
    add(fx,C['r1'],kick(.4),.6);add(fx,C['r2']-.02,whoosh(.2),.35);add(fx,C['lit'],clap(),.5)
