"""python3 build.py dsa/005-stack [--stills]   ->  out/<channel>-<episode>.mp4   (vertical format: Reel, later also Short)"""
import sys,os,json,shutil,subprocess as sp,importlib.util,urllib.request,time
R=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R+'/engine')
ch,e=sys.argv[1].strip('/').split('/');cfg=json.load(open(f'{R}/channels/{ch}/config.json'))
ep=f'{R}/channels/{ch}/episodes/{e}/vertical';name=f'{ch}-{e}';meta=json.load(open(ep+'/meta.json'))
W=f'{R}/work/{name}';OUT=R+'/out';EP=R+'/engine/src/ep'
for d in(W,OUT):os.makedirs(d,exist_ok=True)
def load(f):
    s=importlib.util.spec_from_file_location(f,f'{ep}/{f}.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
def run(*a,**k):sp.run(a,check=True,**k)
def voice():
    import numpy as np,soundfile as sf
    if not os.path.exists(ep+'/lines.json'):   # no voice (ASMR): length comes from meta.json
        sf.write(W+'/voice.wav',np.zeros(int(meta['length']*24000)),24000);return {'end':meta['length']}
    if cfg.get('voice_engine')=='gemini':
        import hashlib
        if not os.path.exists(ep+'/voice.json'):sys.exit('no recorded voice yet: run the Record voice workflow (formats/vertical/GUIDE.md)')
        rec=json.load(open(ep+'/voice.json'));L=json.load(open(ep+'/lines.json'))
        assert rec['lines']==hashlib.sha256(json.dumps([[l['id'],l['who'],l['say']] for l in L],ensure_ascii=False).encode()).hexdigest()[:16],'lines.json changed after the recording: record again'
        x,sr=sf.read(ep+'/voice.ogg');x=x/np.abs(x).max()*.85;t=.12;T={};clips=[]
        for l in L:
            s,e=rec['at'][l['id']];a=x[int(s*sr):int(e*sr)].copy();f=int(.015*sr);a[:f]*=np.linspace(0,1,f);a[-f:]*=np.linspace(1,0,f)
            clips.append((t,a));T[l['id']]=[round(t,3),round(t+len(a)/sr,3)];t+=len(a)/sr+l['gap']
        T['end']=round(t,3);w=np.zeros(int(t*24000)+24000)
        for s,a in clips:p=int(s*24000);w[p:p+len(a)]+=a
        assert sr==24000;sf.write(W+'/voice.wav',w[:int(t*24000)],24000);return T
    # the voice rotates with the episode number; meta.json or a single line can override it
    vs=cfg['voices'];V=meta.get('voice') or vs[(int(e.split('-')[0])-1)%len(vs)];print('voice',V)
    from kokoro_onnx import Kokoro
    M=os.environ.get('KOKORO',R+'/models');os.makedirs(M,exist_ok=True)
    for f in('kokoro-v1.0.onnx','voices-v1.0.bin'):
        if not os.path.exists(f'{M}/{f}'):urllib.request.urlretrieve('https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'+f,f'{M}/{f}')
    k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin');t=.12;T={};clips=[]
    for l in json.load(open(ep+'/lines.json')):
        c={**cfg.get('cast',{}).get(l.get('who'),{}),**l};pt=c.get('pitch',1)   # `who` picks a character from config.json
        a,sr=k.create(l['say'],voice=c.get('voice',V),speed=c.get('speed',1.12)/pt,lang='hi')
        if pt!=1:a=np.interp(np.arange(0,len(a)-1,pt),np.arange(len(a)),a)   # higher or lower voice, same pace
        n=np.where(np.abs(a)>.012)[0];a=a[max(0,n[0]-300):n[-1]+1200];a=a/np.abs(a).max()*.85
        clips.append((t,a));T[l['id']]=[round(t,3),round(t+len(a)/sr,3)];t+=len(a)/sr+l['gap']
    T['end']=round(t,3);w=np.zeros(int(t*sr)+sr)
    for s,a in clips:p=int(s*sr);w[p:p+len(a)]+=a
    sf.write(W+'/voice.wav',w[:int(t*sr)],sr);return T
T=voice()
if os.path.exists(ep+'/cues.py'):T=load('cues').cues(T)
json.dump(T,open(W+'/cues.json','w'))
shutil.rmtree(EP,ignore_errors=True);os.makedirs(EP)
for d in (f'{R}/channels/{ch}',ep):   # code shared by the channel (moves.ts), then the episode's own
    for f in os.listdir(d):
        if f.endswith(('.ts','.tsx')):shutil.copy(f'{d}/{f}',EP)
shutil.copy(W+'/cues.json',EP)
if '--stills' in sys.argv:
    shutil.rmtree(R+'/engine/stills',ignore_errors=True)
    run('node','render.mjs','still',*map(str,meta['check_at']),cwd=R+'/engine');print('look at engine/stills');sys.exit()
from sound_kit import Mix
m=Mix(W+'/cues.json',W+'/voice.wav');load('sound').sound(m);mj=f'{R}/channels/{ch}/mix.json'
if os.path.exists(mj):m.lines=[l['id'] for l in json.load(open(ep+'/lines.json'))];m.save_voice_first(W+'/mix.wav',**json.load(open(mj)))   # voice always clear
else:m.save(W+'/mix.wav')
run('ffmpeg','-y','-loglevel','error','-i',W+'/mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','-c:a','aac','-b:a','192k',W+'/mix.m4a')
fr=int(T['end']*30);h=fr//2;t0=time.time()
ps=[sp.Popen(['node','render.mjs','video',str(a/30),str(b/30),f'{W}/{n}.mp4'],cwd=R+'/engine',env={**os.environ,'PORT':p}) for a,b,n,p in((0,h-1,'A','5201'),(h,fr-1,'B','5202'))]
for f in 'AB':
    if os.path.exists(f'{W}/{f}.mp4'):os.remove(f'{W}/{f}.mp4')
for p in ps:p.wait()
open(W+'/l.txt','w').write("file A.mp4\nfile B.mp4\n");o=f'{OUT}/{name}.mp4'
run('ffmpeg','-y','-loglevel','error','-f','concat','-i',W+'/l.txt','-i',W+'/mix.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',o)
# gate: never let a broken file reach Instagram
j=json.loads(sp.check_output(['ffprobe','-v','error','-count_packets','-show_streams','-of','json',o]));v,a=j['streams'][:2]
assert (v['width'],v['height'])==(1080,1920),'wrong size'
assert abs(int(v['nb_read_packets'])-fr)<=2,f"frames {v['nb_read_packets']} of {fr}"
assert a['codec_type']=='audio' and (7 if meta.get('loop') else 15)<=T['end']<=88,f"length {T['end']}"
blank=sp.run(['ffmpeg','-i',o,'-vf','freezedetect=n=-60dB:d=4','-an','-f','null','-'],capture_output=True,text=True).stderr.count('freeze_start')
assert not blank,'picture stands still for 4 s or more'
if meta.get('loop'):   # the last frame must lead straight into the first
    for n,s in(('first','eq(n,0)'),('last',f'eq(n,{fr-1})')):run('ffmpeg','-y','-loglevel','error','-i',o,'-vf',f"select='{s}',scale=270:-1",'-frames:v','1',f'{W}/{n}.png')
    e=sp.run(['ffmpeg','-i',W+'/first.png','-i',W+'/last.png','-lavfi','ssim','-f','null','-'],capture_output=True,text=True).stderr
    q=float(e.split('All:')[1].split()[0]);assert q>=.88,f'loop does not close: first and last frame match only {q:.2f}'
    print('loop closes, match',round(q,3))
print('OK',o,T['end'],'s, rendered in',round(time.time()-t0),'s')
