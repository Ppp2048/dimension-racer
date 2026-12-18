"""Fractured shelves and the remains of a celestial instrument. Blender 5.x, metres."""
import bpy, math, random
from math import pi,cos,sin
from mathutils import Vector,noise
from pathlib import Path
base=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(33022)
def export(name,verts,faces):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    assert not mesh.validate()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    return obj
# Broken strata terminate at a fault plane. Shared vertical clefts between strata
# are modulated by shear and two scales of three-dimensional mineral grain.
for j in range(6):
    v,f=[],[]
    sides=54
    layers=[(-1,.16),(-.77,.43),(-.60,.59),(-.33,.83),(-.14,.86),(-.125,.95),(.11,.93),(.24,1),(.36,.92),(.39,.96),(.69,.88),(.72,.82),(.90,.79),(1,.67),(1.04,.57),(1.09,.27)]
    for i,(z,r) in enumerate(layers):
        for k in range(sides):
            a=k*2*pi/sides
            x,y=cos(a),sin(a)
            sample=Vector((x*2.2+j*3,y*2.2,z*.72))
            n=noise.fractal(sample,.89,2.3,4)
            p=r*(1+.33*n+.089*sin(a*8+j)+.059*sin(a*13+j))
            h=z+.14*x+.13*n+.044*rng.random()
            v.append(((p*x+z*.21)*13,p*y*11,h*17))
            if i:
                a0=i*sides+k
                b=i*sides+(k+1)%sides
                f.append((a0-sides,b-sides,b,a0))
    f.append(tuple(reversed(range(sides))))
    f.append(tuple(range(len(v)-sides,len(v))))
    obj=export('Stratum%d'%j,v,f)
    obj.location=(j*37,0,0)
# Concentric machined ribs have bevel profiles and open seams at their ends.
for part in range(2):
    v,f=[],[]
    def arc(radius,w,d,start,span,count):
        m=len(v)
        for i in range(count+1):
            a=start+i*span/count
            for x,y in [(-1,-.77),(-.84,-1),(.84,-1),(1,-.77),(1,.77),(.84,1),(-.84,1),(-1,.77)]:
                v.append((cos(a)*(radius+x*w),d*y,sin(a)*(radius+x*w)))
            if i:
                for j in range(8):
                    a0=m+i*8+j
                    b=m+i*8+(j+1)%8
                    f.append((a0-8,b-8,b,a0))
        f.extend([tuple(reversed(range(m,m+8))),tuple(range(len(v)-8,len(v)))])
    if part==0:
        arc(30,.92,1.21,0,.503,20)
        for j in range(10):arc(29.18,.53,1.31,.05*j,.042,3)
    else:
        for r in (28.39,29.92,31.08,32.26):
            arc(r,.091,1.37,0,.505,18)
        for i in range(6):arc(30.2,1.96,1.42,i*.088,.014,2)
    obj=export(['Arch','Inlay'][part],v,f)
    obj.location=(0,57,0)
bpy.context.scene.render.filepath='//render/'
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Rift.blend'),compress=False)
bpy.ops.export_scene.gltf(filepath=str(base/'Rift.glb'),export_format='GLB',export_materials='NONE',export_normals=True)
