"""Turns the raw forest recordings into even loops for chapter six.
python forest.py RAW_FOLDER OUT_FOLDER   (raw: leaves, birds, rush, falls .mp3)
Every file repeats after LENGTH seconds and starts .25 s before the loop does, so the silence an mp3 adds is never heard."""
import subprocess,sys
import numpy as np
raw,out=sys.argv[1:3];SR=44100;rng=np.random.default_rng(6)
def load(n):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{raw}/{n}.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(float)
def band(x,lo,hi,soft=.35):
    n=len(x);f=np.fft.rfftfreq(n,1/SR)+1e-6
    g=1/(1+(lo/f)**4)/(1+(f/hi)**4)
    return np.fft.irfft(np.fft.rfft(x,axis=0)*g[:,None],n,axis=0)
def loop(x,length,fade):
    n,k=int(length*SR),int(fade*SR);y=x[:n].copy();w=np.linspace(0,np.pi/2,k)[:,None]
    y[:k]=x[:k]*np.sin(w)+x[n:n+k]*np.cos(w);return y
def rustle(n,rate,size,shape=None):
    """Dry leaves: thousands of tiny snaps, no two alike, wherever they happen to be."""
    y=np.zeros((n,2));count=int(rate*n/SR);at=rng.integers(0,n,count);amp=rng.lognormal(-1.2,.85,count);pan=rng.uniform(0,np.pi/2,count)
    if shape is not None:amp*=shape[at]
    snaps=[]
    for _ in range(80):
        m=int(SR*rng.uniform(.0012,.009));t=np.arange(m)/m;f=rng.uniform(1700,7800);s=rng.normal(size=m)*np.exp(-5*t)*(1-np.exp(-40*t));s=s*.6+np.sin(2*np.pi*f*np.arange(m)/SR)*np.exp(-7*t)*.7;snaps.append(s)
    for a,v,p,i in zip(at,amp,pan,rng.integers(0,80,count)):
        s=snaps[i]*v;j=(a+np.arange(len(s)))%n;y[j,0]+=s*np.cos(p);y[j,1]+=s*np.sin(p)
    return band(y,1400,9500)*size
def even(x,amount,span=1.2):
    """Lifts the quiet parts towards the loud ones."""
    k=int(span*SR);e=np.convolve(np.pad((x**2).mean(1),(k,k),'wrap'),np.hanning(k)/np.hanning(k).sum(),'same')[k:-k]**.5
    return x*((e.mean()/(e+1e-6))**amount)[:,None]
rms=lambda x:float(np.sqrt((x**2).mean()))
def level(x,db):
    x=x*(10**(db/20)/rms(x));return np.tanh(x*1.05)/1.05
def save(n,x,db,rate='96k'):
    x=level(x,db);pre=int(.25*SR);y=np.concatenate([x[-pre:],x,x[:pre]]).astype(np.float32)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-b:a',rate,f'{out}/{n}.mp3'],input=y.tobytes(),check=True)
    print(n,round(len(x)/SR,2),'s  peak',round(20*np.log10(abs(x).max()),1),'dB  seam',round(20*np.log10(abs(x[0]-x[-1]).max()+1e-9),1))
x=even(loop(band(load('leaves'),260,12000),18,1.5),.6);n=len(x);t=np.arange(n)/n*2*np.pi
wave=.55+.45*np.sin(3*t+.6)*np.sin(2*t+2);save('leaves',x/rms(x)+rustle(n,900,1,wave)/rms(rustle(n,900,1,wave))*.75,-24)
x=loop(band(load('birds'),420,15000),26,1.5);save('birds',x,-27)
x=even(loop(band(load('rush'),420,13000),7,.8),.9);n=len(x);r=rustle(n,4200,1);save('rush',x/rms(x)+r/rms(r)*.9,-22)
x=loop(band(load('falls'),70,14000),9,.8);save('falls',x,-21,'80k')
