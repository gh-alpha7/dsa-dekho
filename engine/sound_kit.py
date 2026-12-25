"""Synthesised drums, hits and the final voice/music/effects mix. No samples, so no licensing."""
import json,numpy as np,soundfile as sf,scipy.signal as ss
sr=48000
rg=np.random.default_rng(3)
T=lambda d:np.arange(int(d*sr))/sr
def kick(d=.35):t=T(d);return np.sin(2*np.pi*(48*t+ 90/28*(1-np.exp(-28*t))))*np.exp(-9*t)
def hat():t=T(.05);return ss.lfilter(*ss.butter(2,7000/(sr/2),'high'),rg.standard_normal(len(t)))*np.exp(-90*t)
def clap():t=T(.18);return ss.lfilter(*ss.butter(2,[900/(sr/2),4500/(sr/2)],'band'),rg.standard_normal(len(t)))*np.exp(-24*t)
def thud():t=T(.4);return np.sin(2*np.pi*(60*t+4*(1-np.exp(-30*t))))*np.exp(-10*t)+.25*np.pad(clap(),(0,len(t)-int(.18*sr)))[:len(t)]
def pluck(f,d=.22):t=T(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t))*np.exp(-18*t)*np.minimum(1,t*600)
def whoosh(d=.4):
    t=T(d);n=rg.standard_normal(len(t));o=ss.lfilter(*ss.butter(1,[500/(sr/2),2600/(sr/2)],'band'),n);return o*np.sin(np.pi*t/d)**2

class Mix:
    def __init__(self,cues,voice):
        self.C=json.load(open(cues));v,_=sf.read(voice);self.N=N=int(self.C['end']*sr)
        v=ss.resample_poly(v,2,1);self.v=np.pad(v,(0,max(0,N-len(v))))[:N];self.v0=self.v.copy();self.lines=[];self.fx=np.zeros(N);self.mu=np.zeros(N)
    def q(self,k,f=0.):
        a,b=self.C[k];return a+(b-a)*f
    def add(self,b,t,a,g):
        i=int(t*sr)
        if i<0 or i>=self.N:return
        a=a[:self.N-i];b[i:i+len(a)]+=a*g
    def save(self,out):
        env=ss.lfilter(*ss.butter(1,6/(sr/2)),np.abs(self.v));e=np.clip(env/.08,0,1)
        self.mu[-int(.25*sr):]*=np.linspace(1,0,int(.25*sr))
        sf.write(out,np.tanh((self.v+self.mu*.55*(1-.5*e)+self.fx*.75*(1-.25*e))*.9)*.95,sr)
    def save_voice_first(self,out,under=20,gap=5,least=15):
        """For channels with mix.json: every word stays clear. While somebody talks the bed and the effects stay `under` dB
        below the voice; between lines they come up, but stay `gap` dB below it. Uses the clean recording, not self.v."""
        db=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);amp=lambda d:10**(d/20)
        low=lambda x,f:ss.sosfiltfilt(ss.butter(1,f/(sr/2),output='sos'),x)
        level=lambda x,f:np.sqrt(low(x**2,f).clip(1e-12))
        LV=.13;v=ss.sosfilt(ss.butter(2,75/(sr/2),'high',output='sos'),self.v0)
        on=level(v,12)>.012;h=int(.18*sr);c=np.cumsum(np.pad(on.astype(float),(h+1,h)));talk=(c[2*h:]-c[:-2*h])[:self.N]>.02*sr
        for l in self.lines:a,b=self.C[l];talk[max(0,int((a-.12)*sr)):int((b+.05)*sr)]=True   # no swell in a short pause inside a line
        v=v*low(np.clip(LV/np.maximum(level(v,1.2),.03),.4,3),2)   # Dadi and Mithi equally loud, without distortion
        v=v*(LV/np.sqrt(np.mean(v[on]**2)))
        k=np.clip(low(talk.astype(float),5),0,1)   # 1 while somebody talks; starts a little before the word
        self.mu[-int(.25*sr):]*=np.linspace(1,0,int(.25*sr))
        def bed(x,talking,quiet):   # turn down only what is above the ceiling; the ceiling moves with the talking
            top=LV*amp(-(talking*k+quiet*(1-k)));e=np.maximum(level(x,8),level(x,40)*.8);return x*low(np.minimum(1,top/e),30)
        bp=ss.butter(1,[700/(sr/2),4500/(sr/2)],'band',output='sos')
        x=bed(self.mu*.55,under+4,gap+7)+bed(self.fx*.75,under+2,gap);x=x-.5*k*ss.sosfiltfilt(bp,x)   # and leave room where consonants are
        sf.write(out,np.tanh((v+x)*.9),sr)
        sp=ss.butter(3,[300/(sr/2),4000/(sr/2)],'band',output='sos');vb,xb=ss.sosfilt(sp,v),ss.sosfilt(sp,x);bad=[]
        for l in self.lines:
            a,b=(int(t*sr) for t in self.C[l]);r=min(db(v[a:b])-db(x[a:b]),db(vb[a:b])-db(xb[a:b]));print(f'voice over background {l}: {r:.1f} dB')
            if r<least:bad.append(l)
        assert not bad,f'background too loud under {bad}: take effects out from under these lines in sound.py'
