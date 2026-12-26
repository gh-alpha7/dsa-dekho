"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share. Offsets inside a line come from its pauses."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3);z=lambda k,d=0:round(T[k][1]+d,3);f=lambda k,d:round(d/(T[k][1]-T[k][0]),3)
    T['f']=dict(a1=f('a1',.68),a1b=f('a1',1.4),a2=f('a2',.68),a3=f('a3',1.04),a3b=f('a3',1.72),b1=f('b1',1.4),b1b=f('b1',2.94),b2=f('b2',.86),b2b=f('b2',1.84),b2c=f('b2',2.6),b2d=f('b2',3.86),
        b3=f('b3',.74),b3b=f('b3',1.62),b3c=f('b3',2.9),b3d=f('b3',3.7),c2=f('c2',1.72),c2b=f('c2',2.54),c2c=f('c2',3.52),c3=f('c3',1.24),c3b=f('c3',2.2),d1=f('d1',.74),d1b=f('d1',1.42),d1c=f('d1',2.2),d2=f('d2',.78),d3=f('d3',.95),d3b=f('d3',2.36),d3c=f('d3',2.94))
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(cheekh=s('a1',.62),dauri=s('a2',.62),charwaha=s('b1',1.36),shararat=s('b1',2.88),gaon=s('b2',1.8),chadhai=s('b2',2.72),hansa=s('b2',3.82),bhondu=z('b2',.16),
        shaam=s('b3',1.58),ghaas=s('b3',2.84),aaya=s('b3',3.66),dahaad=z('b3',.12),sabbole=s('c2',1.68),khidki=s('c2',3.46),akela=z('c2',.1),teesri=s('c3',1.2),
        aankhen=s('d1',.7),chala=s('d1',1.38),uthi=z('d1',.06),pair=z('d1',.58),beech=z('d1',1.16),chheenk=z('d1',1.62),chhotu=z('d1',1.8),bas=s('d3',2.3),aakhri=s('d3',4.12))
    return T
