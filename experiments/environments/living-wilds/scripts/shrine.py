"""Buttress trees, their growing bridges, and stepped overgrown ruins."""
from basin import *
S='05 Sanctuary'
T='06 Strangler figs'

def lintel(p):
    p.box(0,0,-4,12,11,6,stone)
    for j in range(4):
        w=11-j*1.3
        p.box(0,0,2+j*4,w,w,3.25,limestone)
        p.box(0,0,5.22+j*4,w+1,w+1,.81,stone)
        p.box(0,0,5.9+j*4,w+.48,w+.48,.28,moss)
    p.drum(0,0,18,[(0,3.1),(3,2.84),(6,1.4),(7,.72)],limestone,6)
    for j in [-1,1]:
        p.box(0,j*5.57,2.1,3,.4,3,rock)
        p.box(0,j*5.81,3,1,.45,1.8,thread)
    for j in range(6):
        p.lump(R(-4,4),R(-4,4),R(5,15),2,1.7,1,moss,5)

def sanctuary(p):
    for j in range(6):
        w=72-j*9
        p.box(0,0,j*4-9,w,w*.83,12.5,stone)
        p.box(0,0,j*4+3,w+1,w*.83+1,1.1,limestone)
        for side in (-1,1):
            p.box(side*w*.34,0,j*4+4,w*.28,w*.84,.48,moss)
            for k in range(4):
                p.box(side*w*(.15+.095*k),-w*.413,j*4,2,1.4,3.5,limestone)
    for j in range(42):
        p.box(0,-42+j*.914,j*.55-1,11,1.1,1.4,tiles[1])
    for side in [-1,1]:
        p.tube([(side*6,-43,0),(side*6,-4,24)],[.96,.86],stone,4)
    p.box(0,0,23,19,16,13,limestone)
    p.box(0,-8.2,23,6,.68,10,rock)
    for i in [-1,1]:
        p.box(i*4,-9,23,1.6,3.2,11,stone)
        p.box(i*6,-8.3,24,1.1,1.7,9,moss)
    for j in range(4):p.box(0,0,34+j*2,23-j*4,20-j*3,1.94,limestone if j%2==0 else moss)
    for j in range(23):
        s=rng.choice([-1,1]);x=R(8,35)
        p.lump(s*x,-x*.77,R(1,4)+.64*(35-x),R(1.5,4),R(2,5),2,rng.choice([moss,green]),6)

def crown_form(p,x,y,z,w,h,m,n=8):
    # Irregular umbrella crowns with a shaded skirt and sunward cap.
    a=R(0,tau)
    rim=[(cos(a+j*tau/n)*R(.81,1.17),sin(a+j*tau/n)*R(.69,1.07)) for j in range(n)]
    pts=[(x+u*w,y+v*w,z+R(-.28,.24)*h) for u,v in rim]
    cap=[(x+(.5*u+.06)*w,y+v*.56*w,z+h*R(.57,.97)) for u,v in rim]
    p.mesh(pts+cap,[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]+[tuple(range(n,2*n))],m)
    p.mesh(pts+[(x,y,z-.64*h)],[(j,n,(j+1)%n) for j in range(n)],green)

def banyan(p):
    p.tube([(0,0,-16),(0,0,4),(2,0,25),(-3,3,58),(1,5,79),(8,3,102)],
           [26,20,13.8,10.4,8,4],bark,13)
    for j in range(15):
        a=j*tau/15
        def pos(r,z,d=0):return (cos(a+d)*r,sin(a+d)*r,z)
        s=R(.69,1.02)
        path=[pos(8,72,.27),pos(11,47,.16),pos(12,29),pos(20,12,-.19),
              pos(39*s,6,-.15),pos(51*s,-5),pos(58*s,-24,.09)]
        p.tube(path,[2,3.7,4.3,5,4,2.4,.25],wood if j%3 else bark,7)
        p.tube([(x,y,z+2.6) for x,y,z in path[3:]],[1.9,2.15,.9,.08],moss,5)
        h=R(90,118);w=R(38,72)
        q=[pos(4,46,.6),pos(15,h*.69,.25),pos(w*.6,h-14),pos(w,h,.04)]
        p.tube(q,[6.7,5,3.4,.75],bark,7)
        p.tube([q[1],pos(w*.5,h-4,-.46),pos(w*.8,h+6,-.41)],[3.5,2,.3],wood,6)
        for k in range(6):
            x,y,z=pos(w+R(-17,15),h+R(-4,9),R(-.33,.33))
            crown_form(p,x,y,z,R(13,26),R(9,16),rng.choice(crown[1:]))
        for k in range(4):
            x,y,z=pos(R(25,w),h-5,R(-.15,.15))
            p.tube([(x,y,z+8),(x+1,y,z-7),(x-2,y+1,z-R(16,32))],[.48,.32,.06],green,4)
    for j in range(25):crown_form(p,R(-32,32),R(-28,28),R(108,123),R(18,31),15,rng.choice(crown[2:]))
def shelf(x,y,h,r):
    p=Part()
    p.drum(0,0,0,[(-59,r*.86),(-12,r),(0,r*.93)],rock,15)
    p.drum(0,0,0,[(-1,r*.95),(.2,r*.94)],moss,15)
    for j in range(20):
        a=j*tau/20
        p.lump(cos(a)*r*.95,sin(a)*r*.95,-13,9,9,20,stone,6)
    p.finish('Temple terrace',S).location=(x,y,h)

shelf(21,22,20,58)
instance('sanctum','First spring • ziggurat',(21,5,20),1,sanctuary)
instance('fig','World fig',(21,56,19),1.21,banyan,T)
for j,(x,y,z,s) in enumerate([(-369,-207,10,.64),(32,303,20,.51),(-356,133,47,.46),(-83,-325,5,.49)]):
    instance('fig','Elder %02d'%j,(x,y,z),s,banyan,T).rotation_euler.z=R(0,tau)
for j,(x,y,z,s) in enumerate([(-14,-14,21,1.12),(55,-14,21,1.28),
       (-154,-255,0,.8),(-372,-207,6,1.3),(59,93,8,1.3),(-398,14,0,1.33),
       (-200,316,4,1.16),(212,2,75,.85),(-120,97,11,1.43)]):
    instance('tower','Sentinel %02d'%j,(x,y,z),s,lintel)
for j,(x,y,z,k) in enumerate([(-369,-236,12,.48),(-205,315,11,.54)]):
    shelf(x,y,z,29)
    instance('sanctum','Lost terrace %02d'%j,(x,y,z),k,sanctuary)

def arch(p):
    for j in range(5):
        path=[]
        for i in range(19):
            t=i/18
            path.append((39*t-19.5+sin(i*1.3+j),j*1.32+sin(i*.84+j)*1.4,
                         -5+sin(pi*t)*23+cos(i*.74+j)*1.24))
        p.tube(path,[R(1.4,2.5) for _ in path],wood if j%2 else bark,6)
        if j%2:p.tube([(x,y,z+1.84) for x,y,z in path],[1.11]*19,moss,5)
    for j in range(19):
        x=R(-11,11)
        h=18*cos(x*.077)
        p.tube([(x,1,h+1),(x-.7,1,h-2),(x+.24,1,h-4)],[.25,.21,.09],green,4)
        if j%4==0:p.lump(x+.2,1,h-3,.48,.4,1.34,violet,5)
for j,(n,t) in enumerate([('Temple',.338),('Fern',.4),('Fig',.65),('Cloud',.76)]):
    L,at=routes[n];x,y,z,a=at(t*L)
    instance('root','Root vault '+n,(x,y,z),1.15,arch,T).rotation_euler.z=a-pi/2
