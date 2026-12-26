"""200 berries fall through a tree with 78 lights (12 rows) to 13 birds. Seen from the side, flat.
Unit = distance between two lights in a row, y down, first light at (0,0). Fixed step 1/240 s, own random numbers.
Everything a berry can touch is drawn: 78 lights, the two slanted sides of the tree, 14 strings, other berries, the beaks."""
from math import sqrt,cos,sin
ROWS,N,DT=12,200,1/240
ROW=.693;RB,RL,RS=.28,.10,.03               # row distance; radius of berry, light, string
G,DRAG,E,TILT=20.,4.,.3,.8                  # gravity, air drag, bounce, random tilt of each bounce off a light (radians)
SOFT=.5                                     # slower touches than this are not bounces: no random tilt, no note
GAP=.25                                     # one berry every quarter of a second
YL=(ROWS-1)*ROW;FLOOR=14.4;H0,HB=.95,.13    # last row, snow; height of a hungry beak, growth per berry
TOP,SIDE=-1.5,-.7                          # berries start here (y), within 0.1 of the middle; the slanted sides start at SIDE
def rnd(s):                                  # xorshift, 32 bit
    s^=(s<<13)&4294967295;s^=s>>17;s^=(s<<5)&4294967295;return s
def run(seed,n,out,cnt,where,hits,rail,keep):
    """out[i,f]=x,y of berry i at step f*4 after its drop; cnt=berries per bird; where=(bird, drop time, eaten time);
    hits=(time, berry, row, column) of bounces off lights. The last berry waits until the others are eaten."""
    s=seed*2654435761%4294967295+1
    for i in range(9):s=rnd(s)
    X=[0.]*n;Y=[0.]*n;U=[0.]*n;V=[0.]*n;st=[0]*n;age=[0]*n;nh=0;made=0;lo=0;eaten=0;t=0
    nx0,ny0=ROW/(ROW*ROW+.25)**.5,.5/(ROW*ROW+.25)**.5       # normal of the slanted side (mirrored left/right)
    while eaten<n and t<240*90:
        if made<n and ((made<n-1 and t>=made*60) or (made==n-1 and eaten==n-1)):
            s=rnd(s);X[made]=(s/4294967296-.5)*.2;Y[made]=TOP;st[made]=1;where[made,1]=t*DT;made+=1
        while lo<made and st[lo]==2:lo+=1
        for i in range(lo,made):
            if st[i]!=1:continue
            U[i]-=DRAG*U[i]*DT;V[i]+=(G-DRAG*V[i])*DT;X[i]+=U[i]*DT;Y[i]+=V[i]*DT
        for i in range(lo,made):                             # berry against berry
            if st[i]!=1:continue
            for j in range(i+1,made):
                if st[j]!=1:continue
                dx=X[j]-X[i];dy=Y[j]-Y[i];d2=dx*dx+dy*dy
                if d2<4*RB*RB and d2>1e-9:
                    d=sqrt(d2);dx/=d;dy/=d;p=(2*RB-d)/2;X[i]-=dx*p;Y[i]-=dy*p;X[j]+=dx*p;Y[j]+=dy*p
                    v=(U[j]-U[i])*dx+(V[j]-V[i])*dy
                    if v<0:q=-(1+E)*v/2;U[i]-=q*dx;V[i]-=q*dy;U[j]+=q*dx;V[j]+=q*dy
        for i in range(lo,made):
            if st[i]!=1:continue
            x=X[i];y=Y[i];r0=int(round(y/ROW))
            for r in range(max(0,r0-1),min(ROWS,r0+2)):      # lights
                c=int(round(x+r/2))
                if c<0:c=0
                if c>r:c=r
                dx=x-(c-r/2);dy=y-r*ROW;d2=dx*dx+dy*dy
                if d2<(RB+RL)**2 and d2>1e-9:
                    d=sqrt(d2);dx/=d;dy/=d;x+=dx*(RB+RL-d);y+=dy*(RB+RL-d)
                    vn=U[i]*dx+V[i]*dy
                    if vn<0:
                        a=0.
                        if vn<-SOFT:s=rnd(s);a=(s/4294967296*2-1)*TILT   # a berry that only rests on a light rolls off it
                        mx=dx*cos(a)-dy*sin(a);my=dx*sin(a)+dy*cos(a);q=U[i]*mx+V[i]*my
                        if q<0:U[i]-=(1+E)*q*mx;V[i]-=(1+E)*q*my
                        q=U[i]*dx+V[i]*dy
                        if q<0:U[i]-=q*dx;V[i]-=q*dy
                        if vn<-SOFT and nh<len(hits):hits[nh,0]=t*DT;hits[nh,1]=i;hits[nh,2]=r;hits[nh,3]=c;hits[nh,4]=-vn;nh+=1
            if y<SIDE:pass
            elif y<=YL:                                      # slanted sides, one unit outside the outermost light
                for g in(-1.,1.):
                    d=((y/ROW)/2+1-g*x)*nx0
                    if d<RB+RS:
                        p=RB+RS-d;x-=g*nx0*p;y+=ny0*p;q=-g*nx0*U[i]+ny0*V[i]
                        if q<0:U[i]+=(1+E)*q*g*nx0;V[i]-=(1+E)*q*ny0;rail[i]+=1
            else:                                            # strings between the birds
                k=int(round(x));k=max(-6,min(6,k));m=.5-RB-RS
                if x-k>m:
                    x=k+m
                    if U[i]>0:U[i]*=-E
                if x-k<-m:
                    x=k-m
                    if U[i]<0:U[i]*=-E
                if y>=FLOOR-H0-HB*cnt[k+6]:
                    st[i]=2;cnt[k+6]+=1;eaten+=1;where[i,0]=k+6;where[i,2]=t*DT
            X[i]=x;Y[i]=y
            if keep and age[i]%4==0 and age[i]//4<out.shape[1]:out[i,age[i]//4,0]=x;out[i,age[i]//4,1]=y
            age[i]+=1
        t+=1
    return nh,eaten
