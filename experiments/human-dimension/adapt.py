"""Blender 5.2. Keep the original scene and a selection export before any edits."""
import bpy,sys,json,shutil,hashlib
from pathlib import Path
import numpy as np
from mathutils import Matrix
from io_scene_gltf2.io.exp import meshopt
meshopt.EXP_FILTER_BITS=24
root=Path(__file__).parent
art=Path(sys.argv[sys.argv.index('--')+1]).resolve()
work=root/'work'
raw=work/'faithful'
edited=work/'adapted'
for d in [raw,edited]:d.mkdir(exist_ok=True,parents=True)
projects=json.loads((work/'projects.json').read_text(encoding='utf8'))
bpy.context.preferences.filepaths.save_version=0
def pick(k,o):
    n=o.name
    if k=='Passo':return n in ['Farnia','Maple','Birch','Abete','Cipresso']
    if k=='Villages':return n.split('.')[0] in 'Fiori Stella Sole Rosa Pineta Alba Torre Cappella lamp bench planter hortus'.split()
    if k=='Tunnels':return n.startswith('01 ') and 'Survey' not in n and 'signs' not in n
    if k=='Viaducts':return n.startswith('03 ') and not any(a in n for a in ('reference','plaque'))
    if k=='Lago':return n=='Torre 001' or (n.startswith(('Sponda','Borgo')) and n[-3:] in ('000','001','002','003','004','005'))
    if k=='Stradali':return o.users_collection[0].name.startswith('01 ')
    if k=='Segnali':return o.users_collection[0].name in ('Lamina / chevron','Lamina / tunnel','Sostegno / single galvanized post')
    if k=='Ivy':return n.startswith(('Passo • Naso','Naso /'))
    if k=='Osservatorio':return 'Insegna' not in n
    if k=='Sottobosco':return 'toothed' not in n
    return True
def read(seq,prop,size,dtype=np.float32):
    x=np.empty(len(seq)*size,dtype)
    seq.foreach_get(prop,x)
    return x.reshape(len(seq),size)
def survey(o,tunnel):
    m=o.data
    p=read(m.vertices,'co',3)
    # Source guide quads have spans 8.68 m or paired half-widths of 4.351 m.
    q=p[np.array([list(f.vertices) for f in m.polygons])]
    q=q[np.linalg.norm(q[:,0]-q[:,1],axis=1)>4]
    if tunnel:
        l,r=q[::2,0],q[1::2,1]
        l=np.vstack([l,q[-2,3]]);r=np.vstack([r,q[-1,2]])
    else:
        l=np.vstack([q[:,0],q[-1,3]]);r=np.vstack([q[:,1],q[-1,2]])
    assert len(l)==(99 if tunnel else 117),len(l)
    return (l+r)*.5,(r-l)/(8.702 if tunnel else 8.68)
def unwrap(mesh,guide,tunnel):
    c,across=guide
    p=read(mesh.vertices,'co',3)
    for start in range(0,len(p),2048):
        a=p[start:start+2048]
        dist=a[:,None,:2]-c[None,:,:2]
        j=np.square(dist).sum(axis=2).argmin(axis=1)
        tangent=np.column_stack([-across[j,1],across[j,0]])
        offset=(dist[np.arange(len(a)),j]*tangent).sum(axis=1)
        d=np.clip(j+offset*.5,0,len(c)-1.00001)
        i=d.astype(int);u=(d-i)[:,None]
        basis=across[i]*(1-u)+across[i+1]*u
        v=a-(c[i]*(1-u)+c[i+1]*u)
        x=(v[:,:2]*basis[:,:2]).sum(axis=1)
        h=v[:,2]-x*basis[:,2]
        a[:]=np.column_stack((x,d*2-(10 if tunnel else 24),h))
    mesh.vertices.foreach_set('co',p.ravel())
    mesh.update()
def finish(name,rough=.82):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.use_backface_culling=False
    m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=rough
    return m
def texture(m,image,clip=False):
    nodes=m.node_tree.nodes; tex=nodes.new('ShaderNodeTexImage');tex.image=image
    bs=nodes.get('Principled BSDF')
    m.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
    if clip:
        m.node_tree.links.new(tex.outputs[1],bs.inputs['Alpha'])
        m.alpha_threshold=.36
def paint(mesh,base,stone=False):
    # Carry colour across per-corner material boundaries without one draw per finish.
    colors=np.array([tuple(m.diffuse_color) for m in mesh.materials] or [(.29,.266,.23,1)],np.float32)
    colors[:,3]=1
    idx=read(mesh.polygons,'material_index',1,np.int32).ravel()
    lengths=read(mesh.polygons,'loop_total',1,np.int32).ravel()
    c=colors[np.repeat(idx,lengths)].copy()
    if stone:c[:,:3]*=.92
    for a in list(mesh.color_attributes):mesh.color_attributes.remove(a)
    mesh.materials.clear();mesh.materials.append(base)
    col=mesh.color_attributes.new(name='Finish',domain='CORNER',type='FLOAT_COLOR')
    col.data.foreach_set('color',c.ravel())
    mesh.color_attributes.active_color=col
    mesh.color_attributes.render_color_index=0
def village(m,base):
    attr=m.attributes
    origins=read(attr['_origin'].data,'vector',3)
    tiles=read(attr['_tile'].data,'value',1,np.int32).ravel()
    # Redirect text, plaques and flags to neutral local tile artwork.
    for t in [*range(24,42),44,45,56]:
        origins[tiles==t]=[(t%8*384+4)/3072,((7-t//8)*384+4)/3072,0]
    idx=read(m.loops,'vertex_index',1,np.int32).ravel()
    layer=m.uv_layers.new(name='AtlasOrigin',do_init=False)
    layer.data.foreach_set('uv',origins[idx,:2].copy().ravel())
    m.materials.clear();m.materials.append(base)
    m.color_attributes.active_color=m.color_attributes['_tint']
    m.color_attributes.render_color_index=m.color_attributes.find('_tint')
def civil(m,tunnel):
    # Preserve both original UV layers. Carry per-loop atlas offsets and finish type separately.
    parts=[]
    for mat in m.materials:
        group=next((n for n in mat.node_tree.nodes if n.type=='GROUP'),None)
        xy=list(group.inputs['Cell' if tunnel else 'Offset'].default_value)[:2] if group else [-1.,0.]
        lit=mat.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value
        parts.append(xy+[mat.metallic,mat.roughness if not lit else -1.])
    idx=read(m.polygons,'material_index',1,np.int32).ravel()
    loops=read(m.polygons,'loop_total',1,np.int32).ravel()
    values=np.asarray(parts,np.float32)[np.repeat(idx,loops)]
    for i,name in enumerate(('Atlas','FinishParams')):
        layer=m.uv_layers.new(name=name,do_init=False)
        layer.data.foreach_set('uv',values[:,i*2:i*2+2].copy().ravel())
    m.uv_layers.active_index=0
def civil_map(k):
    im=next(i for i in bpy.data.images if i.packed_file)
    n=im.size[0]
    px=np.empty((n,n,4),np.float32)
    im.pixels.foreach_get(px.ravel())
    px[:n//(4 if k=='Tunnels' else 2)]=[.5,.5,.5,1]
    tex=bpy.data.images.new(k+' detail',width=n,height=n,alpha=False,is_data=True)
    tex.pixels.foreach_set(px.ravel())
    tex.filepath_raw=str(work/(k+'.png'));tex.file_format='PNG';tex.save()
def clean_atlas():
    im=next(i for i in bpy.data.images if i.packed_file)
    px=np.empty(3072*3072*4,np.float32)
    im.pixels.foreach_get(px)
    data=px.reshape(3072,3072,4)
    for t in [*range(24,42),44,45,56]:
        x=t%8*384;y=(7-t//8)*384
        tile=data[y:y+384,x:x+384]
        tile[:]=(.68,.5,.23,1)
        tile[10:-10,10:-10]=(.025,.083,.079,1) if t%2 else (.21,.055,.035,1)
        tile[180:204,48:-48]=(.86,.67,.37,1)
    im.pixels.foreach_set(px)
    im.filepath_raw=str(work/'town.png');im.file_format='PNG';im.save()
    return bpy.data.images.load(str(work/'town.png'))
def export(path,k,opt):
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_cameras=False,
        export_lights=False,export_animations=k=='Osservatorio',export_animation_mode='ACTIONS',
        export_meshopt_compression_enable=opt,export_vertex_color='ACTIVE',export_all_vertex_colors=False,
        export_image_format='AUTO',export_attributes=False)
kits='Passo Villages Tunnels Viaducts Falesia Pietra Ivy Sottobosco Argine Stradali Lago Osservatorio Segnali'.split()
for k in kits:
    if len(sys.argv)>sys.argv.index('--')+2 and k not in sys.argv[sys.argv.index('--')+2:]:continue
    print('ADAPT',k,flush=True)
    file=art/(k+'.blend')
    assert hashlib.sha256(file.read_bytes()).hexdigest()==projects[k]['sha256']
    copy=raw/file.name
    if not copy.exists():shutil.copyfile(file,copy)
    assert copy.read_bytes()==file.read_bytes()
    bpy.ops.wm.open_mainfile(filepath=str(copy),load_ui=False,use_scripts=False)
    for coll in bpy.data.collections:coll.hide_viewport=False
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')
    objects=[o for o in bpy.context.scene.objects if o.type in ('MESH','EMPTY') and pick(k,o)]
    for o in objects:
        o.hide_viewport=False;o.hide_select=False;o.hide_set(False);o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    if not (raw/(k+'.glb')).exists() or k=='Villages':export(raw/(k+'.glb'),k,False)
    if k in ('Tunnels','Viaducts'):
        tunnel=k=='Tunnels'
        civil_map(k)
        guide=survey(next(o for o in bpy.context.scene.objects if o.name.startswith('01 ' if tunnel else '03 ') and ('Survey surface' in o.name or 'alignment reference' in o.name)),tunnel)
    base=finish(k+' finish')
    if k=='Villages':texture(base,clean_atlas())
    if k=='Passo':
        leaf=finish('Crown');texture(leaf,bpy.data.images['botany.webp'],True)
    names={}
    for i,o in enumerate(objects):
        names[o.name]=o.name
        if o.type!='MESH':continue
        o.data=o.data.copy()
        m=o.data
        if k not in ['Lago','Osservatorio','Stradali']:o.location=(0,0,0)
        if k=='Passo':
            m.materials[2]=leaf
            m.attributes.remove(m.attributes['habitat'])
        elif k=='Villages':village(m,base)
        elif k=='Osservatorio':continue
        else:
            if k in ('Tunnels','Viaducts'):
                civil(m,tunnel)
                unwrap(m,guide,tunnel)
            if k=='Segnali':
                if o.name.startswith('Post'):o.scale.z=1.83
                o.location.z=1.62
            for attr in list(m.attributes):
                if attr.data_type in ('FLOAT_COLOR','BYTE_COLOR'): m.attributes.remove(attr)
            paint(m,base,k in ('Falesia','Pietra'))
        if k in ('Viaducts','Tunnels','Ivy','Stradali','Lago'):o.name=k+str(i)
        elif k not in ['Passo','Villages']:o.name=k+str(i)
        names[list(names)[-1]]=o.name
    for ob in list(bpy.data.objects):
        if ob not in objects:bpy.data.objects.remove(ob,do_unlink=True)
    (edited/(k+'.json')).write_text(json.dumps(names,ensure_ascii=False),encoding='utf8')
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(edited/(k+'.blend')),compress=True)
    export(edited/(k+'.glb'),k,True)
    print('BUILT',k,len(objects),flush=True)
