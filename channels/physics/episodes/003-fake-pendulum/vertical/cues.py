"""Real simulation: 15 pendulums on one axle, seen along the axle. Pendulum k makes N whole swings in 26 s (26, 25 ... 12), so all line up again at 26 s.
One rod (FAKE) is cut too long: it makes 16.5 swings instead of 17. Full pendulum equation, no small-angle shortcut, no drag. python3 cues.py = the numbers."""
from math import sin,cos,sqrt,pi,radians,degrees
G=9.81;TT=26.;A0=radians(26);DT=1/960;FPS=120
N=list(range(26,11,-1));FAKE=9;NF=16.5;REL=1.
def agm(a,b):
    while abs(a-b)>1e-15:a,b=(a+b)/2,sqrt(a*b)
    return a
def length(n):   # rod length (m) with exactly n swings in TT, for swings of size A0 (exact period formula)
    return G*(TT/n*agm(1,cos(A0/2))/(2*pi))**2
GOOD=[length(n) for n in N];LEN=[length(NF) if i==FAKE else l for i,l in enumerate(GOOD)]
def run():
    S=[[A0,0.] for _ in LEN];P=[];hits=[];n=0;M=int(TT/DT)
    while True:
        if n%8==0:P.append([round(s[0],5) for s in S])
        if n==M:return P,sorted(hits),S
        n+=1
        for i,s in enumerate(S):
            k=-G/LEN[i];a,v=s;h=DT
            k1=k*sin(a);k2=k*sin(a+h/2*v);k3=k*sin(a+h/2*(v+h/2*k1));k4=k*sin(a+h*(v+h/2*k2))
            b=a+h*v+h*h/6*(k1+k2+k3);s[1]=v+h/6*(k1+2*k2+2*k3+k4);s[0]=b
            if a*b<0:hits.append([round((n-1+a/(a-b))*DT,3),i,1 if v>0 else -1])
def cues(T):
    P,H,S=run();e=P[-1]
    assert all((abs(a-A0)<1e-3)==(i!=FAKE) for i,a in enumerate(e)) and abs(e[FAKE]+A0)<1e-3,e
    h=P[int(TT/2*FPS)];assert abs(h[FAKE])<.01 and all(abs(abs(a)-A0)<1e-3 for i,a in enumerate(h) if i!=FAKE),h
    assert round((LEN[FAKE]-GOOD[FAKE])*100,1)==3.5
    # video time -> pendulum time: held, real speed, slow at half time, real speed, slow at the meeting
    w=[[0,0],[REL,0]]
    for s,v in((12.6,1),(13.35,.4),(24.9,1),(26.,.5)):w.append([round(w[-1][0]+(s-w[-1][1])/v,4),s])
    def vid(s):
        for (a,x),(c,y) in zip(w[1:],w[2:]):
            if s<=y:return a+(c-a)*(s-x)/(y-x)
        return w[-1][0]
    T.update(path=P,hits=[h+[round(vid(h[0]),3)] for h in H],len=LEN,fake=FAKE,warp=w,fps=FPS,rel=REL,meet=w[-1][0],a0=A0,
        s={str(x):round(vid(x),3) for x in(8.2,13,17)},card=w[-1][0]+1.75,loop=round(T['end']-.75,3))
    return T
if __name__=='__main__':
    P,H,S=run()
    for i,l in enumerate(LEN):print(i+1,'swings',NF if i==FAKE else N[i],'rod %.1f cm'%(l*100),'angle at 13 s %.2f, at 26 s %.2f'%(degrees(P[13*FPS][i]),degrees(P[-1][i])))
    d=LEN[FAKE]-GOOD[FAKE];print('fake %.2f cm (%.1f %%) too long'%(d*100,d/GOOD[FAKE]*100),'notes left to right',sum(h[2]>0 for h in H)/TT)
    # how close do the 14 come to a full line-up before 26 s? largest spread of the angles, best moment in 0.5..25.5 s
    q=[(max(p[i] for i in range(15) if i!=FAKE)-min(p[i] for i in range(15) if i!=FAKE),k/FPS) for k,p in enumerate(P) if .7<k/FPS<25.3];print('smallest spread in between: %.1f deg at %.2f s'%(degrees(min(q)[0]),min(q)[1]))
    from collections import Counter
    for t in(TT/4,TT/3,TT*2/3):print(round(t,2),Counter(round(degrees(a)) for a in P[round(t*FPS)]))
