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
    f=T['f1'][1]
    T.update(roll=q('a1',.32),gulp=q('a1',.72),snore=q('a3',.36),catch_=q('b1',.45),cheeks=q('b1',.8),hop=q('b2',.38),off=q('b2',.68),
        wife=q('c1',.37),dil=q('c1',.65),hole=q('d1',.3),ped=q('d1',.55),tug=q('d2',.5),turn=q('d3',.31),leap=q('d3',.6),land=q('d3',.8),
        yahin=q('e1',.31),alone=q('e1',.66),sly=q('f1',.3),wake=round(f+.02,3),snatch=round(f+.72,3),eat=round(f+1.12,3))
    return T
