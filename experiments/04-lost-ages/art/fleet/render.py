import bpy,sys,math,json
from mathutils import Vector
from pathlib import Path
root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
studio=Path(bpy.utils.system_resource('DATAFILES'))/'studiolights/world/studio.exr'
for view in ['hero','side','front','rear']:
 for spec in json.loads((Path(__file__).parent/'design.json').read_text()):
    name=spec['id']
    if len(sys.argv)>sys.argv.index('--')+2 and name not in sys.argv[sys.argv.index('--')+2:]:continue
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
    nodes.get('Background').inputs['Strength'].default_value=.32
    bpy.ops.mesh.primitive_plane_add(size=110,location=(0,0,-.005))
    floor=bpy.data.materials.new('Floor');floor.diffuse_color=(.091,.101,.115,1)
    bpy.context.object.data.materials.append(floor)
    # Swept backdrop without an artificial horizon in the hero view.
    if view=='hero':
        verts=[]
        for i in range(33):
            a=i*math.pi/64
            d=5.0+4*math.sin(a)
            for side in (-18,18):
                verts.append((side-d,-side-d,4*(1-math.cos(a))-.006))
        verts.extend([(side-9,-side-9,28) for side in (-18,18)])
        geo=bpy.data.meshes.new('Sweep')
        geo.from_pydata(verts,[],[(k,k+1,k+3,k+2) for k in range(0,len(verts)-2,2)])
        for f in geo.polygons:f.use_smooth=True
        geo.materials.append(floor)
        o=bpy.data.objects.new('Sweep',geo)
        scene.collection.objects.link(o)
    def aim(o,at):
        o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
    for loc,w,h,power in [((4,2,7),6,3,1100),((-4,0,4.5),6,1.2,860),((1,-4,5),4,1.5,950),((0,6,3),4,2,400)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power*.75
        o.data.shape='RECTANGLE';o.data.size=w;o.data.size_y=h;aim(o,(0,0,1))
    high=spec['height'];truck=name=='rift'
    bpy.ops.object.camera_add();camera=bpy.context.object;scene.camera=camera
    if view=='hero':
        camera.data.lens=50 if truck else 54
        camera.location=(7.95,8.63,4.22) if truck else (6.38,7.28,2.91 if name=='kestrel' else 2.47)
        aim(camera,(0,0,high*.46))
    else:
        camera.data.type='ORTHO'
        camera.data.ortho_scale=max(high*2.27,spec['length']*1.22 if view=='side' else spec['track']*1.85+spec['tyre'])
        camera.location=(*{'side':(-9,0),'front':(0,9),'rear':(0,-9)}[view],high*.5+.68)
        aim(camera,(0,0,high*.5))
    scene.render.filepath=str(root/(name+'-'+view+'.jpg'))
    bpy.ops.render.render(write_still=True)
