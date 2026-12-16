"""Drawing implements, sheets, partially erected buildings and cranes."""
from world import *
P='06 Loose paper and pencils'
C='07 Works in progress'

def pencil(p):
    for z,r,Z,R2,m in [(0,.1,4,1.2,ink),(4,1.2,13,4,cream),(13,4,75,4,ochre),
                       (75,4.2,82,4.2,soft),(82,4,88,4,red)]:
        p.drum(0,0,0,[(z,r),(Z,R2)],m,6)
        pts=[(cos(i*tau/6),sin(i*tau/6)) for i in range(6)]
        for x,y in pts:p.line((r*x,r*y,z),(R2*x,R2*y,Z),.18)
        p.outline([(R2*x,R2*y,Z) for x,y in pts],.2)
for i,(x,y,z,a,b,k) in enumerate([(-86,-289,-12,.13,-.84,1.12),(225,28,32,.48,.87,1.25),
                                  (-173,241,39,.18,-1.37,1.05),(-397,-193,-16,-.18,-.4,.9),
                                  (38,-134,-6,.2,.52,.68)]):
    o=instance('pencil','Pencil %02d'%i,(x,y,z),k,pencil,P)
    o.rotation_euler=(a,b,0)

def page(p):
    def q(x,y):return (x,y,.027*y*y+.012*x*x+sin(y*.18)*2)
    for j in range(-7,7):
        y=2*j
        p.sheet([q(-10,y),q(10,y),q(10,y+2),q(-10,y+2)],chalk)
        p.line(q(-10,y),q(10,y),.095,rule)
    for x in range(-10,11,2):
        seq=[q(x,y) for y in range(-14,15,2)]
        # Draw to the faceted page strip.
        seq=[(u,v,w+1.2-.012*x*x) for u,v,w in seq]
        p.trace(seq,.15 if abs(x)==10 else .085,ink if abs(x)==10 else red if x==-6 else rule)
    for y in (-14,14):p.line(q(-10,y),q(10,y),.18)
for j,(x,y,z,k) in enumerate([(119,-63,76,1.32),(-233,-139,64,2),(-286,176,115,1.45),
        (254,116,87,1.2),(-95,239,56,.97),(-138,-370,54,1.34),(32,46,108,1.8),
        (-421,57,45,1.31),(308,-154,40,1.5),(-234,-271,24,.86)]):
    obj=instance('sheet','Flying graph paper %02d'%j,(x,y,z),k,page,P)
    obj.rotation_euler=(R(.56,1.2),R(-.63,.6),R(-1.2,1.2))

def plane(p):
    for s in (-1,1):
        a,b,c,d=(0,20,0),(s*13,-13,3),(s*1.6,-9,1),(0,-11,-4)
        for pts,m in [([a,b,c],chalk),([a,c,d],cream)]:
            p.sheet(pts,m);p.outline(pts,.24)
for i,(x,y,z,a) in enumerate([(-77,-65,97,1.1),(-36,-47,91,1.1),(143,176,114,-.9),(-352,-88,83,.6),(46,-307,85,.7)]):
    instance('plane','Origami %02d'%i,(x,y,z),1,plane,P).rotation_euler=(.2,.28,a)

def crane(p):
    p.frame(0,0,0,5,5,74,.42)
    for s in (-2.5,2.5):
        for j in range(10):
            h=j*7
            p.line((s,-2.5,h),(s,2.5,h+7),.25)
            p.line((-2.5,s,h),(2.5,s,h+7),.24)
            p.line((-2.5,s,h),(2.5,s,h),.25)
    p.frame(16,0,69,72,4,4,.36)
    for j in range(12):p.line((-20+j*6,-2,69),(-14+j*6,-2,73),.3)
    p.block(-15,0,64,9,6,5,kraft)
    p.block(5,0,64,6,6,6,cream)
    p.trace([(-19,0,73),(0,0,85),(50,0,73)],.29)
    p.line((0,0,73),(0,0,85),.36)
    p.trace([(36,0,69),(36,0,41),(30,0,36)],.18)
    p.line((36,0,41),(42,0,36),.18)
    p.block(36,0,34,15,5,2,paper)

for i,(x,y,z,a) in enumerate([(166,22,4,.42),(-162,59,1,-2.7),(-339,30,-14,1.7),(-149,-228,-13,.46),(223,-219,-9,.2)]):
    instance('crane','Derrick %02d'%i,(x,y,z),1,crane,C).rotation_euler.z=a

def works(p):
    for j in range(5):
        h=j*11
        if j<3:p.block(0,0,h,45,31,1.45,cream,.24)
        else:p.frame(0,0,h,45,31,1.45,.22,lead,2)
        for x in (-15,0,15):
            p.frame(x,0,h,15,30,11,.26,ink,3)
            if x>0 or j>2:p.line((x-7.5,-15,h),(x+7.5,-15,h+11),.22)
            if j<2 and x<=0:p.block(x,0,h+1.45,14.5,29.5,9.55,kraft,.18)
    for j in range(3):p.frame(0,0,63+j*9,45,31,1,.2,soft)
instance('works','Unbuilt library',(205,-9,4),1.28,works,C)
instance('works','West drafting table',(-401,42,-14),.71,works,C).rotation_euler.z=.3

p=Part()
tower(p,2)
for s in (-1,1):
    for j in (5,6.35):
        p.outline([(j*cos(k*tau/24),s*8.3,30+j*sin(k*tau/24)) for k in range(24)],.28)
    p.trace([(-2,s*8.36,32),(0,s*8.36,30),(3,s*8.36,29)],.39)
p.block(0,0,-1,23,23,5,cream)
clock=p.finish('Minute hand tower','05 Architecture')
clock.location=(29,146,-6)
clock.scale=(1.42,)*3
instance('wire','Unbuilt companion',(55,165,-6),.97,lambda p:tower(p,0),C)

# Splayed ribbon falls and frayed graphite threads.
def falls(p):
    rows=[(0,0),(5,-.2),(9,-2),(12,-7),(13,-14),(13.7,-90)]
    def q(i,x):
        y,z=rows[i]
        return (x,-y+.68*sin(1.8*x),z)
    for j in range(-6,6):
        for i in range(len(rows)-1):
            p.sheet([q(i+1,j),q(i+1,j+1),q(i,j+1),q(i,j)],chalk if j%3 else paper)
        p.trace([q(i,j) for i in range(len(rows))],.11 if j%3 else .2,soft if j%3 else lead)
    p.trace([q(i,6) for i in range(len(rows))],.23)
for j,(x,y,z) in enumerate([(-192,-58,1),(-109,-227,-13),(198,-63,4),(-171,238,-4),(46,71,-6),(-362,-39,-14)]):
    instance('falls','Paper fall %02d'%j,(x,y,z+.23),1.26,falls,P)
