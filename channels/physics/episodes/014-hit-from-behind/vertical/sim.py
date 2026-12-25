"""A melon fired level from a cannon 3,000 km above an airless, non-spinning Earth. Newton's gravity, Runge-Kutta 4. Units km, s."""
from math import *
MU=398600.44;R=6371.;H=3000.;R0=R+H
def fly(v,tmax,h=1.,every=1,stop=True):
    """rows (time, angle from the muzzle in degrees, unwrapped, distance from the middle, speed). Ends on the ground."""
    s=[0.,R0,v,0.];t=0.;out=[(0.,0.,R0,v)];ang=0.;n=0
    def f(s):
        k=-MU/(s[0]**2+s[1]**2)**1.5;return [s[2],s[3],k*s[0],k*s[1]]
    while t<tmax:
        a=f(s);b=f([x+h/2*y for x,y in zip(s,a)]);c=f([x+h/2*y for x,y in zip(s,b)]);d=f([x+h*y for x,y in zip(s,c)])
        s=[x+h/6*(p+2*q+2*r+u) for x,p,q,r,u in zip(s,a,b,c,d)];t+=h;n+=1
        g=degrees(atan2(s[0],s[1]))%360
        while g<ang%360-180:g+=360
        ang=ang-ang%360+g;r=hypot(s[0],s[1])
        if stop and r<=R:
            p=out[-1] if every==1 else (t-h,ang,r,0);q=(p[2]-R)/(p[2]-r) if p[2]>r else 0
            out.append((p[0]+q*(t-p[0]),p[1]+q*(ang-p[1]),R,hypot(s[2],s[3])));break
        if n%every==0:out.append((t,ang,r,hypot(s[2],s[3])))
    return out
def at_angle(o,a):
    for p,q in zip(o,o[1:]):
        if q[1]>=a:
            u=(a-p[1])/(q[1]-p[1]);return p[0]+u*(q[0]-p[0]),p[2]+u*(q[2]-p[2])
VC=sqrt(MU/R0);VE=VC*sqrt(2)
if __name__=='__main__':
    print('circle',VC,'escape',VE,'lap min',2*pi*R0/VC/60)
    for v in (2,3,4,4.5,5,5.5,5.8,5.86,5.87):
        o=fly(v,12000);e=o[-1];print(v,'landed' if e[2]==R else 'round','t',round(e[0]),'angle',round(e[1],1))
    c=fly(VC,40000);print('circle heights',min(x[2] for x in c)-R,max(x[2] for x in c)-R)
    w=sqrt(MU*(2/R0-1/(MU*(86400/2/pi)**2)**(1/3)));print('1 day speed',w)
    o=fly(8.7,100000);print('8.7: back at hit angle 344 deg',at_angle(o,344),'h',at_angle(o,344)[0]/3600,'full',at_angle(o,360)[0]/3600,'farthest',max(x[2] for x in o))
    o=fly(9.5,3e6,h=10.);print('9.5: angle',o[-1][1],'r',o[-1][2],'v',o[-1][3],'energy',9.5**2/2-MU/R0)
