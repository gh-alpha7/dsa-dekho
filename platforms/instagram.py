"""Posts one Reel. Needs IG_TOKEN in the environment. The token is never printed."""
import sys,os,json,time,urllib.request,urllib.parse,urllib.error
V='v25.0';TOK=os.environ.get('IG_TOKEN','').strip()
# a token from Instagram login starts with IG and needs no Facebook Page; one from Facebook login starts with EA
API=os.environ.get('IG_API') or ('https://graph.instagram.com' if TOK.startswith('IG') else 'https://graph.facebook.com')
WAIT=float(os.environ.get('IG_WAIT','20'))
def call(path,data=None,**q):
    q['access_token']=TOK;enc=urllib.parse.urlencode
    r=urllib.request.Request(f'{API}/{path}',data=enc({**data,'access_token':TOK}).encode()) if data is not None else f'{API}/{path}?{enc(q)}'
    try:return json.load(urllib.request.urlopen(r,timeout=60))
    except urllib.error.HTTPError as e:
        try:m=json.load(e)['error'].get('message','')
        except Exception:m=''
        sys.exit(f'Instagram said {e.code} on {path.split("/")[-1]}: {m}'.replace(TOK or '\0','***'))
def check(cfg):
    if not TOK:sys.exit(f"secret {cfg['token_secret']} is not set")
    uid=cfg['ig_user_id'];me=call(f'{V}/{uid}',fields='username')
    if not cfg['handle'] or me['username']!=cfg['handle']:sys.exit(f"token belongs to {me['username']}, expected {cfg['handle']}")
    return uid
def post(cfg,content,meta,url):
    uid=check(cfg)
    # a rerun after a lost commit must not post twice
    for x in call(f'{V}/{uid}/media',fields='id,caption',limit=25).get('data',[]):
        if (x.get('caption') or '').strip()==content['caption'].strip():print('already posted');return x['id']
    c=call(f'{V}/{uid}/media',{'media_type':'REELS','video_url':url,'caption':content['caption'],'thumb_offset':meta.get('cover_ms',0),'share_to_feed':'true'})['id']
    for _ in range(30):
        s=call(f'{V}/{c}',fields='status_code,status')
        if s['status_code']=='FINISHED':break
        if s['status_code'] in('ERROR','EXPIRED'):sys.exit(f"Instagram could not process the video: {s.get('status')}")
        time.sleep(WAIT)
    else:sys.exit('Instagram took too long to process the video')
    return call(f'{V}/{uid}/media_publish',{'creation_id':c})['id']
def find(handle):
    """Account id behind the token. Tries every place Meta may keep it; prints no token."""
    tried=[]
    def get(path,**q):
        q['access_token']=TOK
        try:return json.load(urllib.request.urlopen(f'{API}/{V}/{path}?{urllib.parse.urlencode(q)}',timeout=60))
        except urllib.error.HTTPError as e:
            try:m=json.load(e)['error'].get('message','')
            except Exception:m=''
            tried.append(f'{path}: {e.code} {m}'.replace(TOK or '\0','***'));return {}
    seen={}
    def add(x):
        if x.get('username'):seen[x['username']]=str(x.get('user_id') or x['id'])
    add(get('me',fields='user_id,username'));add(get('me',fields='id,username'))
    d=get('debug_token',input_token=TOK).get('data',{})
    for g in d.get('granular_scopes',[]):
        for t in g.get('target_ids',[]):
            if handle not in seen:add(get(t,fields='id,username'))
    for p in get('me/accounts',fields='instagram_business_account{id,username}').get('data',[]):add(p.get('instagram_business_account') or {})
    return seen.get(handle),sorted(seen),d.get('expires_at'),tried
