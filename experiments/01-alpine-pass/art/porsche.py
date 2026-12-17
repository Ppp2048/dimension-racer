"""Adapt the user-supplied 911 for WebGL. See Porsche-Credits.txt.
blender -b --factory-startup --disable-autoexec art/Porsche_911_Turbo_S_2026.blend --python-exit-code 1 -P art/porsche.py
"""
from pathlib import Path
from mathutils import Vector, Matrix
import bpy
root=Path(__file__).resolve().parent.parent
scene=bpy.context.scene
pivot=Vector((0,1.225,0))
turn=Matrix.Rotation(3.141592653589793,4,"Z")
axles={'Wheel'+o.name[-2:]:o.matrix_world.translation.copy() for o in scene.objects if o.name.startswith('Roll X')}
assert len(axles)==4
batches={}
# Consolidate the studio's Cycles node networks into real-time finishes.
finishes={
 'Pearl':((.32,.354,.39),.78,.19),
 'Tyre':((.018,.019,.022),.03,.69),
 'Dark':((.006,.007,.009),.21,.48),
 'Trim':((.021,.024,.029),.39,.23),
 'Wheel':((.295,.254,.197),.81,.28),
 'Chrome':((.58,.61,.63),.87,.18),
 'Glass':((.032,.058,.071),.49,.093),
 'Lens':((.12,.15,.16),.4,.085),
 'Tail':((.76,.006,.002),.2,.21),
 'Head':((.8,.93,1),.18,.16),
 'Reflector':((.37,.004,.002),.41,.26),
 'Badge':((.55,.53,.46),.67,.25),
}
def classify(name,obj):
    if 'Paint' in name:return 'Pearl'
    if 'P Zero' in name or 'Deep grooves' in name:return 'Tyre'
    if 'Rear LED' in obj or 'Neon optical' in name or 'Lightguide ruby' in obj or 'Deck LED scatter' in obj:return 'Tail'
    if 'Rose prism' in name or 'Ruby' in name or 'reflective lens' in name:return 'Reflector'
    if 'DRL' in name or 'projector' in name:return 'Head'
    if 'Thermal glazing' in name:return 'Glass'
    if 'polycarbonate' in name:return 'Lens'
    if 'Silvered' in name or 'chrome' in name or 'Titanium' in name or 'Straight brush' in name:return 'Chrome'
    if 'Turbo S' in obj or 'PORSCHE' in obj or '911' in obj or 'Crest' in name:return 'Badge'
    if any(v in name for v in ('satin alloy','Brushed bolts','Magnesium','Satin graphite','Cast anthracite','Titanium hat')):return 'Wheel'
    if any(v in name for v in ('piano','gloss','Turbonite','valance','aerofoil','graphite','graphite','Metal aero')):return 'Trim'
    return 'Dark'

for o in list(scene.objects):
    if o.type not in ('MESH','CURVE') or o.hide_render:continue
    coll=o.users_collection[0].name
    if 'Rear optical bridge' in o.name:continue
    if coll.startswith(('Studio','Cabin')):continue
    parent=o.parent
    group='Body'
    while parent:
        if parent.name.startswith('Roll X'):group='Wheel'+parent.name[-2:]
        parent=parent.parent
    m=o.data if o.type=='MESH' else o.to_mesh()
    if not m or not m.polygons:continue
    labels=[classify(mat.name,o.name) if mat else 'Dark' for mat in m.materials] or ['Dark']
    origin=axles.get(group,pivot)
    offset=o.matrix_world.copy()
    offset.translation-=origin
    offset=turn@offset
    flip=offset.to_3x3().determinant()<0
    remap={}
    for poly in m.polygons:
        key=group,labels[poly.material_index]
        verts,faces,smoothing=batches.setdefault(key,([],[],[]))
        table=remap.setdefault(key,{})
        face=[]
        for index in poly.vertices:
            if index not in table:
                table[index]=len(verts)
                verts.append(offset@m.vertices[index].co)
            face.append(table[index])
        faces.append(face[::-1] if flip else face)
        smoothing.append(poly.use_smooth or labels[poly.material_index]=='Pearl')
    if o.type=='CURVE':o.to_mesh_clear()

def new(name,data=None):
    o=bpy.data.objects.new(name,data)
    scene.collection.objects.link(o)
    return o

bpy.ops.object.select_all(action='DESELECT')
parents={group:new(group) for group in [*axles,'Body']}
for name,origin in axles.items():parents[name].location=turn@(origin-pivot)
mats={}
for key,(rgb,metal,rough) in finishes.items():
    mat=bpy.data.materials.new(key)
    mat.use_nodes=True
    p=mat.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if key in ('Tail','Head'):p.inputs['Emission Color'].default_value=(*rgb,1)
    mats[key]=mat
for (group,key),(verts,faces,smooth) in batches.items():
    data=bpy.data.meshes.new(group+'_'+key)
    data.from_pydata(verts,[],faces)
    for poly,sm in zip(data.polygons,smooth):poly.use_smooth=sm
    data.validate()
    data.update()
    data.materials.append(mats[key])
    ob=new(data.name,data)
    ob.parent=parents[group]
    if len(faces)>1200:
        modifier=ob.modifiers.new('Racing mesh','DECIMATE')
        modifier.ratio=.53 if key=='Pearl' else .37 if key in ('Wheel','Glass','Tail') else .235
    ob.select_set(True)
for ob in parents.values():ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/porsche.glb'),export_format='GLB',use_selection=True,
    export_apply=True,export_animations=False,export_yup=True,export_copyright='fewdd / SeKali, CC BY 4.0. Adapted by Morax Hub and Dimension SP. See NOTICES.txt')
