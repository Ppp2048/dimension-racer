pearl=bpy.data.materials['Pearl stone']
gold=bpy.data.materials['Solar brass']
ice=bpy.data.materials['Ice light']
scan(pearl,'marble_01',.33)
for i in range(4):scan(bpy.data.materials['Crag '+str(i)],'marble_cliff_01',.72)
scan(bpy.data.materials['Midnight deck'],'marble_01',.22)
scan(gold,'blue_metal_plate',.16,False)
gold.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.78
crystal=mat('Prismatic quartz',(.37,.58,1),.14,.48,.42)
violet=mat('Prismatic spinel',(.52,.13,.86),.23,.34,.56)
def circ(a,r,z):return V((r*cos(a),r*sin(a),z))
# Ribbed observatories with a luminous suspended vertical spindle.
for i,(x,y,z,r) in enumerate([(-13,3,8,51),(380,189,23,46),(-330,22,-4,36),(-156,-258,-5,28),(172,-2,-1,28),(-124,270,-10,23),(-596,-98,15,41)]):
    k=Kit()
    for j in range(22):
        a=tau*j/22
        h=14+5*cos(4*a)+r*.21
        p=circ(a,r*.91,0)
        for u,v,b,t,m in [(0,.86,2,1.64,gold),(.86,2,1.6,1.1,pearl),(2,h,1,.74,pearl),(h,h+.63,1.55,1.45,gold),(h+.63,h+4,1.11,.05,ice)]:
            k.pole(p+V((0,0,u)),p+V((0,0,v)),b,t,m,8)
        for l in range(5):
            t=l/5
            def pt(t):return circ(a+tau*t/22,r*.91,14+5*cos(4*(a+tau*t/22))+r*.21+3*sin(t*pi))
            k.pole(pt(t),pt(t+.2),.43,.43,gold,5)
        if j%2:continue
        for l in range(7):
            def arc(t):return circ(a,r*.91*cos(t*pi*.5),h+(r*1.51-h)*sin(t*pi*.5))
            k.pole(arc(l/7),arc((l+1)/7),.24,.24,gold,4)
    k.finish('Gilt filament observatory %02d'%i,(x,y,z))
    gem=Kit()
    for j in range(7):
        p=circ(j*tau/7,5 if j else 0,0)
        h=R(5,10) if j else 20
        gem.pole(p,p+V((0,0,h)),h*.22,.06,crystal if j%2 else violet,6)
        gem.pole(p,p-V((0,0,h*.71)),h*.22,.02,gold if j%2 else crystal,6)
    move(gem.finish('Zenith pendulum %02d'%i,(x,y,z+r*1.51+23)),(0,0,4+i*.4))
# Bridge verge lights with cyan jewel tips outside the existing curbs.
layout=json.loads((root.parent/'environments'/key/'layout.json').read_text())
for name,edge in layout['edges'].items():
    k=Kit()
    for j,(x,y,z,a) in enumerate(edge['points'][10:-10:17]):
        for t in [-1,1]:
            p=V((x-6.88*t*sin(a),y+6.88*t*cos(a),z))
            for lo,hi,u,v,m in [(0,.32,.28,.22,pearl),(.32,1.62,.14,.08,gold),(1.62,1.91,.26,.19,gold),(1.91,2.84,.18,.01,ice)]:
                k.pole(p+V((0,0,lo)),p+V((0,0,hi)),u,v,m,6)
    k.finish('Gilt filament '+name)
