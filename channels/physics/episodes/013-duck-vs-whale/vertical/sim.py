"""Exact simulation, hit by hit: a small body (the duck) between a wall and a heavy body that slides in. No friction, no energy lost in a hit.
x = free room between wall and duck (m), X = free room between wall and heavy body minus the duck's width, so they touch when X == x."""
from math import atan2,sqrt,sinh,asinh,atan,exp,pi
M0=.1;X0=.2;V0=.5                    # duck 100 g, 20 cm of room behind it, every guest comes with 0.5 m/s
def run(ratio):
    """events (t, X, x, V, v, kind) after each hit, t=0 at the first hit. V, v > 0 = away from the wall. kind 0 guest, 1 wall"""
    t,X,x,V,v=0.,X0,X0,-V0,0.;ev=[];e0=ratio*V*V
    while True:
        p=ratio*V+v;c=p/(ratio+1);V,v=2*c-V,2*c-v                 # guest and duck: elastic
        ev.append((t,X,x,V,v,0))
        if v>=0:break                                               # duck goes away from the wall and the guest is faster: no more hits
        d=x/-v;t+=d;X+=V*d;x=0.;v=-v;ev.append((t,X,x,V,v,1))        # wall
        if v<=V:break
        d=(X-x)/(v-V);t+=d;X+=V*d;x=X
    assert abs(ratio*V*V+v*v-e0)<1e-9*e0,'energy'
    return ev
def state(ev,t):
    """(X, x, hits so far) at time t"""
    if t<ev[0][0]:return X0-V0*(t-ev[0][0]),X0,0
    lo,hi=0,len(ev)
    while hi-lo>1:
        m=(lo+hi)//2
        if ev[m][0]<=t:lo=m
        else:hi=m
    a,X,x,V,v,_=ev[lo];return X+V*(t-a),x+v*(t-a),lo+1
def least(ev):                      # smallest X: on a line between two hits it is at one end
    return min(e[1] for e in ev)
if __name__=='__main__':
    for n in range(5):
        r=100**n;ev=run(r);s=atan(1/10**n)
        print(f'{r:>11,}x: {len(ev)} bumps ({sum(e[5] for e in ev)} on the wall), half circle / one step = {pi/s:.3f}, room left {least(ev)*1000:.4f} mm, duck top speed {max(abs(e[4]) for e in ev)*3.6:.1f} km/h, guest leaves with {ev[-1][3]:.4f} m/s, duck {ev[-1][4]:.4f} m/s, first to last hit {ev[-1][0]:.3f} s')
