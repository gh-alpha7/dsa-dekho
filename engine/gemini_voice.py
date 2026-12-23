"""Two characters talking, in one Gemini TTS request. Needs GEMINI_API_KEY; the key is never printed.
python3 engine/gemini_voice.py test OUT.wav   -> Dadi and Mithi sample"""
import sys,os,json,base64,urllib.request,urllib.error
URL='https://generativelanguage.googleapis.com/v1beta/interactions'
def say(turns,cast,model='gemini-3.8-flash-tts'):
    """turns: [(who,text,style or None)], cast: {who:{voice,style}} -> wav bytes"""
    body={'model':model,'input':[{'type':'user_input','content':[{'type':'text','text':t,'annotations':[{'type':'speech_metadata','speaker':w,'style':s or cast[w]['style']}]} for w,t,s in turns]}],
      'response_format':{'type':'audio'},'generation_config':{'speech_config':{'speakers':[{'speaker':w,'voice':c['voice']} for w,c in cast.items()]}}}
    r=urllib.request.Request(URL,data=json.dumps(body).encode(),headers={'Content-Type':'application/json','x-goog-api-key':os.environ['GEMINI_API_KEY'].strip()})
    try:j=json.load(urllib.request.urlopen(r,timeout=180))
    except urllib.error.HTTPError as e:sys.exit(f'Gemini said {e.code}: '+' '.join(e.read().decode()[:1500].split()).replace(os.environ['GEMINI_API_KEY'].strip(),'***'))
    a=[c for s in j.get('steps',[]) for c in s.get('content',[]) if c.get('type')=='audio']
    if not a:sys.exit('no audio in the answer: '+json.dumps(j)[:600])
    print('usage',json.dumps(j.get('usage',{}))[:400]);return base64.b64decode(a[-1]['data'])
CAST={'dadi':{'voice':'Gacrux','style':'very old frail voice, soft, husky and slightly trembling, slow bedtime story pace, loving smile'},
 'mithi':{'voice':'Leda','style':'tiny high sweet childlike voice, innocent, curious, a little breathless, playful'}}
if __name__=='__main__':
    w=say([('mithi','दादी! मैं रिया से कभी बात नहीं करूँगी!','tiny high childlike voice, sulking, close to tears'),('dadi','अरे... इधर आ, मीठी। पहले ये धागा देख। <short pause> रहिमन धागा प्रेम का, मत तोड़ो चटकाय। <short pause> टूटे से फिर ना जुड़े, जुड़े गाँठ परि जाय।',None),
      ('mithi','मतलब, दादी... जोड़ने पर भी, गाँठ रह जाती है? <gasp> तो मैं रिया से अभी सॉरी बोल दूँ?',None),('dadi','<laugh> हाँ, मेरी बच्ची। जा, अभी बोल दे।',None)],CAST)
    open(sys.argv[2],'wb').write(w);print('OK',len(w)//48000,'seconds')
