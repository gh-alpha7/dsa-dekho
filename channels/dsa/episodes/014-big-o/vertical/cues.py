"""Runs both codes on the ten people in the picture; the scene only replays the steps."""
H=[62,81,55,74,90,68,97,59,86,71]          # heights of the ten people
def pinky(h):
    best=0;log=[]
    for i in range(len(h)):
        if h[i]>h[best]:best=i
        log.append(best)
    return best,log
def raju(h):
    log=[];ans=None
    for i in range(len(h)):
        ok=True
        for j in range(len(h)):
            log.append([i,j,int(h[i]>=h[j])]);ok=ok and h[i]>=h[j]
        if ok:ans=i
    return ans,log
def cues(T):
    a,P=pinky(H);b,R=raju(H);assert a==b and len(P)==10 and len(R)==100
    years=10**9*10**9/10**9/(365.25*86400);assert int(years)==31 and int(22+years)==53
    assert (10**5)**2/10**9==10 and (10**6)**2/10**9==1000
    T.update(H=H,P=P,R=R,best=a);return T
if __name__=='__main__':T=cues({});print(T['best'],T['P'],len(T['R']))
