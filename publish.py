"""python3 publish.py turn                      -> channel whose turn it is now (schedule.json)
python3 publish.py turns                     -> the channels of this hour, in posting order
python3 publish.py next <channel>            -> next reviewed episode to post (empty if none)
python3 publish.py waiting <channel>         -> how many reviewed episodes are waiting
python3 publish.py secret <channel>          -> name of the GitHub secret with its token
python3 publish.py check <channel>           -> does the token belong to this account? posts nothing
python3 publish.py pending                   -> channels with an account but not in schedule.json yet, as JSON for the workflow
python3 publish.py all                       -> every scheduled channel, as JSON for the workflow
python3 publish.py join <channel>            -> token check, then add the channel to schedule.json
python3 publish.py post <channel>/<episode> <video_url>"""
import sys,os,json,datetime,importlib
from review import missing
now=lambda:datetime.datetime.now(datetime.timezone.utc)
cmd,*a=sys.argv[1:] or ['help']
if cmd in('turn','turns'):
    s=json.load(open('schedule.json'));o=s['order'];m=s['every_minutes'];k=int(now().timestamp()//60//m)
    k+=int(now().timestamp()//86400)   # one step more each day, so a channel's hours change from day to day
    if cmd=='turns':k-=int(now().timestamp()//60//m)%(60//m);print(*[o[(k+i)%len(o)] for i in range(60//m)])   # every channel of this hour, in posting order
    else:print(o[k%len(o)])
    sys.exit()
if cmd in('pending','all'):
    o=json.load(open('schedule.json'))['order'];r=[]
    for c in sorted(os.listdir('channels')):
        g=json.load(open(f'channels/{c}/config.json'))
        if (c in o)==(cmd=='all') and g['handle'] and g['ig_user_id']:r.append({'ch':c,'secret':g['token_secret']})
    print(json.dumps(r));sys.exit()
if cmd not in('join','next','waiting','secret','check','post'):sys.exit(__doc__)
ch,_,ep=a[0].partition('/');D=f'channels/{ch}';LOG=D+'/published.json'
cfg=json.load(open(D+'/config.json'));done=json.load(open(LOG));to=cfg['outputs']['vertical']
eps=sorted(os.listdir(D+'/episodes')) if os.path.isdir(D+'/episodes') else []
queue=[e for e in eps if any(p not in done.get(e,{}) for p in to) and not missing(f'{D}/episodes/{e}')]
if cmd=='secret':print(cfg['token_secret'])
elif cmd=='check':
    from platforms import instagram as ig
    ig.check(cfg);q=ig.call(f"{ig.V}/{cfg['ig_user_id']}/content_publishing_limit",fields='quota_usage,config');print('OK',cfg['handle'],'can publish, limit:',q.get('data'))
elif cmd=='join':
    if not os.environ.get('IG_TOKEN','').strip():print('WAITING: secret',cfg['token_secret'],'is not set yet');sys.exit()
    from platforms import instagram as ig
    ig.check(cfg);s=json.load(open('schedule.json'))
    if any('TODO' in open(f'{D}/{f}').read() for f in('CLAUDE.md','topics.md')):sys.exit(D+': guide or topics still have a TODO')
    if ch not in s['order']:s['order'].append(ch);json.dump(s,open('schedule.json','w'),indent=1)
    print('JOINED',cfg['handle'],'is in the schedule now')
elif cmd=='waiting':print(len(queue))
elif cmd=='next':
    # two triggers can start the workflow; keep posts of one channel at least GAP_MIN minutes apart
    last=max((datetime.datetime.fromisoformat(r['at']) for d in done.values() for r in d.values()),default=None)
    early=last and (now()-last).total_seconds()<60*float(os.environ.get('GAP_MIN','0'))
    print('' if early or not queue else queue[0])
else:
    if ep not in queue:sys.exit(f'{ep}: already posted, or not all four reviews passed')
    d=f'{D}/episodes/{ep}';content=json.load(open(d+'/content.json'));meta=json.load(open(d+'/vertical/meta.json'))
    for p in to:
        if p in done.get(ep,{}):continue
        i=importlib.import_module('platforms.'+p).post(cfg,content,meta,a[1])
        done.setdefault(ep,{})[p]={'media_id':i,'at':now().isoformat(timespec='seconds')}
        json.dump(done,open(LOG,'w'),indent=1);print('POSTED',ep,'on',p)
