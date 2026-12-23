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
    e=T['f1'][1]
    T.update(das=q('a3',.02),sau=q('a3',.5),flood=q('a3',.56),pots=q('c2',.55),jump=q('c3',.02),finger=q('c4',.02),ritu=q('c4',.5),phal=q('c4',.72),
        wheel=q('d1',.12),garmi=q('d1',.68),day0=q('d3',.36),day1=q('d3',.66),crack=q('d3',.68),
        bump=[q('e1',.15),q('e1',.42)],up=[q('e1',.28),q('e1',.55)],dash=q('e1',.85),catch=q('e1',.95),
        climb=q('e3',.25),rewind=q('e3',.44),small=q('e3',.68),forward=round(e3f(T),3),pour=q('f1',.1),
        nights=round(e+.25,3),later=round(e+1.0,3),sprout=round(e+1.75,3))
    return T
def e3f(T):return T['e3'][1]-.12
