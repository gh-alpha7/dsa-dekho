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
    T.update(bite=q('a1',.8),duo=q('a2',.4),tuck=q('a2',.5),stare=q('a2',.65),child=q('c4',.265),dive=round(T['b1'][0]-.42,3),maa=q('b1',.66),rise=round(T['b2'][0]-.1,3),
        fruit=q('b3',.58),leap=q('b4',.4),sky=q('b4',.55),blow=q('c2',.3),cool=q('c2',.56),
        eyes=q('c4',.06),fold=q('c4',.48),cheek=q('c4',.68),jump=round(T['d1'][0]-.42,3),land=round(T['d1'][0]-.04,3),
        light=q('d1',.24),soft=q('d1',.42),trio=q('d2',.54))
    return T
