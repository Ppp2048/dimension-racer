import bpy,random,math,os
from math import *
from mathutils import Vector
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(41)
R=random.uniform
pick=random.choice
stone=0xd4b58d
sand=0xecd0a6
dark=0x907358
gold=0xe2a746
black=0x422c26
rock=0xae6342
groups={}
def shade(c,k):
 return tuple(min(1,(i/255)**2.2*k) for i in (c>>16,c>>8&255,c&255))
def mesh(v,f,c,k=1):
 a,b,d=groups.setdefault(group,([],[],[]))
 n=len(a)
 a.extend(v)
 b.extend([tuple(n+i for i in face) for face in f])
 d.extend([shade(c,k)]*len(v))
def loft(rings,c,k=1):
 n=len(rings[0])
 faces=[tuple(reversed(range(n))),tuple(range(n*(len(rings)-1),n*len(rings)))]
 for j in range(len(rings)-1):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n
   faces.append((a,b,b+n,a+n))
 mesh(sum(rings,[]),faces,c,k)
def box(x,y,z,w,l,h,c=stone,a=0,t=1,k=1):
 loft([[(x+(u*w*cos(a)-v*l*sin(a))*s/2,y+(u*w*sin(a)+v*l*cos(a))*s/2,Z) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for Z,s in [(z,1),(z+h,t)]],c,k)
def pillar(x,y,z,profile,c,n=10,k=1):
 loft([[(x+r*cos(i*tau/n),y+r*sin(i*tau/n),z+h) for i in range(n)] for h,r in profile],c,k)
def arch(x,y,z,a,r,depth):
 # voussoirs around a semicircular opening
 for i in range(15):
  ring=[]
  for j in (i,i+1):
   q=pi*j/15
   u=r*cos(q)
   ring.append([(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+h) for v,h in [(-depth/2,r*sin(q)),(depth/2,r*sin(q)),(depth/2,r+1),(-depth/2,r+1)]])
  loft(ring[::-1],stone,R(.73,1.1))
def torch(x,y):
 box(x,y,0,1.25,1.25,1.8,dark,t=.75)
 pillar(x,y,1.8,[(0,.55),(.15,.83),(.23,.83),(.3,.42),(.8,.96),(.92,.96)],black)
 global group
 old=group;group='Embers'
 for i in range(9):
  pillar(x+R(-.33,.33),y+R(-.33,.33),2.7,[(0,.24),(.32,.21),(R(.55,1.35),.01)],0xffad29,5)
 group=old
def gate(x,y,a):
 for s in (-1,1):
  X=x+s*7.3*cos(a);Y=y+s*7.3*sin(a)
  for i in range(10):box(X,Y,1.1*i,3,4,1.09,stone,a,k=R(.8,1.12))
  for z,w,h,c in [(0,4,1,dark),(1,3.7,.3,sand),(9.6,3.6,.32,dark),(10,4,.55,sand),(10.55,4.3,.45,stone)]:
   box(X,Y,z,w,w,h,c,a)
  torch(X+4*sin(a)-s*cos(a),Y-4*cos(a)-s*sin(a))
 arch(x,y,11,a,5.8,4)
 for z,w,h,c in [(17.8,18,.4,dark),(18.2,18,1.7,stone),(19.9,19,.35,sand),(20.25,19.6,.6,dark),(20.85,20,.32,sand)]:
  box(x,y,z,w,4.6,h,c,a)
 # Recessed archivolt and raised keystones on each facade.
 for side in [-1,1]:
  for i in range(23):
   q=pi*(i+.5)/23
   rings=[]
   for angle in (q-.063,q+.063):
    pts=[]
    for radius,depth in [(5.82,1.91),(6.52,1.91),(6.52,2.21),(5.82,2.21)]:
     u=radius*cos(angle);v=side*depth
     pts.append((x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),11+radius*sin(angle)))
    rings.append(pts)
   loft(rings if side>0 else rings[::-1],sand,.85+.12*cos(i))
 for i in range(-14,15):box(x+i*.6*cos(a),y+i*.6*sin(a),18.4,.23,4.8,1.25,sand,a)
def road(name,length,point):
 global group
 group=name
 count=round(length/1.65)
 def strip(d,e,u,v,z,h,c,k=1):
  rings=[]
  for D in (d,e):
   x,y,a,Z=point(D)
   rings.append([(x-U*sin(a),y+U*cos(a),H+Z) for U,H in [(u,z),(v,z),(v,z+h),(u,z+h)]])
  # Paving, coping and inlays share edges. Omit internal end caps.
  faces=[(2,3,7,6)]
  if z<-.05 or z>=.9: faces.extend([(1,2,6,5),(3,0,4,7),(0,1,5,4)])
  mesh(rings[0]+rings[1],faces,c,k)
 for i in range(count):
  d=length*i/count;e=length*(i+1)/count
  strip(d,e,-6,6,-2,1.97,dark)
  for j in range(6):
   u=-5.4+j*1.8+(.35 if i%2 and j else 0)
   v=-5.4+(j+1)*1.8+(.35 if i%2 and j<5 else 0)
   strip(d+.013,e-.013,u+.012,v-.012,-.04,.04,sand,R(.7,1.09))
  for s in (-1,1):
   def band(u,v,z,h,c):
    strip(d,e,*sorted([s*u,s*v]),z,h,c)
   band(4,4.62,.007,.012,dark)
   band(4.05,4.57,.02,.01,stone)
   band(4.1,4.14,.031,.008,dark)
   band(4.48,4.52,.031,.008,dark)
   if name in ('Pilgrim','High pass','Kingsway','Spine'):
    for j in range(4):
     def corner(t,w):
      x,y,a,z=point(d+(e-d)*(j+t)/4)
      return (x-s*w*sin(a),y+s*w*cos(a),z+(.045 if w in (4.24,4.38) else .042))
     mesh([corner(0,4.31),corner(.5,4.15),corner(1,4.31),corner(.5,4.47)],[(0,1,2,3)],dark)
     mesh([corner(.25,4.31),corner(.5,4.24),corner(.75,4.31),corner(.5,4.38)],[(0,1,2,3)],gold,1.25)
   band(5.4,6,-.1,1,stone)
   band(5.32,6.08,.9,.16,sand)
   band(5.28,5.4,.11,.14,dark)
   band(5.27,5.4,.73,.11,dark)
   if i%4==0:
    x,y,a,Z=point(d+.4)
    X=x-5.7*s*sin(a);Y=y+5.7*s*cos(a)
    box(X,Y,Z,.82,.86,1.28,dark,a)
    box(X,Y,Z+1.28,.98,1,.18,sand,a)
 N=round(length/21)
 for i in range(N):
  x,y,a,Z=point(i*length/N);X,Y,_,V=point((i+1)*length/N)
  L=hypot(X-x,Y-y);r=L/2-1.9
  box(x,y,-65,4.6,11,63+Z,stone,a,t=.88)
  box(x,y,Z-r-4,5,12,1.1,dark,a)
  arch((x+X)/2,(y+Y)/2,(Z+V)/2-r-3,atan2(Y-y,X-x),r,10)
  box((x+X)/2,(y+Y)/2,min(Z,V)-3,L,10,1.2+abs(Z-V),stone,atan2(Y-y,X-x))
import json,bisect
# The four side sockets of each plaza align with a 12 m deck.
nodes={'Sun':(0,128,6),'West':(-184,-10,1),'Delta':(-41,-169,-4),
       'East':(203,14,3),'Well':(12,-33,0)}
sockets={'N':(0,1),'S':(0,-1),'E':(1,0),'W':(-1,0)}
used=set()
def port(key):
 name,side=key.split()
 assert key not in used
 used.add(key)
 x,y,z=nodes[name];u,v=sockets[side]
 return Vector((x+u*9,y+v*9)),Vector((u,v)),z
paths={}
samples=[]
def route(name,start,end,d1,d2,knots,rise=0):
 # Cubic handles at interior knots are shared by both adjacent spans.
 p,u,z0=port(start);q,v,z1=port(end)
 pts=[(p,u*d1)]+[(Vector((x,y)),Vector((a,b))) for x,y,a,b in knots]+[(q,-v*d2)]
 line=[p];distance=[0]
 for (a,da),(b,db) in zip(pts,pts[1:]):
  for j in range(1,151):
   t=j/150;s=1-t
   pt=a*s**3+3*(a+da)*t*s*s+3*(b-db)*t*t*s+b*t**3
   distance.append(distance[-1]+(pt-line[-1]).length);line.append(pt)
 L=distance[-1]
 def pos(d):
  i=max(1,bisect.bisect_left(distance,d))
  return line[i-1].lerp(line[i],(d-distance[i-1])/(distance[i]-distance[i-1]))
 def point(d):
  d=min(L,max(0,d));t=d/L
  x,y=pos(d)
  tangent=u if d==0 else -v if d==L else pos(min(L,d+.35))-pos(max(0,d-.35))
  return x,y,atan2(tangent.y,tangent.x),z0+(z1-z0)*t*t*(3-2*t)+rise*sin(pi*t)**2
 paths[name]=(L,point)
 row=[point(j*L/ceil(L)) for j in range(ceil(L)+1)]
 samples.extend(row)
 print(name,round(L), 'min radius',round(1/max(abs(sin(b[2]-a[2])) for a,b in zip(row,row[1:]))), 'grade', round(max(abs(b[3]-a[3]) for a,b in zip(row,row[1:])),3))
 road(name,L,point)
route('Pilgrim','Well N','Sun S',31,34,[(-19,46,-4,25)],1)
route('Quarry','West E','Well W',54,47,[(-79,-7,27,-16)],-3)
route('Oasis','Well S','Delta N',28,27,[(-12,-102,-19,-16)],-1)
route('High pass','Sun W','West N',43,46,[(-116,164,-39,1),(-223,109,-2,-37)],6)
route('Kingsway','Sun E','East N',42,49,[(91,114,31,1),(195,150,33,-14)],-4)
route('Switchback','West S','Delta W',36,46,[(-242,-99,-4,-35),(-182,-211,43,2)],-6)
route('Floodplain','Delta E','East S',57,40,[(74,-201,34,12),(137,-111,17,18)],7)
route('Spine','Well E','East W',46,54,[(102,13,30,16)],2)
group='Junctions'
for name,(x,y,z) in nodes.items():
 box(x,y,-65,18,18,64.94+z)
 for i in range(12):
  for j in range(12):box(x-8.25+1.5*i,y-8.25+1.5*j,z-.065,1.49,1.49,.065,sand,k=R(.75,1))
 for radius,c in [(5.7,dark),(5.49,gold),(5.39,dark),(5.2,stone),(3.7,dark),(3.45,sand),(1.8,dark),(1.64,gold)]:
  pillar(x,y,z+(.006*(6-radius)),[(0,radius),(.002,radius)],c,40)
 for side,(u,v) in sockets.items():
  openSide=name+' '+side in used
  for s in [-1,1]:
   for j in range(2 if openSide else 5):
    offset=s*(8.1-1.8*j)
    X=x+8.6*u+offset*v;Y=y+8.6*v-offset*u
    box(X,Y,z,.78,1.8,1,stone,atan2(v,u))
    box(X,Y,z+1,.88,1.8,.12,sand,atan2(v,u))
  for j in range(10):
   samples.append((x+j*u,y+j*v,atan2(v,u),z)) if openSide else None
(root/'routes.json').write_text(json.dumps([[round(v,5) for v in row] for row in samples]))
def clear(x,y,r):
 return all((x-X)**2+(y-Y)**2>(r+8)**2 for X,Y,_,_ in samples[::3])
for name,d in [('Pilgrim',94),('Pilgrim',29),('High pass',105),('Oasis',80),('Kingsway',154),('Spine',54),('Switchback',186)]:
 group='Arch '+name+str(d)
 X,Y,A,Z=paths[name][1](d)
 before=len(groups.get('Embers',([],))[0])
 gate(X,Y,A-pi/2)
 fire=groups['Embers'][0]
 fire[before:]=[(x,y,z+Z) for x,y,z in fire[before:]]
 v=groups[group][0]
 v[:]=[(x,y,z+Z) for x,y,z in v]
 # Corbelled ledges under the projecting gate piers.
 for s in [-1,1]:
  for i in range(5):
   span=5.2+i*.52
   box(X+span*s*sin(A),Y-span*s*cos(A),Z-3.7+i*.74,4.45,4.2,.76,stone,A)
  for j in range(8):
   u=s*(6.2+.32*j)
   box(X+u*sin(A)-2.08*cos(A),Y-u*cos(A)-2.08*sin(A),Z+9.98,.28,.16,1.03,dark,A)
def temple(x,y,z,S):
 global group
 group='Sanctuary %d %d'%(x,y)
 def B(u,v,h,w,l,H,c=stone,t=1):
  box(x+u*S,y+v*S,z+h*S,w*S,l*S,H*S,c,t=t)
 B(0,0,-75,120,107,75,rock,.98)
 for i in range(8):
  w=84-i*9;h=i*8
  B(0,0,h,w,w,7.7,stone,1-5/w)
  B(0,0,h+7.4,w-4,w-4,.65,dark)
  B(0,0,h+8,w-3,w-3,.52,sand)
  for j in range(-int(w/5)+2,int(w/5)-1):
   B(j*2.5,-w/2+1.8,h+2,1.35,3,4.8,dark)
 for level in range(8):
  width=84-9*level
  for s in [-1,1]:
   B(s*(width*.5-2),-width*.5+1.2,level*8,3,3.3,7.6,sand,.83)
  for s in [-1,1]:
   B(s*(width*.5-1),0,level*8+6.4,2.1,width-2,.55,dark)
   for k in range(-int(width/8)+1,int(width/8)):
    B(s*(width*.5-.85),4*k,level*8+.5,2.3,1.05,5.8,sand,.57)
  for j in range(-int(width/3)+2,int(width/3)-1):
   B(j*1.5,-width*.5+1.53,level*8+6.55,.61,2.7,.86,sand)
 for j in range(128):
  B(0,-47+j*.32,j*.5,9,.55,.55,sand)
 for s in [-1,1]:
  for j in range(64):B(s*5,-47+j*.64,j,1.3,1.1,2,stone)
 B(0,0,64,18,16,7,dark)
 for j in range(-4,5):B(j*2,-8,64,1,2,7,sand)
 B(0,0,71,21,19,2,sand)
 B(0,0,73,18,16,4,stone,.6)
 for side in [-1,1]:
  B(side*24,-43,0,34,8,12,black)
  for j in range(8):
   u=side*(9+j*4.2)
   B(u,-49,0,2.4,4,12,sand,.78)
   B(u,-49,10,3,4.7,2,dark)
   for base,span,H,C in [(0,3,.7,dark),(.7,2.8,.25,sand),(9.4,2.55,.45,stone),(10.2,3.26,.4,sand),(11.5,3.35,.38,sand)]:
    B(u,-49,base,span,span+1.78,H,C)
  B(side*24,-47,12,35,10,2,stone)
  B(side*24,-47,14,36,11,.7,sand)
temple(0,229,9,1.08)
temple(-96,86,-4,.74)
temple(83,-91,-11,.69)
temple(307,38,5,1.18)
temple(-326,2,-8,1.36)
group='Pool'
box(0,0,-68,1800,1800,7,0x558086)

# Eroded buttresses. Persistent crevices run down the full height while
# bedding planes retreat independently on each wall.
def crag(x,y,base,h,w,d,n=12,steps=10):
 angle=R(-.32,.32)
 corners=[(i+R(-.23,.23))*tau/n for i in range(n)]
 profile=[R(.63,1.14) for _ in corners]
 drift=R(-.24,.24)
 rings=[]
 for i in range(steps+1):
  t=i/steps
  r=(1-.38*t+R(-.15,.13))*(.78 if i==steps else 1)
  ring=[]
  for a,k in zip(corners,profile):
   u=math.copysign(abs(cos(a))**.62,cos(a))*w
   v=math.copysign(abs(sin(a))**.62,sin(a))*d
   radius=r*k*R(.89,1.13)
   ring.append((x+radius*(u*cos(angle)-v*sin(angle))+w*t*drift,
                y+radius*(u*sin(angle)+v*cos(angle)),base+h*(t+R(-.18,.18)/steps)))
  rings.append(ring)
 if h>48 and n>=11:
  # Undercut strata and broken shelves along steep faces.
  for j in reversed(range(2,steps-1,3)):
   course=rings[j]
   rings[j:j+1]=[[(X+(X-x)*f,Y+(Y-y)*f,Z+shift) for X,Y,Z in course]
                 for f,shift in [(.04,-1.1),(.06,-.32),(-.045,0)]]
 loft(rings,pick([0xb06449,0xca8663,0xaa664d,0xd18761,0xb97959]),R(.72,1.25))
for sector in range(12):
 group='Mesa %02d'%sector
 for i in range(13):
  a=tau*(sector+i/13)/12
  r=R(377,456)
  x=r*cos(a);y=r*sin(a)
  H=R(127,210)+36*sin(a*9)
  crag(x,y,-68,H,54,60,10,7)
  crag(.91*x,.91*y,-67,H*R(.55,.92),22,28,9,6)
for i,(x,y,w,d,H) in enumerate([
 (-138,230,39,40,88),(123,222,50,40,119),(35,295,68,58,148),
 (140,72,34,36,56),(-140,60,21,32,39),(-91,274,28,34,110),
 (-103,-99,38,52,112),(-173,-91,32,43,62),(-217,28,15,22,52),
 (241,-40,43,49,86),(-32,-232,44,31,78),(47,-244,43,24,38),
 (5,-112,12,12,28),(70,70,36,29,28),(187,-150,44,38,89)]):
 group='Crags %02d'%i
 for j in range(40):
  X=x+R(-w,w);Y=y+R(-d,d)
  W=R(5,19)
  if clear(X,Y,W*1.5):
   crag(X,Y,-65,65+H*R(.35,1.05),W,W*R(.68,1.14),11,12)
for x,y,w,d,z in [(0,229,62,56,9),(-96,86,43,39,-4),(83,-91,40,36,-11),(307,38,70,62,5),(-326,2,81,73,-8)]:
 group='Bluff %d'%x
 for j in range(100):
  a=R(0,tau);u=cos(a);v=sin(a);q=max(abs(u),abs(v))
  X=x+w*u/q;Y=y+d*v/q
  if x==0 and Y<182 and (abs(X)<13 or abs(X-42)<12 or abs(X+42)<12):continue
  if clear(X,Y,12):
   crag(X,Y,-65,65+z+R(-7,2),R(5,12),R(5,10),9,7)
 for j in range(120):
  X=x+R(-w,w);Y=y-d+R(0,4);W=R(.22,1.5)
  if abs(X-x)>9 and not (x==0 and abs(abs(X)-42)<12): crag(X,Y,z-.5,W*1.4,W,W*.8,6,2)
# Elevated galleries cut into the north cliffs
group='Aqueduct'
for x,y,z,count in [(-174,206,21,9),(39,235,57,12),(-152,225,48,7),(258,94,16,8)]:
 for j in range(count):
  X=x+j*16
  box(X,y,-62,4,6,z+62,stone,t=.84)
  box(X,y,z-1,4.6,6.6,1.2,sand)
  if j:
   arch(X-8,y,z,0,6.35,5)
   box(X-8,y,z+7.35,16,6,1.4,dark)
   box(X-8,y,z+8.75,16,6.4,.6,sand)
group='Processional steps'
for j in range(40):
 box(0,137+j*1.05,-64,17,1.06,70.1+j*.076,stone)
 for s in [-1,1]:
  box(8*s,137+j*1.05,6+j*.076,1,1.06,1.1,sand)
for x,y in [(-71,61),(58,76),(-160,-107),(114,-108),(151,64)]:
 group='Obelisk %d'%x
 if clear(x,y,7):
  box(x,y,-65,11,11,71)
  box(x,y,6,12,12,1,sand)
  box(x,y,7,4,4,24,stone,t=.55)
  box(x,y,31,2.2,2.2,3,gold,t=.01)
group='Palms'
for x,y,z in [(-96,86,-4),(83,-91,-11),(0,229,9)]:
 for j in range(12):
  X=x+pick([-1,1])*R(.82,.94)*(62 if x==0 else 41)
  Y=y+R(-28,22)
  h=R(5,12)
  pillar(X,Y,z,[(0,.54),(h*.6,.29),(h,.39)],dark,6)
  for i in range(12):
   a=i*2.4;b=R(2,5)
   p=Vector((X,Y,z+h));d=Vector((cos(a),sin(a),0));e=Vector((-sin(a),cos(a),0))
   m=p+d*b*.52+Vector((0,0,R(.3,1.5)))
   tip=p+d*b-Vector((0,0,R(0,2)))
   mesh([p,m+e*.68,m+Vector((0,0,.4)),m-e*.68,tip],[(0,2,1),(0,3,2),(2,4,1),(2,3,4)],pick([0x65703b,0x93934a,0x455537]))
# Carve the colossi from tapered elliptical sections and moulded bands.
group='Guardians'
def figure(x,y,z,rows,c,n=16):
 loft([[(x+rx*cos(i*tau/n),y+offset+ry*sin(i*tau/n),z+h) for i in range(n)]
       for h,rx,ry,offset in rows],c)
def oval(x,y,z,w,d,h,c):
 figure(x,y,z,[(h*sin(t),w*cos(t),d*cos(t),0) for t in [-1.53,-1.04,-.56,0,.56,1.04,1.53]],c)
for side in [-1,1]:
 x=26*side
 box(x,174,-63,20,21,66,stone)
 box(x,174,3,19,20,9,stone)
 for z,w,h,c in [(11,20,1,dark),(12,21,.8,sand),(12.8,17,1,stone),(13.8,18,.6,sand)]:
  box(x,174,z,w,w,h,c)
 box(x,180,14,14,10,33,stone)
 box(x,174,14,12,7,10,dark)
 figure(x,175,23,[(0,6,4,0),(5,4.3,3.1,0),(9,5.1,3.3,0),(14,6.7,4,0),(16,6.4,3.4,.2),(18,2.6,2.4,.2),(20,2.3,2,0)],sand)
 figure(x,174,39,[(0,2.1,2,-.7),(2,3.4,3.2,-.7),(5,4.25,3.6,-.2),(8,4.2,3.8,0),(10,3,3,.3)],stone,24)
 figure(x,174,46,[(0,4.5,4,0),(1,4.9,4.2,0),(3,4.2,4,0),(8,2.8,3,.6),(10,1.6,1.8,.9),(10.8,.1,.1,1)],sand,24)
 for k in range(4):
  pillar(x,174,45.7+k*.48,[(0,4.28+k*.08),(.25,4.41+k*.08)],gold if k%2 else dark,24)
 oval(x,169.5,46.9,.64,.45,1.08,gold)
 figure(x,170.2,41.8,[(0,.64,.62,-.35),(.48,.73,.95,-.37),(2.9,.33,.35,.34)],sand)
 oval(x,170.12,41.1,1.2,.28,.21,dark)
 oval(x,170.3,40.8,1.05,.3,.19,sand)
 figure(x,170.9,35,[(0,1,.7,-.8),(4,.82,.64,0),(5,1.2,.75,0)],dark)
 for j in range(6):
  pillar(x,174.8,36.4+j*.53,[(0,6.4-j*.5),(.26,6.45-j*.5)],gold if j%2 else dark,24)
 for s in [-1,1]:
  X=x+2.8*s
  oval(X,168,15.3,2.1,4,1.2,sand)
  for j in range(5):oval(X+s*(j-2)*.74,164.9,15,.43,1,.58,stone)
  figure(X,168,15,[(0,1.66,1.8,0),(3,1.6,1.7,.6),(7,2.15,2.1,.7),(10,2.3,2.5,0),(11,2,2,0)],sand)
  oval(X,171,24,2.65,5.5,2.8,stone)
  figure(x+s*6,175,27,[(0,1.55,1.65,-.55),(5,1.55,1.6,0),(9,2,2,0),(11,1.46,1.7,.1),(12,.47,.5,.1)],sand)
  oval(x+s*5.3,171,27,1.47,4.8,1.62,sand)
  oval(x+s*4.36,167,26.45,1.39,1.9,1.13,stone)
  for j in range(4):oval(x+s*(3.45+j*.55),165.9,26,.34,.86,.69,sand)
  pillar(x+s*6,175,33,[(0,1.93),(.72,1.96)],gold,16)
  figure(x+s*4.1,174,35,[(0,1.18,1.35,-2),(5,1.3,2,-1),(10,1.62,2.85,0),(12,.72,1,0)],stone)
  oval(x+s*1.79,170.56,43.8,1.17,.35,.36,dark)
  oval(x+s*1.8,170.39,43.75,.86,.28,.2,sand)
  oval(x+s*1.91,170.53,44.52,1.58,.43,.3,stone)
# Temple finial
pillar(0,229,92,[(0,4.5),(1,4.9),(1.6,3.5)],dark,24)
oval(0,229,97,4.1,4.1,4.1,gold)
# Strata below the spillways, with broken blocks tucked into the flanks.
group='Bluff spillways'
for side in (-1,1):
 for x in (12,16,32,51,54,57,61):
  for i in range(4):
   crag(side*x,168+R(-1,4),-65,R(65,75),R(2,4),R(3,8),10,10)
 for j in range(36):
  x=side*R(53,62)
  crag(x,R(163,172),7,R(1.4,4),R(.45,2.6),R(.55,3),7,4)
group='Cascades'
for x,y,z,w in [(-42,172,9,14),(42,172,9,15),(-108,48,-4,12),(61,-126,-11,16)]:
 group='Spillway'
 box(x,y+3,z-.55,w+3,8,1.2,stone)
 for s in [-1,1]:
  box(x+s*(w/2+1),y+3,z,2,9,2,stone)
  box(x+s*(w/2+1),y+3,z+2,2.3,9.3,.5,sand)
 group='Cascades'
 for j in range(68):
  X=x+R(-w/2,w/2);D=R(7,11);W=R(.075,.42)
  rings=[]
  for i in range(17):
   t=i/16
   Y=y+1.7-D*t*1.6-R(0,.43)-min(t*40,5)
   Z=z+.75-(z+62)*t*t
   b=W*(1.15+t)
   rings.append([(X+u*b+sin(t*7+j)*t*.77,Y+v*b,Z) for u,v in [(-1,0),(0,1),(1,0),(0,-1)]])
  loft(rings,pick([0xd0ba8b,0xe2d8b8,0xfff4cf,0xffebc6]),R(.65,1.1))
# Small fragments accumulate along the parapets outside the driving line.
group='Rubble'
for name,(length,point) in paths.items():
 for j in range(int(length*.44)):
  x,y,a,z=point(R(1,length-1))
  offset=pick([-1,1])*R(4.79,5.32);w=R(.035,.19)
  pillar(x-offset*sin(a),y+offset*cos(a),z-.012,[(0,w),(w*.69,w*.42)],pick([sand,stone,dark]),5)
import runpy
runpy.run_path(str(root/'stone.py'))
materials={}
def texture(group):
 if group.startswith(('Bluff','Mesa','Crags')):return 'Escarpment'
 if group in paths or group in ('Guardians','Junctions'):return 'Limestone'
 if group in ('Embers','Cascades','Pool','Palms'):return None
 return 'Ashlar'
def material(key):
 if key in materials:return materials[key]
 mat=bpy.data.materials.new(key or 'Mineral')
 mat.use_nodes=True
 nodes=mat.node_tree.nodes
 col=nodes.new('ShaderNodeVertexColor');col.layer_name='COLOR_0'
 links=mat.node_tree.links
 color=col.outputs[0]
 if key:
  image=bpy.data.images.load(str(root/(key+'.png')))
  image.pack()
  tex=nodes.new('ShaderNodeTexImage');tex.image=image
  # glTF multiplies the sampled colour with COLOR_0 at runtime.
  color=tex.outputs[0]
 links.new(color,nodes.get('Principled BSDF').inputs['Base Color'])
 materials[key]=mat
 return mat
def uv_map(m,key):
 scale={'Ashlar':7.5,'Limestone':5.8,'Escarpment':24}[key]
 uv=m.uv_layers.new()
 vals=[]
 for face in m.polygons:
  nx,ny,nz=map(abs,face.normal)
  for idx in face.vertices:
   x,y,z=m.vertices[idx].co
   u,v=(x,y) if nz>max(nx,ny) else (x if ny>nx else y,z)
   vals.extend([u/scale,v/scale])
 uv.data.foreach_set('uv',vals)
for group,(verts,faces,colors) in groups.items():
 m=bpy.data.meshes.new(group)
 m.from_pydata(verts,[],faces)
 m.update()
 attr=m.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
 attr.data.foreach_set('color',[v for rgb in colors for v in (*rgb,1)])
 obj=bpy.data.objects.new(group,m)
 bpy.context.collection.objects.link(obj)
 key=texture(group)
 if key:uv_map(m,key)
 m.materials.append(material(key))
bpy.ops.object.light_add(type='SUN',location=(0,0,100))
sun=bpy.context.object;sun.rotation_euler=(.6,-.65,-.2);sun.data.energy=3
bpy.context.scene.world=bpy.data.worlds.new('Dawn')
bpy.context.scene.world.color=(.4,.32,.24)
bpy.context.preferences.filepaths.save_version=0

bpy.ops.export_scene.gltf(filepath=str(root/'LostAges.glb'),export_format='GLB',export_attributes=False,export_all_vertex_colors=True,export_vertex_color='ACTIVE',export_materials='EXPORT')
for key,mat in materials.items():
 if not key:continue
 nodes=mat.node_tree.nodes;links=mat.node_tree.links
 mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
 for node in nodes:
  if node.type in ('TEX_IMAGE','VERTEX_COLOR'):
   links.new(node.outputs[0],mix.inputs[1 if node.type=='TEX_IMAGE' else 2])
   node.location=(-680,300 if node.type=='TEX_IMAGE' else -80)
 mix.location=(-320,240)
 links.new(mix.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
bpy.ops.wm.save_as_mainfile(filepath=str(root/'LostAges.blend'),compress=True)
