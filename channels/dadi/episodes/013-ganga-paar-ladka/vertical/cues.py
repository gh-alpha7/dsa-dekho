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
    z=T['b3'][1]
    T.update(jeb=s('a2',.85),par=s('a2',1.82),peeche=s('b2',1.72),daud=s('b3',1.62),kood=s('b3',2.42),chhapak=round(z-.02,3),
        upar=round(z+.38,3),lehar=round(z+1.3,3),kinara=s('c2',2.2),thap=s('c2',3.0),haash=round(T['c2'][1]+.04,3),
        god=s('d1',1.3),baithi=s('d2',.62),naam=s('e1',.55),bada=s('e1',2.0),log=s('e1',3.1),
        patte=s('e2',1.6),ped=s('e2',3.05),chhaon=s('e2',4.4),rassi=s('e3',.9),khoonta=s('e3',2.0),ruka=s('e3',3.1))
    return T
