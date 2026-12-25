"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share. Offsets inside a line come from its pauses."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3);z=lambda k,d=0:round(T[k][1]+d,3);f=lambda k,d:round(d/(T[k][1]-T[k][0]),3)
    T['f']=dict(a1=f('a1',1.38),a2=f('a2',1.67),a2b=f('a2',2.45),b1=f('b1',.72),b1b=f('b1',2.0),b2=f('b2',1.27),b3=f('b3',.78),c1=f('c1',1.25),c1b=f('c1',2.23),c2=f('c2',.62),
        d1=f('d1',.62),d1b=f('d1',2.34),d1c=f('d1',3.15),d2=f('d2',.79),d2b=f('d2',1.87),d2c=f('d2',2.85),e2=f('e2',.84),e2b=f('e2',1.81),e2c=f('e2',2.42),f1=f('f1',.55),f1b=f('f1',1.5))
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(kaat=s('a1',1.55),ladka=s('a2',1.64),yaad=s('b1',1.9),dakaar=z('b2'),gehre=s('c1',1.22),socha=s('d1',2.3),main=s('d1',3.12),padha=s('d2',.77),vid=s('d2',2.8),
        chhe=z('d2',.03),q2=s('e1',1.98),q3=s('e1',3.76),q4=s('e1',5.88),mushkil=s('e2',1.78),phir=s('f1',1.42),phenk=s('f1',2.15),ghoom=s('f1',2.55),aakhri=s('f1',3.3))
    return T
