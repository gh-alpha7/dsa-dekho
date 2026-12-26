from sound_kit import *
def bell(f,d=2.6):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-k*t) for r,a,k in((1,1,2),(2.01,.5,3),(2.99,.3,4.5),(4.2,.18,7)))*np.minimum(1,t*400)*.5
def string(f,d=3.2):
    t=T(d);return sum(np.sin(2*np.pi*f*n*t+n)*np.exp(-(1+.35*n)*t)/n**.9 for n in range(1,9))*np.minimum(1,t*60)*.3
def flute(f,d):
    t=T(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);p=2*np.pi*np.cumsum(f*v*(1-.02*np.exp(-14*t)))/sr
    n=ss.lfilter(*ss.butter(2,[f*.9/(sr/2),f*2.4/(sr/2)],'band'),rg.standard_normal(len(t)))
    return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.10*n)*np.clip(t/.09,0,1)*np.clip((d-t)/.16,0,1)*.4
def noise(d,lo,hi):return ss.lfilter(*ss.butter(2,[lo/(sr/2),hi/(sr/2)],'band'),rg.standard_normal(int(d*sr)+8))[:len(T(d))]
def hawa(d):t=T(d);return noise(d,160,900)*(.5+.5*np.sin(2*np.pi*.17*t)**2)*np.clip(t*2,0,1)*np.clip((d-t)*3,0,1)
def rain(d):t=T(d);return noise(d,900,5200)*np.clip(t*2,0,1)*np.clip((d-t)*2,0,1)
def pop():t=T(.14);return np.sin(2*np.pi*np.cumsum(260+900*np.minimum(1,t/.05))/sr)*np.exp(-26*t)*np.minimum(1,t*900)
def phurr(d=.5,r=24):t=T(d);return noise(d,300,2600)*(.5+.5*np.sin(2*np.pi*r*t))**2*np.exp(-3.2*t)*np.minimum(1,t*60)
def cheep(f=2300,d=.13):t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+.28*np.sin(np.pi*t/d*1.4)))/sr)*np.sin(np.pi*t/d)**.8
def tok(f=300,d=.2):t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-30*t)+.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-55*t))*np.minimum(1,t*1500)
def gulp():t=T(.24);return np.sin(2*np.pi*np.cumsum(420-250*np.sin(np.pi*t/.24))/sr)*np.sin(np.pi*t/.24)
def ring():t=T(.5);return (np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108.7*t))*(.5+.5*np.sign(np.sin(2*np.pi*18*t)))*np.clip(t*60,0,1)*np.clip((.5-t)*20,0,1)*.4
def sound(m):
    C,fx,mu,add=m.C,m.fx,m.mu,m.add;end=C['end'];s=lambda k:C[k][0];z=lambda k:C[k][1]
    # bed: a drone and a very slow santoor; it stops for the empty field and is thin until the proverb is over
    t=0.;i=0
    while t<end:
        q=0 if C['ruka']-.4<=t<s('d1') else .55 if s('d1')<=t<z('d2') else 1
        if q:add(mu,t,string([130.81,196,261.63,196][i%4],3.2),.36*q)
        if q==1 and i%2:add(mu,t+.3,string([523.25,392,440,329.63,392,293.66][i//2%6],1.8),.10)
        t+=1.1;i+=1
    add(fx,0,hawa(end),.22)
    # opening: pop! in the pause after 'arre'
    add(fx,C['nikli']-.01,pop(),.9);add(fx,C['nikli']+.03,phurr(.32),.7)
    e=z('a1')+.05
    for j in range(2):add(fx,e+j*.17,cheep(2300+200*j),.30)
    # the second one leaves, the cat misses
    e=z('a2');add(fx,e+.03,pop(),.55);add(fx,e+.06,phurr(.36),.7);add(fx,e+.36,tok(170,.25),.6)
    add(fx,z('a3')+.05,bell(392,1.6),.2)
    # the bird of the first kal goes to the field and pecks
    e=z('b1');add(fx,e+.03,phurr(.25),.6)
    for j in range(3):add(fx,e+.27+j*.11,tok(620-40*j,.07),.42)
    # the flock grows: wings and a rising flute, then sudden quiet
    e=C['jhund'];d=s('c1')-e-.1;n=T(d);w=noise(d,240,2400)*(.45+.55*np.sin(2*np.pi*17*n))*np.clip(n/d,0,1)**1.2*np.clip((d-n)*9,0,1);add(fx,e,w,1.5)
    for j in range(7):add(fx,e+.1+j*.21,cheep(2000+170*(j*3%5),.11),.16+.02*j)
    x=e+.05
    for f,l in((392,.36),(440,.3),(523.25,.3),(587.33,.55)):add(mu,x,flute(f,l),.5);x+=l*.92
    # nothing left: wind only, one feather
    e=C['khaali'];add(fx,e+.05,noise(1.2,180,620)*np.sin(np.pi*T(1.2)/1.2),.8);add(fx,e+.95,bell(1046.5,1.6),.14)
    add(fx,z('d1')+.05,bell(261.63,3),.34)
    add(fx,s('d2'),rain(2.3),.2)
    # he falls: one dull hit after the last word, then almost nothing
    e=max(C['gira'],z('d2')+.04);add(fx,e,tok(92,.4),1.1);add(fx,e+.01,noise(.4,120,900)*np.exp(-9*T(.4)),.9)
    e=C['dadi1'];add(mu,e,string(261.63,2.4),.45);add(mu,e+.3,string(329.63,2.2),.4);add(mu,e+.6,string(392,2),.36)
    # the word wants out
    add(fx,C['band'],tok(240,.18),.6)
    for j in range(3):add(fx,C['chonch']+.02+j*.15,cheep(2700+150*j,.1),.36)
    add(fx,C['gatak'],gulp(),.8)
    # the phone rings far away, then all the days fly off
    add(fx,s('e2')+.66,ring(),.35)
    e=z('e2');add(fx,e+.02,phurr(1.2,15),1.5);add(fx,e+.1,phurr(.9,22),1.0)
    for j,f in enumerate([392,523.25,659.26,783.99,1046.5]):add(fx,e+.06+j*.11,bell(f,2.4),.30)
    x=e+.25
    for f,l in((523.25,.42),(587.33,.3),(659.26,.36),(783.99,.95)):add(mu,x,flute(f,l),.6);x+=l*.92
    for j,f in enumerate([130.81,196,261.63]):add(mu,e+.1+j*.05,string(f,2.6),.5)
    f=np.ones(len(fx));k=int(.2*sr);f[-k:]=np.linspace(1,0,k);m.fx*=f*1.2;m.mu*=1.4
