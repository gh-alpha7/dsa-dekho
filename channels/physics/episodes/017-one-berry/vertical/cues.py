"""Runs sim.py once with the chosen seed, puts its clock on the film's clock and saves every berry for every film frame.
Stops the build if a claim of content.json is not so. python3 cues.py prints the numbers.
python3 cues.py search 60000: how the seed was found (needs numba, about 16 minutes)."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,sim
from sim import ROW,ROWS,N,RB,RL,RS
SEED=39042;PCT=87                             # PCT: in 87 of 100 runs bird 1 gets nothing (60,000 runs)
def film_run(seed,f=sim.run):
    o=np.full((N,1000,2),np.nan);c=np.zeros(13,np.int64);w=np.zeros((N,3));h=np.zeros((20000,5));r=np.zeros(N,np.int64)
    n,e=f(seed,N,o,c,w,h,r,True);assert e==N;return o,c,w,h[:n],r
def passes(p):
    """for every row: sample at which the berry gets below the lights, and how many lights of the row lie left of it"""
    R=[]
    for r in range(ROWS):k=int(np.where(p[:,1]>r*ROW)[0][0]);R.append((k,int(np.floor(p[k,0]+r/2+1))))
    return R
def cues(T):
    from scipy.interpolate import PchipInterpolator
    o,c,w,h,rail=film_run(SEED);L=N-1;near=80
    assert c.tolist()==[1,2,4,15,29,38,36,37,24,11,2,1,0] and w[L,0]==0 and w[near,0]==1,c
    gl=[g for _,g in passes(o[L])];gn=[g for _,g in passes(o[near])];assert gl==[0]*12 and gn==[0]*9+[1]*3 and rail[L]==0,(gl,gn,rail[L])
    at=lambda i,k:w[i,1]+k/60
    sl=[at(L,k) for k,_ in passes(o[L])];sn=[at(near,k) for k,_ in passes(o[near])]
    # film clock (s) against simulation clock (s)
    V=dict(out=2.3,near0=5.3,near=7.9,freeze=9.0,many=10.7,go=12.8,last=17.3,fed=23.9,ask=25.8,W=29.4);END=30.3
    s1=sn[9]+1.0;K=[(-1,13.2),(0,14.6),(2.3,17.9),(V['near0'],22.75),(V['near'],sn[9]),(V['freeze'],s1),(V['go'],s1),(V['last'],w[L,1]),(V['last']+5.3,sl[11]),(V['fed'],w[L,2]),(END+1,w[L,2]+3)]
    K.insert(8,(V['last']+2.75,(w[L,1]+sl[11])/2))
    S=PchipInterpolator(*zip(*K));g=np.arange(-1,END+1,1/600);sg=S(g);F=lambda s:round(float(np.interp(s,sg,g)),3)   # simulation time -> film time
    FPS=30;F0=-1.;air=[]
    for f in range(round((END+1)*FPS)+2):
        s=float(S(min(END,F0+f/FPS)));a=[]
        for i in np.where((w[:,1]<=s)&(s<w[:,2]))[0]:
            u=(s-w[i,1])*60;k=int(u);p=o[i,k];q=o[i,k+1]
            if np.isnan(q[0]):q=p
            if not np.isnan(p[0]):a.append([int(i),*(np.round(p+(q-p)*(u-k),3).tolist())])
        air.append(a)
    def track(i):
        t0=F(w[i,1]);t1=F(w[i,2]);xy=[]
        for f in range(int((t1-t0)*30)+1):
            u=min(float(S(t0+f/30))-w[i,1],w[i,2]-w[i,1]-1/60)*60;k=max(0,int(u));p=o[i,k];q=o[i,k+1];q=p if np.isnan(q[0]) else q;xy.append(np.round(p+(q-p)*(u-k),3).tolist())
        return dict(i=int(i),t0=t0,xy=xy)
    s0=float(S(-1));e=w[np.argsort(w[:,2])];sf=float(S(V['freeze']))
    V['lefts']=F(sl[10])                       # the close-up of his face leaves before the last light
    T.update(V=V,ROW=ROW,FLOOR=sim.FLOOR,H0=sim.H0,HB=sim.HB,RB=RB,RL=RL,RS=RS,SIDE=sim.SIDE,PCT=PCT,F0=F0,air=air,
        n0=[int(((w[:,0]==k)&(w[:,2]<=s0)).sum()) for k in range(13)],eat=[[F(x[2]) for x in e if x[0]==k and x[2]>s0] for k in range(13)],
        fz=[int(((w[:,0]==k)&(w[:,2]<=sf)).sum()) for k in range(13)],total=c.tolist(),d0=int((w[:,1]<=s0).sum()),drops=[F(x) for x in w[:,1] if x>s0],
        hits=[[F(x[0]),int(x[2]),int(x[3]),round(x[4],2),int(x[1])] for x in h if x[0]>s0],near=track(near),last=track(L),
        lefts=[F(x) for x in sl],nlefts=[F(x) for x in sn[:9]],nright=F(sn[9]),end=END)
    # nothing invisible: no berry ever leaves the tree or passes a string
    for i in range(N):
        p=o[i][~np.isnan(o[i,:,0])];a=p[(p[:,1]>sim.SIDE)&(p[:,1]<=sim.YL)];assert (abs(a[:,0])<a[:,1]/ROW/2+1).all();b=p[p[:,1]>sim.YL+.01];assert (abs(b[:,0]-np.round(b[:,0]))<.5-RB).all()
    T['info']=dict(counts=c.tolist(),left_at_start=N-int((w[:,1]<=S(0)).sum()),speed=[round(float((S(t+.1)-S(t))*10),2) for t in (0,2,4,6,7.5,8.5,14.5,16,18,19,21,23,24.8)],max_flight=float((w[:,2]-w[:,1]).max()),touched_side=int((rail>0).sum()),lights_hit_last=len({(int(x[2]),int(x[3])) for x in h if x[1]==L}),bounces=len(h)/N)
    return T
def _one(a):
    import numba as nb
    if sim.rnd.__class__.__name__=='function':sim.rnd=nb.njit(sim.rnd);_one.f=nb.njit(sim.run)
    R=[]
    for s in a:c=np.zeros(13,np.int64);w=np.zeros((N,3));r=np.zeros(N,np.int64);_one.f(s,N,np.zeros((1,1,2)),c,w,np.zeros((1,5)),r,False);R.append((s,c.tolist(),int(w[-1,0]),int(r[-1])))
    return R
if __name__=='__main__':
    if len(sys.argv)>2:
        from multiprocessing import Pool
        n=int(sys.argv[2])
        with Pool() as p:R=sum(p.map(_one,[range(i,min(n+1,i+100)) for i in range(1,n+1,100)]),[])
        C=np.array([x[1] for x in R]);print('berries per bird, mean',C.mean(0).round(2));print('bird 1 got nothing in',(C[:,0]==0).mean()*100,'%, bird 13 in',(C[:,12]==0).mean()*100,'%; one berry reaches bird 1 or 13 with chance',C[:,[0,12]].mean()/N)
        for s,c,b,r in R:
            if b==0 and c[0]==1 and c[12]==0:print('last berry feeds bird 1, 13 empty: seed',s,c)
    else:
        T=cues({});print(T['info']);print({k:T[k] for k in('V','n0','fz','lefts','nlefts','nright','d0')});print('last eat',T['eat'][0],'frames',len(T['air']),'max in air',max(map(len,T['air'])))
