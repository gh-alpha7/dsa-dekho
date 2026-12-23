"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    q=lambda k,f:round(T[k][0]+(T[k][1]-T[k][0])*f,3)
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(noknot=q('a1',.68),push=[q('a2',.06),q('a2',.27),q('a2',.48)],drop=q('a2',.68),rip=q('b1',.24),katti=q('b1',.88),
        snap1=q('c2',.03),knot1=q('c2',.72),yank=q('d1',.6),snap2=q('d1',.87),tie=q('d2',.62),big=q('d3',.7),
        pull=q('e2',.04),dheel=q('e2',.77),loose=q('e3',.35),call=q('f1',0),meet=q('f1',.62))
    return T
