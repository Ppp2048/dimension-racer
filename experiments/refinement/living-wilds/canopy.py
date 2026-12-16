from pathlib import Path
import bpy,random,math
from mathutils import Vector

def grow(scene):
    m=bpy.data.materials.new('Foliage • 512 cutout')
    m.use_nodes=True
    tree=m.node_tree
    bs=tree.nodes['Principled BSDF']
    n=tree.nodes.new('ShaderNodeTexImage')
    n.image=bpy.data.images.load(str(Path(__file__).resolve().parent/'textures/leaf.png'))
    n.location=(-550,140)
    tree.links.new(n.outputs['Color'],bs.inputs['Base Color'])
    tree.links.new(n.outputs['Alpha'],bs.inputs['Alpha'])
    m.surface_render_method='DITHERED'
    m.use_backface_culling=False
    rng=random.Random(108)
    R=rng.uniform
    group=bpy.data.collections['11 • Pilot vegetation and masonry']
    tiles={}
    def card(center,angle,h,size):
        x,y,z=center
        key=(int((x+800)//160),int((y+800)//160))
        pts=tiles.setdefault(key,[])
        u=Vector((math.cos(angle),math.sin(angle),0))
        v=Vector((-u.y,u.x,h)).normalized()
        pts.extend([center+size*(a*u+b*v) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    for obj in list(scene.objects):
        if obj.type!='MESH':continue
        hero=obj.name=='World fig' or obj.name.startswith('Elder ')
        if not hero and not obj.name.startswith(('Stand ','Temple verge','Fig verge','River scrub','Hanging gardens','Temple apron','Fern verge','Canopy •','Root vault')):continue
        mesh=obj.data
        mats=[s.name for s in mesh.materials]
        for f in mesh.polygons:
            if not mats[f.material_index].startswith(('Canopy','Moss','Fern tips')):continue
            pos=obj.matrix_world@f.center
            if pos.z< -14 or abs(pos.x)>481 or abs(pos.y)>490:continue
            if hero:
                if len(f.vertices)!=4:continue
                for i in range(3):
                    center=pos+Vector((R(-5,5),R(-5,5),R(-4,4)))
                    card(center,R(0,6.28),R(.4,4),R(4,9))
            elif obj.name.startswith('Stand'):
                if pos.z>10 and rng.random()<.14:
                    card(pos,R(0,6.28),R(.4,2.6),R(3.6,6.1))
            elif rng.random()<.22:
                radius=R(.95,2.65) if 'verge' not in obj.name else .63
                card(pos+Vector((0,0,radius*.48)),R(0,6.28),R(.5,3.1),radius)
    for key,pts in tiles.items():
        mesh=bpy.data.meshes.new('Leaf cluster %d %d'%key)
        mesh.from_pydata(pts,[],[(i,i+1,i+2,i+3) for i in range(0,len(pts),4)])
        mesh.materials.append(m)
        uv=mesh.uv_layers.new()
        uv.data.foreach_set('uv',[0.,0.,1.,0.,1.,1.,0.,1.]*(len(pts)//4))
        ob=bpy.data.objects.new(mesh.name,mesh)
        group.objects.link(ob)
