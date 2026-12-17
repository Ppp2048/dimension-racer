"""Dimension SP • Velocity. Run blender -b --factory-startup --python-exit-code 1 -P art/car.py"""
import bpy, sys
gt="--gt" in sys.argv
from math import sin, cos, sqrt, pi, exp
from mathutils import Vector
from pathlib import Path
base=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0

# Model in metres, x toward driver's right, y toward the tail, z up.
def material(name, color, metal=.0, rough=.32, glow=None):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if glow:
        p.inputs['Emission Color'].default_value=(*glow,1)
        p.inputs['Emission Strength'].default_value=1
    m.diffuse_color=(*color,1)
    return m

paint=material("Pearl",(.086,.102,.122) if gt else (.35,.403,.454),.79,.156)
carbon=material("Forged carbon",(.017,.022,.029),.48,.29)
trim=material("Satin titanium",(.21,.23,.255),.86,.23)
black=material("Cavity",(.003,.003,.004),.12,.59)
glass=material("Obsidian glass",(.043,.068,.087),.72,.074)
rim=material("Champagne",(.12,.129,.14) if gt else (.59,.36,.17),.83,.25)
rubber=material("Tread",(.021,.023,.027),.03,.73)
red=material("Tail",(.58,.004,.008),.17,.225,(1,.006,.006))
white=material("Head",(.77,.86,.98),.2,.18,(.64,.81,1))
ember=material("Caliper",(.53,.37,.16) if gt else (.68,.047,.014),.39,.31)

# Keep subassemblies editable. Geometry batches by function and material.
def section(name,origin=(0,0,0)):
    global group,center
    group=bpy.data.objects.new(name,None)
    scene.collection.objects.link(group)
    x,y,z=origin
    center=Vector(origin)
    group.location=(x,-y,z)
    group.empty_display_size=.07

batches={}
def mesh(mat,verts,faces,smooth=True):
    v,f=batches.setdefault((group,mat,smooth),([],[]))
    start=len(v)
    for point in verts:
        x,y,z=Vector(point)-center
        v.append((x,-y,z))
    f.extend(tuple(start+i for i in reversed(face)) for face in faces)

def grid(mat,rows,flip=False,smooth=True):
    w=len(rows[0])
    faces=[(i,i+1,i+w+1,i+w) for j in range(len(rows)-1) for i in range(j*w,(j+1)*w-1)]
    if flip: faces=[tuple(reversed(f)) for f in faces]
    mesh(mat,[v for row in rows for v in row],faces,smooth)

def pipe(mat,path,r=.005,n=6):
    path=list(map(Vector,path))
    rows=[]
    axis=None
    for i,v in enumerate(path):
        d=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if axis is None: axis=d.orthogonal().normalized()
        b=d.cross(axis).normalized()
        axis=b.cross(d).normalized()
        rows.append([v+r*(axis*cos(t)+b*sin(t)) for t in angles(n)])
    grid(mat,rows)
    mesh(mat,rows[0][:-1],[tuple(reversed(range(n)))],False)
    mesh(mat,rows[-1][:-1],[tuple(range(n))],False)

def span(a,b,n):
    return [a+(b-a)*i/n for i in range(n+1)]
def angles(n): return span(0,2*pi,n)

def solid(mat,points,offset):
    # Extrude a planar contour along an arbitrary direction.
    n=len(points)
    pts=list(map(Vector,points))
    offset=Vector(offset)
    if (pts[1]-pts[0]).cross(pts[2]-pts[1]).dot(offset)<0: pts.reverse()
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,j+n,i+n))
    mesh(mat,pts+[p+offset for p in pts],faces,False)

def blade(mat,path,w,h=.002):
    for a,b in zip(path,path[1:]):
        x,y,z=a
        X,Y,Z=b
        solid(mat,[(x,y,z-w/2),(X,Y,Z-w/2),(X,Y,Z+w/2),(x,y,z+w/2)],(0,h,0))

def loft(knots,t):
    for i in range(len(knots)-1):
        a,b=knots[i:i+2]
        if t<=b[0]+1e-6: break
    c,d=knots[max(i-1,0)],knots[min(i+2,len(knots)-1)]
    dx=b[0]-a[0]
    u=(t-a[0])/dx
    return tuple(a[k]+(b[k]-a[k])*u*u*(3-2*u)+u*(1-u)*dx*((1-u)*(b[k]-c[k])/(b[0]-c[0])-u*(d[k]-a[k])/(d[0]-a[0])) for k in range(1,len(a)))

# Longitudinal stations: half beam, centre deck height, fender crown, hem.
hull=[(-2.29,.823,.412,.473,.122),(-2.18,.937,.496,.56,.122),(-1.91,.994,.56,.699,.124),
      (-1.47,1.003,.662,.814,.119),(-1.19,.992,.703,.796,.115),(-.89,.956,.739,.749,.115),
      (-.42,.935,.738,.715,.115),(.04,.929,.719,.704,.115),(.52,.968,.689,.742,.114),
      (.99,1.016,.706,.846,.122),(1.42,1.045,.775,.883,.145),(1.79,1.031,.793,.844,.178),
      (2.07,.985,.817,.816,.202),(2.238,.901,.843,.807,.248)]
axles=[-1.39,1.408]
def cross(y):
    w,h,k,b=loft(hull,y)
    dist=min(abs(y-i) for i in axles)
    arch=.351+sqrt(max(0,.394**2-dist**2)) if dist<=.394 else b+(.351-b)*max(0,1-(dist-.394)/.038)
    flare=max(0,min(1,(.68-dist)*4))
    # Surface lines flow across the wheel cut-out rather than following its vertical edges.
    d=k-max(arch,b+(.758-b)*exp(-(dist/.426)**2))
    e=k-arch
    return [(0,y,h),(.27*w,y,h-.003),(.46*w,y,h-.014),(.52*w,y,h-.022),(.56*w,y,h-.021),(.655*w,y,h*.45+k*.55),(.747*w,y,k-.004),
        (.793*w,y,k),(.842*w,y,k-.004),(.91*w,y,k-.18*d),(.966*w,y,k-.32*d),(.995*w,y,k-.43*d),
        (w,y,k-.48*d),((.989+.009*flare)*w,y,k-.51*d),((.939+.061*flare)*w,y,k-.57*d-.15*e),
        ((.922+.074*flare)*w,y,k-.27*d-.64*e),((.94+.055*flare)*w,y,arch)]
ys=sorted(set(span(-2.29,2.238,112)+[a+s*d for s in [-1,1] for a in axles for d in [.383,.389,.392,.394,.407,.432]]))
def mirror(pt,s): return (pt[0]*s,*pt[1:])
section('Coachwork')
for s in [-1,1]:
    grid(paint,[[mirror(p,s) for p in cross(y)] for y in ys],s<0)
    pipe(carbon,[mirror(cross(y)[-1],s) for y in ys if -.95<y<.97],.015)
    for a in axles:
        pipe(carbon,[mirror(cross(y)[-1],s) for y in ys if abs(y-a)<=.432],.007)
        grid(black,[[mirror(cross(y)[-1],s),(.74*s,y,cross(y)[-1][-1]-.003),(.74*s,y,.12)] for y in ys if abs(y-a)<.46],s<0)
    solid(carbon,[(s*x,y,.093) for x,y in [(.73,-1.05),(.942,-.998),(.961,.293),(1.012,.893),(.787,1.012)]],(0,0,.052))
    pipe(trim,[(s*.94,-.97,.121),(s*.966,.299,.121),(s*1.014,.883,.14)],.008)
    # Swept side intake pocket and bright upper crease.
    def flank(y,u):
        v=cross(y)
        p,q=v[int(u):int(u)+2]
        x,Y,z=Vector(p).lerp(Vector(q),u-int(u))
        return (s*(x+.004),y,z)
    grid(carbon,[[flank(y,13.14+r*(1.87-1.79*abs(y-.78))) for y in span(.413+.189*r,.953,14)] for r in span(0,1,7)],s>0)
    pipe(black,[flank(y,13.19) for y in span(.416,.949,15)],.01)
    pipe(black,[flank(.408-.105*sin((u-9)*.46),u) for u in span(8,15.9,29)],.0027)
    pipe(black,[flank(-.814+.069*sin((u-9)*.43),u) for u in span(8,15.9,29)],.0027)
    pipe(black,[flank(y,12.3) for y in span(.113,.249,9)],.01)
    pipe(trim,[flank(y,12.28) for y in span(.121,.243,9)],.006)
    pipe(carbon,[mirror(cross(y)[3],s) for y in span(-2.138,-.99,29)],.003)
solid(black,[(-.761,-2.25,.116),(.761,-2.25,.116),(.764,2.149,.116),(-.764,2.149,.116)],(0,0,.31))

# Floating canopy with continuous roof rails and black swept quarter glass.
canopy=[(-1.174,.687,.684,.58),(-1.03,.777,.691,.741),(-.674,.961,.714,.806),(-.303,1.119,.717,.823),
        (.022,1.184,.718,.825),(.362,1.178,.732,.821),(.597,1.141,.754,.812),(.916,1.042,.781,.783),
        (1.316,.921,.793,.718),(1.746,.804,.774,.62),(1.887,.757,.731,.592)]
if gt:
    canopy=[(-1.174,.687,.684,.58),(-.91,.738,.691,.741),(-.586,.888,.714,.806),(-.209,1.148,.717,.823),
        (.122,1.298,.718,.825),(.431,1.325,.732,.821),(.721,1.289,.754,.812),(1.036,1.164,.781,.783),
        (1.416,.958,.793,.718),(1.746,.814,.774,.62),(1.887,.757,.731,.592)]
def canopy_point(y,u):
    h,b,w=loft(canopy,y)
    f=max(0,min(1,(h-b)/.35))
    t=abs(u)
    return (u*w*(1-.09*f),y,h-(h-b)*(.14*t*t+.86*t**8))
section('Canopy')
for s in [-1,1]:
    def point(y,t):
        if t<=.8: return canopy_point(y,s*t)
        x,Y,z=canopy_point(y,s*.8)
        h,b,w=loft(canopy,y)
        v=(t-.8)*5
        return (x+(s*w-x)*(v+.28*v*(1-v)),y,z-(z-b+.037)*v)
    for y0,y1,a,b,mat in [(-1.17,-.245,0,.8,glass),(-.245,.593,0,.8,carbon),(.593,1.882,0,.8,glass),
        (-1.17,-.86,.8,1,glass),(-.86,.758,.8,1,glass),(.758,1.882,.8,1,paint)]:
        grid(mat,[[point(y,t) for t in span(a,b,9)] for y in span(y0,y1,22)],s<0)
    pipe(paint,[point(y,.8) for y in span(-1.11,1.84,65)],.022,9)
    pipe(carbon,[point(y,.814) for y in span(-.96,1.17,54)],.01)
    pipe(carbon,[point(y,.978) for y in span(-.764,.815,42)],.012)
    pipe(carbon,[point(.626+v*.204,.805+.181*v) for v in span(0,1,10)],.032)
    pipe(paint,[point(-.24-v*.612,.804+.186*v) for v in span(0,1,13)],.023)

    # Exterior mirrors with silver caps.
    pipe(carbon,[(s*.803,-.685,.764),(s*.988,-.62,.873)],.022,9)
    grid(paint,[[(s*(1+.119*cos(th)*cos(a)),-.608+.072*sin(th)*cos(a),.886+.042*sin(a)) for th in angles(18)] for a in span(-pi/2,pi/2,8)],s<0)
    grid(glass,[[(s*(1+.104*cos(th)*u),-.556+.019*(1-u*u),.886+.032*sin(th)*u) for th in angles(18)] for u in span(0,1,3)],s<0)

if gt:
    # Roof intake with recessed throat and bonnet extraction blades
    grid(carbon,[[(.18*u,y,z-.023*u**6) for u in span(-1,1,17)] for y,z in [(.04,1.36),(.089,1.385),(.28,1.39),(.55,1.362),(.78,1.265)]])
    solid(black,[(-.177,.04,1.24),(.177,.04,1.24),(.163,.04,1.36),(-.163,.04,1.36)],(0,.16,0))
    for sign in [-1,1]:
        for y in span(-1.68,-1.13,5):
            z=loft(hull,y)[1]
            solid(carbon,[(u*sign,y+v,z+.18*v+.018) for u,v in [(.26,0),(.5,0),(.5,.09),(.26,.09)]],(0,0,-.028))
for y in ([] if gt else span(1.03,1.644,5)):
    pipe(carbon,[canopy_point(y,t) for t in span(-.77,.77,24)],.022,8)

# Rear aperture: a continuous sculpted blade framed by rolled pearl edges.
section('Tail')
for sign,y in [(1,2.238),(-1,-2.29)]:
    for s in [-1,1]:
        p=cross(y)
        edge=[mirror(pt,s) for pt in p]
        anchor=(0,y-sign*.009,p[-1][-1])
        mesh(carbon,edge+[anchor],[(len(edge),i,i+1) if s==sign else (len(edge),i+1,i) for i in range(len(edge)-1)],False)
        grid(paint,[[mirror(pt,s) for pt in p[:11]],[(x*s,y+.029*sign,z-.041) for x,Y,z in p[:11]]],s!=sign)
        grid(carbon,[[(x*s,y+.029*sign,z-.041) for x,Y,z in p[:11]],[(x*s,y,z-.066) for x,Y,z in p[:11]]],s!=sign)
for s in [-1,1]:
    if gt:
        for x,r in [(.491,.074),(.72,.093)]:
            def annulus(mat,profile):
                grid(mat,[[(s*x+r*q*cos(t),y,.676+r*q*sin(t)) for t in angles(48)] for q,y in profile],s<0)
            annulus(black,[(1.22,2.24),(1.22,2.28),(1,2.303),(.54,2.301),(0,2.29)])
            annulus(trim,[(1.09,2.304),(1.,2.31),(.94,2.31)])
            annulus(red,[(.94,2.308),(.88,2.32),(.77,2.32),(.71,2.308)])
            annulus(glass,[(.59,2.31),(.38,2.318),(0,2.321)])
    else:
        for layer in range(2):
            line=[(s*x,2.282-y,z-layer*.034) for x,y,z in [(0,0,.702),(.34,.001,.706),(.67,.007,.735),(.817,.012,.729),(.859,.019,.674),(.731,.012,.663),(.59,.007,.661)]]
            if layer: line=line[:-3]
            else: line=line[3:]
            pipe(black,line,.023,10)
            pipe(red,[(x,y+.016,z) for x,y,z in line],.012 if layer==0 else .009,10)
        blade(red,[(s*.149,2.287,.704),(s*.35,2.286,.71),(s*.67,2.28,.738),(s*.812,2.276,.732)],.011)
    # Twin rolled shoulder frames.
    path=[(s*x,2.252+v,z) for x,v,z in [(.878,-.008,.655),(.899,-.003,.566),(.844,.016,.446),(.734,.027,.421),(.476,.032,.441),(.314,.033,.464),(.281,.032,.474),(.244,-.047,.48)]]
    pipe(paint,path,.036,10)
    pipe(carbon,[(x,y,z-.041) for x,y,z in path],.013,7)
    pipe(paint,[(s*.89,2.224,.638),(s*.901,2.161,.578),(s*.932,2.068,.494),(s*.974,1.878,.516)],.036,9)
    solid(carbon,[(s*x,2.244,z) for x,z in [(.261,.496),(.404,.505),(.736,.441),(.834,.497),(.925,.572),(.902,.365),(.742,.286),(.677,.409),(.282,.425)]],(0,.026,0))
    # Louvered panel with vertical stiffeners.
    for k in range(7):
        z=.473+.023*k
        blade(black,[(s*.359,2.249,z),(s*.773,2.249,z)],.021)
        pipe(carbon,[(s*.36,2.255,z+.009),(s*.788,2.255,z+.009)],.004,5)
    for x in span(.369,.784,16):
        pipe(carbon,[(s*x,2.259,.466),(s*(x+.041),2.259,.622)],.004,5)
    # Inverted winglets and diffuser channels.
    for x in [.067,.178,.287,.399,.691,.818]:
        solid(carbon,[(s*x,y,z) for y,z in [(1.884,.173),(2.293,.178),(2.317,.235),(2.28,.332),(1.884,.31)]],(.014*s,0,0))
        pipe(trim,[(s*x,2.297,.182),(s*x,2.32,.233),(s*x,2.284,.326)],.003,5)
    def ring_profile(x,z,ry,rz,profile,mat):
        grid(mat,[[(s*x+ry*q*cos(a),y,z+rz*q*sin(a)) for a in angles(40)] for q,y in profile])
    if not gt:ring_profile(.547,.325,.134,.08,[(1.06,2.246),(1.06,2.3),(.97,2.318),(.86,2.302)],trim)
    if not gt:ring_profile(.547,.325,.134,.08,[(.86,2.302),(.86,2.244),(0,2.244)],black)
    if not gt:ring_profile(.547,.325,.134,.08,[(.724,2.277),(.68,2.28)],carbon)
    pipe(red,[(s*.733,2.285,.367),(s*.807,2.282,.379)],.007)
    if gt:
        ring_profile(.168,.505,.057,.057,[(1.1,2.277),(1.1,2.33),(.87,2.334)],trim)
        ring_profile(.168,.505,.057,.057,[(.87,2.332),(.7,2.3),(0,2.3)],black)
# Tail centre plate with machined edge and original diagonal insignia.
solid(carbon,[(-.31,2.243,.46),(.31,2.243,.46),(.383,2.243,.646),(-.383,2.243,.646)],(0,.018,0))
solid(trim,[(-.235,2.266,.451),(.235,2.266,.451),(.235,2.266,.568),(-.235,2.266,.568)],(0,.006,0))
solid(black,[(-.23,2.272,.458),(.23,2.272,.458),(.23,2.272,.561),(-.23,2.272,.561)],(0,.007,0))
for k in range(4):
    z=.36+.019*k
    blade(black,[(-.371,2.264,z-.019),(-.243,2.27,z),(.243,2.27,z),(.371,2.264,z-.019)],.013)
for k in range(3):
    x=(k-1)*.043
    solid(rim,[(x-.031,2.277,.702),(x-.003,2.277,.702),(x+.034,2.277,.752),(x+.006,2.277,.752)],(0,.007,0))
glyphs={
    "D":[(0,0),(0,1),(.63,1),(1,.71),(1,.28),(.68,0),(0,0)],
    "S":[(1,1),(0,1),(0,.5),(1,.5),(1,0),(0,0)],
    "P":[(0,0),(0,1),(1,1),(1,.46),(0,.46)],
    "0":[(0,0),(0,1),(1,1),(1,0),(0,0)],"1":[(.35,.74),(.72,1),(.72,0)]}
for i,g in enumerate("" if gt else "DSP 01"):
    if g==' ': continue
    pipe(paint,[((i-2.5)*.057+(x-.5)*.037,2.282,.482+.054*y) for x,y in glyphs[g]],.0045,6)
solid(carbon,[(-.779,1.642,.134),(.779,1.642,.134),(.884,2.291,.212),(-.884,2.291,.212)],(0,0,.08))
blade(red,[(-.108,2.295,.249),(.108,2.295,.249)],.016)
# Carbon swan-neck wing with swept endplates, two strakes and milled mounts
section("Airfoil")
def foil(x,t):
    return (x,2.13-.16*x*x+.12*t,1.047+.042*x*x+.02*t+.017*t*t)
grid(carbon,[[foil(x,t) for x in span(-.976,.976,52)] for t in span(-1,1,16)])
grid(carbon,[[(x,y,z-.022) for x,y,z in [foil(u,t) for u in span(-.976,.976,52)]] for t in span(1,-1,16)])
for t in [-1,1]:
    pipe(carbon,[(x,y,z-.011) for x,y,z in [foil(u,t) for u in span(-.976,.976,52)]],.012,10)
for s in [-1,1]:
    solid(carbon,[(s*.97,y,z) for y,z in [(1.805,1.014),(2.115,.978),(2.139,1.165),(1.988,1.142),(1.86,1.109)]],(s*.015,0,0))
    for d in [-.021,.021]:
        solid(carbon,[(s*(.48+d),y,z) for y,z in [(1.783,.71),(2.005,.74),(2.17,1.055),(2.007,1.045)]],(s*.014,0,0))
        pipe(trim,[(s*(.48+d),2.015,.809),(s*(.48+d),2.141,1.038)],.007)
    solid(trim,[(s*.40,1.84,.80),(s*.575,1.84,.80),(s*.556,2.025,.80),(s*.439,2.025,.80)],(0,0,.018))
    for y,z in [(2.061,1.072),(2.013,1.064)]:
        pipe(trim,[(s*.98,y,z),(s*.989,y,z)],.007,10)
section('Nose')
solid(carbon,[(-.785,-2.36,.078),(.785,-2.36,.078),(.967,-2.136,.078),(.967,-1.751,.078),(-.967,-1.751,.078),(-.967,-2.136,.078)],(0,0,.047))
for s in [-1,1]:
    pipe(paint,[(s*.343,-2.346,.123),(s*.484,-2.341,.318),(s*.744,-2.315,.35),(s*.826,-2.311,.314),(s*.908,-2.201,.173),(s*.91,-2.091,.132)],.042,10)
    for z in span(.145,.319,7):
        pipe(black,[(0,-2.302,z),(s*.38,-2.302,z)],.011,5)
    # Blade DRLs wrap into the fender channels.
    for j in range(2):
        path=[(s*.46,-2.321,.401+.034*j),(s*.601,-2.319,.412+.033*j),(s*.729,-2.315,.423+.033*j),(s*.809,-2.279,.429+.033*j)]
        pipe(black,path,.024,9)
        pipe(white,[(x,y-.016,z+.005) for x,y,z in path],.012,8)
    path=[mirror(cross(y)[7],s) for y in span(-2.288,-1.938,12)]
    pipe(black,path,.025,9)
    pipe(white,[(x,y-.005,z+.021) for x,y,z in path],.011,8)
    solid(black,[(s*x,-2.301,z) for x,z in [(.381,.376),(.563,.39),(.788,.419),(.791,.495),(.412,.446)]],(0,-.016,0))
    for z in span(.157,.285,4):
        blade(black,[(s*.482,-2.311,z),(s*.821,-2.311,z+.014)],.026)
    for y in span(-1.483,-1.254,5):
        pipe(carbon,[mirror(cross(y)[i],s) for i in [6,7,8]],.008)
    for y in span(1.246,1.592,6):
        pipe(carbon,[mirror(cross(y)[i],s) for i in [5,6,7]],.009)

# Split-spoke forged rims with tread shoulders, centre lock and inset discs.
for s in [-1,1]:
    for i,a in enumerate(axles):
        c=.841 if i==0 else .868
        section('Wheel'+('F' if i==0 else 'R')+('R' if s>0 else 'L'),(c*s,a,.351))
        def polar(x,r,t): return ((c+x)*s,a+r*cos(t),.351+r*sin(t))
        def lathe(mat,profile,n=52):
            grid(mat,[[polar(x,r,t) for t in angles(n)] for x,r in profile],s<0)
        lathe(rubber,[(-.153,.263),(-.153,.308),(-.14,.335),(-.122,.35),(-.093,.351),(-.088,.346),(-.083,.351),(-.013,.351),(-.008,.344),(-.003,.351),(.064,.351),(.069,.346),(.074,.351),(.121,.35),(.138,.343),(.149,.328),(.153,.307),(.153,.277),(.146,.26),(-.153,.263)],64)
        lathe(black,[(.153,.319),(.155,.317),(.155,.314),(.153,.312)],64)
        lathe(carbon,[(-.146,.259),(.145,.268),(.146,.245),(-.146,.244),(-.146,.024)])
        lathe(rim,[(.137,.268),(.154,.268),(.156,.261),(.142,.253)])
        lathe(trim,[(.068,.04),(.07,.214),(.082,.214),(.082,.04)])
        lathe(carbon,[(.083,.187),(.083,.183)])
        lathe(black,[(.084,.144),(.084,.14)])
        for t in angles(28)[:-1]:
            mesh(black,[polar(.083,.165+.008*sin(q),t+.039*cos(q)) for q in angles(6)[:-1]],[tuple(range(6))])
        for t in angles(7)[:-1]:
            for j in [-1,1]:
                points=[polar(.131,r,t+j*b+.2*(r/.254)**2) for r,b in [(.034,.09),(.111,.037),(.254,.119),(.258,.196),(.11,.222)]]
                solid(rim,points,(s*.018,0,0))
        lathe(carbon,[(.076,.057),(.146,.059),(.158,.047),(.16,0)],24)
        lathe(rim,[(.16,.031),(.17,.031),(.17,.024)],12)
        lathe(ember,[(.17,.024),(.17,0)],16)
        section('Caliper')
        solid(ember,[((c+.086)*s,a+dy,.351+dz) for dy,dz in [(.114,-.105),(.183,-.109),(.208,-.066),(.208,.081),(.166,.105),(.113,.096)]],(s*.04,0,0))

# Weave a tile of two-over-two twill for the exposed composite trim.
texture=bpy.data.images.new('Twill',width=128,height=128)
pixels=[]
for j in range(128):
    for i in range(128):
        warp=(i//8+j//8)%4 < 2
        u=i if warp else j
        shade=(.58+.33*sin(pi*(u%8+.5)/8)+.1*(u%2))*(1.21 if warp else .91)
        pixels.extend([.146*shade,.166*shade,.192*shade,1])
texture.pixels[:]=pixels
texture.pack()
tree=carbon.node_tree
sampler=tree.nodes.new('ShaderNodeTexImage')
sampler.image=texture
sampler.location=(-560,290)
tree.links.new(sampler.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])

def assemble(runtime=False):
    # Maintain per-part mesh objects in the source file, combine fixed surfaces for the GPU.
    grouped={}
    for (g,mat,smooth),(verts,faces) in batches.items():
        source=g
        if runtime and not g.name.startswith('Wheel'): g=chassis
        v,f,n=grouped.setdefault((g,mat),([],[],[]))
        start=len(v)
        if gt and source.name=="Airfoil":
            verts=[(x*1.04,y+.045,z+.28*min(1,max(0,(z-.80)/.225))) for x,y,z in verts]
        v.extend(verts)
        f.extend(tuple(i+start for i in face) for face in faces)
        n.extend([smooth]*len(faces))
    for (g,mat),(verts,faces,smoothing) in grouped.items():
        name='SM_'+g.name+'_'+mat.name
        data=bpy.data.meshes.new(name)
        data.from_pydata(verts,[],faces)
        data.materials.append(mat)
        for poly,sm in zip(data.polygons,smoothing): poly.use_smooth=sm
        data.validate()
        data.update()
        if mat==carbon:
            uv=data.uv_layers.new(name='Twill UV')
            for loop in data.loops:
                x,y,z=verts[loop.vertex_index]
                uv.data[loop.index].uv=(6.3*x+3*y+1.6*z,5*y-2*x+6.3*z)
        if mat==paint:
            ao=data.color_attributes.new(name='Underbody',type='BYTE_COLOR',domain='POINT')
            for idx,(x,y,z) in enumerate(verts):
                shade=.56+.44*max(0,min(1,(z-.135)/.59))
                ao.data[idx].color=(shade,shade,shade,1)
        obj=bpy.data.objects.new(name,data)
        scene.collection.objects.link(obj)
        obj.parent=g

assemble()
bpy.ops.wm.save_as_mainfile(filepath=str(base/('art/Obsidian.blend' if gt else 'art/Velocity.blend')),compress=True)
# Rebatch in memory only. Never overwrite the editable hierarchy.
for obj in list(scene.objects):
    if obj.type=='MESH':
        bpy.data.objects.remove(obj,do_unlink=True)
section('Body')
chassis=group
assemble(runtime=True)
bpy.ops.export_scene.gltf(filepath=str(base/('public/gt.glb' if gt else 'public/car.glb')),export_format='GLB',export_yup=True,export_materials='EXPORT')
