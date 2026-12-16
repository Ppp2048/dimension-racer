"""Cardboard mesas and architecture drawn in stages from solid to wire."""
from kit import *
from roads import *
GROUND=-78

def cliff(name,x,y,z,w,d,n=14):
    p=Part()
    rim=[]
    for i in range(n):
        a=(i+R(-.19,.19))*tau/n
        k=R(.80,1.09)
        rim.append(Vector((cos(a)*k*w,sin(a)*k*d,0)))
    low=[Vector((a.x*.83,a.y*.83,GROUND-z)) for a in rim]
    mid=[Vector((a.x*1.03,a.y*1.03,-R(8,29))) for a in rim]
    p.loft([low,mid,rim],kraft if 'Bank' in name else cream)
    p.sheet([v+Vector((0,0,.12)) for v in rim],RNG.choice([paper,kraft,cream]))
    p.outline(rim,.55)
    for i,a in enumerate(rim):
        b=rim[i-1]
        p.trace([a,mid[i],low[i]],.32,ink)
        p.line(a.lerp(b,.08),mid[i].lerp(mid[i-1],.04),.18,soft)
        # Broken diagonal hatching at the cut face
        out=Vector((a.y-b.y,b.x-a.x,0)).normalized()*.12
        for j in range(6):
            t=.1+j*.12
            p.line(b.lerp(a,t)+out,mid[i-1].lerp(mid[i],t+.18)+out,.16,lead)
        if i%2:
            p.trace([a*.68+Vector((0,0,.1)),a*.82+Vector((0,0,.1)),a],.15,soft)
    p.finish(name,'04 Cut paper canyon').location=(x,y,z)
RNG=random.Random(SEED+1)
for name,(x,y,z,flip) in NODES.items():cliff('Bank '+name,x,y,z-2,31,29,11)
for args in [
 ('Abbey',-180,17,1,65,91),('West',-368,24,-14,54,74),
 ('Meadow',-165,-224,-13,46,67),('Pond',-61,-310,-14,46,41),
 ('Draft',76,-151,-7,61,58),('Press',203,0,4,82,73),
 ('Folded',28,146,-6,70,92),('Portico',-170,295,-4,92,76),
 ('Quarry',-55,364,-7,39,34),('South',-201,-298,-10,56,50),
 ('Index',-378,-208,-16,80,68),('Grid',108,347,-11,67,67),
 ('Dune',265,-221,-9,81,62),('Clay',378,158,-17,89,74),
 ('Spill',-514,-178,-23,67,62),('Reed',-110,45,-26,37,53)]:
    cliff('Bank '+args[0],*args[1:])
for i in range(24):
    a=i*tau/24
    cliff('Margin bluff %02d'%i,-64+690*cos(a),642*sin(a),R(-26,26),R(78,164),R(76,167),10)
p=Part()
p.sheet([(-1800,-1800,0),(1800,-1800,0),(1800,1800,0),(-1800,1800,0)],chalk)
p.finish('Blank page','04 Cut paper canyon').location.z=GROUND

def arch(p,x,y,z,r,h,d,m=kraft,wire=False):
    # Vertical piers and a semicircular extruded band with open centre.
    for s in [-1,1]:
        if wire:p.frame(x+s*1.2*r,y,z,.4*r,d,h,.32,lead,3)
        else:p.block(x+s*1.2*r,y,z,.4*r,d,h,m,.28)
    rows=[]
    for j in range(17):
        a=j*pi/16
        row=[(x+cos(a)*k*r,y+v*d/2,z+h+sin(a)*k*r)
              for k,v in [(1,-1),(1.4,-1),(1.4,1),(1,1)]]
        rows.append(row)
        if j%2==0:p.outline(row,.17,lead)
    if not wire:p.loft(rows,m)
    for line in zip(*rows):p.trace(line,.28)
def aqueduct(p):
    for i in range(5):
        x=(i-2)*46
        arch(p,x,0,0,19,52,10,kraft,i==4)
        if i<4:p.block(x,0,78.6,46,11,2,cream,.31)
        else:p.frame(x,0,78.6,46,11,2,.27)
for name,x,y,a in [('West arcade',-561,119,1.36),('North arcade',170,482,.1),('East arcade',441,-32,1.35)]:
    instance('aqueduct',name,(x,y,GROUND),1,aqueduct).rotation_euler.z=a
for j,(x,y,z,a) in enumerate([(-171,289,-4,.3),(76,-154,-7,.32),(-200,-301,-10,-.8),(108,342,-11,1.2),(-371,15,-14,.7)]):
    instance('arch','Solitary arch %02d'%j,(x,y,z),1,lambda p:arch(p,0,0,0,13,13,9)).rotation_euler.z=a

def tower(p,stage):
    # Three interchangeable completion states. Unbuilt roofs retain their guides.
    solid=stage!=0
    for z,w,h in [(0,16,40),(40,19,2),(42,15,14),(56,18,2)]:
        if solid or z<40 and stage==0:
            if stage==0:p.frame(0,0,z,w,w,h,.29,lead,4)
            else:p.block(0,0,z,w,w,h,paper if h>3 else kraft,.26)
        else:p.frame(0,0,z,w,w,h,.23,lead,4)
    base=[(x,y,58) for x,y in [(-10,-10),(10,-10),(10,10),(-10,10)]]
    peak=(0,0,85)
    if stage==2:
        for j,a in enumerate(base):p.sheet([a,base[(j+1)%4],peak],cream if j%2 else kraft)
    for a in base:p.line(a,peak,.33)
    for k in range(1,5):p.outline([(x*k/5,y*k/5,85-27*k/5) for x,y,_ in base],.17,lead)
    p.line((0,0,80),(0,0,94),.24)
    for s in (-1,1):
        for u in [-4,0,4]:
            for swap in (False,True):
                def point(a,b):return (s*7.61,a,b) if swap else (a,s*7.61,b)
                p.trace([point(u-1.3,44),point(u-1.3,51),point(u,54),point(u+1.3,51),point(u+1.3,44)],.39)
        if stage<2:
            p.line((s*8,-8,0),(s*8,-8,74),.12,lead)
            p.line((-8,-8,20+20*s),(8,-8,20-20*s),.17)
        if solid:
            for j in (10,24):
                p.block(s*8,0,j,1.3,2,8,lead,.13)
                p.block(0,s*8,j,2,1.3,8,lead,.13)

def chapel(p):
    p.block(0,0,0,35,51,35,paper,.33)
    for s in (-1,1):
        face=[(-17.5,s*25.5,35),(17.5,s*25.5,35),(0,s*25.5,54)]
        p.sheet(face if s<0 else face[::-1],cream)
        p.outline(face,.34)
        side=[(s*19,-27,34),(s*19,27,34),(0,27,55),(0,-27,55)]
        p.sheet(side if s>0 else side[::-1],kraft)
        p.outline(side,.34)
        for i in range(-4,5):p.line((s*19,i*6,34),(0,i*6,55),.16,lead)
    arch(p,0,-27,0,6,13,4,cream)
    for r in (4,5.5):
        p.outline([(r*cos(j*tau/18),-25.8,31+r*sin(j*tau/18)) for j in range(18)],.34)
for name,x,y,z,k in [('Cathedral',-180,17,1,1.36),]:
    instance('nave',name+' nave',(x,y,z),k,chapel)
    for j,(dx,dy,size,state) in enumerate([(0,23,1.27,2),(-24,-17,.83,2),(24,-17,.72,1),(22,15,.96,0)]):
        instance('tower'+str(state),name+' tower %d'%j,(x+dx*k,y+dy*k,z),k*size,lambda p:tower(p,state))
