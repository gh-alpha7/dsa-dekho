"""Runs sim.py for every shot, turns simulation time into film time, saves the melon for every film frame.
Stops the build if a claim of content.json is not so. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
import bisect
FPS=30
PX=310/R                          # pixels per km when the whole Earth fills the picture
MUZ=14.                           # the muzzle is 14 degrees to the right of the top of the mountain, all shots start there
HIT=340.                          # the goat's behind, degrees after the muzzle
MEL=26/PX                         # drawn radius of the melon in km
CRAB,PENG,CAT=71.,150.,292.       # places of the animals, degrees after the muzzle
MT=[(-33,0),(-24,34),(-17,86),(21,86),(26,34),(33,0)]   # outline of the mountain: degrees from its top, pixels above the ground
def track(o,t0,t1,frames):
    """place of the melon in film frames 0..frames while simulation time runs from t0 to t1 evenly"""
    X=[q[0] for q in o];r=[]
    for i in range(frames+1):
        t=t0+(t1-t0)*i/frames;k=min(max(1,bisect.bisect_left(X,t)),len(X)-1);p,q=o[k-1],o[k];u=(t-p[0])/(q[0]-p[0]);r.append([round(p[1]+u*(q[1]-p[1]),3),round(p[2]+u*(q[2]-p[2]),2),round(t)])
    return r
def warp(o,t1,frames):
    """like track, but the film clock runs faster when the melon is far away (rate goes with the distance)"""
    w=[0.]
    for p,q in zip(o,o[1:]):w.append(w[-1]+(q[0]-p[0])/q[2]**1.15)
    k1=bisect.bisect_left([q[0] for q in o],t1);r=[]
    for i in range(frames+1):
        s=w[k1]*i/frames;k=min(max(1,bisect.bisect_left(w,s)),len(w)-1);u=(s-w[k-1])/(w[k]-w[k-1]);p,q=o[k-1],o[k];r.append([round(p[j]+u*(q[j]-p[j]),3) for j in (1,2,0)])
    return r
rad=lambda a,r:(r*sin(radians(a)),r*cos(radians(a)))
def box(at,half,high):
    """points of the drawn animal, km: standing on the ground at angle `at`"""
    s,c=sin(radians(at)),cos(radians(at));P=[]
    for i in range(-6,7):
        for j in range(0,7):
            x,y=half*i/6/PX,R+high*j/6/PX;P.append((x*c+y*s,-x*s+y*c))
    return P
def touched(o,P,upto=HIT):
    m=1e9
    for q in o:
        if q[1]>upto:break
        X,Y=rad(q[1],q[2]);m=min(m,min(hypot(X-a,Y-b) for a,b in P))
    return m-MEL                  # below 0 = the melon touches
def cues(T):
    f=lambda t:round(t*FPS)/FPS
    s3,s5,ci,day,out=fly(3,9e3),fly(5,9e3),fly(VC,2.4e4),fly(8.7,9e4),fly(9.5,4e5)
    assert s3[-1][2]==R and s5[-1][2]==R and round(VC,1)==6.5 and round(H/8.849)==339
    assert abs(s5[-1][1]-CRAB)<1.5
    assert max(abs(q[2]-R0) for q in ci)<1e-3                                    # always 3,000 km up
    assert not any(fly(v/100,2e4)[-1][2]==R and fly(v/100,2e4)[-1][1]>180 for v in range(20,2000,20))   # nobody on the far half is ever hit
    # the scene draws the paths as conic sections; the simulated places must lie on them
    ec={k:R0*v*v/MU-1 for k,v in dict(B=3,C=5,D=VC,F=8.7,G=9.5).items()}
    for k,o in dict(B=s3,C=s5,D=ci,F=day,G=out).items():
        for q in o[:-1]:assert abs(q[2]/(R0*(1+ec[k])/(1+ec[k]*cos(radians(q[1]))))-1)<2e-4,(k,q)
    # slope of the mountain: no shot runs through it
    for o in (s3,s5):
        for q in o:
            a=q[1]+MUZ
            for (a0,h0),(a1,h1) in zip(MT[3:],MT[4:]):
                if a0<=a<=a1:assert (q[2]-R)*PX>h0+(h1-h0)*(a-a0)/(a1-a0)+12,(a,(q[2]-R)*PX)
    V={};shots={}
    V['A']=.45;k=round(.45*FPS);th=at_angle(ci,HIT)[0];shots['A']=dict(s=0.,fr=track(ci,th-1000*1.05,th,k))
    V['A']=k/FPS
    V['B']=f(2.2);b=f(3.0);shots['B']=dict(s=b,fr=track(s3,0,s3[-1][0],round(s3[-1][0]/1450*FPS)))
    V['C']=f(4.35);b=f(4.8);shots['C']=dict(s=b,fr=track(s5,0,s5[-1][0],round(s5[-1][0]/1450*FPS)))
    V['D']=f(6.9);b=f(7.3);shots['D']=dict(s=b,fr=track(ci,0,1400,48)+track(ci,1400,th,84)[1:]);V['D2']=b+(len(shots['D']['fr'])-1)/FPS
    V['E']=V['D2']+f(1.35);b=V['E']+f(.5);per=2*pi*sqrt(R0**3/MU);fr=[];laps=[]
    for n,d in enumerate((1.3,1.2)):
        q=track(ci,0,per,round(d*FPS));q=[[a+360*n,r,t+per*n] for a,r,t in q];fr+=q if not fr else q[1:];laps.append(round(b+(len(fr)-1)/FPS,3))
    shots['E']=dict(s=b,fr=fr);V['S']=laps[-1]                                   # from here on it is a space station
    q=[[a,r,t] for a,r,t in track(ci,0,per,round(1.2*FPS))];shots['S']=dict(s=V['S'],fr=q);V['F']=V['S']+f(1.2)
    td=at_angle(day,HIT)[0];b=V['F']+f(.6);shots['F']=dict(s=b,fr=warp(day,td,round(4.6*FPS)));V['F2']=b+(len(shots['F']['fr'])-1)/FPS
    V['G']=V['F2']+f(1.4);b=V['G']+f(.6);shots['G']=dict(s=b,fr=warp(out,9e4,round(2.7*FPS)))
    V['H']=V['G']+f(3.6);END=V['H']+f(5.2);b=END-f(.9);shots['H']=dict(s=b,fr=track(ci,0,th-1000*1.05-60,round(.9*FPS)))
    assert abs(td/3600-24)<.25
    e=9.5**2/2-MU/R0;assert e>0
    # any speed: who can be touched?
    who={'crab':box(CRAB,46,46),'penguin':box(PENG,26,78),'cat':box(CAT,50,42)};best={k:(1e9,0) for k in who}
    for v in [x/100 for x in range(150,1500,5)]+[5.80+x/1000 for x in range(0,120,2)]:
        o=fly(v,3e4 if v<8 else 4e3,h=10.)
        for k,P in who.items():
            m=touched(o,P)
            if m<best[k][0]:best[k]=(m,v)
        if v>8:                                                                  # the way back in of the long ellipses: same shape mirrored
            o2=[(0,360-q[1],q[2]) for q in reversed(o)]
            for k,P in who.items():
                m=min(touched(o2,P),best[k][0]);best[k]=(m,v) if m<best[k][0] else best[k]
    assert best['crab'][0]<0 and best['penguin'][0]<0 and best['cat'][0]>0,best
    T.update(ec=ec,V=V,shots=shots,laps=laps,MUZ=MUZ,HIT=HIT,CRAB=CRAB,PENG=PENG,CAT=CAT,MT=MT,R=R,R0=R0,PX=PX,end=END)
    T['info']=dict(best={k:(round(a*PX,1),v) for k,(a,v) in best.items()},land3=s3[-1][:2],land5=s5[-1][:2],day=td/3600,far=max(q[2] for q in day)-R,lap=per/60);return T
if __name__=='__main__':
    T=cues({});print(T['V'],T['end'],T['laps']);print(T['info']);print({k:(round(s['s'],2),round(s['s']+(len(s['fr'])-1)/30,2)) for k,s in T['shots'].items()})
