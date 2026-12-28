# Thirty drawings by a nine-year-old: five from each world of the story.
import sys,math,random
from PIL import Image,ImageDraw,ImageFilter
out=sys.argv[1];W,H=780,576
def page(seed):
    random.seed(seed);im=Image.new('RGB',(W*2,H*2),(244,241,232));return im,ImageDraw.Draw(im)
def wob(d,pts,c=(38,38,44),w=6,j=3.2,again=1):
    for _ in range(again):
        p=[];ph=random.random()*9
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
            n=max(2,int(math.hypot(x1-x0,y1-y0)/14))
            for i in range(n):
                t=i/n;p.append((2*(x0+(x1-x0)*t)+j*math.sin(ph+len(p)*.7)+random.uniform(-j,j)*.5,2*(y0+(y1-y0)*t)+j*math.cos(ph*1.3+len(p)*.6)+random.uniform(-j,j)*.5))
        p.append((2*pts[-1][0],2*pts[-1][1]));d.line(p,fill=c,width=int(w*2.3),joint='curve')
def oval(d,x,y,rx,ry,c=(38,38,44),w=6,a0=0,a1=6.5):wob(d,[(x+math.cos(a0+(a1-a0)*i/22)*rx,y+math.sin(a0+(a1-a0)*i/22)*ry) for i in range(23)],c,w)
def scrib(d,x0,y0,x1,y1,c,w=9,step=13):
    p=[];y=y0;k=0
    while y<y1:p+=[(x0 if k%2 else x1,y)];y+=step;k+=1
    if len(p)>1:wob(d,p,c,w,4)
def road(d,y=560,vx=390,vy=250):wob(d,[(90,y),(vx-14,vy)],again=2);wob(d,[(690,y),(vx+14,vy)],again=2);[wob(d,[(390+(vx-390)*t,y+(vy-y)*t),(390+(vx-390)*(t+.09),y+(vy-y)*(t+.09))],w=7) for t in(.05,.3,.52,.7,.84)]
def car(d,x,y,k,c):
    scrib(d,x-78*k,y-34*k,x+78*k,y+8*k,c,int(10),11*max(.6,k));wob(d,[(x-95*k,y+12*k),(x-92*k,y-22*k),(x-45*k,y-34*k),(x-22*k,y-68*k),(x+34*k,y-68*k),(x+60*k,y-34*k),(x+96*k,y-20*k),(x+97*k,y+12*k),(x-95*k,y+12*k)],again=2)
    for s in(-52,54):oval(d,x+s*k,y+14*k,19*k,19*k,w=8)
def me(d,x,y,k,girl=False):
    oval(d,x,y-52*k,17*k,18*k);wob(d,[(x,y-34*k),(x,y+8*k)]);wob(d,[(x-26*k,y-16*k),(x,y-24*k),(x+26*k,y-16*k)]);wob(d,[(x-15*k,y+38*k),(x,y+8*k),(x+15*k,y+38*k)])
    if girl:wob(d,[(x-16*k,y-58*k),(x-28*k,y-36*k)],w=8);wob(d,[(x+16*k,y-58*k),(x+28*k,y-36*k)],w=8)
    wob(d,[(x-7*k,y-46*k),(x,y-41*k),(x+7*k,y-46*k)],w=4)
def sun(d,x,y,r=38,c=(236,170,30)):
    oval(d,x,y,r,r,c,9);[wob(d,[(x+math.cos(a)*r*1.3,y+math.sin(a)*r*1.3),(x+math.cos(a)*r*1.85,y+math.sin(a)*r*1.85)],c,8) for a in [i*.785 for i in range(8)]]
blue,green,red,yel,brown,grey,gold,purp=(62,110,190),(60,140,70),(200,50,40),(238,176,34),(140,88,50),(120,120,126),(222,150,40),(120,80,160)
def alpine(d,i):
    [wob(d,[(x,300),(x+90,120+20*(i%3)),(x+190,300)],again=2) for x in(30,220,430,560)];[scrib(d,x+66,130+20*(i%3),x+112,170,(190,210,230),7,9) for x in(30,220,430)];road(d);sun(d,660,80);car(d,[300,430,360,470,390][i],470,[.8,1.1,1,.9,1.2][i],red)
    [ (wob(d,[(x,400),(x+20,340),(x+40,400),(x,400)],green,8),wob(d,[(x+20,400),(x+20,425)],brown,8)) for x in(60,640,120)[:i%3+1]]
def marble(d,i):
    [(wob(d,[(x,420),(x,170)],again=2),wob(d,[(x+44,420),(x+44,170)],again=2),wob(d,[(x-14,170),(x+58,170)],w=9)) for x in(70,200,520,650)];road(d,vy=300);wob(d,[(40,170),(390,60),(740,170)],again=2);scrib(d,0,520,90,570,blue);scrib(d,690,520,780,570,blue);car(d,[320,400,460,360,420][i],470,1,green);oval(d,390,120,26,28);[wob(d,[(382,170),(300-20*i,230)],grey),wob(d,[(398,170),(480+20*i,230)],grey)]
def glitch(d,i):
    random.seed(90+i)
    [oval(d,390,220,60+22*k,40+15*k,(blue,purp,(30,30,36))[k%3],8) for k in range(6)];[oval(d,random.randint(40,740),random.randint(30,300),5,5,yel,9) for _ in range(16)];wob(d,[(60,560),(200,470),(520,430),(420,330),(390,260)],again=3);wob(d,[(260,570),(360,500),(640,440),(500,330),(400,260)],again=3);car(d,[200,250,330,480,300][i],500,.9,yel)
def paper(d,i):
    x=390;wob(d,[(x-300,150+20*i),(x-120,90),(x-60,190),(x+60,190),(x+120,90),(x+300,150+20*i),(x+130,230),(x+40,250),(x-40,250),(x-130,230),(x-300,150+20*i)],again=2);oval(d,x,240,52,42);[oval(d,x+s*20,232,9,11,w=7) for s in(-1,1)];wob(d,[(x-28,262),(x-14,272),(x,262),(x+14,272),(x+28,262)],w=5);road(d,vy=330);car(d,[300,470,390,440,330][i],500,.9,grey);wob(d,[(x-30,280),(x-90,340),(x+20,350)],again=2)
    if i==2:scrib(d,x-60,290,x+60,330,(240,120,30))
def desert(d,i):
    wob(d,[(0,330),(160,260),(330,340),(520,250),(780,340)],gold,10,again=2);[wob(d,[(x,300),(x+70,190),(x+140,300)],brown,8,again=2) for x in(90,560)];sun(d,640,90,52);me(d,[180,240,200,150,260][i],430,1.3);car(d,520,470,1,blue);wob(d,[(470,360),(490,330),(515,352),(540,328),(570,360)],brown,9)
    scrib(d,20,520,760,570,(232,196,120),9,12)
def wilds(d,i):
    [(wob(d,[(x,480),(x+8,210)],brown,14),[oval(d,x+random.randint(-40,40),190+random.randint(-40,40),36,28,green,9) for _ in range(4)]) for x in(70,190,590,700)];wob(d,[(330,70),(330,300)],blue,12);wob(d,[(360,60),(362,300)],blue,12);wob(d,[(392,70),(390,300)],blue,12);road(d,vy=320);car(d,360,480,1,[red,green,yel,blue,red][i]);
    if i==4:me(d,540,440,1.2);me(d,610,455,.85,True);wob(d,[(566,428),(588,436)],w=6)
for w,f in enumerate((alpine,marble,glitch,paper,desert,wilds)):
    for i in range(5):
        im,d=page(w*10+i);f(d,i);im.resize((W,H),Image.LANCZOS).save(f'{out}/draw-{w*5+i:02d}.png')

# The people in it: six more sheets for the last page of the story.
def purba(d):
    me(d,250,360,2.6,True);wob(d,[(318,318),(420,250)],yel,14);wob(d,[(420,250),(438,238)],w=9);wob(d,[(430,300),(500,330),(590,290),(700,340)],w=7,again=2);wob(d,[(410,380),(500,410),(600,370),(720,430)],w=7,again=2)
def raju(d):
    scrib(d,250,400,700,470,(170,205,230),10,16);wob(d,[(236,470),(714,470),(714,300)],again=2);[wob(d,[(x,470),(x,530)],w=8) for x in(250,700)]
    oval(d,640,350,36,34);wob(d,[(604,362),(330,384),(262,372)]);wob(d,[(560,368),(470,340),(398,336)]);wob(d,[(626,358),(640,364),(654,358)],w=4)
    me(d,300,380,2.5);wob(d,[(360,330),(398,336)],w=8);wob(d,[(286,322),(314,322)],green,8);wob(d,[(300,308),(300,336)],green,8)
def tara(d):
    marble(d,1)
def chakri(d):
    glitch(d,1);wob(d,[(610,470),(650,470),(650,520),(610,520),(610,470)],w=6);wob(d,[(650,520),(650,560),(612,566)],w=6)
def kaka(d):
    desert(d,2);wob(d,[(300,330),(372,318),(384,384),(312,396),(300,330)],w=6);[wob(d,[(314,340+n*13),(366,332+n*13)],grey,4) for n in range(4)]
def vijay(d):
    road(d);car(d,250,440,1.25,red);scrib(d,450,392,640,450,(40,40,46),12,8);car(d,545,440,1.25,(40,40,46));sun(d,390,120,60)
for n,f in enumerate((purba,raju,tara,chakri,kaka,vijay)):
    im,d=page(300+n);f(d);im.resize((W,H),Image.LANCZOS).save(f'{out}/who-{n}.png')
