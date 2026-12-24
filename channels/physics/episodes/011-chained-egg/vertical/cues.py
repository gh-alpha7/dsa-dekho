"""Runs sim.py for every round, checks each result shown in the video, saves the places. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
FS=200
LIGHT,HEAVY,TRAP=.13,1.3,2.6
def cues(T):
    S={};I={}
    def go(n,ch,T1,c1=0.,**k):
        P,i=sim(ch,T1,c1=c1,**k);S[n]=[[round(q,4) for p in zip(*f) for q in p] for f in P[::10]];I[n]=i;assert i['emax']<1e-4,(n,i)
    go('light',LIGHT,1.7,.003);go('heavy',HEAVY,1.5,.01);go('open',HEAVY,.8,hook=False);go('trap',TRAP,.7,hook=False)
    ahead=lambda n:LINE-G/2*I[n]['t']**2
    # what the video says
    gap=dict(light=round(ahead('light')*100,1),heavy=round(ahead('heavy')*100,1));kmh=round(I['heavy']['vf']*3.6,1);plain=round(G*I['heavy']['t']*3.6,1)
    assert I['light']['t']<FREE and I['heavy']['t']<I['light']['t'] and abs(I['open']['t']-FREE)<1e-4 and abs(I['trap']['t']-FREE)<1e-4
    # when each link comes to rest on the hook side: first time it is slower than 35 % of its own highest speed
    def stops(n):
        P=S[n];st=[]
        for i in range(N//2,N):
            big=0
            for k in range(1,int(I[n]['t']*FS)+1):
                v=hypot(P[k][2*i]-P[k-1][2*i],P[k][2*i+1]-P[k-1][2*i+1])*FS;big=max(big,v)
                if big>.8 and v<.35*big:st.append(round((k-.5)/FS,4));break
        return sorted(st)
    PAN=2.9;assert all(max(-p[-1] for p in S[n])<L+.05 for n in('light','heavy'))    # on a hook the egg never gets to the pan
    V=dict(F1=1.75,G1=2.55,W2=4.1,D2=5.05,F2=7.0,G2=7.9,W3=9.0,D3=9.6,E3=13.3,W4=13.6,D4=14.75,F4=16.8,G4=17.5,W5=18.6,D5=20.8,W6=23.2,END=23.5)
    T.update(S=S,V=V,FS=FS,N=N,LINE=LINE,FREE=FREE,TL=I['light']['t'],TH=I['heavy']['t'],GAP=gap,KMH=kmh,PLAIN=plain,STOP=dict(light=stops('light'),heavy=stops('heavy')),PAN=PAN,S0=.1,end=V['END'])
    return T
if __name__=='__main__':
    T=cues({});print({k:v for k,v in T.items() if k!='S'})
    for n,a in T['S'].items():print(n,len(a),'at 0.15 s egg y',a[30][-1],'plain',round(-G/2*.15**2,4))
