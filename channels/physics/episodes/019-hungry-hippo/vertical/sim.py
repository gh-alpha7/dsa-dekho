"""A donut in flight over a spinning ride. Real gravity, no air. Each throw is run twice with a fixed time step:
STILL: seen from the ground, only gravity acts. RIDE: seen by a rider, gravity + centrifugal + Coriolis. Both must agree.
Ground plan x,y in metres, centre of the ride 0,0. At the moment of the throw the frog is at (0,-R)."""
import numpy as np
G=9.81;R=1.5;W=2.               # radius of the ring of seats, turning speed in rad/s (anticlockwise from above)
SEAT=dict(frog=0.,fox=105.,hippo=180.,turtle=-105.)     # degrees from the frog, anticlockwise
DT=1e-5
def unit(deg):a=np.radians(deg);return np.array([np.sin(a),-np.cos(a)])       # place on the rim, deg from the frog
def rot(p,a):c,s=np.cos(a),np.sin(a);return np.stack([p[...,0]*c-p[...,1]*s,p[...,0]*s+p[...,1]*c],-1)
def throw(v,aim,T,w=W):
    """v = speed (m/s) and aim = direction (degrees left of straight across) as the frog feels them; T = time in the air.
    Returns times, ground-view path, rider-view path (x,y,z), where on the rim it comes down (degrees from the frog)"""
    n=int(round(T/DT));a=np.radians(aim);u=v*np.array([-np.sin(a),np.cos(a)]);vz=G*T/2
    p=np.array([0.,-R]);q=p.copy();z=zq=0.;V=u+w*np.array([R,0.]);U=u.copy();vq=vz;A=[(*p,z)];B=[(*q,zq)]
    for _ in range(n):
        vz-=G*DT;p=p+V*DT;z+=(vz+G*DT/2)*DT
        f=lambda q,U:w*w*q+2*w*np.array([U[1],-U[0]])         # centrifugal and Coriolis
        k=f(q,U);Um=U+k*DT/2;q=q+Um*DT;U=U+f(q-Um*DT/2,Um)*DT;vq-=G*DT;zq+=(vq+G*DT/2)*DT
        A.append((*p,z));B.append((*q,zq))
    A,B=np.array(A),np.array(B);t=np.arange(n+1)*DT
    C=np.stack([A[:,0]*np.cos(w*t)+A[:,1]*np.sin(w*t),-A[:,0]*np.sin(w*t)+A[:,1]*np.cos(w*t)],-1)
    assert np.abs(C-B[:,:2]).max()<2e-3,np.abs(C-B[:,:2]).max()
    r=np.hypot(*B[-1,:2]);deg=np.degrees(np.arctan2(B[-1,0],-B[-1,1]));return t,A,B,deg,r
def rim(v,aim,w=W):
    """time until the straight line reaches the ring of seats again"""
    a=np.radians(aim);V=v*np.array([-np.sin(a),np.cos(a)])+w*np.array([R,0.]);return 2*R*V[1]/(V@V)
def eater(deg):
    d={k:abs((deg-s+180)%360-180) for k,s in SEAT.items()};k=min(d,key=d.get);return k,np.radians(d[k])*R
if __name__=='__main__':
    for n,v,aim,w in(('at hippo',9,0,W),('at turtle',9,40,W),('at hippo, other way',9,0,-W)):
        T=rim(v,aim,w);_,A,B,d,r=throw(v,aim,T,w);print(n,'T',round(T,3),'ends at',round(d,1),'r',round(r,3),eater(d))
    # to himself: half a turn in the air, straight over the centre
    T=np.pi/W;Vy=2*R/T;v=np.hypot(W*R,Vy);aim=np.degrees(np.arctan2(W*R,Vy));_,A,B,d,r=throw(v,aim,T);print('self',v,aim,T,d,r,'top',A[:,2].max(),eater(d))
    for g in range(-60,61,1):
        T=rim(9,g);_,_,_,d,r=(0,0,0,*[0,0]) if 0 else (0,0,0,(np.degrees(2*np.arctan2(9*np.cos(np.radians(g)),W*R-9*np.sin(np.radians(g)))-W*T)),0)
        if g%5==0:print(g,round(d,1),end=' | ')
