"""The papers and the machine in the hospital room, for room.py and endings.py.
  python plates.py PLATES_DIR   (PLATES_DIR holds page, old1, old2 and old3.png: the story's own road, photographed
  from straight above with __story.still in the paper world)"""
import sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
at=sys.argv[1];W,H=3300,2175
def cloud(w,h,c,s):
    r=np.random.default_rng(s).random((h//c+2,w//c+2))*255;return np.asarray(Image.fromarray(r.astype('uint8')).resize((w,h),Image.BICUBIC)).astype(float)/255
for i,n in enumerate(['page','old1','old2','old3']):
    im=Image.open(f'{at}/{n}.png').convert('RGB').resize((3000,1688),Image.LANCZOS);a=np.asarray(im).astype(float)
    # take the game's own vignette back out, then let the drawing run out raggedly like a child's does
    yy,xx=np.mgrid[0:1688,0:3000];v=((xx/3000-.5)*16/9*.72)**2+(yy/1688-.5)**2;t=np.clip((v-.14)/.66,0,1);a/= (1-.20*t*t*(3-2*t))[...,None]
    e=np.minimum(np.minimum(xx,2999-xx),np.minimum(yy,1687-yy))/1688.;nse=.6*cloud(3000,1688,120,i)+.3*cloud(3000,1688,34,i+9)+.1*cloud(3000,1688,9,i+20)
    k=np.clip((e-.02-.20*nse+.045)/.022,0,1);strokes=.5+.5*np.sin((xx*.35+yy*.8)*.23);k=np.clip(k*1.5-.5*strokes*(k<1),0,1)[...,None]
    paper=np.array([243,240,233.]);grain=(cloud(W,H,3,i+40)-.5)*7+(cloud(W,H,160,i+50)-.5)*8;page=paper+grain[...,None]
    x0,y0=(W-3000)//2,(H-1688)//2;page[y0:y0+1688,x0:x0+3000]=page[y0:y0+1688,x0:x0+3000]*(1-k)+np.minimum(a,248)*k
    Image.fromarray(np.clip(page,0,255).astype('uint8')).save(f'{at}/sheet-{n}.png')
# The monitor. Its first line is left empty: that one is yours.
m=Image.new('RGB',(1600,1000),(3,6,7));d=ImageDraw.Draw(m)
def f(s):return ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf',s)
G,Cc,Y,Wt=(120,236,160),(96,208,236),(236,206,96),(210,216,216)
for y in(500,740):d.line((40,y,1560,y),fill=(26,34,36),width=3)
d.text((1160,60),'PULSE',font=f(44),fill=G);d.text((1150,120),'64',font=f(270),fill=G)
d.text((1160,520),'SpO2',font=f(40),fill=Cc);d.text((1150,560),'97',font=f(170),fill=Cc);d.text((1160,760),'BP',font=f(40),fill=Wt);d.text((1150,810),'112/71',font=f(112),fill=Wt)
xs=np.arange(50,1090);pl=lambda x:np.exp(-((x%1)-.25)**2/.010)+.42*np.exp(-((x%1)-.52)**2/.012);d.line([(int(x),int(690-120*pl((x-50)/190))) for x in xs],fill=Cc,width=6)
d.line([(int(x),int(880-48*np.sin((x-50)/118))) for x in xs],fill=Y,width=6)
m.filter(ImageFilter.GaussianBlur(.8)).save(f'{at}/monitor.png')
