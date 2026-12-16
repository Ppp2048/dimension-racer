"""Sculpt a watershed and bench the ground for roads before scattering."""
from roads import *
from mathutils.kdtree import KDTree
import numpy as np

WATER=-17
B='03 Watershed'
C='04 Cliffs and falls'
tree=KDTree(sum(map(len,data.values()))+len(NODES))
allpts=[]
for pts in [*data.values(),list(NODES.values())]:
    for x,y,z,a in pts:
        tree.insert((x,y,0),len(allpts));allpts.append(z)
tree.balance()
def nearby(x,y):
    _,i,d=tree.find((x,y,0))
    return d,allpts[i]

step=9;count=185;origin=-step*(count//2)
X,Y=np.meshgrid(np.arange(count)*step+origin,np.arange(count)*step+origin)
def river(x,y):
    return min(abs(x+171+26*sin(y*.022))-31,
        abs(y+138+21*sin(x*.035))-26,
        hypot(x-243,y+46)-99, hypot(x+452,y+221)-74,
        hypot(x+367,y-116)-53, hypot(x-81,y+145)-72,
        hypot(x+96,y+102)-65)
def height(x,y):
    d,z=nearby(x,y)
    hills=12*sin(.019*x)*cos(.017*y)+6*cos(.042*x+.02*y)+3*sin(x*.084-y*.032)
    rim=min(1,max(0,(hypot((x+60)*1.06,y)-404)/286))
    h=6+hills+rim*(94+48*cos(.023*x)*sin(.021*y)+18*sin(.037*y+.031*x))
    h=min(h,WATER-6+max(0,river(x,y))*1.42+3*sin(.18*x))
    if d<41:
        h=min(h,z-1.15+max(0,d-22)*1.3)
        if river(x,y)>16:h=max(h,z-1.55-.038*d*d)
    return h
heights=np.array([height(x,y) for x,y in zip(X.flat,Y.flat)]).reshape(X.shape)
def ground(x,y):
    u,v=(x-origin)/step,(y-origin)/step
    i,j=int(u),int(v)
    return sum(heights[j+a,i+b]*abs(1-a-v+j)*abs(1-b-u+i) for a in (0,1) for b in (0,1))
for j in range(0,count-1,46):
    for i in range(0,count-1,46):
        p=Part()
        p.v=[(x,y,z) for x,y,z in zip(*[v[j:j+47,i:i+47].flat for v in [X,Y,heights]])]
        p.mats=[rock,green,crown[2],moss,stone]
        for k in range(46):
            for l in range(46):
                a=k*47+l
                f=(a,a+1,a+48,a+47)
                z=[p.v[n][2] for n in f]
                p.f.append(f)
                p.ids.append(0 if max(z)-min(z)>10 else 4 if max(z)<WATER+2 else 1 if min(z)<-2 else 2 if min(z)<27 else 3)
        p.finish('Hills %02d %02d'%(i,j),B,p.v[0])
p=Part()
p.sheet([(-828,-828,WATER),(828,-828,WATER),(828,828,WATER),(-828,828,WATER)],pool)
p.finish('Braided river and pools',B)

# Companion cliffs shifted around a central cataract. Negative local Y faces the river.
FALLS=[(-173,-40,66,1.6,.19),(231,16,84,1.18,-.22),(-365,151,49,.87,.1),
       (-173,242,68,1.43,.22),(-493,-108,51,.91,-.42),(100,-84,40,.74,.04)]
def bluff(p,x,y,h,r):
    ring=[(cos(i*tau/9)*R(.78,1.1),sin(i*tau/9)*R(.8,1.14)) for i in range(9)]
    rows=[[(x+r*(a*k+dx),y+r*b*k,v+R(-1,1)) for a,b in ring]
          for v,k,dx in [(-50,1.39,0),(h*.24,1.18,.16),(h*.76,1,-.1),(h,1.03,0)]]
    p.loft(rows,stone if R(0,1)>.4 else rock)
    p.lump(x,y,h,r*1.23,r*1.14,5,moss,8)
    for j in range(4):
        a,b=ring[5+j]
        p.tube([(x+a*r,y+b*r,h+2),(x+a*r*.94,y+b*r*1.08,h-R(4,19))],[1.05,.16],green,4)
for i,(x,y,h,k,a) in enumerate(FALLS):
    p=Part()
    bluff(p,0,7,h,12*k)
    for s in [-1,1]:
        for j in range(4):bluff(p,s*(12+6*j)*k,R(-4,10),h+R(-18,5),R(6,10)*k)
    o=p.finish('Escarpment %02d'%i,C)
    o.location=(x,y,0);o.rotation_euler.z=a
    p=Part()
    for j in range(-7,8):
        w=1.03*k
        ps=[(j*w,b,c) for b,c in [(2,h+5),(-12*k,h+4),(-17*k,h),(-19*k,h-8),(-21*k,h*.44),(-24*k,WATER)]]
        tint=rng.choice([foam,aqua,aqua,foam])
        p.tube([(a*(1+.22*i/5),b+sin(3.4*j+i)*.67,c) for i,(a,b,c) in enumerate(ps)],
               [w*.83,w*.8,w*.79,w*.73,w*.76,w*1.03],aqua,5)
        if j%3:
            p.tube([(a*(1+.22*i/5),b-1.02+.43*sin(j+i),c) for i,(a,b,c) in enumerate(ps)],
                   [.13,.35,.32,.41,.14,.06],foam,4)
        p.lump(j*w,-24*k+R(-3,2),WATER+.8,3,5,2,foam,6)
    o=p.finish('Curtain %02d'%i,C)
    o.location=(x,y,0);o.rotation_euler.z=a
    p=Part()
    for j in range(27):
        a=j*tau/27
        p.lump(cos(a)*(8+3*sin(4*a))*k,sin(a)*6,.26,4,3,1.1,foam if j%4 else aqua,6)
    p.finish('Plunge %02d'%i,C).location=(x+24*k*sin(a),y-24*k*cos(a),WATER+.09)

def tunnel(name,t):
    L,at=routes[name]
    p=Part()
    for j in range(-4,5):
        q=at(L*t+j*5)
        for s in [-1,1]:
            p.lump(*offset(q,s*15,-3),5,5,21,stone if j%3 else rock)
            p.lump(*offset(q,s*10,12),4.5,4,5,rock)
        p.lump(*offset(q,0,17),10,10,5.3,stone)
        p.lump(*offset(q,0,21),12,11,3,moss)
    p.finish(name+' karst tunnel',C,at(L*t)[:3])
tunnel('Grotto',.51)
tunnel('Ridge',.62)
