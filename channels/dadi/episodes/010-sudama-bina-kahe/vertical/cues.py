"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3)
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    p=T['d2'][1]
    T.update(side=1.32,feet=s('a2',1.5),gate=s('a2',2.72),meet=round(T['a4'][0]+.38,3),face=s('a4',1.86),grain=round(T['b1'][0]-.12,3),knot=s('b1',1.72),tie=s('b1',2.75),
        tap=round(T['b2'][0]+.72,3),hide=s('b3',1.22),h1=s('b3',1.5),h2=s('b3',2.3),snatch=round(T['c1'][0]+.34,3),khul=s('c1',1.36),phoot=s('c1',1.56),eat=s('c1',2.86),
        stare=s('d1',2.12),grow=s('d1',3.38),bada=s('d1',4.55),
        smile=round(p+.02,3),want=round(p+.9,3),aah=round(p+1.35,3),plate=round(p+2.42,3),land=round(p+2.72,3),lift=round(p+3.2,3),
        point=s('e1',1.3),near=s('e2',1.75),bite=round(T['e2'][1]+.1,3))
    return T
