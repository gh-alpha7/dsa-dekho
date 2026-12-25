"""Runs sim.py for every guest, turns simulation time into film time, saves the places for every film frame. python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
import bisect
FPS=30;SUB=8;XIN=.86                  # places in between two frames (for the blur of the duck); room when a guest enters the picture (m)
# digits of pi, decimal by decimal, for the tune
PI='31415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679'
def slow(n,a,b,bo,xout=XIN):
    """film time <-> simulation time. The closer the guest, the slower the film: with w = asinh(way to the closest point / smallest room)
    d film = a * d(angle of the line in the plane of both places) + b * dw. Returns (list of film times, list of simulation times)"""
    xm=X0/10**n;tc=X0/V0;w0=-asinh(XIN/xm);w1=asinh(xout/xm);N=6000;f=0.;F=[];S=[]
    for i in range(N+1):
        w=w0+(w1-w0)*i/N;F.append(f);S.append(tc+xm*sinh(w)/V0);c=2/(exp(w)+exp(-w));f+=(a*c+(b if w<0 else bo))*(w1-w0)/N
    return F,S
def interp(X,Y,x):
    i=min(max(1,bisect.bisect_left(X,x)),len(X)-1);q=(x-X[i-1])/(X[i]-X[i-1]);return Y[i-1]+q*(Y[i]-Y[i-1])
def bout(n,start,F,S,cut=None):
    ev=run(100**n);T=cut or F[-1];k=round(T*FPS);fr=[]
    for i in range(k+1):
        X,x,c=state(ev,interp(F,S,i/FPS));xs=[round(state(ev,interp(F,S,max(0,(i-j/SUB)/FPS)))[1],5) for j in range(SUB)]
        fr.append([round(X,6),c,xs])
    hits=[[round(start+interp(S,F,e[0]),4),e[5]] for e in ev if S[0]<=e[0]<=interp(F,S,T)]
    return dict(n=n,start=start,end=round(start+k/FPS,4),fr=fr,hits=hits if n<2 else thin(hits),last=hits[-1][0],total=len(ev),least=round(least(ev)*1000,4),
        top=round(max(abs(e[4]) for e in ev)*3.6,1),close=round(start+interp(S,F,X0/V0),4),shown=len(hits))
def thin(h,gap=.085):
    o=[]
    for q in h:
        if not o or q[0]-o[-1][0]>=gap:o.append(q)
    if o[-1]!=h[-1]:o.append(h[-1])
    return o
def cues(T):
    even=lambda x0,x1,v:([0.,(x0+x1)/v],[X0/V0-x0/V0,X0/V0+x1/V0])       # the same film speed all the time
    A=bout(3,0.,*even(.36,0.,.28),cut=1.25);assert A['shown']>=12,A['shown']
    b=1.8;B=bout(0,b,*even(XIN,1.1,.68));c=B['end']
    C=bout(1,c,*slow(1,.85,.22,.26));d=C['end']
    D=bout(2,d,*slow(2,.5,.2,.42,4.6));e=D['end']
    E=bout(3,e,*slow(3,.55,.19,.21));f=E['end']
    assert [q['total'] for q in (B,C,D,E)]==[3,31,314,3141]
    for q in (B,C,D,E):assert q['shown']==q['total'] and q['last']<q['end']-.08,(q['shown'],q['last'],q['end'])
    assert len(run(100**4))==31415
    g=f+3.0;H=bout(1,g+.5,*slow(1,.7,.16,.16));h=H['end']+3.4       # the dog once more, under the half circle
    s=atan(.1);CL=[]                                              # hand of the half circle: angle of the straightened line, 0..pi
    F,S=slow(1,.7,.16,.16)
    for i in range(len(H['fr'])):
        t=interp(F,S,i/FPS);CL.append(round(pi/2+atan((t-X0/V0)*V0/(X0/10)),5))
    ev=run(100)                                                   # every bump must happen when the hand is on a line
    for k,q in enumerate(ev,1):assert abs(pi/2+atan((q[0]-X0/V0)*V0/(X0/10))-k*s)<1e-6,k
    END=round((h+3.3)*FPS)/FPS
    T.update(bouts=[A,B,C,D,E],H=H,CL=CL,STEP=s,V=dict(A=A['end'],B=b,C=c,D=d,E=e,F=f,G=g,G2=H['end'],H=h,END=END),PI=PI,end=END);return T
if __name__=='__main__':
    T=cues({});print(T['V'],T['end'])
    for q in T['bouts']+[T['H']]:
        r=[a[1] for a in q['fr']];print(q['n'],'start',q['start'],'end',q['end'],'first',q['hits'][0][0],'closest',q['close'],'last',q['last'],'bumps',q['total'],'shown',q['shown'],'room',q['least'],'top',q['top'],'most notes/s',max(sum(1 for z in q['hits'] if y[0]<=z[0]<y[0]+1) for y in q['hits']))
