"""Run with Blender in background mode. Output stays beside the generator."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from world import *
from props import *

# Reserve the corridor with Blender-only editing guides, no runtime portal mesh.
reserves={}
for name,t in [('Tail',.57),('Folio',.21)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    obj=bpy.data.objects.new('Reserve '+name,None)
    obj.empty_display_type='CUBE';obj.empty_display_size=1
    obj.location=(x,y,z+5.5);obj.scale=(11,5.4,5.4);obj.rotation_euler.z=a
    obj.hide_render=True
    collection('08 Reserve guides').objects.link(obj)
    reserves[name]=[x,y,z,a]

views={'Overview':[(344,-631,423),(-72,12,0)],'Layout':[(-75,0,1100),(-75,0,0)],
       'Abbey':[(66,-454,99),(-101,7,17)],'Junction':[(78,-283,84),(158,-148,4)],
       'Crossing':[(110,-137,60),(-34,29,6)]}
for label,name,t in [('Fork','Tail',.935),('Truss','Skyline',.222),('Bridge','Skyline',.49),('Merge','Underlay',.932),('Arcade','Viaduct',.21)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    q=at(min(L,L*t+39))
    views[label]=[(x,y,z+3.7),(q[0],q[1],q[2]+4)]
for label,(eye,target) in views.items():
    cam=bpy.data.objects.new(label,bpy.data.cameras.new(label))
    collection('09 Views and lights').objects.link(cam)
    cam.location=eye;cam.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.clip_end=3200;cam.data.lens=25 if label=='Overview' else 20
    if label=='Layout':cam.data.type='ORTHO';cam.data.ortho_scale=1460
    if label=='Overview':scene.camera=cam
scene.world=bpy.data.worlds.new('Sketchbook')
scene.world.color=(.92,.89,.80)
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.92,.89,.80,1)
for name,loc,strength,color in [('Dawn key',(240,-310,410),1.7,(1,.93,.83)),('Cool fill',(-210,160,150),.45,(.72,.8,1))]:
    sun=bpy.data.objects.new(name,bpy.data.lights.new(name,'SUN'))
    sun.location=loc;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=strength;sun.data.color=color;sun.data.angle=.16
    collection('09 Views and lights').objects.link(sun)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_distance=790
        space.region_3d.view_location=(-80,0,0)
        space.clip_end=4000
        space.shading.color_type='MATERIAL'
scene.view_settings.view_transform='Standard'
scene.render.engine='CYCLES'
scene.view_settings.exposure=-.63
scene.cycles.samples=4
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Unfinished.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'Unfinished.glb'),export_format='GLB',export_cameras=False,export_lights=False)
manifest=dict(nodes=NODES,views=views,reserves=reserves,edges={})
for name,(L,at) in routes.items():
    a,b,_,_,_,_,bridges=EDGES[name]
    manifest['edges'][name]=dict(start=a,end=b,drafts=bridges,length=L,points=data[name])
(root/'layout.json').write_text(json.dumps(manifest))
