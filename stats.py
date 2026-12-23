"""python3 stats.py <channel>  -> one line per posted reel: views, reach, average watch seconds, likes, comments, shares, saves. Reads only. Needs IG_TOKEN."""
import sys,json
from platforms import instagram as ig
import urllib.request,urllib.parse,urllib.error
def get(path,**q):
    q['access_token']=ig.TOK
    try:return json.load(urllib.request.urlopen(f'{ig.API}/{ig.V}/{path}?{urllib.parse.urlencode(q)}',timeout=60))
    except urllib.error.HTTPError as e:return {'error':json.load(e).get('error',{}).get('message','')[:160].replace(ig.TOK,'***')}
ch=sys.argv[1];log=json.load(open(f'channels/{ch}/published.json'));err=set()
for ep,r in sorted(log.items()):
    j=get(r['instagram']['media_id']+'/insights',metric='views,reach,ig_reels_avg_watch_time,likes,comments,shares,saved')
    if 'error' in j:err.add(j['error']);continue
    m={x['name']:x['values'][0]['value'] for x in j['data']}
    print(ep[:22],'v',m.get('views'),'r',m.get('reach'),'avg',round(m.get('ig_reels_avg_watch_time',0)/1000,1),'l',m.get('likes'),'c',m.get('comments'),'sh',m.get('shares'),'sv',m.get('saved'),sep=' ',end=' | ')
for e in err:print('ERROR',e)
