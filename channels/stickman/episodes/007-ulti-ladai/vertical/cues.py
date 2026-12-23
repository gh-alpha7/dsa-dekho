"""The fight as a simulation on one line. Every push has the same size, U. Speed changes only at a shot, a hit, the clonk, or while they hold each other.
x < 0 is Laal's side, x > 0 Peela's. dir = the way the shot goes."""
FS=120;U=260.;S0=238.;BOLT=2600.;END=15.25
def cues(T):
    shots=[[.75,0,1],[.75,1,-1],[1.75,0,1],[2.25,1,-1]]
    shots+=[[3.5+i*.125,0,-1] for i in range(8)]+[[4.0+i*.125,1,1] for i in range(8)]          # backs to each other: brake, stop, come back
    BOOM=7.25;shots+=[[BOOM,0,1],[BOOM,1,-1]]
    shots+=[[8.0+i*.25,0,1] for i in range(4)]+[[9.0+i*.125,0,1] for i in range(14)]           # rage
    shots+=[[8.75+i*.25,1,-1] for i in range(3)]+[[9.5+i*.125,1,-1] for i in range(14)]
    shots.sort();x=[-S0,S0];v=[0.,0.];X=[[],[]];V=[[],[]];hits=[];pend=[];k=0;clonk=None;out=[None,None];log=[]
    zoom=.40;half=1010/zoom                                                                     # half the visible length of the fight line when the camera stops following
    for i in range(int(END*FS)+1):
        t=i/FS
        while k<len(shots) and shots[k][0]<=t+1e-9:
            s,w,d=shots[k];k+=1;v[w]-=d*U;log.append([round(s,3),w,d,round(x[w],1),round(v[w]/U)])
            if s in(1.75,2.25):pend.append([s,w,d,x[w]+d*190])
            if s==BOOM:v[1-w]+=d*U                                                               # point blank: the shot also pushes the other one
        for p in pend[:]:
            p[3]+=p[2]*BOLT/FS;o=1-p[1]
            if (p[3]-x[o])*p[2]>-60:v[o]+=p[2]*U;hits.append([round(t,3),o]);pend.remove(p)
        if clonk is None and 5<t and x[1]-x[0]<=2*232:clonk=t;v=[-U*.6,U*.6]
        if clonk and clonk+.35<=t<BOOM:v=[(-S0*.72-x[0])*5,(S0*.72-x[1])*5]                      # they hold each other
        for w in(0,1):
            x[w]+=v[w]/FS;X[w].append(round(x[w],1));V[w].append(round(v[w]/U,2))
            if t>8 and out[w] is None and abs(x[w])>half+230:out[w]=round(t,3)
    assert [l[4] for l in log if l[1]==0][:10]==[-1,-2,-2,-1,0,1,2,3,4,5],[l for l in log if l[1]==0]
    assert [l[4] for l in log if l[1]==1][:10]==[1,3,2,1,0,-1,-2,-3,-4,-5]
    assert out[1]-out[0]>=.5,out
    T.update(X=X,V=V,shots=log,hits=hits,CLONK=round(clonk,3),GRAB=round(clonk+.35,3),BOOM=BOOM,OUT=out,FS=FS,U=U,HALF=half,Z=zoom,
      LATE=[[10.55,0],[10.95,1],[11.4,0]],LOOK=11.55,SHRUG=12.1,POP=12.6,GONE=13.9,TINK=14.5)
    return T
if __name__=='__main__':
    T=cues({});print('clonk',T['CLONK'],'hits',T['hits'],'out',T['OUT'],'widest',max(b-a for a,b in zip(T['X'][0][:700],T['X'][1])));print([ (t,T['X'][0][int(t*120)],T['X'][1][int(t*120)]) for t in(1.75,2.5,3.5,4.4,5,7.25,8,9,9.5,10)])
