"""Read-only Blender inventory. Never execute embedded scripts."""
from pathlib import Path
from collections import Counter
import json, bpy, sys, hashlib, ast, re
from mathutils import Vector
from itertools import chain
root=Path(__file__).parent
art=Path(sys.argv[sys.argv.index('--')+1]).resolve()
work=root/'work'
work.mkdir(exist_ok=True)
def save(file,x):
    (work/file).write_text(json.dumps(x,ensure_ascii=False,indent=1),encoding='utf8')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
scripts={}
for f in sorted(art.glob('*.py'))+sorted((art.parent/'tools').glob('*.py')):
    src=f.read_text(encoding='utf8')
    tree=ast.parse(src)
    scripts[f.parent.name+'/'+f.name]=dict(sha256=digest(f),summary=(ast.get_docstring(tree) or src[:160]).splitlines()[0],
        imports=sorted(set([n.module or '' for n in ast.walk(tree) if isinstance(n,ast.ImportFrom)]+
          [alias.name for n in ast.walk(tree) if isinstance(n,ast.Import) for alias in n.names])),
        paths=sorted(set(re.findall(r'[\w.-]+\.(?:blend|py|car|bin|webp|png|jpg|wav|ogg|json)\b',src))),
        effects=sorted(set(re.findall(r'\b(?:save_as_mainfile|open_mainfile|write_bytes|write_text|save|unlink|remove|exec|run_path|subprocess|system|rmtree|open|urlopen|run)\b',src))),
        functions=[n.name for n in tree.body if isinstance(n,ast.FunctionDef)])
save('scripts.json',scripts)
if '--scripts' in sys.argv: sys.exit(0)
report={}
def xyz(p):return [round(n,4) for n in p]
for f in sorted(art.glob('*.blend')):
    bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    data=bpy.data
    graph=bpy.context.evaluated_depsgraph_get()
    objects=[]
    for ob in scene.objects:
        e=ob.evaluated_get(graph)
        m=e.data if e.type=='MESH' else None
        bounds=list(zip(*(e.matrix_world@Vector(b) for b in e.bound_box)))
        objects.append(dict(name=ob.name,type=ob.type,parent=ob.parent and ob.parent.name,collections=[c.name for c in ob.users_collection],
           origin=xyz(ob.matrix_world.translation),lo=xyz(map(min,bounds)),hi=xyz(map(max,bounds)),
           polygons=len(m.polygons) if m else 0,triangles=len(m.loop_triangles) if m else 0,
           uv=[u.name for u in m.uv_layers] if m else [],attrs=[a.name for a in m.attributes] if m else [],
           materials=[s.name for s in ob.material_slots],modifiers=[s.type for s in ob.modifiers]))
    report[f.stem]=dict(sha256=digest(f),unit=scene.unit_settings.system,scale=scene.unit_settings.scale_length,
        collections=[c.name for c in data.collections],objects=objects,actions=[a.name for a in data.actions],
        libraries=[Path(l.filepath).name for l in data.libraries],materials=[m.name for m in data.materials],
        images=[(i.name, list(i.size),bool(i.packed_file),Path(i.filepath).name) for i in data.images if i.source=='FILE'])
    save('projects.json',report)
