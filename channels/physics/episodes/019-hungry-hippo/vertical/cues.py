"""Runs sim.py for every throw and saves one position per film frame. Stops the build if a claim of content.json is not so.
python3 cues.py prints the numbers."""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sim import *
FPS=30
def cues(T):
    V={};info={};P={};END=29.3
    def film(name,v,aim,slow,w=W,T0=None):
        t=T0 or rim(v,aim,w);_,A,B,d,r=throw(v,aim,t,w);who,off=eater(d);info[name]=dict(real_s=round(t,3),lands_deg=round(d,1),by=who,off_m=round(off,3),top_m=round(A[:,2].max(),2));assert abs(r-R)<.002
        # straight from the ground, bent on the ride: largest distance from the line start-end, in metres
        for k,X in(('ground',A),('ride',B)):
            c=X[-1,:2]-X[0,:2];L=np.hypot(*c)
            if L>.01:info[name]['bend_'+k]=round(float(np.abs((X[:,0]-X[0,0])*c[1]-(X[:,1]-X[0,1])*c[0]).max()/L),4);assert k=='ride' or info[name]['bend_ground']<1e-6
        i=np.linspace(0,len(A)-1,121).round().astype(int);P[name]=dict(A=np.round(A[i],4).tolist(),B=np.round(B[i],4).tolist(),T=t,slow=slow,aim=aim);return who,off,t*slow
    who,off,d=film('hippo',9,0,3);assert who=='fox' and off<.12
    V['r1']=-.45;V['h1']=V['r1']+d;V['r2']=1.75;V['h2']=V['r2']+d
    V['bub']=3.2;V['owl']=4.5;V['C']=5.8;V['r3']=6.7;V['go3']=8.5;V['h3']=V['go3']+d*2           # freeze from r3 to go3, then 6 times slower
    V['D']=11.2;V['r4']=13.0;who,off,d=film('turtle',9,40,3);assert who=='hippo' and off<.05;V['h4']=V['r4']+d
    # aiming 40 degrees to the left points at the turtle: how far beside him does the line pass?
    a=np.radians(40);s=unit(SEAT['turtle'])*R-np.array([0,-R]);info['aim line passes the turtle at (m)']=round(float(abs(s[0]*np.cos(a)+s[1]*np.sin(a))),3);assert info['aim line passes the turtle at (m)']<.16
    V['E']=15.4;V['r5']=17.0;t=np.pi/W;Vy=2*R/t;v=float(np.hypot(W*R,Vy));aim=float(np.degrees(np.arctan2(W*R,Vy)))
    who,off,d=film('self',v,aim,2,T0=t);assert who=='frog' and off<.01;info['self'].update(speed=round(v,2),aim=round(aim,1));V['h5']=V['r5']+d
    V['F']=22.1;V['ask']=24.3;V['r6']=28.2;V['iris']=28.5
    who,off,d=film('other',9,0,3,w=-W);assert who=='turtle' and off<.12
    T.update(V={k:round(float(x),4) for k,x in V.items()},P=P,W=W,R=R,SEAT=SEAT,end=END);T['info']=info;return T
if __name__=='__main__':
    T=cues({});print(T['V']);[print(k,v) for k,v in T['info'].items()]
