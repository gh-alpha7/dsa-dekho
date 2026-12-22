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
        v=ss.resample_poly(v,2,1);self.v=np.pad(v,(0,max(0,N-len(v))))[:N];self.fx=np.zeros(N);self.mu=np.zeros(N)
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
