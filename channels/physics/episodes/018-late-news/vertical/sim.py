"""A hanging spring as a row of equal weights with equal springs between them, one dimension, real gravity.
y = height above the lowest weight at rest, weight 0 = his head, weight n-1 = the end the bird holds.
Springs pull only when stretched. Coils that touch stay together from then on (no bounce). No air."""
import numpy as np
G=9.81
def hang(n,closed,long):
    """positions of the weights at rest: spring j (above weight j) carries j+1 weights. Returns y and k/m"""
    gap=closed/(n-1);s=long-closed;c=G*n*(n-1)/2/s                    # sum of (j+1) G/c = s
    return np.concatenate([[0],np.cumsum(gap+np.arange(1,n)*G/c)]),c,gap
def fall(n,closed,long,till,fps,lead=0.):
    """let go at time 0. Rows of positions every 1/fps from -lead on, the time each joint closed, and what the head did"""
    y,c,gap=hang(n,closed,long);v=np.zeros(n);dt=min(.02/np.sqrt(c),1/fps/40);sub=int(np.ceil(1/fps/dt));dt=1/fps/sub
    y0=y.copy();lab=np.arange(n);rows=[y.copy()]*int(round(lead*fps));closed_at=[None]*(n-1);t=0.;moved=[];w=np.arange(n)*gap
    for f in range(int(round(till*fps))+1):
        rows.append(y.copy());moved.append((t,y0[0]-y[0],-v[0]))
        for _ in range(sub):
            F=c*np.maximum(np.diff(y)-gap,0);a=np.full(n,-G);a[:-1]+=F;a[1:]-=F
            m=np.bincount(lab,minlength=n)[lab];a=np.bincount(lab,a,n)[lab]/m   # a stuck pile moves as one
            v=v+a*dt;y=y+v*dt;t+=dt
            j=np.nonzero((np.diff(y)<=gap)&(lab[1:]!=lab[:-1]))[0]
            if len(j):
                for q in j:
                    closed_at[q]=t;A,B=lab[q],lab[q+1]
                    lab[lab==B]=A
                m=np.bincount(lab,minlength=n)[lab];v=np.bincount(lab,v,n)[lab]/m;z=np.bincount(lab,y-w,n)[lab]/m;y=z+w
    return np.array(rows),closed_at,moved,y0
def lift(n,closed,long,till,fps,damp):
    """the bird holds the top, the worm starts rolled up; springs, gravity and a brake inside the springs"""
    y0,c,gap=hang(n,closed,long);top=y0[-1];y=top-np.arange(n)[::-1]*gap;v=np.zeros(n);dt=min(.02/np.sqrt(c),.2/(damp*c),1/fps/40);sub=int(np.ceil(1/fps/dt));dt=1/fps/sub;rows=[]
    for f in range(int(round(till*fps))+1):
        rows.append(y.copy())
        for _ in range(sub):
            F=np.maximum(c*(np.diff(y)-gap)+damp*c*np.diff(v),0);a=np.full(n,-G);a[:-1]+=F;a[1:]-=F;v=v+a*dt;v[-1]=0;y=y+v*dt
            for q in range(n-2,-1,-1):
                if y[q+1]-y[q]<gap:y[q]=y[q+1]-gap;v[q]=min(v[q],v[q+1])
    return np.array(rows)
if __name__=='__main__':
    for n,cl,L in((81,.16,1.2),(161,.16,1.2),(121,1.,20.),(401,4.,1000.)):
        tc=(2*(L-cl)/3/G)**.5;r,cat,mv,y0=fall(n,cl,L,tc*1.15,400/tc**.0 if L<30 else 60)
        last=max(cat);k=[m for m in mv if m[0]<last]
        print(L,'formula',round(tc,4),'sim last coil',round(last,4),'head moved before',max(abs(m[1]) for m in k),'m =',max(abs(m[1]) for m in k)/L,'speed after',mv[-1][2], [ (round(q*last,3),round(float(np.interp(q*last,[m[0] for m in mv],[m[1] for m in mv])),5)) for q in(.5,.8,.9,.95)])
    r=lift(81,.16,1.2,5,30,.02);y0=hang(81,.16,1.2)[0]
    print([round(float(x[0]),4) for x in r[::10]])
