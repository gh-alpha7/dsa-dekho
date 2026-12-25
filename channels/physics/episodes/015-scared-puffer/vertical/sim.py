"""One fish in a round bowl, seen flat. Units: cm and seconds.
He swims straight at V. When his skin touches the glass he is scared: at once G times wider, pushed off the glass, and he swims away
towards the far side, at a random angle of A0 to A1 degrees from the line through the middle (left or right).
All the time he calms down: every HALF second without a bump undoes one bump (width / G), but never below his resting size.
When he is as wide as the bowl he is stuck."""
import random
from math import *
V=40.;G=1.1;HALF=.5;A0,A1=5.,20.
class Fish:
    def __init__(s,R,rest,r,ang,seed,off=0.):
        s.R,s.rest,s.r=R,rest,r;s.rng=random.Random(seed);s.t=0.;s.stuck=None;s.hits=[];s.sizes=[]
        s.x,s.y=(R-r)*cos(ang),(R-r)*sin(ang);s.vx=s.vy=0.;s.turn()
        s.advance(off,quiet=True)
    def turn(s):
        a=atan2(-s.y,-s.x)+radians(s.rng.uniform(A0,A1))*s.rng.choice((-1,1));s.vx,s.vy=V*cos(a),V*sin(a)
    def size(s,dt):return max(s.rest,s.r*G**(-dt/HALF))
    def gap(s):
        """time until the skin touches the glass, by bisection on the free swim"""
        f=lambda d:hypot(s.x+s.vx*d,s.y+s.vy*d)+s.size(d)-s.R
        a=1e-6;st=8e-3
        while f(a)>=0 and a<.05:a+=1e-3          # still leaving the glass
        while f(a+st)<0:a+=st
        lo,hi=a,a+st
        for _ in range(36):
            m=(lo+hi)/2
            if f(m)<0:lo=m
            else:hi=m
        return hi
    def advance(s,dt,quiet=False):
        """move on by dt, with every bump on the way"""
        end=s.t+dt
        while s.stuck is None:
            g=s.gap()
            if s.t+g>end:break
            r=s.size(g);x,y=s.x+s.vx*g,s.y+s.vy*g;s.t+=g;h=hypot(x,y);n=(x/h,y/h) if h>1e-9 else (1.,0.)
            q=min(s.R,r*G);s.hits.append((s.t,atan2(n[1],n[0]),r,q,s.t-(s.hits[-1][0] if s.hits else 0.)));s.r=q
            s.x,s.y=n[0]*(s.R-q),n[1]*(s.R-q)
            if q>=s.R:s.stuck=s.t;s.x=s.y=s.vx=s.vy=0.;break
            s.turn()
        if s.stuck is None:
            d=end-s.t;s.r=s.size(d);s.x+=s.vx*d;s.y+=s.vy*d
        s.t=end
    def scare(s,k):
        """a fright without a bump: k times wider at once, pushed towards the middle if there is no room"""
        s.r=min(s.R*.98,s.r*k);h=hypot(s.x,s.y);m=(s.R-s.r)
        if h>m:s.x*=m/h*.999;s.y*=m/h*.999
def tries(R,rest,r,n=2000,T=60,k=None):
    """how many of n random fish are stuck within T seconds, and when; k: one big fright after 3 s"""
    b=[]
    for i in range(n):
        f=Fish(R,rest,r,i*.7,i)
        if k:f.advance(3+(i%17)/20);f.scare(k)
        f.advance(T)
        if f.stuck:b.append(f.stuck)
    return len(b),(min(b),sum(b)/len(b),max(b)) if b else None
