"""Dimension SP • sandstone guardians. Run blender -b --python-exit-code 1 -P art/monuments.py
Coordinates in metres, modelled facing +Z in Y-up game space. Geometry is grouped by finish.
"""
from pathlib import Path
from math import cos, sin, pi, copysign, exp
import bpy, bmesh, os, shutil, subprocess
from mathutils import Vector as V

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parent.parent / "public"
out.mkdir(exist_ok=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
stone,ink,gold,blue='Sandstone','Shadow','Gold','Lapis'
materials = {}
for key,color in [(stone,(.56,.34,.16)),(ink,(.065,.036,.018)),(gold,(.67,.39,.116)),(blue,(.07,.124,.129))]:
    m = bpy.data.materials.new(key)
    if not m.node_tree:m.use_nodes=True
    m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*color,1)
    m.diffuse_color=(*color,1)
    m.roughness=.48 if key==gold else .86
    m.metallic=.61 if key==gold else 0.
    bsdf=m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Metallic'].default_value=m.metallic
    bsdf.inputs['Roughness'].default_value=m.roughness
    m.use_backface_culling=True
    materials[key]=m

def begin(name):
    global current, group, data, scale, shift
    group=bpy.data.collections.new(name)
    scene.collection.children.link(group)
    current=bpy.data.objects.new(name,None)
    group.objects.link(current)
    data={k:([],[],[]) for k in materials}
    scale=1
    shift=V((0,0,0))

def weather(point):
    x,y,z=point
    return V((sin(3*x+y)*cos(2*y+z),sin(2*y-z)*cos(z+x),sin(3*z+x)*cos(x-y)))*.65

def finish():
    tris=0
    for mat,(pts,faces,smooth) in data.items():
        if not pts:continue
        label='SM_'+current.name+'_'+mat
        geo=bpy.data.meshes.new(label)
        geo.from_pydata(pts,[],faces)
        geo.materials.append(materials[mat])
        geo.polygons.foreach_set('use_smooth',smooth)
        bm=bmesh.new()
        bm.from_mesh(geo)
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00005)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bmesh.ops.triangulate(bm,faces=bm.faces[:])
        # Broad erosion in object space. All stone bands inherit the same
        # vector field so seams remain joined across material boundaries.
        if current.name=='Gate':
            bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>5],cuts=1,use_grid_fill=True)
            bmesh.ops.triangulate(bm,faces=bm.faces[:])
        amplitude={'Gate':.32,'Pharaoh':.061,'Sphinx':.056}[current.name]
        for vert in bm.verts:
            point=vert.co
            erosion=weather(point*(.075/amplitude))
            fine=weather(point*(.41/amplitude))
            point+=(erosion+fine*.32)*amplitude*max(0,min(1.,point.z))
            point.z=max(0.,point.z)
        bm.normal_update()
        bm.to_mesh(geo)
        bm.free()
        geo.update()
        assert not geo.validate(), label
        tris+=len(geo.polygons)
        obj=bpy.data.objects.new(label,geo)
        group.objects.link(obj)
        obj.parent=current
    print(current.name,tris,'triangles')

def skin(rows,mat=stone,smooth=True):
    pts,faces,sm=data[mat]
    base=len(pts)
    n=len(rows[0])
    for r,row in enumerate(rows):
        assert len(row)==n
        for i,p in enumerate(row):
            x,y,z=V(p)*scale+shift
            pts.append((x,-z,y))
            if r:
                a=base+r*n+i
                b=base+r*n+(i+1)%n
                faces.append((a-n,b-n,b,a))
                sm.append(smooth)
    faces.extend([tuple(range(base,base+n))[::-1],tuple(range(len(pts)-n,len(pts)))])
    sm.extend([False,False])

def power(x,p):
    return copysign(abs(x)**p,x)

def section(x,y,z,w,d,n,p):
    return [(x+w*power(sin(a*2*pi/n),p),y,z+d*power(cos(a*2*pi/n),p)) for a in range(n)]

def loft(profile,mat=stone,n=16,p=1,smooth=True):
    skin([section(x,y,z,w,d,n,p) for y,x,z,w,d in profile],mat,smooth)

def oval(x,y,z,w,h,d,mat=stone,n=12,p=1):
    loft([(y+h*sin(i*pi/10),x,z,w*cos(i*pi/10),d*cos(i*pi/10)) for i in range(-4,5)],mat,n,p)

def block(x,y,z,w,h,d,mat=stone):
    skin([[(x+a*w,y+j*h,z+b*d) for a,b in [(1,1),(1,-1),(-1,-1),(-1,1)]] for j in (-1,1)],mat,False)

def tube(coords,r,mat=stone,n=6):
    rows=[]
    line=list(map(V,coords))
    axis=V((0,0,1))
    for i,q in enumerate(line):
        tangent=(line[min(i+1,len(line)-1)]-line[max(i-1,0)]).normalized()
        if abs(axis.dot(tangent))>.99:axis=V((1,0,0))
        side=axis.cross(tangent).normalized()
        axis=tangent.cross(side).normalized()
        rad=r[i] if isinstance(r,list) else r
        rows.append([q+(side*cos(j*2*pi/n)+axis*sin(j*2*pi/n))*rad for j in range(n)])
    skin(rows,mat)

def head(factor,y,z,gate=False):
    global scale,shift
    scale=factor
    shift=V((0,y,z))
    # Broad planes of the cheeks, temples and sloping forehead.
    profile=[(0,11,13),(3,13,14.5),(9,16,15),(14,17.5,14.6),(19,18.5,14.7),
        (22,18.7,14.1),(25,18.5,13.55),(28,18.4,14.3),(31,18.1,14.5),(38,17,13),(44,13,11)]
    def cheek(h,w,d):
        row=section(0,h,0,w,d,56 if gate else 32,.79)
        return [(x,i,j+max(0,j/d)*(.97*exp(-((abs(x)-10)**2+(h-18)**2)/27)-1.05*exp(-((abs(x)-8)**2+(h-25)**2)/14))) for x,i,j in row]
    skin([cheek(*row) for row in profile])
    if gate:
        # Subtract an arched passage through the face only. The mouth is hollow.
        pts,faces,sm=data[stone]
        mesh=bpy.data.meshes.new("SM_Face")
        mesh.from_pydata(pts,[],faces)
        face=bpy.data.objects.new("SM_Face",mesh)
        group.objects.link(face)
        pts.clear();faces.clear();sm.clear()
        aperture=[(-9.6,-1),(-9.6,5),(-9,7.8),(-7.5,9.2),(-3,10.3),(0,10),(3,10.3),(7.5,9.2),(9,7.8),(9.6,5),(9.6,-1)]
        skin([[(x,h,j) for x,h in aperture] for j in (24,-24)])
        cutter=bpy.data.meshes.new("SM_Jaws")
        cutter.from_pydata(pts,[],faces)
        obj=bpy.data.objects.new("SM_Jaws",cutter)
        group.objects.link(obj)
        pts.clear();faces.clear();sm.clear()
        mod=face.modifiers.new('Open mouth','BOOLEAN')
        mod.operation='DIFFERENCE'
        mod.object=obj
        mod.solver='EXACT'
        bpy.context.view_layer.update()
        result=face.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        pts.extend(tuple(v.co) for v in result.vertices)
        for f in result.polygons:
            faces.append(tuple(f.vertices))
            sm.append(abs(f.normal.y)>.22)
        assert len(pts)>580
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.objects.remove(face,do_unlink=True)
        block(0,6,-11.5,10,6,1,ink)
        tube([(x,max(.65,h+(.95 if h>6 else .4)),15.6-.021*x*x) for x,h in aperture],
             [.86,1,1.1,1.25,1.45,1.26,1.45,1.25,1.1,1,.86],stone,10)
    else:
        for h,r in [(8.3,1),(9.75,.94)]:
            tube([(j,h+.48*sin(j*pi/8)**2,15.4-j*j*.021) for j in range(-8,9)],
                [r*(1-.92*(j/8)**2) for j in range(-8,9)],stone)
        tube([(j,9.05+.38*sin(j*pi/8)**2,16.16-j*j*.029) for j in range(-8,9)],.17,ink)
        loft([(-9,0,14,2.25,2.25),(-8,0,14.2,2.7,2.6),(3,0,13.6,2.8,2.1)],blue,10,.68)
        for j in range(6):
            loft([(-8+j*2,0,14,2.77,2.61),(-7.57+j*2,0,14,2.77,2.61)],gold,10,.68)
    # Nose bridge, alae, recessed nostrils and lined almond-shaped eyes.
    loft([(14,0,15,1.7,1),(15.5,0,16.6,2.44,2.65),(17,0,17.3,2.8,3.1),
          (19,0,16.6,2.39,3),(24,0,14.3,1.86,2.68),(29,0,13.25,2.45,1.71)],stone,16,.88)
    for side in [-1,1]:
        oval(side*2.73,16,15.6,1.71,1.55,2.2)
        oval(side*2.48,15.46,17.35,1.08,.55,.53,ink)
        oval(side*18.25,20.1,.2,2.6,5.4,2.3)
        oval(side*18.78,21,2.12,1.33,3.24,.54,ink)
        def pair(points,r,mat=stone):
            tube([(side*x,h,d) for x,h,d in points],r,mat)
        pair([(2.1,27.2,14.38),(4.3,29.4,14.31),(9,30,13.82),(13,29.7,12.3),(17.4,27.8,7.46)],[.35,.73,.86,.71,.14],ink)
        # Carved convex eye on the receding plane of the zygoma.
        a=[(3.03,23.56,13.92),(5,24.9,14.34),(8,25.76,14.1),(11,25.42,12.85),(14,24.35,10.6),(17.5,24.62,6.33)]
        b=[(3.03,23.56,13.92),(5,22.92,14.34),(8,22.73,14.1),(11,23.22,12.85),(14,24.35,10.6)]
        rows=[]
        for (x,h,d),(_,low,_) in zip(a,b):
            rows.append([(side*x,(h+low)/2+(h-low+.1)*.5*sin(j*pi/5),d+.64*cos(j*pi/5)) for j in range(10)])
        skin(rows)
        pair(a,[.23,.45,.55,.5,.42,.22],ink)
        pair(b,.29,ink)
        pair([(x,h+.48,d-.15) for x,h,d in a],.38)
        oval(side*8,24.29,14.49,1.25,1.38,.33,ink)
    # Striped nemes, with flaring side folds, broad band, and raised uraeus.
    def hood(h):
        t=(h-32)/25
        return 20.4+10*sin(t*pi*.96)-10*t,15.1+6*sin(t*pi)-5*t
    for i in range(19):
        h=32+i*1.3
        loft([(a,0,-2,*hood(a)) for a in [h,h+1.31]],blue if i%2 else gold,24,.65)
    loft([(31,0,0,20,16),(32,0,0,20.5,16.35),(35,0,0,21,16),(35.42,0,0,20,15.8)],gold,32,.76)
    for side in [-1,1]:
        def pleat(h):
            x=21.5+10*exp(-((h-33)/12)**2)-5*max(0,(h-36)/15)
            return (h,side*x,-4,8.8+1.98*cos(h*.15),15-6*exp(-((h-22)/8)**2))
        oval(21*side,24,-6,9,21,10,blue,16,.64)
        for i in range(26):
            h=i*1.96
            loft([pleat(h),pleat(h+1.967)],gold if i%2==0 else blue,12,.5)
        tube([(side*(pleat(j)[1]*side-pleat(j)[3]*.68),j,-4+pleat(j)[4]) for j in range(0,51,2)],.69,gold)
    loft([(32,0,17,1.45,1.4),(39,0,18,1.8,1.42),(46,0,18,4.35,2.1),
          (50,0,18,4.32,2.4),(53,0,18,2.4,2.74),(54,0,18,1.15,1.92)],gold,12)
    tube([(0,33,18),(0,42,19),(0,49,21),(0,52,22),(0,52,24)],[.6,.9,1,1.6,1.25],blue,10)
    oval(0,58.52,17,6.48,6.48,1.4,gold,20)
    oval(0,58.52,18,5.57,5.57,.59,blue,20)
    oval(0,58.52,18.36,4.57,4.57,.56,gold,20)
    for j in range(7):
        tube([(-.83,35+j*1.16,18.12+j*.32),(0,34.6+j*1.16,18.8+j*.32),(.83,35+j*1.16,18.12+j*.32)],.19,gold)
    for side in [-1,1]:
        oval(side*.93,52.41,23.89,.42,.39,.42,gold,8)
        band=[(side*20.45*power(sin(j*pi/42),.76),32.75,16.31*power(cos(j*pi/42),.76)) for j in range(1,20)]
        tube(band,.25,blue)
        # Turn the edges of the linen around the sides of the cheeks.
        for k in [0,1]:
            tube([(side*(pleat(j)[1]*side-pleat(j)[3]*.68+1.18+k*.87),j,-4+pleat(j)[4]) for j in range(0,51,2)],.23,blue if k==0 else gold)
    scale=1
    shift=V((0,0,0))

begin('Gate')
head(1,0,0,True)
finish()

begin('Pharaoh')
head(.115,24.37,.07)
# Collar, flared musculature, pectorals and ridged ceremonial kilt.
block(0,.33,0,4.03,.33,4.45)
block(0,.79,0,3.73,.16,4.18)
loft([(12,0,0,3,2.08),(15,0,0,2.78,1.79),(17.7,0,0,2.59,1.68),(20.8,0,0,3.42,2),
      (22.22,0,0,3.71,2.17),(23,0,0,3.37,1.94),(23.63,0,0,1.61,1.5),(25.65,0,0,1.46,1.35)])
for i in range(6):
    row=[]
    for j in range(21):
        a=pi*(j-10)/20
        row.append(((2.2+.21*i)*sin(a),23.7-(.67+.39*i)*cos(a),2.26*cos(a)))
    tube(row,.22,gold if i%2==0 else blue)
oval(0,20.8,2.36,.73,.87,.22,gold)
loft([(10.15,0,.27,3.34,2.66),(10.46,0,.25,3.32,2.61),(13,0,.18,2.95,2.14),
      (15.41,0,0,2.9,1.87)],stone,22,.8)
loft([(14.8,0,0,3.06,2.13),(15.72,0,0,2.97,2.04)],gold,20,.75)
loft([(8.62,0,3.1,1.57,.58),(9.16,0,2.99,1.49,.52),(15.34,0,2,.56,.43)],stone,10,.38)
block(0,15.3,2.16,.67,.54,.31,blue)
for side in [-1,1]:
    for j in range(6):
        def hem(h):
            return ((1.31-.13*(h-9))*side,h,3.73-.182*(h-9))
        tube([hem(9.15+j*.86),(0,9+j*.86,3.77-.155*j)],.085,gold)
    for j in range(8):
        a=.48+.16*j
        tube([(2.94*side*sin(a),14.98,2.17*cos(a)),(3.39*side*sin(a),10.29,2.84*cos(a)+.31)],.09)
    tube([(.51*side,15.26,2.38),(1.57*side,8.74,3.45)],.13,gold)
    z=side*.65
    loft([(.93,1.52*side,z,.84,.92),(2.6,1.53*side,z,.67,.7),(4.82,1.52*side,z-.1,1.08,1.09),
          (6.87,1.5*side,z+.12,.97,.97),(7.8,1.46*side,z+.2,1.1,1.3),
          (10.14,1.45*side,z+.13,1.33,1.52),(12,1.41*side,z,1.48,1.65)],stone,12)
    oval(side*1.5,1.48,z+1.02,1,.73,1.96)
    for i in range(5):
        oval(side*(.77+.36*i),1.29,z+2.61-i*.078,.236,.29,.57-.047*i,stone,8)
    loft([(11,3.72*side,1.8,.64,.71),(12.1,3.86*side,1.65,.72,.73),(13.35,3.91*side,1.34,.55,.61),
        (15.6,4.04*side,.54,.84,.92),(17.55,4.17*side,-.1,.72,.81),(19.7,4.12*side,.18,1.02,1.23),
        (21.94,3.69*side,.1,1.29,1.53),(22.99,3.52*side,.1,.83,1.16),(23.25,3.39*side,.1,.5,.59)],stone,12)
    for h,x,z,w in [(13.34,3.91,1.34,.68),(20.04,4.03,.18,1.19)]:
        loft([(h-.39,x*side,z,w,w*1.25),(h+.39,x*side,z,w,w*1.25)],gold,12)
    oval(3.65*side,11.45,1.94,.76,.96,.78)
    for j in range(4):
        oval(3.62*side,10.94+j*.34,2.46,.67,.24,.36,stone,8)
    oval(side*3.29,11.98,2.52,.37,.59,.38)
# Back pillar
block(0,13.6,-2.3,1.46,12.69,.93)
finish()

begin('Sphinx')
head(.121,6.12,8.31)
# Repose of a lion, forepaws extended. Scapulae, tucked rear flanks, turned tail.
block(0,.23,0,4.96,.23,15.4)
oval(0,3.1,-3.02,3.94,2.77,10.93,stone,20,.88)
loft([(.45,0,4.3,3.45,3.77),(1.7,0,4.38,3.56,4.11),(4.7,0,4.6,3.49,4.06),
      (6.15,0,4.93,3.21,3.84),(7.23,0,5.59,2.68,3.0),(8,0,6.22,2.39,2.39)],stone,16)
for i in range(7):
    tube([(3.21*sin(j*pi/20),5.8-(.32+i*.49)*cos(j*pi/20),5+3.82*cos(j*pi/20)) for j in range(-10,11)],.26,gold if i%2 else blue)
oval(0,2.8,8.92,.63,.63,.12,gold)
for side in [-1,1]:
    oval(2.41*side,3.01,-9.26,2.18,2.99,4.6)
    oval(3.47*side,1.26,-7.55,1.18,1,5)
    oval(2.76*side,3.19,4.82,1.24,3.04,3.8)
    oval(2.78*side,1.56,9.21,1.24,1.18,5.35,stone,12,.68)
    oval(2.78*side,1.18,13.5,1.35,.87,1.12)
    for j in range(4):
        oval((1.89+j*.59)*side,1.12,14.28-.15*abs(1.5-j),.39,.65,.83,stone,8)
tube([(0,3.27,-13),(.14,2.48,-14.01),(1.25,1.21,-14.13),(3,1.13,-13.44),(4.21,1.35,-11.8),(4.66,2.01,-9.5)],.39)
finish()
bpy.ops.export_scene.gltf(filepath=str(out/'monuments.glb'),export_format='GLB',export_yup=True,export_tangents=False,export_animations=False)

# Optional meshoptimizer 1.3 pass. Keep ordinary floating-point positions so
# triplanar material scale is in metres, with no decoder required at runtime.
packer = os.environ.get('GLTFPACK') or shutil.which('gltfpack')
if packer:
    target=out/'monuments.glb'
    packed=out/'monuments.packed.glb'
    subprocess.run([packer, '-i', str(target), '-o', str(packed), '-kn', '-km',
                    '-noq', '-si', '0.62', '-se', '0.002', '-sp'], check=True)
    packed.replace(target)
