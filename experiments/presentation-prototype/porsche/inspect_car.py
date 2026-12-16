import bpy, json, collections
from pathlib import Path

out = Path(__file__).resolve().parent.parent / "test-results"
out.mkdir(exist_ok=True)
scene = bpy.context.scene
def point(p):
    return [round(x,5) for x in p]
def info(o):
    return [o.name, o.parent.name if o.parent else "-",point(o.matrix_world.translation),point(o.dimensions)]
source = dict(scenes=[s.name for s in bpy.data.scenes],actions=[a.name for a in bpy.data.actions],
              images=[[i.name,list(i.size),bool(i.packed_file)] for i in bpy.data.images],
              unit=scene.unit_settings.scale_length,types=collections.Counter(o.type for o in scene.objects),
              empties=[info(o) for o in scene.objects if o.type=="EMPTY"],
              collections=[(c.name,len(c.objects)) for c in bpy.data.collections],
              meshes=[info(o)+[[m.name for m in o.data.materials if m],[(m.type,getattr(m,'levels',''),getattr(m,'render_levels','')) for m in o.modifiers]] for o in scene.objects if o.type in ('MESH','CURVE')],
              materials={m.name: [point(m.diffuse_color), [(n.type,n.name,n.image.name if n.type=='TEX_IMAGE' and n.image else '') for n in m.node_tree.nodes]] for m in bpy.data.materials if m.node_tree})
(out/"inspection.json").write_text(json.dumps(source,indent=1),encoding="utf8")
print(source["types"],source["actions"],source["images"],source["unit"])
print(source['empties'][:18])
