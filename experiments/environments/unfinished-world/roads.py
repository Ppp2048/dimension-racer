"""Ruled paper courses. Unfinished sections retain a continuous deck."""
from kit import *

def course(name,L,at):
    deck,edge,mark,legs=Part(),Part(),Part(),Part()
    N=ceil(L/2.9)
    stations=[at(i*L/N) for i in range(N+1)]
    for i,(a,b) in enumerate(zip(stations,stations[1:])):
        t=(i+.5)/N
        rough=any(l<=t<=r for l,r in EDGES[name][-1])
        def strip(p,u,v,h,k,m):
            p.sheet([offset(a,u,h),offset(b,u,h),offset(b,v,k),offset(a,v,k)],m)
        strip(deck,-7,7,0,0,chalk if rough else paper)
        strip(deck,7,-7,-.82,-.82,cream)
        # Horizontal rules and the centre dashes sit just above the paper.
        def across(pos,width,col,height):
            c=at((i+pos)*L/N);d=at((i+pos)*L/N+width)
            mark.sheet([offset(c,-6,height),offset(d,-6,height),offset(d,6,height),offset(c,6,height)],col)
        across(.19,.036,rule,.014)
        if i%6==1:across(.72,.062,soft,.019)
        if i%3==0:
            strip(mark,-.19,.19,.034,.034,lead)
            strip(mark,-.14,.14,.042,.042,cream if rough else soft)
        if rough:
            for x in [-4,-2,2,4]:strip(mark,x,x+.036,.021,.021,rule)
        for side in (-1,1):
            def line(u,v,h,k,m):
                if side<0:strip(edge,-v,-u,k,h,m)
                else:strip(edge,u,v,h,k,m)
            line(7,7,-.82,0,kraft)
            line(7,7,-.81,-.61,ink)
            line(6.1,7,0,0,cream if rough or i%2 else lead)
            line(6,6.11,.024,.024,ink)
            line(6.84,7,.023,.023,ink)
            line(5.45,5.52,.017,.017,red if side>0 else soft)
            # Retraced pencil marks along the inner edges.
            if i%7!=2:
                u=R(5.74,5.81)
                line(u,u+.052,.021,.021,lead)
            edge.line(offset(a,side*6.77,.98),offset(b,side*6.77,.98),.115,ink)
            if not rough:
                line(6.73,6.73,.54,.96,chalk)
                line(6.75,6.75,.93,.57,cream)
                line(6.73,6.73,.54,.61,lead)
            if i%2==0:
                edge.line(offset(a,side*6.77,-.32),offset(a,side*6.77,1.12),.16,lead)
    # Never plant an upper bridge pier on the lower crossing.
    for j in range(ceil(L/41)):
        t=(j+.5)/ceil(L/41)
        p=at(t*L)
        if name=='Skyline' and hypot(p[0],p[1])<37:continue
        for s in [-5,5]:
            legs.line(offset(p,s,-.68),offset(p,s,-84),.66,lead)
        for k in range(4):
            a=-1-15*k
            legs.line(offset(p,-5,a),offset(p,5,a-15),.28,ink)
            legs.line(offset(p,5,a),offset(p,-5,a-15),.25,lead)
            legs.line(offset(p,-5,a),offset(p,5,a),.36,ink)
    for part,label in [(deck,'Page'),(edge,'Kerb'),(mark,'Ruling'),(legs,'Piers')]:
        part.finish(name+' '+label,'01 Roads / '+name,stations[0][:3])

for name,(length,at) in routes.items():course(name,length,at)

# Open sides exactly match the span cross sections. Recess each closed corner.
for name,(x,y,z,flip) in NODES.items():
    p=Part()
    edges=boundary(name)
    for i,(a,b) in enumerate(edges):
        c=edges[(i+1)%3][0]
        p.mesh([(x,y,z),a,b],[(0,1,2)],road)
        start=Vector(b);end=Vector(c)
        control=Vector((x,y,z))*.58+(start+end)*.21
        last=start
        for j in range(1,11):
            t=j/10
            point=start*(1-t)**2+control*(2*t*(1-t))+end*t*t
            p.mesh([(x,y,z),last,point],[(0,1,2)],road)
            v=point-last;mid=(last+point)*.5
            p.box(*mid,v.length+.03,.39,.82,cream,atan2(v.y,v.x))
            p.box(mid.x,mid.y,z+.82,v.length+.03,.42,.11,ink,atan2(v.y,v.x))
            last=point
    p.drum(x,y,z,[(-2,19),(-.06,19)],kraft,32)
    p.drum(x,y,z,[(.005,2.15),(.02,2.15)],lead,24)
    p.drum(x,y,z,[(.021,1.95),(.028,1.95)],cream,24)
    p.finish('Junction '+name,'02 Junctions',(x,y,z))

def truss(p):
    for s in [-1,1]:
        p.frame(9*s,0,-3,2.5,3,17,.2)
        for j in range(4):
            for k in (-1,1):
                p.line((9*s-1.25*k,-1.5,4*j-2),(9*s+1.25*k,-1.5,4*j+2),.14,lead)
    p.frame(0,0,11,20.5,3,3,.2)
    for j in range(6):
        x=-10+j*3.33
        for k in (-1,1):p.line((x,-1.5,12.5+k*1.5),(x+3.33,-1.5,12.5-k*1.5),.13)
for name,t in [('Skyline',.28),('Underlay',.52),('Spiral',.42),('Tail',.22),('Folio',.64)]:
    L,at=routes[name];x,y,z,a=at(t*L)
    instance('gantry',name+' open truss',(x,y,z),1,truss,'03 Bridge kits').rotation_euler.z=a-pi/2

def suspension(name,u,v):
    L,at=routes[name]
    p=Part()
    for t in (u,v):
        q=at(L*t)
        for s in [-1,1]:
            p.line(offset(q,s*8,-48),offset(q,s*8,28),1.03,lead)
            p.line(offset(q,s*8.6,-48),offset(q,s*8.6,30),.26,ink)
        p.line(offset(q,-8,24),offset(q,8,24),1,ink)
    for side in (-1,1):
        for a,b,h,k,sag in [(u-.09,u,1,27,5),(u,v,27,27,21),(v,v+.09,27,1,5)]:
            seq=[]
            for j in range(17):
                w=j/16
                q=at(L*(a+(b-a)*w))
                top=offset(q,side*7.06,h+(k-h)*w-sag*4*w*(1-w))
                seq.append(top)
                if 0<j<16:p.line(offset(q,side*7.06,0),top,.12,lead)
            p.trace(seq,.27)
    p.finish(name+' cables','03 Bridge kits',at(u*L)[:3])
suspension('Skyline',.555,.75)
suspension('Fold',.32,.57)
