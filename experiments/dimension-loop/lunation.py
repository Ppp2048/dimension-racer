"""Original lunar causeway. Run in background Blender with --factory-startup."""
import bpy, bmesh, math, random, sys, json
from math import sin, cos, tau
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else Path(__file__).parent/'lunation'
if any((out/f).exists() for f in ('Lunation.blend','Lunation.glb','inspection.json')):
    raise FileExistsError('Choose a fresh output folder after -- to preserve the existing gate')
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
rng=random.Random(377)
materials={}
for name,color,metal,rough in [('Basalt',(0.06,.093,.19),.22,.56),('Sandstone',(.43,.295,.17),.08,.64),
    ('Electrum',(.95,.55,.13),.7,.28),('Sunfire',(1,.57,.08),.22,.28),('Moonstone',(.34,.79,1),.25,.2)]:
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if name in ('Sunfire','Moonstone'):
        p.inputs['Emission Color'].default_value=(*color,1)
        p.inputs['Emission Strength'].default_value=2
    materials[name]=m
# x across the route, y downtrack, z up
v,f,ids=[],[],[]
def prism(m,profile,y,depth):
    n=len(profile)
    a=len(v)
    for edge in [y,y+depth]:
        v.extend((x,edge,z) for x,z in profile)
    base=list(range(a,a+n))
    f.extend([base,[j+n for j in reversed(base)]])
    for i,j in enumerate(base):
        k=base[(i+1)%n]
        f.append((j,k,k+n,j+n))
    ids.extend([m]*(n+2))
def box(m,x,y,z,w,d,h,top=None):
    r=w/2
    t=top/2 if top is not None else r
    prism(m,[(x-r,z),(x+r,z),(x+t,z+h),(x-t,z+h)],y,d)
def stamp(m,x,y,z,w,h):
    prism(m,[(x,z-h),(x+w,z),(x,z+h),(x-w,z)],y,.11)
def ring(m,z,r,w,y,a=0,b=tau,steps=96):
    for i in range(steps):
        t=a+(b-a)*i/steps
        u=a+(b-a)*(i+1)/steps
        prism(m,[(s*cos(l),z+s*sin(l)) for s,l in [(r,t),(r+w,t),(r+w,u),(r,u)]],y,.28)
def commit(name,bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],f)
    for m in materials.values():mesh.materials.append(m)
    for poly,id in zip(mesh.polygons,ids):poly.material_index=id
    mesh.validate()
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    ob=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(ob)
    if bevel:
        mod=ob.modifiers.new('Chamfer','BEVEL')
        mod.width=bevel
        mod.segments=1
    uv=mesh.uv_layers.new(name='Stone')
    for p in mesh.polygons:
        axis=max(range(3),key=lambda k:abs(p.normal[k]))
        for i in p.loop_indices:
            pt=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=tuple(pt[k]*.25 for k in range(3) if k!=axis)
    v.clear();f.clear();ids.clear()
    return ob
# Tiered pyramid with a continuous gallery through the full depth.
for i in range(16):
    z=3*i
    r=58-3.4*i
    left=8.55 if i<6 else 0
    y=2+i*1.5
    for sign in (-1,1):
        x=sign*(left+r)/2
        w=r-left
        box(0,x,y,z-.06,w,43-y,3.04)
        for j in range(2):
            n=round(w/4.2)+j
            for k in range(n):
                box(1 if (i+j)%4!=0 else 0,sign*(left+w*(k+.5)/n),y-.47-rng.random()*.14,z+.08+j*1.26,w/n-.065,1,1.19)
        box(2,x,y-.78,z+2.57,w+.06,.9,.32)
        box(3,x,y-.82,z+2.63,w,.12,.059)
        for j in range(int(w/4)):
            stamp(2,sign*(r-2-j*4),y-.82,z+1.31,.41,.79)
prism(2,[(-5,48),(5,48),(0,55)],24,6)
prism(3,[(-2.2,49),(2.2,49),(0,52.5)],23.8,.3)
commit('Pyramid')
# Monumental paired pylons and layered feather relief.
for sign in [-1,1]:
    x=sign*12.4
    box(0,x,-2.3,0,8,14,23,6.4)
    for z,r,h in [(0,8.5,1),(1,8,.26),(18,7.9,.54),(21.2,8,1.5),(22.95,8.7,.6)]:
        box(2,x,-2.8,z,r,10,h)
    for k in [-1,1]:
        box(2,x+k*2.65,-2.62,1.2,.22,.48,17)
    for i in range(7):
        z=2.65+i*2.27
        stamp(2,x,-2.54,z,1.45,1.05)
        stamp(0,x,-2.63,z,1.07,.83)
        stamp(3,x,-2.72,z,.18,.62)
    for j in range(18):
        a=sign*(4+j*1.23)
        b=a+sign*1.12
        h=20.1+.35*j
        prism(2,[(a,h-3.6-.18*j),(b,h-3.15-.18*j),(b+sign*4,h),(a+sign*4,h-.07)],-3.1,.74)
        prism(3,[(a+sign*3.6,h-.39),(b+sign*3.6,h-.25),(b+sign*4,h),(a+sign*4,h-.07)],-3.21,.14)
box(0,0,-1.7,16.6,19,14,4)
box(2,0,-2,19.6,19.5,4,.66)
ring(2,19,2.95,.63,-3.5)
ring(4,19,2.58,.12,-3.62)
prism(3,[(2.38*cos(i*tau/48),19+2.38*sin(i*tau/48)) for i in range(48)],-3.63,.5)
commit('Horizon',.035)
# Astronomical dial rotates around its centre. The luminous surface is a runtime shader.
for m,r,w in [(2,7.58,.61),(3,7.44,.1),(0,8.22,.75),(2,8.93,.13),(4,9.12,.053)]:
    ring(m,0,r,w,0)
for i in range(80):
    a=tau*i/80
    stamp(3 if i%5==0 else 2,8.56*cos(a),-.15,8.56*sin(a),.19 if i%5 else .35,.19 if i%5 else .35)
commit('Dial')
# Paired processional markers along both sides of the page.
box(0,0,-1,0,2.4,2,1.3)
box(1,0,-.77,1.29,1.68,1.56,8,1)
for z,r,h in [(0,2.5,.24),(1,2.5,.42),(1.6,1.74,.18),(8.8,1.32,.19),(9.2,1.4,.18)]:
    box(2,0,-r/2,z,r,r,h)
box(2,0,-.58,9.38,1.14,1.15,1.52,.035)
for sign in [-1,1]:
    for i in range(5):
        stamp(3,0,-.91 if sign<0 else .82,2.62+1.27*i,.27,.47)
commit('Obelisk',.027).location=(19,-15,0)
scene.objects['Dial'].location=(0,-4,6.4)
scene.render.engine='BLENDER_EEVEE_NEXT' if bpy.app.version<(5,0,0) else 'CYCLES'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Lunation.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'Lunation.glb'),export_format='GLB',export_apply=True,export_yup=True)
def inspect():
    objs=[o for o in scene.objects if o.type=='MESH']
    assert sorted(o.name for o in objs)==['Dial','Horizon','Obelisk','Pyramid']
    for o in objs:
        assert o.data.uv_layers and all(math.isfinite(x) for vert in o.data.vertices for x in vert.co)
        if o.name in ('Pyramid','Horizon'):
            for face in o.data.polygons:
                pts=[o.data.vertices[i].co for i in face.vertices]
                assert min(p.z for p in pts)>6 or min(p.x for p in pts)>6 or max(p.x for p in pts)<-6
    return {o.name:[round(t,3) for t in o.dimensions] for o in objs}
before=inspect()
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
bpy.ops.import_scene.gltf(filepath=str(out/'Lunation.glb'))
after=inspect()
assert all(abs(a-b)<.15 for n in before for a,b in zip(before[n],after[n]))
(out/'inspection.json').write_text(json.dumps(dict(source=before,reimport=after),indent=2)+'\n')
print('LUNATION OK',after)
