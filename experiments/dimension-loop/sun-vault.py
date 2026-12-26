"""Build one Sun Vault module in metres. Run with Blender --background --factory-startup --python."""
import bpy, bmesh, math
from math import cos, sin, pi
from pathlib import Path
from mathutils import Vector
out=Path(__file__).resolve().parent
targets=[out/('SunVault-v1.'+ext) for ext in ('blend','glb')]
if any(f.exists() for f in targets):
    raise FileExistsError('Choose a new version or an empty working directory.')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
kit=bpy.data.collections.new('Celestial | Sun Vault')
scene.collection.children.link(kit)
parts={}
for name,col in [('Ivory',(.72,.65,.54)),('Gilding',(.84,.46,.14)),('Indigo',(.034,.053,.18)),('Aether',(.22,.79,1.))]:
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*col,1)
    m.metallic=.78 if name=='Gilding' else .22
    m.roughness=.34
    parts[name]=([],[],m)

def shell(slot,loops):
    v,f,_=parts[slot]
    n=len(loops[0])
    start=len(v)
    for j,row in enumerate(loops):
        v.extend(row)
        if j:
            a=start+n*(j-1)
            for i in range(n):
                k=(i+1)%n
                f.append((a+i,a+k,a+k+n,a+i+n))
    f.extend([tuple(range(start+n-1,start-1,-1)),tuple(range(len(v)-n,len(v)))])

def spire(slot,x,y,profile,n=10):
    shell(slot,[[(x+r*cos(t*2*pi/n),y+r*sin(t*2*pi/n),z) for t in range(n)] for z,r in profile])

def bow(slot,x,z,r,w,y,depth,lo=0,hi=pi,n=44):
    bevel=min(w*.24,depth*.24)
    q=[(-w/2+bevel,-depth/2),(w/2-bevel,-depth/2),(w/2,-depth/2+bevel),
       (w/2,depth/2),(-w/2,depth/2),(-w/2,-depth/2+bevel)]
    rings=[]
    for i in range(n+1):
        a=lo+(hi-lo)*i/n
        rings.append([(x+(r+d)*cos(a),y+dy,z+(r+d)*sin(a)) for d,dy in q])
    shell(slot,rings)

# The two suspended piers sit outside the guard. A 13.4 m corridor stays clear.
for side in (-1,1):
    x=side*8.55
    spire('Indigo',x,0,[(-11,.04),(-6,.68),(-4,1.2),(-1,1.55),(1,1.55),(2,1.19),(6,1.13),(7,1.56),(8,1.53),(9,.93),(13,.39)],12)
    for j in range(8):
        a=j*pi/4
        xx,yy=x+1.16*cos(a),1.16*sin(a)
        spire('Ivory',xx,yy,[(1.38,.31),(1.9,.31),(2.08,.21),(6.37,.18),(6.8,.34),(7,.34)],8)
    for z,r in [(-4,1.26),(-1,1.67),(1.34,1.65),(6.96,1.66),(7.84,1.63),(9,1.)]:
        spire('Gilding',x,0,[(z-.15,r*.96),(z,r),(z+.16,r*.98)],12)
    spire('Gilding',x,0,[(11,.68),(12,.52),(16,.024)],8)
    spire('Aether',x,-1.39,[(2.3,.02),(3.2,.18),(5.4,.17),(6.1,.02)],6)
    # Graduated fins read like the feathers of a swept wing.
    for j in range(5):
        xx=side*(9.84+.68*j)
        high=13.7-.97*j
        spire('Ivory',xx,0,[(3+j*.47,.028),(7,.46),(high-1.7,.22),(high,.012)],6)
        spire('Gilding',xx,-.31,[(6,.04),(7,.17),(high,.008)],6)

for slot,r,w,y,d in [('Ivory',8.53,1.04,0,1.33),('Indigo',8.5,.73,-.69,.15),
                      ('Gilding',8.04,.15,-.7,.17),('Gilding',9.04,.21,-.69,.22),
                      ('Aether',8.3,.075,-.78,.07),('Gilding',9.68,.14,.15,.18)]:
    bow(slot,0,6.98,r,w,y,d)
for j in range(1,36):
    a=pi*j/36
    major=j%3==0
    bow('Gilding',0,6.98,8.63,.96 if major else .32,-.82,.12,a-.009,a+.009,1)
    if major:
        spire('Aether',9.65*cos(a),-.08,[(6.56+9.65*sin(a),.017),(6.98+9.65*sin(a),.22),(7.4+9.65*sin(a),.015)],6)
# Pendant astrolabe, layered in front of the meridian.
for r,w in [(2.61,.18),(2.26,.094),(1.36,.18)]:
    bow('Gilding',0,14.76,r,w,-1.12,.18,0,2*pi)
for j in range(8):
    a=pi*j/4
    bow('Indigo',0,14.76,1.72,1.47,-1.15,.18,a-.05,a+.05,1)
spire('Aether',0,-1.23,[(13.06,.02),(14.6,.76),(15.05,.66),(16.46,.023)],8)
for name,(v,f,m) in parts.items():
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(v,[],f)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    uv=mesh.uv_layers.new()
    for face in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(face.normal[i]))
        for i in face.loop_indices:
            p=mesh.vertices[mesh.loops[i].vertex_index].co
            uv.data[i].uv=(p[(axis+1)%3]*.19,p[(axis+2)%3]*.19)
    assert not mesh.validate()
    assert all(abs(p.co.x)>6.7 or p.co.z>6.8 for p in mesh.vertices)
    mesh.materials.append(m)
    kit.objects.link(bpy.data.objects.new('Vault_'+name,mesh))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(targets[0]),compress=True)
bpy.ops.export_scene.gltf(filepath=str(targets[1]),export_format='GLB',export_yup=True,export_animations=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(targets[1]))
assert len(bpy.data.objects)==4
print('Sun Vault imported',[(o.name,len(o.data.polygons)) for o in bpy.data.objects])
