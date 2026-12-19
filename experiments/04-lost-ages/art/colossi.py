"""Dimension SP • sandstone guardians. Run blender -b --python-exit-code 1 -P art/colossi.py
Coordinates in metres, modelled facing +Z in Y-up game space. Geometry is grouped by finish.
"""
from pathlib import Path
from math import sqrt
from mathutils.bvhtree import BVHTree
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
for key,color in [(stone,(.56,.34,.16)),(ink,(.065,.036,.018)),(gold,(.52,.29,.102)),(blue,(.35,.205,.11))]:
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

def bake_occlusion():
    # One acceleration structure per monument, so the sliding stone never
    # paints permanent shadows on the gate. Distance weighted cosine rays.
    points, triangles = [], []
    meshes = [obj.data for obj in group.objects if obj.type == 'MESH']
    for mesh in meshes:
        start = len(points)
        points += [v.co.copy() for v in mesh.vertices]
        triangles += [tuple(start+i for i in face.vertices) for face in mesh.polygons]
    tree = BVHTree.FromPolygons(points, triangles, all_triangles=True)
    reach = {'Gate': 8., 'Seal': 1.7, 'Pharaoh': 1.8, 'Sphinx': 1.35}[current.name]
    samples = 28
    rays = []
    for i in range(samples):
        a = i * 2.39996323
        f = (i+.5)/samples
        rays.append(V((cos(a)*sqrt(f),sin(a)*sqrt(f),sqrt(1-f))))
    for mesh in meshes:
        layer = mesh.color_attributes.new(name='Cavity', type='FLOAT_COLOR', domain='POINT')
        mesh.color_attributes.active_color = layer
        colors = []
        for vertex in mesh.vertices:
            n = vertex.normal
            origin = vertex.co + n * (.002*reach)
            orient = n.to_track_quat('Z','Y')
            occ = 0.
            for direction in rays:
                hit = tree.ray_cast(origin, orient @ direction, reach)[3]
                if hit is not None:
                    occ += (1.-hit/reach)
            ao = max(.24, 1. - occ*1.12/samples)
            colors.extend((ao,ao,ao,1.))
        layer.data.foreach_set("color", colors)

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
        if current.name in ('Gate','Seal'):
            bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>5],cuts=1,use_grid_fill=True)
            bmesh.ops.triangulate(bm,faces=bm.faces[:])
        amplitude={'Gate':.166,'Seal':.049,'Pharaoh':.022,'Sphinx':.037}[current.name]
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
    bake_occlusion()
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
    # A single carved face. Height bands carry the jaw, mandible and skull;
    # local relief is cut into the front hemisphere with no painted pupils.
    profile=[(0,11,13),(1.2,12.5,14.6),(3,13.2,15.1),(6,14.6,14.6),
             (9,15.7,14.6),(13,17,14.4),(19,18.5,14.8),(22,18.7,14.1),
             (25,18.5,13.65),(28,18.4,14.38),(31,18.1,14.5),(38,17,13),(44,13,11)]
    def relief(x,h):
        x=abs(x)
        def g(a,b,w,d):
            return exp(-((x-a)/w)**2-((h-b)/d)**2)
        # Zygoma and hollow below. Taper into the mandible and chin.
        depth=1.54*g(10,19,6,4)-.74*g(11.8,12.6,4.7,4.1)+1.05*g(0,3.1,5,2.1)
        depth+=.71*g(0,11.3,8,4)-.48*g(5.1+.47*(15-h),12.1,1.05,3.2)
        # Hollow orbit, convex lid and incised almond rim follow the cheek.
        depth-=1.53*g(8.1,24.7,5.6,3.4)
        brow=29.6-.053*(x-9)**2
        depth+=1.39*g(8,brow,7.6,1.37)-.43*g(8,brow+.95,7.5,.36)
        t=(x-8.1)/5.4
        arch=max(0,1.-t*t)
        mid=24.1+.61*t
        lid=mid+1.53*arch
        base=mid-1.13*arch
        depth+=1.49*g(8,mid,4.45,1.81)
        depth+=arch**.32*(.57*g(8,lid+.36,8,.55)-.64*g(8,lid-.11,8,.26)
                         +.46*g(8,base-.43,8,.59)-.44*g(8,base,8,.23))
        # Nose bridge through to alae and the hollow on the underside.
        depth+=3.5*g(0,21.1,2.26,6.8)+3.47*g(0,17.2,2.67,1.99)
        depth+=2.03*g(3.03,16.33,1.54,1.62)-1.37*g(2.52,15.49,.97,.53)
        depth-=.46*g(4.35,16.3,.55,1.37)+.31*g(0,13.22,.62,1.45)
        if not gate:
            seam=9.1+.52*sin(x*pi/7)**2+.28*x/7
            depth+=1.48*g(0,seam+1.06,5.35,1.02)+1.61*g(0,seam-.96,4.92,1.13)
            depth-=.99*g(0,seam,6.5,.37)+.57*g(6.28,9.37,.68,.94)+.56*g(0,6.46,4.15,.67)
        return depth
    def cheek(h):
        for (a,w0,d0),(b,w1,d1) in zip(profile,profile[1:]):
            if h<=b:break
        t=(h-a)/(b-a)
        w=w0+(w1-w0)*t
        d=d0+(d1-d0)*t
        count=112 if gate else 88
        row=[]
        for i in range(count+1):
            x=w*sin(pi*(i/count-.5))
            depth=d*max(0.,1.-abs(x/w)**2.55)**.415
            row.append((x,h,depth+relief(x,h)*min(1.,depth/6)))
        for i in range(1,18):
            row.append((w*cos(i*pi/18),h,-d*sin(i*pi/18)))
        return row
    cuts=140 if gate else 110
    skin([cheek(i*33/cuts) for i in range(cuts+1)]+[cheek(38),cheek(44)])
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
            sm.append(f.center.z>11 or abs(f.normal.y)>.22)
        assert len(pts)>580
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.objects.remove(face,do_unlink=True)
        block(0,6,-11.5,10,6,1,ink)
        tube([(x,max(.65,h+(.95 if h>6 else .4)),15.6-.021*x*x) for x,h in aperture],
             [.86,1,1.1,1.25,1.45,1.26,1.45,1.25,1.1,1,.86],stone,10)
    elif current.name=='Pharaoh':
        loft([(-9,0,14,2.25,2.25),(-8,0,14.2,2.7,2.6),(3,0,13.6,2.8,2.1)],blue,16,.68)
        for j in range(7):
            tube([(-2.55,-7+j*1.36,15),(0,-8+j*1.36,16.73),(2.55,-7+j*1.36,15)],.29,stone)
    for side in [-1,1]:
        oval(side*18.25,20.1,1.5,2.3,5.7,2.25,stone,16)
        tube([(side*x,h,z) for x,h,z in [(18,18,3.2),(19,19.5,3.64),
             (20,22,3.23),(19.44,24,3.01),(18.42,24.5,3.16),(17.8,22,3.42)]],.48)
    # Striped nemes, with flaring side folds, broad band, and raised uraeus.
    def hood(h):
        t=(h-32)/25
        return 20.4+10*sin(t*pi*.96)-10*t,15.1+6*sin(t*pi)-5*t
    loft([(32+i*.4,0,-1,*hood(32+i*.4)) for i in range(63)],stone,32,.74)
    for i in range(1,17,2):
        h=32+i*1.39
        loft([(a,0,-1,*[v+.23 for v in hood(a)]) for a in [h,h+1.19]],blue,32,.74)
    loft([(31,0,0,20,16),(32,0,0,20.5,16.35),(35,0,0,21,16),(35.42,0,0,20,15.8)],gold,32,.76)
    def pleat(h,extra=0.):
        # From a heavy linen lappet on the upper chest to a swept
        # diagonal silhouette at the temple. Cut the channels in relief.
        t=max(0,(h-34)/17)
        x=20.6+7.1*exp(-((h-32)/11)**2)-11*t
        drop = 0 if gate else (14.4 if current.name=='Pharaoh' else 5.6)
        return (h-drop*max(0,1-h/16)**2,side*x,-3+(4+drop*.41)*exp(-(h/10)**2),
                7.1+2.5*cos(h*.19)+extra,14.8-8*exp(-((h-21)/8)**2)+extra)
    for side in [-1,1]:
        # The stone backing of the linen closes the gap above the ears.
        loft([(h,side*x,-4,w,d) for h,x,w,d in [
              (0,14,5,11),(12,14,6,11),(22,17,7.6,7.2),
              (30,17,10,9.2),(40,16,9.7,10),(44,14,7,8)]],stone,20,.65)
        loft([pleat(i*1.02) for i in range(51)],stone,20,.55)
        for i in range(25):
            h=i*2.04
            loft([pleat(h,.26),pleat(h+.31,.51),pleat(h+1.57,.46),pleat(h+1.84,.21)],
                 blue if i%2 else stone,20,.55)
        def hem(j):
            h,x,d,w,r=pleat(j)
            return (x-side*w*.69,h,d+r*.927)
        tube([hem(j) for j in range(0,51,2)],.71,gold)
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
    scale=1
    shift=V((0,0,0))

begin('Gate')
head(1,0,0,True)
finish()

# Independent solid slab at the same origin as Gate. Slide down 13 m in
# local +Y-up game coordinates to clear the aperture. The winged disk,
# socket and bronze mouldings move with the fitted leaf.
begin('Seal')
block(0,5.7,8.35,10.7,5.7,1.35,blue)
for j in range(8):
    block(0,.715+j*1.42,9.76,10.54,.702,.113)
for side in [-1,1]:
    for k in range(6):
        line=[]
        for i in range(17):
            t=i/16
            line.append((side*(1.25+7*t),5.87+.93*sin(pi*t)+.62*t-k*.31*(1.-.46*t),10.02))
        tube(line,.142,gold if k==0 else blue)
    for i in range(16):
        t=i/16
        x=side*(1.41+6.73*t)
        h=4.22+.93*sin(pi*t)+1.33*t
        tube([(x,h,10.04),(x+side*.47,h-1+.57*t,10.01)],[.176,.074],blue)
    tube([(side*8.6,0,9.94),(side*8.6,9.92,9.94)],.136,gold)
oval(0,5.24,9.92,2.03,2.03,.47,blue,28)
oval(0,5.24,10.12,1.61,1.61,.51,gold,28)
finish()

begin('Pharaoh')
head(.115,24.37,.07)
# Collar, flared musculature, pectorals and ridged ceremonial kilt.
block(0,.33,0,4.03,.33,4.45)
block(0,.79,0,3.73,.16,4.18)
def torso_band(h,w,d):
    row=[]
    for x,y,z in section(0,h,0,w,d,48,.91):
        f=abs(x)
        # Rounded pectorals, sternal notch, subtle abdomen and iliac crest.
        volume=.41*exp(-((f-1.58)/1.5)**2-((h-20.57)/1.19)**2)
        volume-=.14*exp(-((h-19.12-.11*f)/.32)**2-((f-1.72)/1.4)**2)
        volume+=.19*exp(-((f-.68)/1.14)**2-((h-17.23)/1.8)**2)
        volume-=.107*exp(-(f/.24)**2-((h-16.55)/.21)**2)
        row.append((x,y,z+max(0,z/d)*volume))
    return row
trunk=[(12,3,2.08),(15,2.78,1.79),(16,2.61,1.79),(17.7,2.66,1.72),
       (19.4,3.13,1.91),(20.8,3.51,2.06),(22.22,3.84,2.2),(23,3.57,2.12),
       (23.55,2.85,1.89),(24.1,1.72,1.62),(25.65,1.46,1.35)]
torso=[]
for (a,w,d),(b,r,t) in zip(trunk,trunk[1:]):
    for j in range(6):
        torso.append(torso_band(a+(b-a)*j/6,w+(r-w)*j/6,d+(t-d)*j/6))
skin(torso)
for i in range(6):
    row=[]
    for j in range(21):
        a=pi*(j-10)/20
        row.append(((1.91+.31*i)*sin(a),23.33-(.67+.39*i)*cos(a),(2.23+.067*i)*max(0,cos(a))**.65))
    tube(row,.22,gold if i%2==0 else blue)
oval(0,20.47,2.63,.69,.7,.18,gold)
oval(0,20.47,2.78,.49,.51,.17,blue)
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
    z=side*.82
    loft([(h,x*side,z+dz,w,d) for h,x,dz,w,d in [
        (.89,1.52,0,.84,.95),(1.84,1.52,0,.82,.94),(2.33,1.53,0,.73,.79),
        (2.9,1.53,0,.72,.74),(4.25,1.52,-.14,1.01,1.11),
        (5.08,1.5,-.15,1.14,1.23),(5.68,1.48,-.11,1.12,1.19),
        (6.48,1.47,.08,.95,1.01),(6.93,1.47,.18,.96,1.03),
        (7.35,1.46,.25,1.08,1.16),(7.73,1.46,.28,1.13,1.23),
        (8.07,1.45,.21,1.07,1.14),(9.3,1.44,.12,1.32,1.38),
        (10.32,1.43,.08,1.41,1.54),(11.6,1.41,0,1.48,1.65)]],stone,20)
    loft([(.91,1.5*side,z+1.05,1.02,1.97),(1.35,1.5*side,z+1.02,1.02,1.97),
          (1.76,1.5*side,z+.69,.96,1.61),(2.14,1.5*side,z+.06,.79,1.)],stone,20,.78)
    for i in range(5):
        oval(side*(.77+.36*i),1.29,z+2.86-i*.078,.236,.29,.57-.047*i,stone,8)
    loft([(h,x*side,z,w,d) for h,x,z,w,d in [
        (11,3.72,1.8,.64,.71),(12.1,3.86,1.65,.72,.73),(13.35,3.91,1.34,.55,.61),
        (14.6,4.03,.94,.75,.79),(15.6,4.04,.54,.89,.99),(16.4,4.14,.14,.9,.98),
        (17.13,4.15,-.08,.76,.91),(17.66,4.1,-.08,.79,.9),(18.45,4.05,.16,.98,1.2),
        (19.36,4.03,.21,1.08,1.33),(20.16,3.96,.14,1.03,1.28),
        (21.05,3.86,.1,1.15,1.47),(21.82,3.69,.1,1.32,1.59),
        (22.44,3.59,.09,1.25,1.52),(22.99,3.47,.1,1.01,1.34),
        (23.35,3.27,.1,.74,1.09),(23.54,3.16,.1,.36,.59)]],stone,20)
    for h,x,z,w in [(13.34,3.91,1.34,.68),(20.04,4.03,.18,1.19)]:
        loft([(h+j,x*side,z,w*f,w*f*1.22) for j,f in [(-.4,.85),(-.31,1.),(.31,1.),(.4,.85)]],gold,20)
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
oval(0,2.36,9.06,.63,.63,.21,gold)
for side in [-1,1]:
    oval(2.41*side,3.01,-9.26,2.18,2.99,4.6)
    oval(3.47*side,1.26,-7.55,1.18,1,5)
    loft([(h,x*side,z,w,d) for h,x,z,w,d in [
        (.42,2.63,5.82,1.36,3.88),(1.45,2.68,5.15,1.39,3.94),
        (2.55,2.74,4.96,1.34,3.84),(3.51,2.73,4.82,1.24,3.33),
        (4.84,2.41,4.31,1.12,2.63),(5.66,2.18,4.46,.88,2.37),
        (6.48,1.89,5.04,.61,1.61)]],stone,18,.83)
    # From the elbow to the pads as one tapered foot, grooves incised
    # between toes rather than a stack of separate rounded shapes.
    paw=[]
    for z,y,w,h in [(5,1.73,1.41,1.57),(7,1.64,1.36,1.36),(8.7,1.6,1.35,1.27),
            (10.8,1.52,1.23,1.21),(12.4,1.43,1.17,1.07),(13.16,1.39,1.3,1.07),
            (13.73,1.35,1.36,1.03),(14.12,1.27,1.38,.97),(14.55,1.24,1.34,.88),
            (14.89,1.22,1.29,.79),(15.01,1.22,1.16,.56)]:
        row=[]
        for i in range(56):
            a=i*2*pi/56
            x=power(sin(a),.78)
            depth=power(cos(a),.68)
            cut=max(0,z-13)*max(exp(-((abs(x)-.5)/.075)**2),exp(-(x/.068)**2))
            row.append((side*(2.68+w*x),y+h*depth-.116*cut*max(0,depth),z-.17*cut-.24*x*x))
        paw.append(row)
    # Continue the grooves through the front plane. Closing the nonplanar
    # last ring with a single ngon would produce crossed facets.
    rim = paw[-1]
    for k in range(1,8):
        paw.append([(x,y+(rim[(28-i)%56][1]-y)*k/16,z+.115*sin(pi*k/16))
                    for i,(x,y,z) in enumerate(rim)])
    skin(paw)
    points,faces,smooth=data[stone]
    faces.pop()
    smooth.pop()
    start=len(points)-56
    for j in range(-14,14):
        face=list(dict.fromkeys(start+i%56 for i in (j,j+1,27-j,28-j)))
        faces.append(tuple(face))
        smooth.append(True)
tube([(0,3.27,-13),(.14,2.48,-14.01),(1.25,1.21,-14.13),(3,1.13,-13.44),(4.21,1.35,-11.8),(4.66,2.01,-9.5)],.39)
finish()
bpy.ops.export_scene.gltf(filepath=str(out/'colossi.glb'),export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_tangents=False,export_animations=False)

# Optional meshoptimizer 1.3 pass. Keep ordinary floating-point positions so
# triplanar material scale is in metres, with no decoder required at runtime.
packer = os.environ.get('GLTFPACK') or shutil.which('gltfpack')
if packer:
    target=out/'colossi.glb'
    packed=out/'colossi.packed.glb'
    subprocess.run([packer, '-i', str(target), '-o', str(packed), '-kn', '-km',
                    '-noq', '-si', '0.76', '-se', '0.002', '-sp'], check=True)
    packed.replace(target)
