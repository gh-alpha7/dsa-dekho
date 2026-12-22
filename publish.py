"""python3 publish.py next                      -> prints the next episode to post (empty if none)
python3 publish.py post <episode> <video_url>  -> posts it as a Reel and records it in published.json
Needs IG_TOKEN (a GitHub secret). The token is never printed."""
import sys,os,json,time,urllib.request,urllib.parse,urllib.error,datetime
API=os.environ.get('IG_API','https://graph.facebook.com');V='v25.0';TOK=os.environ.get('IG_TOKEN','')
WAIT=float(os.environ.get('IG_WAIT','20'));LOG='published.json'
done=json.load(open(LOG)) if os.path.exists(LOG) else {}
def call(path,data=None,**q):
    q['access_token']=TOK;enc=urllib.parse.urlencode
    r=urllib.request.Request(f'{API}/{path}',data=enc({**data,'access_token':TOK}).encode()) if data is not None else f'{API}/{path}?{enc(q)}'
    try:return json.load(urllib.request.urlopen(r,timeout=60))
    except urllib.error.HTTPError as e:
        try:m=json.load(e)['error'].get('message','')
        except Exception:m=''
        sys.exit(f'Instagram said {e.code} on {path.split("/")[-1]}: {m}'.replace(TOK or '\0','***'))
def record(ep,mid):
    done[ep]={'media_id':mid,'at':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')};json.dump(done,open(LOG,'w'),indent=1)
if sys.argv[1]=='next':
    # two triggers can start this workflow; keep posts at least GAP_MIN minutes apart
    last=max((datetime.datetime.fromisoformat(d['at']) for d in done.values()),default=None)
    if last and (datetime.datetime.now(datetime.timezone.utc)-last).total_seconds()<60*float(os.environ.get('GAP_MIN','0')):print('');sys.exit()
    print(next((e for e in sorted(os.listdir('episodes')) if e not in done and os.path.exists(f'episodes/{e}/meta.json')),''));sys.exit()
if sys.argv[1]=='waiting':
    print(sum(e not in done for e in os.listdir('episodes')));sys.exit()
ep,url=sys.argv[2:4];meta=json.load(open(f'episodes/{ep}/meta.json'))
if not TOK:sys.exit('IG_TOKEN is not set')
uid=os.environ.get('IG_USER_ID','17841480773237161')
me=call(f'{V}/{uid}',fields='username')
want=os.environ.get('IG_USERNAME','dsa.dekho')
if me['username']!=want:sys.exit(f'token belongs to another account, expected {want}')
# a rerun after a lost commit must not post twice
for x in call(f'{V}/{uid}/media',fields='id,caption',limit=25).get('data',[]):
    if (x.get('caption') or '').strip()==meta['caption'].strip():record(ep,x['id']);print('already posted');sys.exit()
c=call(f'{V}/{uid}/media',{'media_type':'REELS','video_url':url,'caption':meta['caption'],'thumb_offset':meta.get('cover_ms',0),'share_to_feed':'true'})['id']
for _ in range(30):
    s=call(f'{V}/{c}',fields='status_code,status')
    if s['status_code']=='FINISHED':break
    if s['status_code'] in('ERROR','EXPIRED'):sys.exit(f"Instagram could not process the video: {s.get('status')}")
    time.sleep(WAIT)
else:sys.exit('Instagram took too long to process the video')
record(ep,call(f'{V}/{uid}/media_publish',{'creation_id':c})['id']);print('POSTED',ep)
