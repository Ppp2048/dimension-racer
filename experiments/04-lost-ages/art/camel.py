"""One-humped dune walker, in unscaled metres. Bake a continuous hide for GPU skinning.
Run blender -b --python-exit-code 1 -P art/camel.py. The gait runs in game space.
"""
from pathlib import Path
from math import exp, sin, cos, pi
from mathutils import Vector, noise
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
objects=[]
def mass(center,radius,axis=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=center)
    obj=bpy.context.object
    obj.scale=radius
    if axis is not None:
        obj.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    objects.append(obj)
def muscle(nodes):
    for a,b in zip(nodes,nodes[1:]):
        x,y=Vector(a[:3]),Vector(b[:3])
        r=(a[3]+b[3])*.5
        mass((x+y)*.5,(r,r,(x-y).length*.55+r*.61),y-x)
    for v in nodes:mass(v[:3],(v[3],)*3)
# Rump, ribcage, tucked flank, brisket, withers and tapering fat pad.
for x,h,w,d,r in [(-.56,1.45,.37,.324,.354),(-.14,1.394,.62,.37,.374),
    (.24,1.428,.48,.36,.424),(.537,1.42,.319,.285,.397),
    (-.174,1.703,.54,.29,.213),(-.143,1.838,.375,.245,.238),
    (-.09,1.95,.233,.19,.194)]:
    mass((x,0,h),(w,d,r))
muscle([(.54,0,1.419,.247),(.806,0,1.41,.183),(1.013,0,1.506,.158),
        (1.137,0,1.672,.136),(1.182,0,1.912,.123),(1.19,0,2.063,.111)])
mass((1.282,0,2.107),(.184,.118,.135))
mass((1.422,0,2.116),(.144,.09,.075))
mass((1.524,0,2.074),(.099,.083,.068))
mass((1.409,0,2.01),(.175,.073,.044))
for sign in [-1,1]:
    muscle([(1.2,sign*.064,2.17,.038),(1.14,sign*.098,2.257,.033),(1.125,sign*.102,2.278,.019)])
    mass((1.34,sign*.094,2.16),(.067,.033,.024))
    z=sign*.193
    # Front carpus, fetlock; hind stifle and prominent backward hock.
    muscle([(.529,z,1.54,.144),(.45,z,1.117,.116),(.526,z,.765,.067),
        (.555,z,.573,.07),(.546,z,.353,.043),(.527,z,.152,.051),(.59,z,.078,.048)])
    muscle([(-.614,z,1.54,.175),(-.548,z,1.225,.157),(-.46,z,1.053,.108),
        (-.697,z,.733,.075),(-.76,z,.636,.065),(-.71,z,.48,.044),
        (-.628,z,.158,.046),(-.565,z,.081,.049)])
    for x in [.589,-.565]:
        mass((x,z,.061),(.118,.077,.055))
        for toe in [-1,1]:
            mass((x+.077,z+toe*.036,.047),(.074,.038,.041))
muscle([(-.81,0,1.583,.051),(-.933,0,1.361,.031),(-.952,.036,1.143,.026),
        (-1.007,.043,.99,.043),(-1.05,.06,.88,.027)])
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=objects[0]
bpy.ops.object.join()
hide=bpy.context.object
hide.name='Walker'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
hide.data.remesh_voxel_size=.011
bpy.ops.object.voxel_remesh()
for typ,props in [('SMOOTH',dict(iterations=12,factor=.68)),('DECIMATE',dict(ratio=.156))]:
    mod=hide.modifiers.new(typ,typ)
    for key,value in props.items():setattr(mod,key,value)
    bpy.ops.object.modifier_apply(modifier=mod.name)
layer=hide.data.color_attributes.new(name='Pelt',type='FLOAT_COLOR',domain='POINT')
hide.data.color_attributes.active_color=layer
for v in hide.data.vertices:
    x,y,h=v.co
    n=noise.noise(v.co*7)+.61*noise.noise(v.co*24)+.41*noise.noise(v.co*87)
    mane=exp(-((h-1.96)/.224)**2)*(.04<x<1.25 or x<-.09)
    v.co+=v.normal*(.002+.007*mane)*n
    shade=(.77+.29*n+.19*v.normal.z)*(1-.36*mane)
    shade*=.48 if (h<.093 or (h<1.09 and x<-.92) or (x>1.54 and h<2.07)) else 1
    layer.data[v.index].color=(.317*shade,.151*shade,.061*shade,1)
for poly in hide.data.polygons:poly.use_smooth=True
# Dark eyelids, nostrils and divided muzzle. Preserve them through the voxel pass.
bpy.ops.object.select_all(action='DESELECT')
for sign in [-1,1]:
    mass((1.344,sign*.112,2.137),(.027,.016,.019))
    mass((1.566,sign*.065,2.097),(.025,.012,.01))
    mass((1.505,sign*.066,2.032),(.092,.008,.006))
    mass((1.149,sign*.114,2.25),(.026,.009,.033))
bpy.context.view_layer.objects.active=objects[-1]
for o in objects[-8:]:o.select_set(True)
bpy.ops.object.join()
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.context.object.name='Eyes'
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).resolve().parents[1]/'public/walker.glb'),
    export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_animations=False)
