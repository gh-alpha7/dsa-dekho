"""Mouth movement from the recorded voice (25 values a second) and the moments that picture and sound share."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'));h=sr//25
    e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);e=np.clip(e/np.percentile(e,96),0,1)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))}
    s=lambda k,d:round(T[k][0]+d,3);z=lambda k,d:round(T[k][1]+d,3)
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who])
    T.update(nikli=s('a1',.62),baithi=s('a1',1.75),fon=s('a2',1.36),kal0=s('a2',3.02),chook=z('a2',-.02),udi=s('a3',.62),rula=s('a3',1.3),
        patni=s('b1',2.02),kal1a=s('b1',4.5),kal1=s('b1',5.78),chug=z('b1',.2),
        kal2=s('b3',1.56),har=s('b3',1.98),aur=s('b3',2.86),jhund=z('b3',.06),badal=z('b3',1.0),
        ruka=s('c1',2.02),khaali=z('c1',.0),baba=s('d1',2.0),suraj=s('d2',2.22),gira=z('d2',.16),dadi1=z('d2',.98),
        muh=z('e1',.12),band=z('e1',.62),chonch=z('e1',.98),gatak=z('e1',1.5),ghar=s('e2',1.25),ude=s('e2',2.86),mukh=z('e2',.42),ant=z('e2',1.5),
        shabd=[s('d1',v) for v in(.04,.24,.72,1.0,1.58,2.14,3.0,3.24,3.56)])
    return T
