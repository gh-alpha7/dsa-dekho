"""The simulation. A coin (treated as a point) runs on a funnel with the shape z = -K/r. Gravity 9.81, a rubbing force of MU times the
force with which it presses on the wall, always against its motion. Runge-Kutta 4, fixed step 1/4000 s. If the wall would have to pull
instead of push, the coin is in the air: plain free fall until it meets the wall, the hole or the rim."""
from math import sqrt,hypot,pi,atan2
G=9.81;K=.03;R=.42;HOLE=.05;H=1/4000;FS=200
ring=lambda r:sqrt(G*K/r)                       # speed that keeps a level circle: v*v/r = G*slope = G*K/r^2
def wall(x,y,vx,vy,mu):
    r=hypot(x,y);gx,gy=-K*x/r**3,-K*y/r**3      # (gx,gy,1) stands upright on the wall
    vz=-(gx*vx+gy*vy);v=sqrt(vx*vx+vy*vy+vz*vz)
    hv=K*(3*(x*vx+y*vy)**2/r**5-(vx*vx+vy*vy)/r**3)
    n=(G-hv)/(gx*gx+gy*gy+1);N=n*sqrt(gx*gx+gy*gy+1);f=mu*max(N,0)/v if v>1e-9 else 0
    return n*gx-f*vx,n*gy-f*vy,N,vz,v
def sim(r,push,mu,T=60.,h=H):
    """start at distance r with a sideways speed. Returns a dict: p = [x,y,z] every 1/FS s, v = speed, laps = moments of each full turn, end = 'hole' or 'rim' or None"""
    x,y,vx,vy=r,0.,0.,push;out=[];sp=[];laps=[];a0=0.;turn=0.;ev=round(1/FS/h);n=0;air=False;z=-K/r;vz=0.;end=None;took=None;E0=push**2/2-G*K/r
    lost=0.;emax=0.
    for k in range(round(T/h)+1):
        if not air:
            _,_,N,vz,v=wall(x,y,vx,vy,mu);z=-K/hypot(x,y)
            if N<0:air=True;took=(k*h,hypot(x,y))
        v=sqrt(vx*vx+vy*vy+vz*vz)
        if k%ev==0:out.append((x,y,z));sp.append(v)
        d=hypot(x,y)
        if d<=HOLE and z<=-K/HOLE+1e-3:end='hole';break
        if d>=R:end='rim';break
        if air:
            assert z>-K/max(d,1e-9)-1e-6,('hits the wall again',k*h,d,z)
            x+=vx*h;y+=vy*h;z+=vz*h-G/2*h*h;vz-=G*h
        else:
            f=lambda q:(q[2],q[3],*wall(*q,mu)[:2]);q=(x,y,vx,vy)
            a=f(q);b=f([q[i]+h/2*a[i] for i in range(4)]);c=f([q[i]+h/2*b[i] for i in range(4)]);e=f([q[i]+h*c[i] for i in range(4)])
            if mu==0 :emax=max(emax,abs(v*v/2+G*z-E0))
            x,y,vx,vy=[q[i]+h/6*(a[i]+2*b[i]+2*c[i]+e[i]) for i in range(4)]
        a1=atan2(y,x);da=(a1-a0+pi)%(2*pi)-pi if push else 0;a0=a1;turn+=da
        if turn>=2*pi*(n+1):n+=1;laps.append(round(k*h,4))
    return dict(p=out,s=sp,laps=laps,end=end,t=k*h,turn=turn/2/pi,vel=(vx,vy,vz),air=took,emax=emax,vend=v)
if __name__=='__main__':
    for h in(1/2000,1/4000,1/8000):o=sim(.385,ring(.385),.006,h=h);print('step',h,'time',round(o['t'],4),'turns',round(o['turn'],4),'speed at the hole',round(o['vend']*3.6,3))
    for mu in(.003,.006,.009):o=sim(.385,ring(.385),mu);print('rubbing',mu,'time',round(o['t'],2),'turns',round(o['turn'],2),'km/h',round(o['s'][0]*3.6,2),'to',round(o['vend']*3.6,2))
