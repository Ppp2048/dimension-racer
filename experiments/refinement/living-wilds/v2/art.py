scene.frame_end=73
for im in list(bpy.data.images):
    if im.name.startswith('Paver_'):
        new=bpy.data.images.load(str(d/(im.name.split('.')[0]+'.png')))
        new.colorspace_settings.name=im.colorspace_settings.name
        im.user_remap(new)
fol=bpy.data.materials['Foliage • 512 cutout']
# Clumps of live growth, broken outlines and copper new shoots.
from mathutils.kdtree import KDTree
layout=json.loads((d.parent/'exports/layout.json').read_text())
pts=[p for e in layout['edges'].values() for p in e['points']]
tree=KDTree(len(pts))
for j,p in enumerate(pts):tree.insert((p[0],p[1],0),j)
tree.balance()
def excluded(c,r):
    if c.z>39+r:return False
    xy=V((c.x,c.y,0))
    if any(math.hypot(x[0]-c.x,x[1]-c.y)<21+r for x in layout['nodes'].values()):return True
    return any(abs(c.z-pts[j][2])<14+r for _,j,dist in tree.find_range(xy,10+r))
crowns={}
sprays=Kit()
ochre=mat('Copper buds',(.94,.225,.036),.55,0,.12)
palm=mat('Heliconia',(.054,.248,.046),.62)
lime=mat('New growth',(.34,.51,.06),.62)
for o in meshes:
    if not o.name.startswith(('World fig','Elder ','Stand ','Temple verge','Fig verge','Escarpment','Delta abutment','Root vault','Grotto','Hills','Fern verge','River scrub','Lagoon verge','Temple apron')):continue
    hero=o.name.startswith(('World fig','Elder '))
    forest=o.name.startswith('Stand ')
    for f in o.data.polygons:
        if not o.data.materials[f.material_index].name.startswith(('Canopy','Moss','Fern tips','Forest litter')):continue
        c=o.matrix_world@f.center
        if max(abs(c.x),abs(c.y))>475 or c.z< -15:continue
        if forest or hero:
            if c.z<22:continue
            f.use_smooth=True
            if R(0,1)>(.62 if hero else .047):continue
            scale=min(8,max(2,math.sqrt(f.area)*.87))
        else:
            if f.normal.z<.42 or R(0,1)>.24:continue
            scale=min(3.8,max(.9,math.sqrt(f.area)*.65))
        if excluded(c,scale*2.8):continue
        kit=crowns.setdefault((int(c.x//180),int(c.y//180)),Kit())
        for i in range(7 if hero else 3):
            v=R(0,tau)
            u=V((cos(v),sin(v),0))*scale*R(.58,1.28)
            w=V((-sin(v),cos(v),R(.3,2))).normalized()*scale
            b=c+V((R(-.75,.75),R(-.75,.75),R(0,.86)))*scale
            kit.face([b-u-w,b+u-w,b+u+w,b-u+w],fol)
        if hero or forest or R(0,1)>.21:continue
        for i in range(8):
            a=i*2.4
            u=V((cos(a),sin(a),0))*scale
            side=V((-u.y,u.x,0))*.15
            b=c+u*.52+V((0,0,scale*R(.4,.87)))
            tip=c+u*R(.72,1.3)+V((0,0,scale*R(.22,.54)))
            sprays.face([c,b-side,tip,b+side],palm if i%3 else lime)
        if R(0,1)<.36:sprays.pole(c,c+V((0,0,scale)),.11,.035,ochre,5)
for j,k in enumerate(crowns.values()):
    ob=k.finish('Bloom canopy %02d'%j)
    ob.data.uv_layers.new().data.foreach_set('uv',[0.,0.,1.,0.,1.,1.,0.,1.] * len(k.faces))
if sprays.pts:sprays.finish('Riparian heliconias')
aqua=mat('Spindrift',(.46,.83,.81),.19,0,.22)
milk=mat('Lace foam',(.81,.96,1),.32,0,.38)
for i,(h,k) in enumerate([(66,1.6),(84,1.18),(49,.87),(68,1.43),(51,.91),(40,.74)]):
    o=scene.objects['Curtain %02d'%i]
    water=Kit()
    for f in o.data.polygons:f.use_smooth=True
    for j in range(92):
        u=R(-8.3,8.3)*k
        w=R(.016,.36)*k
        a=R(0,tau)
        lo=R(0,.5)**2
        hi=R(.48,1.22)
        for l in range(15):
            def sample(t):
                t=min(t,1)
                x=u*(1+.31*t)+sin(17*t+a)*(.12+t*.36)
                y=-k*(15.8+9.5*math.sqrt(t))-.8-.74*sin(a+9*t)-.57*sin(a*4)
                z=h+2-(h+18)*t
                return V((x,y,z))
            v=sample(lo+l*(hi-lo)/15)
            z=sample(lo+(l+1)*(hi-lo)/15)
            dx=V((w*R(.43,1.24),0,0))
            if (v-z).length>.01:water.face([v-dx,z-dx,z+dx,v+dx],milk if j%4 else aqua)
    b=water.finish('White veil %02d'%i,o.location)
    b.rotation_euler=o.rotation_euler
