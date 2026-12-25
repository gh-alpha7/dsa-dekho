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
    k0=T['c1'][1]+.02;g=T['d1'][1]+.02
    T.update(gir=s('a1',2.2),pita=s('a2',2.45),atka=s('b1',1.75),bhid=s('b1',2.5),chheen=s('b2',.45),
        phati=s('b3',.8),khaat=s('b3',1.2),gira=s('b3',1.78),kisne=s('b3',2.6),naak=s('b3',4.5),
        lo=s('c1',1.12),todo=s('c1',2.58),snap=[round(k0+.39*i,3) for i in range(4)],tak=[round(k0+.39*i+.13,3) for i in range(4)],
        tut=s('c2',.95),kheench=s('c2',1.2),kas=s('d1',1.85),thama=s('d1',2.62),
        zor=[round(g+v,3) for v in(0,.62,1.25,1.74)],dham=round(g+2.28,3),
        dekha=s('e1',1.22),saath=s('e1',2.45),chheenk=s('e2',.62),ghar=s('e3',2.3),andar=s('e3',3.3))
    return T
