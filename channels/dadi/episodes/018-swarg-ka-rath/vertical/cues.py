"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share. Offsets inside a line come from its pauses."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3);z=lambda k,d=0:round(T[k][1]+d,3);f=lambda k,d:round(d/(T[k][1]-T[k][0]),3)
    T['f']=dict(a1=f('a1',1.36),a2=f('a2',.96),a2b=f('a2',1.36),a3=f('a3',1.42),a3b=f('a3',1.95),b1=f('b1',.95),b1b=f('b1',2.2),b1c=f('b1',3.05),b1d=f('b1',3.88),b1e=f('b1',4.75),b3=f('b3',.74),c1=f('c1',.62),c1b=f('c1',1.78),c1c=f('c1',2.44),c1d=f('c1',2.94),
        c3=f('c3',.86),c3b=f('c3',1.66),c3c=f('c3',2.3),d1=f('d1',.84),d1b=f('d1',1.78),e1=f('e1',.76),e1b=f('e1',1.5),e2=f('e2',1.12),e2b=f('e2',1.75))
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(swarg=s('a1',1.34),bahar=s('a2',1.3),sun=s('a3',1.4),bhai=s('b1',2.12),akela=s('b1',4.62),odha=z('b3',-.02),aaiye=s('c1',1.68),nahi=s('c1',2.42),kaan=s('c1',3.0),
        jhuka=s('c3',1.6),muda=z('c3',.1),ruka=z('c3',1.32),chhal=z('c3',1.95),ujala=z('c3',2.66),chehra=z('c3',2.88),dharm=s('d1',.8),naam=s('d1',1.74),dmukh=s('d1',1.32),munh=z('d1',.04),
        khidki=s('e1',.95),socha=z('e1',.12),thand=s('e2',1.06),chaat=z('e2',.2),ant=z('e2',1.24))
    return T
