"""python3 review.py pass|fail <channel>/<episode> <stage> "<one line reason>"
stage: scene-facts, scene-hook (before the video) or video-look, video-watch (after the full build)
A pass is tied to the files as they were. Change a file and that pass is void. publish.py posts only episodes with all four."""
import sys,os,json,hashlib
STAGES=('scene-facts','scene-hook','video-look','video-watch')
def digest(d,stage):
    fs=['content.json','vertical/lines.json'] if stage.startswith('scene') else [os.path.relpath(os.path.join(p,f),d) for p,_,n in os.walk(d) for f in n if '__pycache__' not in p and f!='review.json']
    h=hashlib.sha256()
    for f in sorted(fs):
        if os.path.exists(f'{d}/{f}'):h.update(f.encode()+b'\0'+open(f'{d}/{f}','rb').read()+b'\0')
    return h.hexdigest()[:16]
def missing(d):
    r=json.load(open(d+'/review.json')) if os.path.exists(d+'/review.json') else {}
    return [s for s in STAGES if r.get(s,{}).get('verdict')!='pass' or r[s]['files']!=digest(d,s)]
if __name__=='__main__':
    if sys.argv[1]=='status':
        ch,e=sys.argv[2].split('/');print('missing:',*(missing(f'channels/{ch}/episodes/{e}') or ['nothing']));sys.exit()
    v,ep,stage,note=sys.argv[1:5];assert v in('pass','fail') and stage in STAGES,__doc__
    ch,e=ep.split('/');d=f'channels/{ch}/episodes/{e}';p=d+'/review.json';r=json.load(open(p)) if os.path.exists(p) else {}
    r[stage]={'verdict':v,'note':note,'files':digest(d,stage)};json.dump(r,open(p,'w'),indent=1,ensure_ascii=False);print('missing:',*(missing(d) or ['nothing']))
