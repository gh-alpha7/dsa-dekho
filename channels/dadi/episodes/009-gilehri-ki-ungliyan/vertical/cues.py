"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3);r=lambda v:round(v,3)
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    g=T['b4'][1];n=T['c4'][1];d=T['d1'][1]
    T.update(shake=.42,teen=q('a1',.5),tup1=q('a2',.27),cloth=q('a2',.39),
        chal=q('b1',.36),gira=q('b1',.70),dive=T['b2'][0]-.1,loti=q('b2',.36),daud=q('b2',.62),jhaad=q('b2',.80),
        dagmag=r(g+.0),daraar=r(g+1.05),thama=r(g+1.85),haath=r(T['c1'][0]-.3),ram=q('c1',.40),
        jhuke=q('c3',.50),phere=q('c4',.18),bas=q('c4',.60),asli=q('c4',.79),
        tup2=r(n+.75),soch=r(n+1.15),chupke=r(n+1.95),rakha=q('d1',.40),
        ting=r(d+.28),jaaga=r(d+.55),chhalka=r(d+1.0),hansi=r(d+1.3),wapas=r(d+1.85))
    T['tups']=[T['tup1'],T['tup2'],T['ting']]
    return T
