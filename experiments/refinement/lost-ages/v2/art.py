# Respect the original UV and vertex pigments. Add limestone and rock microrelief.
for name,tex,f in [('Ashlar','old_sandstone_02',.48),('Escarpment','marble_cliff_01',.65),('Limestone','old_sandstone_02',.35)]:
    scan(bpy.data.materials[name],tex,f,False)
cloth=mat('Pennant',(.54,.041,.016),.86)
bronze=mat('Aged bronze',(.49,.23,.051),.42,.61)
blue=mat('Blue faience',(.023,.21,.22),.28,.26)
lime=mat('Carved ivory',(.68,.43,.22),.92)
scan(lime,'old_sandstone_02',.38,False)
road=json.loads((d/'routes.json').read_text())
edges=json.loads((d/'review/links.json').read_text())['edges']
for j,o in enumerate(m for m in meshes if m.name.startswith('Arch ')):
    edge=next(e for e in edges if o.name.startswith('Arch '+e['name']))
    row=road[edge['first']:edge['last']+1]
    ix=int(o.name[len('Arch '+edge['name']):])
    x,y,a,h=row[min(ix,len(row)-1)]
    # The original objects contain world-space vertices.
    low,high=[o.matrix_world@V(o.bound_box[i]) for i in (0,6)]
    x,y,z=(low+high)*.5
    z=high.z
    k=Kit()
    for side in [-1,1]:
        for i in range(-13,14):
            u=i*.67
            k.pole((u,side*2.35,-2.5),(u,side*2.35,-1.29),.16,.14,lime,5)
            k.pole((u,side*2.41,-1.95),(u,side*2.57,-1.95),.195,.16,blue if i%2 else bronze,4)
        for a1 in range(22):
            t=a1*pi/21
            k.pole((cos(t)*.7,side*2.72,-1.78+sin(t)*.7),(cos(t)*1.58,side*2.72,-1.78+sin(t)*1.58),.1,.046,bronze,4)
        for i in range(12):
            u=side*(5.2+i*.36)
            k.pole((u,0,0),(u,0,1.1+.5*sin(i*.62)),.24,.13,lime,5)
    obj=k.finish('Chisel sunburst %02d'%j,(x,y,z))
    obj.rotation_euler.z=a-pi/2
    for side in (-1,1):
        anchor=V((x+side*7.4*sin(a),y-side*7.4*cos(a),z))
        staff=Kit()
        staff.pole((0,0,-.8),(0,0,7.7),.135,.067,bronze,8)
        staff.pole((0,0,7.7),(0,0,8.3),.22,.015,blue,6)
        staff.finish('Standard %02d %d'%(j,side),anchor)
        k=Kit()
        def p(i,t):
            u=i/18
            return (5.6*u*(1-.18*sin(t*pi)),.55*sin(7*u)+.05*t,7.4-2.6*t-.63*sin(u*pi))
        for i in range(18):
            for u,v,m in [(0,.11,bronze),(.11,.89,cloth),(.89,1,bronze)]:
                k.face([p(i,u),p(i,v),p(i+1,v),p(i+1,u)],m)
        ob=k.finish('Saffron standard %02d %d'%(j,side),anchor)
        for frame,f in [(1,0),(31,.16),(61,-.06),(91,.22),(121,0)]:
            ob.rotation_euler.z=.3+.13*j+f
            ob.keyframe_insert(data_path='rotation_euler',frame=frame)
