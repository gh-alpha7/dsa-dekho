"""Records an episode's voices with ONE Gemini request (the free key allows 10 a day), then finds each line in the recording.
python3 engine/gemini_voice.py channels/dadi/episodes/001-x   -> vertical/voice.ogg and vertical/voice.json
Runs on GitHub (.github/workflows/voice.yml). Needs GEMINI_API_KEY, which is never printed."""
import sys,os,json,re,base64,hashlib,subprocess as sp,difflib,urllib.request,urllib.error
import numpy as np,soundfile as sf
URL='https://generativelanguage.googleapis.com/v1beta/interactions';KEY=os.environ.get('GEMINI_API_KEY','').strip()
def say(L,cast,model):
    who=list(dict.fromkeys(l['who'] for l in L));assert len(who)<=2,'at most two speakers'
    part=lambda l:{'type':'text','text':l['say'],'annotations':[{'type':'speech_metadata',**({'speaker':l['who']} if len(who)>1 else {}),'style':l.get('style') or cast[l['who']]['style']}]}
    sc={'speakers':[{'speaker':w,'voice':cast[w]['voice']} for w in who]} if len(who)>1 else [{'voice':cast[who[0]]['voice']}]
    body={'model':model,'input':[{'type':'user_input','content':[part(l) for l in L]}],'response_format':{'type':'audio'},'generation_config':{'speech_config':sc}}
    r=urllib.request.Request(URL,data=json.dumps(body).encode(),headers={'Content-Type':'application/json','x-goog-api-key':KEY})
    try:j=json.load(urllib.request.urlopen(r,timeout=300))
    except urllib.error.HTTPError as e:sys.exit(f'Gemini said {e.code}: '+' '.join(e.read().decode()[:900].split()).replace(KEY or '\0','***'))
    a=[c for s in j.get('steps',[]) for c in s.get('content',[]) if c.get('type')=='audio']
    if not a:sys.exit('no audio in the answer: '+json.dumps(j)[:600])
    return base64.b64decode(a[-1]['data'])
norm=lambda s:re.sub(r'[^\u0900-\u097Fa-z0-9]','',re.sub(r'<[^>]*>','',s).lower().replace('\u0901','\u0902').replace('\u093c',''))
def locate(wav,L):
    """hear the recording with Whisper, match it to the script, return each line's start and end and how well it matched"""
    from faster_whisper import WhisperModel
    import scipy.signal as ss
    y,r0=sf.read(wav);ear=ss.resample_poly(y if y.ndim<2 else y.mean(1),16000,r0).astype('float32')
    seg,_=WhisperModel(os.environ.get('WHISPER','medium'),compute_type='int8').transcribe(ear,language='hi',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
    H,HT=[],[]
    for s in seg:
        for w in s.words:
            n=norm(w.word)
            for i,c in enumerate(n):H.append(c);HT.append((w.start+(w.end-w.start)*i/len(n),w.start+(w.end-w.start)*(i+1)/len(n)))
    S,SL=[],[]
    for k,l in enumerate(L):
        for c in norm(l['say']):S.append(c);SL.append(k)
    m=difflib.SequenceMatcher(None,S,H,autojunk=False);hit=[[] for _ in L]
    for a,b,n in m.get_matching_blocks():
        for i in range(n):hit[SL[a+i]].append(HT[b+i])
    print('heard:',''.join(H)[:700]);cov=[len(hit[k])/max(1,SL.count(k)) for k in range(len(L))]
    for k,l in enumerate(L):
        if len(hit[k])<2:sys.exit(f"line {l['id']} not found in the recording")
    x,sr=sf.read(wav);h=int(.01*sr);e=np.array([np.sqrt(np.mean(x[i:i+h]**2)) for i in range(0,len(x)-h,h)]);q=max(.004,.04*np.percentile(e,95))
    cut=[0.]
    for k in range(len(L)-1):   # the quietest long gap between two neighbouring lines
        a=max(0,int(np.median([t[1] for t in hit[k][-3:]])*100)-15);b=max(a+8,int(np.median([t[0] for t in hit[k+1][:3]])*100)+15)
        g=e[a:b]<q;best=(0,int(a+np.argmin(e[a:b])));r=0
        for i,v in enumerate(list(g)+[False]):
            if v:r+=1
            else:
                if r>best[0]:best=(r,a+i-r//2)
                r=0
        cut.append(best[1]/100)
    cut.append(len(x)/sr);at={}
    for k,l in enumerate(L):
        i,j=int(cut[k]*100),min(len(e),int(cut[k+1]*100));loud=np.where(e[i:j]>q)[0]
        at[l['id']]=[round(max(cut[k],(i+loud[0])/100-.05),3),round(min(cut[k+1],(i+loud[-1])/100+.14),3)]
    return at,dict(zip([l['id'] for l in L],[round(c,2) for c in cov])),round(m.ratio(),2)
if __name__=='__main__':
    d=sys.argv[1].rstrip('/');v=d+'/vertical';cfg=json.load(open(d+'/../../config.json'));L=json.load(open(v+'/lines.json'))
    h=hashlib.sha256(json.dumps([[l['id'],l['who'],l['say']] for l in L],ensure_ascii=False).encode()).hexdigest()[:16]
    old=json.load(open(v+'/voice.json')) if os.path.exists(v+'/voice.json') else {}
    if old.get('lines')!=h:   # a recording of the same words is kept; delete voice.json to record it again
        open('/tmp/r.wav','wb').write(say(L,cfg['cast'],cfg.get('voice_model','gemini-3.8-flash-tts')))
        sp.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/r.wav','-ar','24000','-ac','1','-c:a','libvorbis','-q:a','6',v+'/voice.ogg'],check=True)
        json.dump({'lines':h},open(v+'/voice.json','w'));print('recorded')
    sp.run(['ffmpeg','-y','-loglevel','error','-i',v+'/voice.ogg','/tmp/v.wav'],check=True)
    at,cov,ratio=locate('/tmp/v.wav',L);json.dump({'lines':h,'match':ratio,'line_match':cov,'at':at},open(v+'/voice.json','w'),indent=1)
    print('OK match',ratio,cov,at)
