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
    p=round(T['c4'][1]+.05,3);b=T['b1'][0]-.1
    T.update(pan=q('a1',.36),big=q('a2',.42),blow=round(T['a3'][1]+.02,3),phoo=round(T['a3'][1]+.47,3),saaf=q('b1',.55),shy=q('b2',.45),
        tags=q('c3',.46),lean=q('b3',.54),sneak=q('c4',.41),peck=p,pop=round(p+.42,3),lip=round(p+1.0,3),think=round(p+1.75,3),give=round(p+2.62,3),beam=round(p+3.5,3),
        side=q('d1',.5),burst=q('d2',.5),oops=round(T['d2'][1]+.06,3),
        coins=[round(T['c2'][0]+.12+i*(T['c2'][1]-T['c2'][0]-.3)/22,3) for i in range(23)])
    # doha: each word appears when it is spoken, by its share of the letters
    for k in('c1','c2'):
        w=[l['say'] for l in json.load(open(H+'/lines.json')) if l['id']==k][0].split();n=[len(v)+1 for v in w];s=0;r=[]
        for v,m in zip(w,n):r.append([q(k,s/sum(n)),v]);s+=m
        T['w_'+k]=r
    return T
