"""Run with Blender in background mode. Living Wilds, deterministic scaffold."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from forest import *

# Reserve the corridor with Blender-only editing guides, no runtime portal mesh.
reserves={}
for name,t in [('Floodplain',.32),('Cloud',.23)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    obj=bpy.data.objects.new('Reserve '+name,None)
    obj.empty_display_type='CUBE';obj.empty_display_size=1
    obj.location=(x,y,z+5.5);obj.scale=(11,5.4,5.4);obj.rotation_euler.z=a
    obj.hide_render=True
    collection('09 Reserve guides').objects.link(obj)
    reserves[name]=[x,y,z,a]

views={'Overview':[(225,-742,624),(-82,-12,0)],'Layout':[(-85,-30,1100),(-85,-30,0)],
       'Sanctuary':[(1,-333,103),(14,21,44)],'Junction':[(202,-210,117),(179,-109,10)],
       'Falls':[(172,-208,48),(234,10,31)],'West':[(-590,-298,327),(-347,-28,0)]}
for label,name,t in [('Fork','Floodplain',.938),('Roots','Temple',.231),('Bridge','Estuary',.24),('Tunnel','Grotto',.26),('Merge','Fern',.858)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    q=at(min(L,L*t+39))
    views[label]=[(x,y,z+3.7),(q[0],q[1],q[2]+4)]
for label,(eye,target) in views.items():
    cam=bpy.data.objects.new(label,bpy.data.cameras.new(label))
    collection('10 Views and lights').objects.link(cam)
    cam.location=eye;cam.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.clip_end=3200;cam.data.lens=25 if label=='Overview' else 20
    if label=='Layout':cam.data.type='ORTHO';cam.data.ortho_scale=1460
    if label=='Overview':scene.camera=cam
scene.world=bpy.data.worlds.new('Humid daylight')
scene.world.color=(.45,.62,.72)
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.45,.62,.72,1)
for name,loc,strength,color in [('Dawn key',(240,-310,410),3.15,(1,.88,.65)),('Cool fill',(-210,160,150),.45,(.72,.8,1))]:
    sun=bpy.data.objects.new(name,bpy.data.lights.new(name,'SUN'))
    sun.location=loc;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=strength;sun.data.color=color;sun.data.angle=.16
    collection('10 Views and lights').objects.link(sun)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_distance=790
        space.region_3d.view_location=(-80,0,0)
        space.clip_end=4000
        space.shading.color_type='MATERIAL'
scene.view_settings.view_transform='Standard'
scene.render.engine='CYCLES'
scene.view_settings.exposure=-.36
scene.cycles.samples=4
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender/Wilds.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'exports/Wilds.glb'),export_format='GLB',export_cameras=False,export_lights=False)
manifest=dict(nodes=NODES,views=views,reserves=reserves,edges={})
for name,(L,at) in routes.items():
    a,b,_,_,_,_,bridges=EDGES[name]
    manifest['edges'][name]=dict(start=a,end=b,timber=bridges,length=L,points=data[name])
(root/'exports/layout.json').write_text(json.dumps(manifest))
