"""Runs sim.py for every scene and saves the weights for every film frame. Stops the build if a claim of content.json is not so.
python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
FPS=30;SLOW=10
SIPS=[.75,2.05,3.2,5.35,6.75];SIP=.85        # seconds after the bird let go; each sip lasts SIP
r=lambda a:np.round(a,4).tolist()
def one(n,closed,long,till,slow,lead,name,info):
    """film of one drop: rows from `lead` film seconds before the release to `till` film seconds after it"""
    rows,joint,mv,y0=fall(n,closed,long,till/slow+.002,FPS*slow);hit=max(joint);still=max(abs(m[1]) for m in mv if m[0]<hit)
    f=(2*(long-closed)/3/G)**.5;v=next(m[2]-G*(m[0]-hit) for m in mv if m[0]>hit)
    info[name]=dict(hit=round(hit,4),formula=round(f,4),head_moved_before=still,speed_after=round(v,2),kmh=round(v*3.6,1))
    assert still<1e-9 and abs(hit/f-1)<.01 and abs(v/G/hit-1)<.01
    L=round(lead*FPS);return np.concatenate([np.repeat(y0[None],L,0),rows]),hit,joint
def cues(T):
    V={};info={}
    V['s0']=.02                                            # frame 0 is 0.02 s after the release, so the gap is visible
    V['relA']=-V['s0']*SLOW
    A,h,jA=one(61,.16,1.2,3.6,SLOW,0,'1.2 m',info);V['hitA']=V['relA']+h*SLOW;V['B']=3.4
    V['relB']=3.8;V['hitB']=V['relB']+h*SLOW;V['C']=6.9;V['relC']=7.7;V['hitC']=V['relC']+h*SLOW;V['D']=11.1
    V['relD']=11.9;D,hd,jD=one(121,1.,20.,2.0,1,.8,'20 m',info);V['hitD']=V['relD']+hd;V['E']=13.9
    V['zoom']=14.7;V['relE']=15.8;E,he,jE=one(401,4.,1000.,8.6,1,0,'1 km',info);V['hitE']=V['relE']+he;V['F']=25.2;END=30.
    # height of the lowest coil of the falling pile over his head: that is where the news is
    def news(rows,joints,rel,slow,n):
        o=[]
        for i,y in enumerate(rows):
            t=i/FPS/slow;k=sum(1 for q in joints if q<=t and t>0);o.append(float(y[n-1-k]))
        return r(np.array(o))
    V['relF']=END+V['relA'];F=lift(61,.16,1.2,V['relF']-V['F']+.05,FPS,.24);y0=hang(61,.16,1.2)[0]
    m=len(F);k=round((V['relF']-V['F'])*FPS);off=np.abs(F-y0).max(1);info['F still off by (m) at the end']=(off[k],off[k-30])
    assert off[k]<.004
    q=np.clip((np.arange(m)-(k-24))/24,0,1)[:,None];F=F*(1-q)+y0*q      # last 3 mm: exact rest position, so that the loop closes
    info['1 km: fastest top (km/h)']=round(float(np.max(-np.diff(E[:,-1]))*FPS*3.6))
    assert len(SIPS)==5 and SIPS[-1]+SIP<he and all(b-a>SIP+.2 for a,b in zip(SIPS,SIPS[1:]))
    assert round(hd,1)==1.1 and 285<info['1 km']['kmh']<295
    assert abs(E[int(he*FPS)][0])<1e-6 and abs(D[24+int(hd*FPS)][0])<1e-6 and abs(A[int(h*300)][0])<1e-6      # picture and hit times agree
    T.update(V={k:round(v,4) for k,v in V.items()},SLOW=SLOW,G=G,SIPS=SIPS,SIP=SIP,he=he,
        A=r(A),nA=news(A,jA,0,SLOW,61),jA=r(np.array(jA)),D=r(D[:,:]),jD=r(np.array(jD)),nD=news(D[24:],jD,0,1,121),
        E0=r(E[0]),E=r(E[:,:40]),Elast=int(he*FPS)-14,Eend=r(E[int(he*FPS)-14:int(he*FPS)+1]),Etop=r(E[:,-1]),nE=news(E,jE,0,1,401),F=r(F),end=END);T['info']=info;return T
if __name__=='__main__':
    T=cues({});print(T['V']);[print(k,v) for k,v in T['info'].items()]
