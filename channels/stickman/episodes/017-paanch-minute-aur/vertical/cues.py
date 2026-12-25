"""One number rules the film: MINS[frame] = minutes since 7:00. Both clock hands, sun, sky, washing and the ticking sounds use only this."""
FPS=30
def ease(t,a,b):x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)
def ride(n,p,q):   # distance 0..1 for a speed that grows like u^p and fades like (1-u)^q
    s=[(i/n)**p*(1-i/n)**q for i in range(n+1)];o=[0]
    for a,b in zip(s,s[1:]):o.append(o[-1]+(a+b)/2)
    return [x/o[-1] for x in o]
def cues(T):
    C=dict(PUSH=.5,TICKS=[1.25,1.5,1.75,2.0,2.25],KICK=3.25,FALL=4.0,TEN=5.75,OPEN=6.25,LATE=6.5,UP=6.75,LOOK=7.25,GRIN=7.5,GRAB=8.0,BACK=9.5,YAWN=10.1,DROP=10.6,WHUMP=10.75,RING=11.25,ARM=11.4)
    HI=600;fall=ride(int(1.75*HI),1.1,.45);wind=ride(int(1.5*HI),.6,.6)
    def m(t):
        if t<.5:return -.8*ease(t,.1,.47)
        if t<1.25:return -.8-4.2*ease(t,.5,.57)
        if t<3.25:return -5+sum(ease(t,a-.03,a+.06) for a in C['TICKS'])
        if t<4:return 2.2*ease(t,3.25,3.29)-1.0*ease(t,3.42,3.65)+1.4*ease(t,3.7,4.0)
        if t<5.75:return 2.6+177.4*fall[int((t-4)*HI)]
        if t<8:return 180.
        if t<9.5:return 180-181*wind[int((t-8)*HI)]
        return -1+ease(t,11.22,11.29)
    n=int(round(T['end']*FPS));M=[round(m(i/FPS),3) for i in range(n+1)]
    assert M[0]==M[n]==0 and all(M[int(t*FPS)]==180 for t in(5.8,6.25,6.5,7.9)) and M[int(9.6*FPS)]==-1 and M[int(1*FPS)]==-5 and abs(M[int(2.4*FPS)])<.01
    # every moment the minute hand runs over a number: [time, which number]
    H=[];a=m(3.99)
    for k in range(int(3.99*HI),int(9.5*HI)):
        t=k/HI;b=m(t)
        for h in range(1,37):
            if (a<h*5<=b) or (b<=h*5<a and h<36):H.append([round(t,3),h%12 or 12])
        a=b
    T.update(C,MINS=M,HOPS=H);return T
if __name__=='__main__':x=cues({'end':12.0});print(x['MINS'][::15],len(x['HOPS']))
