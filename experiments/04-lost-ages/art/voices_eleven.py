"""Speak chapter one with ElevenLabs, and make its thunder.
  python3 art/voices_eleven.py                 asks for your key (hidden), picks three voices, makes everything
  python3 art/voices_eleven.py list            shows the voices your account can use
  python3 art/voices_eleven.py purba=ID raju=ID vijay=ID [line ...]   your own choice of voices or lines
The key is only used here: it is never saved, printed or put in the game. You can also set ELEVENLABS_API_KEY.
All of it costs about 1,350 credits. Files land in connections/alpine/src/story/voices/ and win over the Kokoro takes.
This is chapter one only. Chapter two's words are in connections/celestial/src/story/voices/README.md.
A free account has no commercial licence, and cannot use Voice Library voices this way."""
import getpass,json,os,sys,urllib.request,urllib.error
from pathlib import Path
API='https://api.elevenlabs.io'
DEST=Path(__file__).resolve().parent.parent/'connections/alpine/src/story/voices'
# (speaker, stability, words with the acting in brackets)
lines={
 'late':('purba',.4,'[teasing] Toofaan! You said ten minutes. [mock cross] It’s been eleven.'),
 'pencils':('purba',.4,'[excited] Did you get my pencils? The good ones? [serious] Not the baby ones?'),
 'who':('purba',.5,'[quiet, curious] Who’s that?'),
 'there':('raju',.55,'[softly, warm] There you are. Good. [gently] Can you hear me? Don’t answer, just drive.'),
 'squeeze':('raju',.55,'[gently] Squeeze the wheel for me. Left hand.'),
 'right':('raju',.55,'[gently] Now the right.'),
 'asking':('raju',.5,'[smiling] Lovely. Someone’s been asking for you all night.'),
 'closing':('purba',.35,'[worried, whispers] Toofaan, listen. The road’s closing. Like, from behind. Don’t look.'),
 'look':('purba',.3,'[shouting, scared] I said DON’T LOOK!'),
 'stop':('vijay',.6,'[cold, quiet menace, close to the microphone, slow] You could just stop. [amused, almost kind] It doesn’t hurt. [dark whisper] I checked.'),
 'chase':('purba',.3,'[urgent] Don’t listen to him. Go. [shouting] Go!'),
 'folding':('purba',.35,'[amazed, scared] It’s folding. The whole beach is folding.'),
 'climbing':('raju',.4,'[urgent, relieved] Pulse is climbing. That’s it. Whatever you’re doing, do it faster!'),
 'easy':('vijay',.6,'[low, sinister, a cruel quiet laugh] See? Easy. [cold threat, slow] Come and find me.'),
 # Only heard if you reach the light before Vijay.
 'beaten':('vijay',.6,'[slow, amused] Well done. [cold, quiet] Now look behind you.'),
 'tonight':('raju',.5,'[firm, quiet] No. Not tonight.'),
 'again':('purba',.35,'[crying, relieved] You’re still there. Okay. Okay. [sniffs] Keep going.'),
}
# Two strikes: 200 credits each.
sounds={
 'thunder-near':'A single lightning strike very close by: a violent dry crack, then deep booming thunder rolling away across mountains, heavy, realistic, no music',
 'thunder-far':'Distant heavy thunder rolling slowly across a mountain valley at night, deep, uneven, realistic, no music',
}
wanted={'purba':('female',('young',)),'raju':('male',('middle','young')),'vijay':('male',('middle','old'))}
key=''
def call(path,body=None):
    global key
    key=key or os.environ.get('ELEVENLABS_API_KEY') or getpass.getpass('ElevenLabs API key (stays hidden): ').strip()
    if not key:sys.exit('No key, nothing made.')
    q=urllib.request.Request(API+path,json.dumps(body).encode() if body else None,{'xi-api-key':key,'Content-Type':'application/json'})
    try:
        with urllib.request.urlopen(q,timeout=120) as r:return r.read()
    except urllib.error.HTTPError as e:sys.exit(f'ElevenLabs said {e.code}: {e.read().decode(errors="replace")[:400]}')
def account():return json.loads(call('/v2/voices?page_size=100'))['voices']
def cast(voices,ids):
    """The closest voice for each part, by the labels ElevenLabs gives them; Indian accents first."""
    used=set(ids.values())
    for who,(gender,ages) in wanted.items():
        if who in ids:continue
        def score(v):
            l={k:str(x).lower() for k,x in (v.get('labels') or {}).items()}
            return 8*(l.get('gender')==gender)+4*('indian' in l.get('accent',''))+2*any(a in l.get('age','') for a in ages)
        free=[v for v in voices if v['voice_id'] not in used and score(v)>=8]
        if not free:sys.exit(f'No fitting voice for {who} in this account. Add one, or pass {who}=ID.')
        best=max(free,key=score);ids[who]=best['voice_id'];used.add(best['voice_id']);print(f'{who}: {best["name"]}')
    return ids
if __name__=='__main__':
    args=sys.argv[1:]
    if args[:1]==['list']:
        for v in account():print(v['voice_id'],v['name'],v.get('labels') or '')
        sys.exit()
    ids=dict(a.split('=',1) for a in args if '=' in a);only=[a for a in args if '=' not in a] or [*lines,*sounds]
    unknown=[n for n in only if n not in lines and n not in sounds]
    if unknown:sys.exit('No such line: '+', '.join(unknown))
    need={lines[n][0] for n in only if n in lines}
    if need-set(ids):cast(account(),ids)
    DEST.mkdir(parents=True,exist_ok=True)
    for n in only:
        if n in sounds:take=call('/v1/sound-generation?output_format=mp3_44100_128',{'text':sounds[n],'prompt_influence':.5})
        else:
            who,stability,text=lines[n]
            take=call(f'/v1/text-to-speech/{ids[who]}?output_format=mp3_44100_128',{'text':text,'model_id':'eleven_v4','voice_settings':{'stability':stability,'similarity_boost':.75}})
        (DEST/f'{n}.mp3').write_bytes(take);print(n,len(take)//1024,'KB')
    print('Done. Tell Claude the voices are ready.')
