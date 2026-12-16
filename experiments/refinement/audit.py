"""Read-only native and glTF audit. Run in background Blender."""
import bpy, json, hashlib, struct
from pathlib import Path
out=Path(__file__).resolve().parent
exp=out.parent
scenes={'living-wilds':('living-wilds/blender/Wilds','living-wilds/exports/Wilds'),
'celestial-divide':('celestial-divide/Celestial',)*2,
'unfinished-world':('unfinished-world/Unfinished',)*2,
'lost-ages':('../lost-ages/LostAges',)*2,
'glitched-reality':('glitched-reality/Glitched',)*2}

def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
summary={}
for key,(b,g) in scenes.items():
    blend=(exp/'environments'/(b+'.blend')).resolve()
    glb=(exp/'environments'/(g+'.glb')).resolve()
    bpy.ops.wm.open_mainfile(filepath=str(blend),use_scripts=False)
    s=bpy.context.scene
    meshes=[o for o in s.objects if o.type=='MESH']
    native=dict(path=str(blend.relative_to(exp)),sha256=sha(blend),objects=len(meshes),unique_meshes=len({o.data for o in meshes}),
                triangles=sum(len(o.data.loops)-2*len(o.data.polygons) for o in meshes),
                uv_objects=sum(bool(o.data.uv_layers) for o in meshes),collections=len(bpy.data.collections),
                lights=[(o.name,o.data.type,o.data.energy) for o in s.objects if o.type=='LIGHT'],
                cameras=sum(o.type=='CAMERA' for o in s.objects),engine=s.render.engine,
                world=[n.type for n in s.world.node_tree.nodes] if s.world and s.world.node_tree else [],
                actions=[a.name for a in bpy.data.actions],animated=[o.name for o in s.objects if o.animation_data],
                images=[dict(name=i.name,packed=bool(i.packed_file),size=list(i.size),space=i.colorspace_settings.name,source=i.source,missing=i.source=='FILE' and not i.packed_file and not Path(bpy.path.abspath(i.filepath)).exists()) for i in bpy.data.images if i.type!='RENDER_RESULT'],
                materials={m.name:[n.type for n in m.node_tree.nodes] if m.node_tree else [] for m in bpy.data.materials if m.users})
    with glb.open('rb') as f:
        magic,ver,total,length,typ=struct.unpack('<4s4I',f.read(20))
        assert magic==b'glTF' and ver==2 and total==glb.stat().st_size
        j=json.loads(f.read(length))
    parts=[p for node in j['nodes'] if 'mesh' in node for p in j['meshes'][node['mesh']]['primitives']]
    runtime=dict(path=str(glb.relative_to(exp)),sha256=sha(glb),bytes=total,
         triangles=sum(j['accessors'][p['indices']]['count']//3 for p in parts if 'indices' in p),
         meshes=len(j['meshes']),primitives=len(parts),uv_primitives=sum('TEXCOORD_0' in p['attributes'] for p in parts),
         materials=len(j.get('materials',[])),images=len(j.get('images',[])),animations=len(j.get('animations',[])),
         extensions=j.get('extensionsUsed',[]),maps={k:sum(k in m or k in m.get('pbrMetallicRoughness',{}) for m in j['materials']) for k in ('baseColorTexture','normalTexture','metallicRoughnessTexture','occlusionTexture','emissiveTexture')})
    summary[key]=dict(native=native,glb=runtime)
    print(key,len(meshes),native['triangles'],runtime['triangles'])
(out/'inventory.json').write_text(json.dumps(summary,indent=2))
