"""Speak chapter one. python art/voices.py KOKORO.onnx VOICES.bin OUT_DIR [line ...]
Kokoro-82M (Apache 2.0) reads each phrase; the acting is in the phrasing: every
phrase has its own speed, height and loudness, with a chosen silence after it.
Needs kokoro-onnx, numpy, scipy and ffmpeg. A real recording with the same name replaces a take."""
import sys,subprocess,tempfile,os
import numpy as np
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
from scipy.io import wavfile
from fractions import Fraction
from kokoro_onnx import Kokoro
SR=24000
# height moves pitch and throat together: above 1 is a smaller, younger speaker.
cast={'purba':('hf_beta','en-us',1.13),'raju':('hm_psi','en-us',1.),'vijay':('hm_omega','en-us',.95)}
# (words, speed, height, loudness, silence after)
lines={
 'late':('purba',[('Toofaan! You said ten minutes.',1.08,1.02,1,.2),("It's been eleven!",1,1.02,1,0)]),
 'pencils':('purba',[('Did you get my pencils? The good ones?',1.12,1.02,1,.12),('Not the baby ones?',1.06,1,.95,0)]),
 'who':('purba',[("Who's that?",.94,1,.85,0)]),
 'there':('raju',[('There you are. Good.',.88,1,.95,.35),("Can you hear me? Don't answer, just drive.",.92,1,.95,0)]),
 'squeeze':('raju',[('Squeeze the wheel for me. Left hand.',.92,1,.95,0)]),
 'right':('raju',[('Now the right.',.9,1,.95,0)]),
 'asking':('raju',[("Lovely. Someone's been asking for you all night.",.92,1,.95,0)]),
 'closing':('purba',[("Toofaan, listen. The road's closing.",1.06,1,.92,.15),("Like, from behind! Don't look.",1.02,1.01,.95,0)]),
 'look':('purba',[("I said, don't look!",1.06,1.07,1.2,0)]),
 'stop':('vijay',[("You could just stop. It doesn't hurt.",.86,1,1,.5),('I checked.',.84,1,.95,0)]),
 'chase':('purba',[("Don't listen to him! Go, go!",1.14,1.05,1.15,0)]),
 'folding':('purba',[("It's folding. The whole beach is folding!",1.04,1.03,1.05,0)]),
 'climbing':('raju',[("Pulse is climbing. That's it! Whatever you're doing, do it faster!",1.06,1.02,1.05,0)]),
 'easy':('vijay',[('See? Easy.',.84,1,1,.5),('Come and find me.',.86,1,1,0)]),
 'tonight':('raju',[('No. Not tonight.',.88,.99,1,0)]),
 'again':('purba',[("You're still there. Okay.",1,1,.92,.2),('Okay. Keep going!',1.06,1.03,1.05,0)]),
}
band=lambda a,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),a)
def trim(a):
    e=np.abs(a)>.012;i=np.flatnonzero(e)
    a=a[max(0,i[0]-240):i[-1]+900].copy()
    a[:120]*=np.linspace(0,1,120);a[-600:]*=np.linspace(1,0,600)
    return a
def height(a,k):
    f=Fraction(1/k).limit_denominator(200)
    return resample_poly(a,f.numerator,f.denominator)
def squeeze(a,ratio=1.35,floor=.09):
    """Even out loud and quiet syllables, so no word sinks under the engine."""
    e=np.sqrt(sosfilt(butter(1,14,fs=SR,output='sos'),a*a).clip(1e-9))
    return a*(np.maximum(e,floor)/floor)**(1/ratio-1)
def room(a,seconds,wet,seed=3):
    r=np.random.default_rng(seed);n=int(SR*seconds)
    ir=band(r.standard_normal(n)*np.exp(-np.arange(n)/n*6.5),260,5200);ir/=np.sqrt((ir**2).sum())
    return np.concatenate([a,np.zeros(n-1)])+wet*fftconvolve(a,ir)
def make(k,name):
    who,parts=lines[name];voice,lang,size=cast[who];out=[]
    for words,speed,h,loud,rest in parts:
        q=size*h
        a,_=k.create(words,voice=voice,speed=float(np.clip(speed/q,.5,2)),lang=lang)
        a=trim(height(trim(a),q));a=squeeze(a);a*=loud*.1/np.sqrt((a[np.abs(a)>.01]**2).mean())
        out+=[a,np.zeros(int(rest*SR))]
    a=np.concatenate(out)
    if who=='purba':a=np.tanh(a*1.3)/1.3+.08*band(a,2200,4800)      # a cheap walkie-talkie microphone
    if who=='raju':a=room(a+.12*band(a,3000,7000),.42,.16)          # close, in a small hard room
    if who=='vijay':                                                  # inside your own head
        low=height(a,.5**.5);low=np.interp(np.linspace(0,1,len(a)),np.linspace(0,1,len(low)),low)
        late=np.concatenate([np.zeros(int(.017*SR)),a])[:len(a)]
        a=room(a+.16*late+.05*band(low,60,400),.9,.16,9)
    a=sosfilt(butter(2,90,'high',fs=SR,output='sos'),a)
    return a/np.abs(a).max()*.8
if __name__=='__main__':
    model,voices,dest,*only=sys.argv[1:]
    k=Kokoro(model,voices);os.makedirs(dest,exist_ok=True)
    for name in only or lines:
        a=make(k,name)
        with tempfile.NamedTemporaryFile(suffix='.wav') as t:
            wavfile.write(t.name,SR,(a*32767).astype(np.int16))
            subprocess.run(['ffmpeg','-v','error','-y','-i',t.name,'-af','loudnorm=I=-15:TP=-1.5:LRA=7','-ar','24000','-c:a','libmp3lame','-b:a','72k',f'{dest}/{name}.mp3'],check=True)
        print(name,round(len(a)/SR,2),'s')
