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
    # tasting: [start, sweet?]; each ber goes hand -> mouth -> heap or bowl
    T['taste']=[[q('c1',f),s] for f,s in((-.02,1),(.17,1),(.36,0),(.55,0),(.74,1),(.9,1))]
    T.update(name=q('a2',.55),guru=q('a3',.02),point=q('a3',.45),leave=q('b1',.1),
        flowers=[q('b2',.22+.045*i) for i in range(7)],pick=[q('b2',.66+.1*i) for i in range(4)],
        rain=q('b4',.12),ram=q('d1',.3),stop=q('d1',.86),
        eat=[q('d3',f) for f in(.12,.36,.58,.68,.78,.88)],give=q('e1',.1),take=q('e2',.02),bite=q('e2',.2))
    return T
