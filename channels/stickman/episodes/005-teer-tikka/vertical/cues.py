"""Flight of the arrow round the tiny planet. pa[] = angle (radians) of the arrow's tail at 120 samples a second, from release to catch.
It moves at a steady speed, stands still for 3 frames at each hit, and goes faster while the whole planet is in the picture."""
import math
ITEMS=[('tomato',1.25),('paneer',2.0),('mirch',2.75),('onion',3.5)]     # the first one is the answer
FS=120;REL=.5;CATCH=8.0;FIRE=6.5;HOLD=.1
def cues(T):
    T['hits']=[t for _,t in ITEMS];T['REL']=REL;T['CATCH']=CATCH;T['FIRE']=FIRE;T['HOLD']=HOLD
    T['WIDE']=[4.25,4.8,5.35,6.0]                      # zoom out from-to, zoom in from-to
    T['BITE']=[9.5,9.75,10.0,10.25]
    def v(t):
        if any(h<=t<h+HOLD for h in T['hits']):return 0.
        if 3.8<=t<4.25:return .35                      # heavy with four things: it crawls while the onion man dances
        if t<4.3:return 1.
        if t<4.9:return 1+.55*(t-4.3)/.6
        if t<5.5:return 1.55
        if t<6.1:return 1+.55*(6.1-t)/.6
        return 1. if t<7. else .8
    n=int((CATCH-REL)*FS);a=[0.]
    for i in range(n):a.append(a[-1]+v(REL+i/FS)/FS)
    T['pa']=[round(x/a[-1],5) for x in a]               # 0..1 of the whole way
    return T
