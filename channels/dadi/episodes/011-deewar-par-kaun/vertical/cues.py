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
    # shots
    T.update(eyes=1.02,grab=s('a2',1.15),sath=s('a2',1.95),om=s('b1',1.55),jag=s('b1',3.3),face=s('b1',5.2),
        porter=s('b4',2.1),kshan=s('b4',4.0),big=s('c1',1.42),muh=s('c2',1.02),walk=s('c2',1.95),
        lift=s('c2',3.05),gone=s('c2',3.6),pair=s('d1',1.12),bare=s('d2',1.5),soch=s('e2',1.0),shrine=s('e2',2.0),last=s('e2',2.95))
    # the bell rings each time the thing on the wall swings its paw; it gets quicker towards c1
    T['ting']=[.1,.86,s('a2',.35),s('a2',1.9),s('b1',.25),s('b1',1.5),s('b1',3.3),s('b1',5.2),s('b2',.3),s('b2',1.0),s('b3',.9),s('b3',2.3),
        s('b4',.4),s('b4',1.2),s('b4',2.0),s('b4',2.6),s('b4',3.1),s('b4',3.5),s('c1',.5),s('c1',1.42),s('c1',1.95),s('c1',2.45)]
    return T
