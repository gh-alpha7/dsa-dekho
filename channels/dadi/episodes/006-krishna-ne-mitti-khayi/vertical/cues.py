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
    T.update(glass=q('a1',.5),toy=q('a2',.46),dive=round(T['b1'][0]-.45,3),near=q('b1',.6),same=q('b2',.52),show=q('b3',.68),
        peek=round(T['c2'][0]-.2,3),enter=q('c2',.2),chand=q('c2',.32),tare=q('c2',.51),pahad=q('c2',.68),samandar=q('c2',.84),
        gaon=q('c3',.22),khud=q('c3',.66),arms=q('d1',.16),lap=q('d1',.5),
        openm=q('e1',.13),gasp=q('e1',.32),gud=q('e1',.6),pot=q('e1',.76),duniya=q('e2',.45),last=round(T['e2'][1]-.25,3))
    return T
