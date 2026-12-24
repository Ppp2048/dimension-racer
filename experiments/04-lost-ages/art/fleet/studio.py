import bpy,sys,math,json
from mathutils import Vector
from pathlib import Path
root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
studio=Path(bpy.utils.system_resource('DATAFILES'))/'studiolights/world/studio.exr'
args=sys.argv[sys.argv.index('--')+2:]
quick='quick' in args
views={'detail':(-2.69,2.30,.62),'hero':(-5.93,7.46,2.89),'chase':(6.24,-7.44,2.61),'left':(-10,0,.63),'right':(10,0,.63),'front':(0,10,.63),'rear':(0,-10,.63),'plan':(0,0,12),'cabin':(1.85,2.05,2.56),'dash':(-.085,-.305,.91)}
for view,at in views.items():
 if quick and 'only' not in args and view not in ('hero','chase','left','cabin'):continue
 if 'only' in args and view not in args:continue
 for spec in sum([json.loads((Path(__file__).parent/f).read_text()) for f in ['collection.json','extra.json']],[]):
    name=spec['id']
    if args and 'all' not in args and name not in args:continue
    bpy.ops.wm.open_mainfile(filepath=str(root/(name+'.blend')))
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=10;scene.cycles.use_denoising=True;scene.cycles.max_bounces=4
    scene.render.resolution_x=1200 if view=='hero' else 840;scene.render.resolution_y=700 if view=='hero' else 480
    scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=96
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
    nodes=scene.world.node_tree.nodes
    tex=nodes.new('ShaderNodeTexEnvironment');tex.image=bpy.data.images.load(str(studio))
    scene.world.node_tree.links.new(tex.outputs[0],nodes.get('Background').inputs['Color'])
    nodes.get('Background').inputs['Strength'].default_value=.55
    bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,-.005))
    floor=bpy.data.materials.new('Floor');floor.diffuse_color=(.34,.355,.37,1)
    bpy.context.object.data.materials.append(floor)
    if view in ('left','right','front','rear','plan','dash'):
        bpy.context.object.hide_render=True
        bg=nodes.new('ShaderNodeBackground')
        bg.inputs[0].default_value=(1.22,1.25,1.28,1)
        mixer=nodes.new('ShaderNodeMixShader')
        link=scene.world.node_tree.links.new
        link(nodes.new('ShaderNodeLightPath').outputs['Is Camera Ray'],mixer.inputs[0])
        link(nodes.get('Background').outputs[0],mixer.inputs[1])
        link(bg.outputs[0],mixer.inputs[2])
        link(mixer.outputs[0],nodes.get('World Output').inputs[0])
    def aim(o,at):
        o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
    for loc,w,h,power in [((4,2,7),6,3,1100),((-4,0,4.5),6,1.2,860),((1,-4,5),4,1.5,950),((0,6,3),4,2,400)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power*.51
        o.data.shape='RECTANGLE';o.data.size=w;o.data.size_y=h;aim(o,(0,0,1))
    for o in scene.objects:
        if o.type=='MESH' and o.parent:o.hide_render=view in ['cabin','dash'] and o.parent.name!='Cockpit'
    bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam
    H=spec['height'];L=spec['length']
    cam.location=at;cam.data.type='PERSP';cam.data.lens=61
    aim(cam,(0,0,H*.48))
    if view in ('left','right','front','rear','plan'):
        cam.data.type='ORTHO'
        cam.data.ortho_scale=L*1.15 if view in ('left','right','plan') else 3.0
        aim(cam,(0,0,at[2] if view!='plan' else 0))
        if view=='plan':cam.rotation_euler=(0,0,math.pi/2)
    if view=='hero' and name=='fastback':cam.location.x=5.93;aim(cam,(0,0,.62))
    if view=='detail':
        cam.data.lens=67
        aim(cam,(-spec['track']*.5-.12,spec['base']*.5,spec['wheel']*.55))
    if view=='cabin':cam.data.lens=41;aim(cam,(0,.02,.54))
    if view in ('dash','cabin'):
        # Use the actual cockpit parent. Hybrid is lifted and Zonda moved forward.
        pod=bpy.data.objects['Cockpit'].matrix_world
        if view=='dash':
            cam.location=pod @ Vector((-.26,-spec["seat"]-.12,.929 if name!='fastback' else .983))
            cam.data.lens=15
            aim(cam,pod @ Vector((-.158,-spec['dash'],.59 if name!='fastback' else .65)))
        else:
            cam.location=pod @ Vector((1.85,2.33-spec['seat'],2.39))
            aim(cam,pod @ Vector((0,-spec['seat']+.12,.62)))
    w=800 if quick else 2304 if view in ['hero','chase','cabin','dash','detail'] else 1536
    scene.cycles.samples=3 if quick else 11 if w>=2000 else 7
    scene.render.resolution_x=w;scene.render.resolution_y=9*w//16
    scene.render.filepath=str(root/(name+'-'+view+'.jpg'))
    bpy.ops.render.render(write_still=True)
