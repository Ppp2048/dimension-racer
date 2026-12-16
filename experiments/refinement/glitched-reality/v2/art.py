# Shattered wafer arrays above the existing relics. No change to glass, road or skyline positions.
for name,tex,f in [('Basalt','marble_cliff_01',.44),('Asphalt','asphalt_02',.28),('Concrete','old_sandstone_02',.32),('Metal','blue_metal_plate',.42)]:
    scan(bpy.data.materials[name],tex,f,False)
steel=mat('Wafer alloy',(.044,.053,.096),.21,.9)
scan(steel,'blue_metal_plate',.32,False)
cyan=mat('Packet light cyan',(.012,.61,1),.25,.5,2.4)
pink=mat('Packet light rose',(.9,.016,.24),.26,.51,2.6)
def box(k,b,w,h,t,m):
    x,y,z=b
    a=[(x+u*w,y+v*h,z+j*t) for j in (-1,1) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    for f in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):k.face([a[i] for i in f],m)
for j,(x,y,z,r) in enumerate([(-36,-33,31,23),(92,178,50,33),(-186,-173,49,24),(-93,9,53,22),(133,-81,63,25),(14,42,29,23)]):
    for b in range(2):
        k=Kit()
        for i in range(47):
            a=R(0,tau)
            p=V((cos(a)*R(.72,1.24)*r,sin(a)*r,sin(a*2)*r*.27+R(-6,6)))
            w=R(.16,2.2)
            box(k,p,w,w*.73,w*.86,steel)
            c=cyan if (i+b)%3 else pink
            box(k,p+V((0,-w*.75,0)),w*1.04,.036,w*.079,c)
            if i%3==0:box(k,p+V((w,0,w*.9)),w*R(1.6,4.7),.046,.056,c)
        obj=k.finish('Packet swarm %02d %d'%(j,b),(x,y,z+6*b))
        for f,s in [(1,0),(37+j,.16),(39+j,1),(42+j,.17),(82,-.28),(121,0)]:
            obj.location=(x+s*(2.7 if b else -2.7),y+1.4*s,z+6*b+1.1*s)
            obj.keyframe_insert(data_path='location',frame=f)
# Suspended etched spines and signal traces above the tower caps.
for j,(x,y,z) in enumerate([(-93,9,55),(133,-81,71)]):
    k=Kit()
    for i in range(46):
        a=tau*i/46
        h=R(3,16)*(1+.4*sin(a*5))
        p=V((cos(a)*7,sin(a)*7,0))
        box(k,p+V((0,0,h*.5)),.28,.28,h*.5,steel)
        box(k,p+V((0,0,h)),.23,.23,.8,cyan if i%2 else pink)
    k.finish('Fault antenna %02d'%j,(x,y,z))
