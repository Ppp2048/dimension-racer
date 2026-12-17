"""Bake cavity visibility and visibility of the hand-held sun in GLB vertex order.
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P art/figure_light.py
"""
from pathlib import Path
import json, math, struct
from mathutils import Vector
from mathutils.bvhtree import BVHTree

root=Path(__file__).resolve().parents[1]
raw=(root/'public/figure.glb').read_bytes()
size=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+size])
part=doc['meshes'][0]['primitives'][0]

def read(index):
    a=doc['accessors'][index]
    v=doc['bufferViews'][a['bufferView']]
    assert 'byteStride' not in v
    start=28+size+v.get('byteOffset',0)+a.get('byteOffset',0)
    typ={(5126,'VEC3'):'<fff',(5125,'SCALAR'):'<I'}[a['componentType'],a['type']]
    return list(struct.iter_unpack(typ,raw[start:start+struct.calcsize(typ)*a['count']]))

verts=[Vector(v) for v in read(part['attributes']['POSITION'])]
normals=[Vector(v).normalized() for v in read(part['attributes']['NORMAL'])]
indices=[i for i, in read(part['indices'])]
tree=BVHTree.FromPolygons(verts,list(zip(*[iter(indices)]*3)),all_triangles=True)
# Transform the centre of the light from shrine space to the unscaled figure.
sun=Vector((3.32/12,(24.77-4.63)/12-.952,4.42/12))
result=bytearray()
samples=64
for pos,n in zip(verts,normals):
    a=n.orthogonal().normalized()
    b=n.cross(a)
    origin=pos+n*.0016
    ao=0.
    for j in range(samples):
        t=(j+.5)/samples
        phi=2.399963*j
        d=n*math.sqrt(1-t)+(a*math.cos(phi)+b*math.sin(phi))*math.sqrt(t)
        dist=tree.ray_cast(origin,d,.36)[3]
        if dist is not None:ao+=1-dist/.36
    visible=0
    for i in range(12):
        phi=i*2.399963
        delta=sun+Vector((math.cos(phi),math.sin(phi),0))*(.087*math.sqrt((i+.5)/12))-origin
        if tree.ray_cast(origin,delta.normalized(),delta.length)[3] is None:visible+=1
    result.extend([round(255*(1-ao/samples)),round(255*visible/12)])
(root/'public/figure-light.bin').write_bytes(result)
print(len(verts),'vertices',len(result),'bytes')
