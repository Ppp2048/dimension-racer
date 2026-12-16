"""Deterministic mixed-height stand and verge kits, packed into editable patches."""
from shrine import *
F='07 Forest patches'
V='08 Understory'
def small_tree(i):
    p=Part()
    m=crown[i%5]
    x=R(-3,3);y=R(-2,2)
    p.tube([(0,0,-6),(0,0,3),(x,y,20)],[2.6,1.34,.65],bark,5)
    for j in range(3):
        a=j*tau/3+.6*i
        u,v=cos(a)*7,sin(a)*7
        h=R(16,23)
        p.line((x*.62,y*.62,12),(x+u,y+v,h),.59,bark)
        crown_form(p,x+u,y+v,h,8.7,7.2,m,6)
    crown_form(p,x,y,23.4,10,7,crown[min(4,i%5+1)],7)
    return p
def fern_kit(seed):
    p=Part()
    for j in range(13):
        a=j*2.4;u,v=cos(a),sin(a);w=R(.23,.54)
        d=R(.8,2.8)
        h=R(1,2.9)
        tip=(u*d,v*d,h*.56)
        mid=(u*d*.62,v*d*.62,h)
        m=[crown[3],fern,green][(j+seed)%3]
        for s in (-1,1):
            q=(mid[0]+s*v*w,mid[1]-s*u*w,h*.79)
            p.sheet([(0,0,-.56),mid,tip,q] if s<0 else [(0,0,-.56),q,tip,mid],m)
    return p
def toadstool(p):
    for j in range(4):
        x,y=R(-.6,.6),R(-.54,.54)
        h=R(.45,1.64)
        p.tube([(x,y,-.64),(x,y,h*.69),(x+.18,y,h)],[.12,.084,.08],thread,4)
        p.drum(x+.18,y,h,[(0,.44*h),(.22*h,.28*h),(.32*h,.07*h)],cyan if j%3 else violet,7)
kits_t=[small_tree(i) for i in range(8)]
fronds=[fern_kit(i) for i in range(3)]
patches={}
def patch(x,y):
    return patches.setdefault((int((x+815)//260),int((y+815)//260)),Part())
def vista(x,y):
    return (abs(x-12)<51 and -335<y<66) or (x>67 and x<246 and -198<y<25) or (x< -100 and x> -226 and -165<y< -48)
def plant(x,y,z,s):
    patch(x,y).place(rng.choice(kits_t),x,y,z,s,R(0,tau))
# Tree lines follow altitude and water. Cluster satellite stems around taller trees.
for i in range(1580):
    x,y=R(-758,749),R(-745,744)
    z=ground(x,y)
    d,h=nearby(x,y)
    if z<WATER+.3 or d<20 or vista(x,y):continue
    if any(hypot(x-a,y-b)<39*k for a,b,_,k,_ in FALLS):continue
    k=R(.59,1.83) if d<87 else R(.98,2.45)
    if z+k*12<h+7 and d<39:continue
    plant(x,y,z,k)
    if i%3==0 and d>51:
        u,v=x+R(-16,17),y+R(-22,19)
        if ground(u,v)>WATER:plant(u,v,ground(u,v),k*.67)
for x,y,h,k,a in FALLS:
    for sign in (-1,1):
        plant(x+sign*15*k,y+9,h-8,R(.7,1.08))
        plant(x+sign*6*k,y+5,h-2,R(.76,1.22))
for (i,j),p in patches.items():
    p.finish('Stand %02d %02d'%(i,j),F,p.v[0])
# Flank the approaches while keeping the centre open for a chase camera.
for name,(L,at) in routes.items():
    border=Part()
    for j in range(int(L/6)):
        t=(j+.5)/int(L/6)
        q=at(L*t)
        sign=rng.choice([-1,1])
        x,y,h=offset(q,R(13,26)*sign)
        d,z=nearby(x,y)
        g=ground(x,y)
        if g>WATER+1 and d>12 and not vista(x,y):
            if j%5==0 and d>15 and h-g<5:
                border.place(rng.choice(kits_t),x,y,g,R(.79,1.4),R(0,tau))
            border.lump(x,y,g-.48,R(2.6,5),R(2,4.5),R(2.1,6),stone if j%2 else rock,6)
            border.place(rng.choice(fronds),x,y,g+1.1,R(1,2.3),R(0,tau))
        if any(a<t<b for a,b in EDGES[name][-1]):continue
        if j%3:
            x,y,h=offset(q,sign*7.76,-.3)
            border.lump(x,y,h,1.41,1.42,1.13,moss,6)
            border.place(rng.choice(fronds),x,y,h+.58,R(.39,.8),q[3])
            if j%4==1:instance('spores',name+' glow %03d'%j,(x,y,h+.64),R(.7,1.47),toadstool,V)
    border.finish(name+' verge',V,at(0)[:3])


# Low ledges hide the junction footings. Keep cliff aprons clear of nearby spans.
for name,(x,y,z,flip) in NODES.items():
    p=Part()
    for j in range(15):
        a=j*tau/15
        u,v=cos(a)*17,sin(a)*17
        p.lump(u,v,-17,R(5,12),R(6,11),15,rock,6)
        p.lump(u,v,-9,6,6,6,stone,6)
        p.lump(u,v,-5,6,5,2.6,moss,7)
        p.place(rng.choice(fronds),u,v,-4,1.53,a)
    p.finish(name+' abutment',B).location=(x,y,z)

for j,(x,y,h,k,a) in enumerate(FALLS):
    p=Part()
    for side in (-1,1):
        for i in range(32):
            u=side*R(13,34)*k;v=R(-13,12)
            w=R(2.7,9)
            top=R(-16,h-4)
            if nearby(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a))[0]<w+11:continue
            # Project outcrops into the main cliff instead of suspending them.
            p.tube([(u,v,top-8),(side*18*k,2,top-11),(side*13*k,4,-27)],
                   [w*.93,w*1.08,6.5*k],rock,6)
            p.lump(u,v,top-8,w,w*.87,13,rng.choice([stone,rock]),7)
            p.lump(u,v,top+1,w,w,2.87,rng.choice([moss,green]),6)
            if i%3==1:p.place(fronds[1],u,v-2,top+2,2.3)
        for i in range(14):
            u=side*R(9,22)*k;v=R(-7,2)
            crown_form(p,u,v,h+2,R(3.5,8),R(2.8,5.4),rng.choice(crown[1:]))
    o=p.finish('Hanging gardens %02d'%j,C)
    o.location=(x,y,0);o.rotation_euler.z=a
for i,(x,y,r,h) in enumerate([(21,15,60,19),(-375,-222,40,8),(-211,307,30,10)]):
    p=Part()
    for j in range(67):
        t=R(0,tau)
        u,v=cos(t)*r*R(.92,1.26),sin(t)*r*R(.92,1.26)
        if nearby(x+u,y+v)[0]<21:continue
        z=R(-12,h-1);w=R(4,14)
        p.tube([(u,v,z-11),(u*.6,v*.6,z-17)],[w,w*1.31],rock,6)
        p.lump(u,v,z-11,w,w,16,rock,6)
        p.lump(u,v,z-2,w,w,4,rng.choice([green,moss,crown[2]]),7)
        if j%2:p.place(fronds[2],u,v,z,2.1,t)
    p.finish('Temple apron %02d'%i,S).location=(x,y,0)

# Irregular shoreline bands and broader forest understorey.
for i in range(4):
    p=Part()
    for j in range(500):
        x=R(-565,385);y=R(-489,451)
        z=ground(x,y)
        d,h=nearby(x,y)
        if d<19 or z>24 or z<WATER-2 or (vista(x,y) and z>0):continue
        w=R(2,8)
        if z<WATER+9 or j%6==0:
            p.lump(x,y,z-1,w,w*.86,w,rock,6)
            p.lump(x,y,z+w*.54,w*.91,w,.24*w,moss,5)
        elif j%3:
            crown_form(p,x,y,z+1,w*1.6,w*.93,rng.choice(crown[1:4]),6)
        else:p.place(fronds[2],x,y,z,R(1.4,3.1))
    p.finish('River scrub %02d'%i,F)

# Hanging vines and projecting leaves help mark the natural tunnels.
for name,t in [('Temple',.338),('Fig',.65),('Fern',.4),('Cloud',.76)]:
    L,at=routes[name]
    p=Part()
    for j in range(22):
        u=R(-16,16)
        z=19*cos(u*.077)
        p.place(fronds[j%3],u,1,z+1.6,R(.7,1.72),R(0,tau))
        p.tube([(u,0,z+3),(u,-.7,z),(u+.25,-.9,max(7,z-R(3,8)))],[.21,.23,.09],green,4)
    for side in [-1,1]:
        p.tube([(side*18.9,2,-44),(side*17,1,-7),(side*16,1,-.3)],
               [8,5,3],rock,8)
        p.drum(side*17,2,-2,[(-2,5),(.9,4.2),(2,3.5)],moss,7)
    o=p.finish(name+' vine garden',V)
    x,y,z,a=at(t*L)
    o.location=(x,y,z);o.rotation_euler.z=a-pi/2
