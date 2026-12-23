"""python3 new_channel.py <folder> <handle> [silent|kokoro]   -> makes channels/<folder>/ ready to fill in"""
import sys,os,re,json
if len(sys.argv)<3:sys.exit(__doc__)
f,h=sys.argv[1:3];kind=(sys.argv[3:] or ['kokoro'])[0];D=f'channels/{f}'
if not re.fullmatch('[a-z][a-z0-9_]*',f):sys.exit('folder: small letters, digits and _ only')
if not re.fullmatch(r'[a-z0-9._]{1,30}',h):sys.exit('handle: small letters, digits, . and _ only, at most 30')
if kind not in('silent','kokoro'):sys.exit(__doc__)
if os.path.exists(D):sys.exit(D+' exists already')
os.makedirs(D)
json.dump({'handle':h,'outputs':{'vertical':['instagram']},'voices':['hf_alpha','hm_psi','hf_beta','hm_omega'] if kind=='kokoro' else [],'token_secret':'IG_TOKEN_'+f.upper(),'ig_user_id':''},open(D+'/config.json','w'),indent=1)
open(D+'/published.json','w').write('{}')
open(D+'/CLAUDE.md','w').write(f'# {h}\nTODO: who it is for, language, length, voice or silent, what every episode must have, limits\n')
open(D+'/topics.md','w').write('# Topic queue (top first). Move a line to Done when its episode is pushed.\nTODO: at least 10 topics\n## Done\n')
print('made',D,'\nsecret name: IG_TOKEN_'+f.upper(),'\nnext: NEW_CHANNEL.md, step 2')
