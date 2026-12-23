"""Mouth movement from the recorded voice (25 values a second), the captions, and the moments that picture and sound share.
A line is split at its pauses in the recording, so captions and pictures land on the spoken words."""
import os,json
import numpy as np,soundfile as sf
H=os.path.dirname(os.path.abspath(__file__));E=os.path.basename(os.path.dirname(H));C=os.path.basename(os.path.dirname(os.path.dirname(os.path.dirname(H))))
# phrases of each line: (spoken letters before it / all letters, caption)
CAP={'a1':[('इस बार नींबू','IS BAAR *NIMBU*'),('नहीं गिरेगा','NAHI GIREGA...'),('अरे','ARE!'),('गिर गया','*GIR GAYA!*')],
'a2':[('अच्छा','ACHHA?'),('चलते समय','CHALTE SAMAY'),('तू देख क्या रही थी','TU DEKH *KYA RAHI THI?*')],
'a3':[('बिल्ली को','*BILLI* KO'),('पंखे को','*PANKHE* KO'),('और समोसे को','AUR *SAMOSE* KO!')],
'b1':[('तो अर्जुन की कहानी सुन','TOH *ARJUN* KI KAHANI SUN'),('इसमें एक राज़ है','ISMEIN EK *RAAZ* HAI')],
'b2':[('गुरु द्रोण ने','*GURU DRON* NE'),('पेड़ पर नकली','PED PAR *NAKLI*'),('चिड़िया रखवाई','*CHIDIYA* RAKHWAYI'),('बोले निशाना लगाने से','BOLE, NISHANA LAGANE SE'),('पहले बताओ','PEHLE BATAO'),('क्या दिखता है','*KYA DIKHTA HAI?*')],
'b3':[('युधिष्ठिर बोले','*YUDHISHTHIR* BOLE'),('पेड़','*PED*'),('आप','*AAP*'),('मेरे भाई','*MERE BHAI*'),('और चिड़िया','AUR *CHIDIYA*'),('गुरु ने कहा','GURU NE KAHA'),('हट जाओ','*HAT JAO*')],
'b4':[('ये तो मेरे','YE TOH MERE'),('जैसे निकले','*JAISE NIKLE!*')],
'c1':[('फिर आए अर्जुन','PHIR AAYE *ARJUN*'),('बोले ना पेड़ दिखता है','BOLE, *NA PED* DIKHTA HAI'),('ना आप','*NA AAP*'),('बस','BAS'),('चिड़िया का सिर','CHIDIYA KA *SIR*')],
'c2':[('और तीर','AUR *TEER?*'),('सीधा निशाने पर','SEEDHA *NISHANE PAR!*')],
'd1':[('रुको','*RUKO!*'),('सिर','SIR?'),('सब तो कहते हैं','SAB TOH KEHTE HAIN'),('आँख','*AANKH!*')],
'd2':[('यही तो राज़ है','YAHI TOH *RAAZ* HAI!'),('कई लोग आँख सुनाते हैं','KAI LOG *AANKH* SUNATE HAIN'),('पर व्यास जी की','PAR *VYAS JI* KI'),('महाभारत में','MAHABHARAT MEIN'),('सिर लिखा है','*SIR* LIKHA HAI')],
'e1':[('अब मैं सिर्फ़ नींबू देखूँगी','AB MAIN *SIRF NIMBU* DEKHUNGI'),('और कुछ नहीं','AUR *KUCH NAHI!*')],
'e2':[('बिटिया','BITIYA'),('क्या दिख रहा है','*KYA DIKH RAHA HAI?*')],
'e3':[('सिर्फ़ नींबू','*SIRF NIMBU!*'),('अरे','ARE...'),('दादी','*DADI!*'),('आप कब आईं','AAP *KAB AAYIN?*')]}
PAUSE={'a1':(2,3),'a2':(1,),'a3':(1,2),'b1':(1,),'b2':(1,3,5),'b3':(1,2,3,4,5,6),'c1':(1,2,3,4),'c2':(1,),'d1':(1,2,3),'d2':(1,2,4),'e1':(1,),'e2':(1,),'e3':(1,2,3)}   # phrases that start after a comma or stop
n=lambda s:len([c for c in s if not c.isspace() and not '\u093a'<=c<='\u094f' and c not in '\u0901\u0902\u0903'])+.45*len([c for c in s if '\u093e'<=c<='\u094c'])
def starts(e,a,b,ph,brk,skip=0.):
    """time each phrase starts: letters give a first guess, the nearest real pause pulls it into place"""
    a+=skip;q=[i for i in range(int(a*50),min(len(e),int(b*50))) if e[i]<.07];gap=[];i=0
    while i<len(q):
        j=i
        while j+1<len(q) and q[j+1]==q[j]+1:j+=1
        if j-i>=3:gap.append((q[i]/50,(q[j]+1)/50))
        i=j+1
    gap=[g for g in gap if g[0]>a+.15 and g[1]<b-.1];w=[n(p) for p,_ in ph];tot=sum(w);speech=b-a-sum(y-x for x,y in gap)
    # best assignment of pauses to phrase borders that have one, in order
    ks=list(brk);best=(1e9,{})
    def real(f):     # share of spoken time -> clock time
        s=a+f*speech
        for x,y in gap:
            if s>=x:s+=y-x
        return s
    pred=[sum(w[:k])/tot for k in range(len(ph))]
    def spoken(t):return (t-a-sum(min(y,t)-x for x,y in gap if x<t))/speech
    import functools
    @functools.lru_cache(None)
    def go(i,g):
        if i==len(ks):return 0.,()
        c,r=go(i+1,g);out=(c+.16,(None,)+r)
        for h in range(g,len(gap)):
            c,r=go(i+1,h+1);d=abs(spoken(gap[h][1])-pred[ks[i]])+max(0,.03-.1*(gap[h][1]-gap[h][0]))
            if c+d<out[0]:out=(c+d,(h,)+r)
        return out
    asg=go(0,0)[1];fix={0:a,len(ph):b};fix.update({k:gap[h][1] for k,h in zip(ks,asg) if h is not None});K=sorted(fix);T=[]
    for k in range(len(ph)):
        if k in fix:T.append(fix[k]);continue
        l=max(x for x in K if x<k);r=min(x for x in K if x>k);end=fix[r]
        for x,y in gap:
            if r in ks and abs(y-fix[r])<1e-6:end=x
        T.append(fix[l]+(end-fix[l])*sum(w[l:k])/sum(w[l:r]))
    return T
def cues(T):
    x,sr=sf.read(os.path.join(H,*['..']*5,'work',f'{C}-{E}','voice.wav'))
    def env(r):h=sr//r;return np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)])
    e=env(25);e=np.clip(e/np.percentile(e,96),0,1);f=env(50);f=f/np.percentile(f,96)
    who={l['id']:l['who'] for l in json.load(open(H+'/lines.json'))};S={}
    for k in who:
        skip=0.
        if k=='b1':   # the laugh comes first: speech starts after the last long pause of the first 40 %
            a,b=T[k];m=int(a*50);lim=int((a+(b-a)*.42)*50);z=[i for i in range(m+10,lim) if (f[i-5:i]<.07).all() and f[i]>=.07];skip=(z[-1]/50-a) if z else (b-a)*.22
        S[k]=[round(v,3) for v in starts(f,*T[k],CAP[k],PAUSE.get(k,()),skip)]
    cap=[[k,round((s-T[k][0])/(T[k][1]-T[k][0]),4),c] for k in who for s,(_,c) in zip(S[k],CAP[k])]
    F=dict(fall=S['a1'][2]-.12,p1=S['a3'][0],p2=S['a3'][1],p3=S['a3'][2],toss=S['b1'][0]+.55*(S['b1'][1]-S['b1'][0]),open=S['b1'][1]-.45,raaz=S['b1'][1]+.75,
        bird=S['b2'][2]-.05,aim=S['b2'][3],ask=S['b2'][5],s1=S['b3'][1],s2=S['b3'][2],s3=S['b3'][3],s4=S['b3'][4],hat=S['b3'][6],
        noTree=S['c1'][1]+.35,noGuru=S['c1'][2],zoom=S['c1'][3]-.15,sir=S['c1'][4]+.2,shoot=S['c2'][0]+.1,hit=S['c2'][1],
        eye=S['d1'][3],kai=S['d2'][1],vyas=S['d2'][2],sir2=S['d2'][4],dark=T['e1'][0]+1.0,stop=T['e3'][0]-.1,bump=S['e3'][1])
    T.update(env=[round(float(v),2) for v in e],talk=[[*T[k],who[k]] for k in who],cap=cap,f={k:round(float(v),3) for k,v in F.items()},S=S);return T
