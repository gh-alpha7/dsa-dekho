"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share. Offsets inside a line come from its pauses."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3);z=lambda k,d=0:round(T[k][1]+d,3);f=lambda k,d:round(d/(T[k][1]-T[k][0]),3)
    T['f']=dict(a1=f('a1',.8),a1b=f('a1',2.02),a2=f('a2',1.27),a2b=f('a2',2.36),a3=f('a3',1.6),a3b=f('a3',2.75),b2=f('b2',.88),b2b=f('b2',2.2),b2c=f('b2',3.0),b2d=f('b2',4.25),b2e=f('b2',5.63),
        b3=f('b3',.91),b3b=f('b3',2.85),c2=f('c2',1.28),c2b=f('c2',2.05),c3=f('c3',.9),c3b=f('c3',1.93),c3c=f('c3',2.77),d1=f('d1',.63),e1=f('e1',.82),e1b=f('e1',1.12),e2=f('e2',.93))
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(chaay=s('a1',1.96),wahan=s('a2',1.22),muh=s('a2',3.1),khazana=s('a3',1.55),zor=s('b2',2.96),jhulao=s('b2',4.2),girna=z('b2',.02),chhapak=z('b2',.5),jhaanka=z('b2',.78),
        baalti=s('b3',2.3),thake=z('b3',-.02),patthar=s('c2',2.03),mendhak=z('c2',.12),shukriya=s('c3',.86),seench=s('c3',2.3),phool=z('c3',-.12),hansi=z('c3',.32),chup=z('c3',.68),
        chhodo=s('d1',.58),ruka=z('d1',.02),paon=z('d1',.52),phisal=z('d1',1.04),uchhal=z('d1',1.68),takkar=z('d1',2.36),barsa=z('d1',2.76),chorpal=s('e1',.6),aaphain=s('e1',1.08),lapet=z('e1',.6),chorji=s('e2',.8),aakhri=s('e2',2.2))
    return T
