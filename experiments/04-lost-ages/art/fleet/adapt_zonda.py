"""Adapt Govind B Raj's Pagani Zonda R, CC BY 4.0, for the Dimension SP rig.
blender --background --disable-autoexec -P adapt_zonda.py -- downloaded.glb cockpit-donor.blend destination
The donor is built by build.py. Keep the author's source file unchanged.
"""
from pathlib import Path
import bpy,bmesh,sys,numpy as np,json
from mathutils import Matrix,Vector
source,donor,out=[Path(x).resolve() for x in sys.argv[sys.argv.index('--')+1:]]
out.mkdir(exist_ok=True,parents=True)
with source.open('rb') as f:
    assert f.read(4)==b'glTF'
    f.seek(12)
    n=int.from_bytes(f.read(4),'little')
    f.seek(20)
    credits=json.loads(f.read(n))['asset']['extras']
assert 'Govind B Raj' in credits['author'] and 'CC-BY-4.0' in credits['license']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
meshes=[o for o in bpy.data.objects if o.type=='MESH']
parents=[o for o in bpy.data.objects if o.type=='EMPTY']
def group(name,p=(0,0,0)):
    g=bpy.data.objects.new(name,None)
    bpy.context.collection.objects.link(g)
    g.location=p;g.empty_display_size=.06
    return g
chassis=group('Chassis')
for k,v in credits.items():chassis[k]=v
chassis['changes']='Dimension SP: separate running gear, corrected pivots and axle registration, scale and axis conversion, materials, simplification and original cockpit.'
wheels={}
for axle,k in [('F',1),('R',-1)]:
    for side,s in [('L',-1),('R',1)]:
        for kind in ('Wheel','Caliper'):
            key=kind+axle+side
            wheels[key]=group(key,(s*.815,k*1.3925,.334))
def shader(key,label,c,m,r,glow=0,alpha=1,coat=0):
    mat=bpy.data.materials[key];mat.name=label
    p=mat.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*c,1)),('Metallic',m),('Roughness',r),('Emission Color',(*c,1)),('Emission Strength',glow),('Coat Weight',coat),('Alpha',alpha)]:
        item=p.inputs[k]
        if k!='Roughness':
            for link in list(item.links):mat.node_tree.links.remove(link)
        item.default_value=v
    if alpha<1:mat.surface_render_method='BLENDED'
    mat.use_backface_culling=False
    return mat
shader('Matt_Carbon_Fiber','Pearl',(.022,.025,.031),.48,.29,coat=.78)
shader('Glossy_Carbon_Fiber','Clear carbon',(.009,.011,.014),.45,.23,coat=.91)
shader('lighting','Head',(.71,.88,1),.21,.18,2)
shader('Tailight','Tail',(1,.013,.002),.14,.21,1.31)
shader('Tire','Tyre',(.017,.018,.019),.01,.59)
glass=shader('Glossy_Black','Glass',(.008,.014,.019),.26,.115,alpha=.53)
shader('Disk','Drilled rotor',(.29,.291,.286),.67,.38)
shader('Brake_Caliper_colour.000','Caliper',(.58,.017,.006),.39,.26)
shader('yellow','Champagne',(.46,.298,.115),.71,.24)
shader('Green','Pinstripe',(.042,.049,.063),.53,.24)
shader('Shiny','Nickel',(.44,.464,.49),.82,.19)
shader('White','Inconel',(.17,.14,.1),.67,.44)
rim=bpy.data.materials['Champagne'].copy()
rim.name='Satin graphite'
rim.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.056,.058,.061,1)
bpy.ops.object.select_all(action='DESELECT')
def simplify(o):
    n=len(o.data.polygons)
    if n<900:return
    # Protect rim circles, the shut lines of the car, and brake perforations.
    ratio=.58 if o.active_material.name in ('Drilled rotor','Satin graphite') else .39 if n>2800 else .62
    dec=o.modifiers.new('LOD','DECIMATE');dec.ratio=ratio
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.modifier_apply(modifier=dec.name)
# The imported axes are opposite to the Blender game rig. Match both axle
# centres and extend only the overhangs to the production R dimensions.
for o in meshes:
    name=o.name
    m=o.matrix_world.copy()
    o.parent=None
    o.matrix_world=Matrix.Identity(4)
    geo=o.data
    geo.transform(m)
    if name.startswith('Hood.002'):o.data.materials[0]=rim
    if 'Wheels_yellow' in name:o.data.materials[0]=rim
    if not any(k in name for k in (' Brake',' Disc',' Disk',' Tires',' Wheels')) or not name.startswith(('Front ','Rear ')):
        geo.transform(Matrix.Diagonal((-.8225,-.806,.797,1))@Matrix.Translation((-.0307,.26945,.007)))
        a=np.empty((len(geo.vertices),3),'f')
        geo.vertices.foreach_get('co',a.ravel())
        a[:,1]+=np.maximum(0,np.abs(a[:,1])-1.78)*np.sign(a[:,1])*.211
        geo.vertices.foreach_set('co',a.ravel())
        o.parent=chassis
        simplify(o)
        continue
    axle='F' if name.startswith('Front') else 'R'
    kind='Caliper' if 'Calipers' in name else 'Wheel'
    sides=[o,o.copy()];sides[1].data=geo.copy()
    bpy.context.collection.objects.link(sides[1])
    for side,s,obj in zip(('L','R'),(-1,1),sides):
        bm=bmesh.new()
        bm.from_mesh(obj.data)
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if (v.co.x-.0307)*s>0],context='VERTS')
        bm.to_mesh(obj.data);bm.free()
        obj.parent=wheels[kind+axle+side]
        a=np.empty((len(obj.data.vertices),3),'f')
        obj.data.vertices.foreach_get('co',a.ravel())
        center=(a.max(0)+a.min(0))*.5
        if kind=='Caliper':
            center[1:]=(-2.003,.4085) if axle=='F' else (1.473,.4134)
        factor=.334/(.39845 if axle=='F' else .41305)
        a[:,0]=(.0307-a[:,0])*.8225-s*.815
        a[:,1]=(center[1]-a[:,1])*factor
        a[:,2]=(a[:,2]-center[2])*factor
        obj.data.vertices.foreach_set('co',a.ravel())
        obj.data.update()
        simplify(obj)
for obj in parents:bpy.data.objects.remove(obj,do_unlink=True)
with bpy.data.libraries.load(str(donor),link=False) as (existing,load):
    load.objects=[s for s in existing.objects if s=='Cockpit' or s.startswith('Cockpit ')]
for obj in load.objects:
    bpy.context.collection.objects.link(obj)
    if obj.name=='Cockpit':
        obj.scale=(.827,1,.9)
        obj.location.y=.128
        obj.location.z=-.022
bpy.context.view_layer.update()
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'zonda.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'zonda.glb'),export_format='GLB',export_yup=True,export_extras=True,export_animations=False,export_lights=False,export_cameras=False,export_copyright='Pagani Zonda R by Govind B Raj, CC BY 4.0, modified for Dimension SP')
