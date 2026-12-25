"""Everybody lives on one circle. CAM, CHOR, HALWAI = angle for every frame (camera angle, then each man relative to it, whole laps included).
0 = bottom of the picture, + = to the right. Picture, foot dust and step sounds all use only these lists."""
import math
FPS=30;TAU=2*math.pi
def pchip(K):   # smooth and never overshooting
    x=[k[0] for k in K];y=[k[1] for k in K];n=len(K);h=[x[i+1]-x[i] for i in range(n-1)];d=[(y[i+1]-y[i])/h[i] for i in range(n-1)];m=[0]*n;m[0],m[-1]=0,0
    for i in range(1,n-1):
        if d[i-1]*d[i]>0:a=2*h[i]+h[i-1];b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])
    def f(t):
        if t<=x[0]:return y[0]
        if t>=x[-1]:return y[-1]
        i=max(j for j in range(n) if x[j]<=t);i=min(i,n-2);u=(t-x[i])/h[i]
        return y[i]*(1+2*u)*(1-u)**2+m[i]*h[i]*u*(1-u)**2+y[i+1]*u*u*(3-2*u)+m[i+1]*h[i]*u*u*(u-1)
    return f
G=.165
def cues(T):
    C=dict(HIT=.5,ZOOM=.9,FLIP=2.75,BONK=3.0,TOK=3.75,PLOP=4.0,SEE=4.5,GULP=5.0,RUN2=5.25,HIT2=5.75,ZOOM2=6.0,BULB=6.5,FLIP2=7.25,PLUCK=8.5,EMPTY=8.75,TURN=9.0,SOFT=9.5,SHUT=10.0,SNATCH=10.5,CLACK=10.75,OPEN=11.0,RAGE=11.25)
    n=int(round(T['end']*FPS))
    def speed(t):
        r=lambda a,b:max(0,min(1,(t-a)/(b-a)))
        slow=.1+.9*(lambda x:x*x*(3-2*x))(max(r(0,.28)*(t<6),1-r(11.6,11.93) if t>6 else 0))   # a breath of slow motion at the cut, so the cover can be read
        return slow*((1-r(2.97,3.03))+r(5.2,5.45)*(1-r(8.55,8.8))+r(11.0,11.35))
    s=[0];
    for i in range(n*10):s.append(s[-1]+(speed(i/300)+speed((i+1)/300))/2)
    CAM=[s[i*10]/s[-1]*TAU for i in range(n+1)]
    c1=pchip([(0,G),(.45,G),(.75,G+.03),(1.05,.62),(1.7,2.9),(2.4,TAU-1.05),(2.75,TAU-.5),(3.0,TAU-.105),(3.08,TAU-.105)])
    def chor(t):
        if t<=3.0:return c1(t)
        return TAU+pchip([(3.0,-.105),(3.08,-.11),(3.4,-.2),(5.2,-.19),(5.5,-G),(6.1,-G),(7.0,.115),(8.5,.115),(8.9,.17),(9.2,.21),(10.05,.21),(10.45,.125),(10.62,.13),(11.3,G+.02),(12.0,G)])(t)
    halwai=pchip([(0,-G),(.95,-G),(2.0,0),(2.9,.03),(3.0,.05),(3.1,.1),(3.4,.18),(5.2,.18),(5.5,G),(5.95,G+.02),(6.15,.8),(6.45,2.75),(6.85,3.3),(7.25,TAU-.7),(7.5,TAU-.27),(7.75,TAU-.24),(8.4,TAU-.12),(8.6,TAU-.12),(9.0,TAU-.15),(10.9,TAU-.15),(11.3,TAU-G-.02),(12.0,TAU-G)])
    CH=[chor(i/FPS) for i in range(n+1)];HA=[halwai(i/FPS) for i in range(n+1)]
    assert abs(CAM[n]-TAU)<1e-9 and abs(CH[n]-CH[0]-TAU)<1e-6 and abs(HA[n]-HA[0]-TAU)<1e-6,'laps'
    assert all(CH[i]<HA[i]+TAU+1e-9 for i in range(0,91)) and all(HA[i]<CH[i] for i in range(170,n+1)),'nobody may pass through the other'
    # a step at every half turn of the legs
    k=12;ST=[]
    for w,L in(('c',CH),('h',HA)):
        for i in range(n):
            a=(CAM[i]+L[i])*k/math.pi;b=(CAM[i+1]+L[i+1])*k/math.pi
            if int(b)>int(a):ST.append([round((i+(int(b)-a)/(b-a))/FPS,3),w])
    T.update(C,CAM=[round(v,5) for v in CAM],CHOR=[round(v,5) for v in CH],HALWAI=[round(v,5) for v in HA],STEPS=sorted(ST));return T
if __name__=='__main__':
    x=cues({'end':12.0})
    for i in range(0,361,15):print(i/30,[round(x[k][i],2) for k in('CAM','CHOR','HALWAI')])
    print(len(x['STEPS']))
