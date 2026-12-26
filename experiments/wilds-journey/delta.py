"""Additional editable meshes for the flooded sanctuary. Units are metres."""
from pathlib import Path
R=Path(__file__).resolve().parent
src=(R/'atelier.py').read_text(encoding='utf8')
exec(src[:src.index('for j in range(3):\n    trunk=')].replace('work/plants.blend','LivingGates.blend'))
out=R/'assets'/'delta.glb'
scene=R/'Floodplain.blend'
if scene.exists() or out.exists(): raise FileExistsError('Generate in a fresh sibling copy')
rng.seed(2182048)
old=set(bpy.data.objects)
stone=group('07 • Drowned precinct | gates and sanctuary')
trees=group('08 • Floodplain emergents | epiphytes')
def rotate(start,a):
    for i in range(start,len(verts)):
        x,y,z=verts[i]
        verts[i]=(x*cos(a)+z*sin(a),y,z*cos(a)-x*sin(a))
def sides(fn):
    for i in range(4):
        k=len(verts);fn(i);rotate(k,i*pi/2)
def stepped(w,y,h):
    for lift,span,t in [(0,.3,.34),(.34,1,.28),(.62,1.65,h)]:
        box(0,y+lift+t*.5,0,w+span,t,w+span)
def post(x,z,y,h,r):
    for a,b,s in [(0,.1,1.46),(.1,.17,1.14),(.17,.8,.9),(.8,.9,1.22),(.9,1,1.53)]:
        box(x,y+(a+b)*.5*h,z,r*s,(b-a)*h,r*s)
# Projecting buttresses leave tall dark niches between galleries.
for tier in range(5):
    w=55-tier*8.45;y=tier*6.2
    box(0,y+2.69,0,w-4.6,5.48,w-4.6)
    def gallery(side):
        n=round(w/4.1)
        for j in range(n+1):
            x=(j/n-.5)*(w-2)
            if j in (0,n) or j%3==0:
                box(x,y+2.56,w/2-1,2,5.16,3.3)
                box(x,y+2.59,w/2+.76,.96,3.83,.37)
            elif not (tier==2 and j in (1,2) and side==1):
                box(x,y+2.63,w/2-.29,1.18,5.34,1.32)
                box(x,y+4.98,w/2-.29,1.94,.68,1.89)
            box(x,y+.43,w/2-.25,2.1,.86,2)
    sides(gallery)
    stepped(w,y+5.24,.37)
box(0,-4,0,57,8.14,57)
for i in range(88):
    run=34-i*.303
    box(0,i*.35+.13,run,7.4,.41,.5)
    for s in [-1,1]:
        if i%4==0:box(4.27*s,i*.35+.04,run-.33,1.25,2.18,1.47)
for x in [-6,-2,2,6]:
    for z in [-6,6]:post(x,z,31,6.1,1.32)
for z in [-2,2]:
    for x in [-6,6]:post(x,z,31,6.1,1.32)
stepped(13,37,.49)
box(0,39.24,0,11.1,2.51,11.1)
stepped(11.4,40,.42)
emit('citadel','stone',stone,.058)
# Temple crest, stepped lotus ribs and nested openings. Also usable as a small votive tower.
box(0,1.6,0,12,3.35,12)
stepped(12,3,.37)
for i in range(3):
    w=11-i*2.05;y=4+i*5.3
    def crown(side):
        for x in [-.408,-.19,.19,.408]:
            box(x*w,y+2,w*.403,1.13,4.41,1.36)
            box(x*w,y+2,w*.403+.74,.55,3.66,.31)
        for j in range(3):
            box(0,y+4.13-j*.42,w*.44,3.1-j*.86,.42,1.31)
    sides(crown)
    stepped(w,y+4.23,.47)
for i in range(10):
    w=7.4-i*.691
    box(0,20.22+i*.86,0,w,1,w)
    box(0,20.55+i*.86,0,w+.59,.28,w+.59)
for i in range(8):
    a=tau*i/8
    tube([(cos(a)*r,y,sin(a)*r,b) for r,y,b in [(4.52,20,.64),(3.64,23,.52),(2.09,26,.4),(.4,29,.12)]],6)
tube([(0,28,0,.58),(0,29,0,.84),(0,32,0,.04)],9)
emit('crown','stone',stone,.038)
# Pierced gate cornice with rosettes, layered surrounds, worn pilasters.
for s in (-1,1):
    for i in range(5):
        x=s*(6.53+i*.244)
        box(x,4.48,2.31+i*.2,.3,9.22,.51)
    for i in range(4):
        x=s*(7.35+i*1.63)
        for j in range(9):
            box(x,1.01+1.86*j,3.54-j*.067,u(1.04,1.39),1.82,.84,u(-.02,.02))
            box(x,1.01+1.86*j,3.99-j*.067,.72,1.39,.18)
        for j in range(4):
            box(x,16.67+j*.37,2.94,1.4+j*.12,.38,1.55+j*.14)
for i in range(3):
    box(0,9.47+i*.32,2.45+i*.25,14.4+i*.78,.32,.42)
    box(0,12.92+i*.28,2.93,16.8+i*.48,.29,.47)
for i in range(13):
    x=(i-6)*1.22
    for j in range(8):
        a=j*pi/4
        box(x+.37*cos(a),11.5+.37*sin(a),3.08,.42,.16,.21,a)
    tube([(x,11.5,3.02,.26),(x,11.5,3.34,.159)],8)
emit('carving','stone',stone,.029)
# Rings of split voussoirs applied to the three cloud arches.
for i in range(23):
    a=pi*(i+.5)/23
    for r,h in [(6.61,.36),(7.43,1.21),(8.24,.32)]:
        box(r*cos(a),7+r*sin(a),2.05,h,.131*r,.75,a)
for s in [-1,1]:
    for j in range(8):box(7.43*s,j*.91+.44,2.04,1.98,.875,.66)
emit('voussoir','stone',stone,.039)
# Overgrowth attached at the cornice and branching down the face.
for i in range(7):
    x=u(-3.2,3.2);h=u(2.6,7.1);z=u(.12,.43);w=u(.059,.18)
    path=[(x+sin(j*.84+i)*.34,-h*j/10,z+.23*sin(j*1.26+i),w*(1-j*.088)) for j in range(11)]
    tube(path,6)
    a,b,c,_=path[5]
    tube([(a,b,c,.055),(a+.55,b-.6,c,.042),(a+.44,b-1.39,c,.019)],5)
emit('tangle','bark',trees)
def lump(x,y,z,r,h,n=10):
    k=len(verts)
    for t,w in [(-.81,.77),(-.12,1),(.51,.8),(.85,.43),(1,.035)]:
        for j in range(n):
            a=tau*j/n;rad=r*w*u(.79,1.18)
            verts.append((x+cos(a)*rad,y+h*(t+u(-.14,.14)),z+sin(a)*rad))
    for i in range(4):
        for j in range(n):
            a=k+n*i+j;b=k+n*i+(j+1)%n
            face([a,a+n,b+n,b])
for i in range(25):
    a=tau*i/25
    lump(27*cos(a),-.93,26*sin(a),u(6,13),u(3.6,10.4),8)
lump(0,-3,0,34,10,21)
emit('reef','stone',stone)
for i in range(19):
    a=i*2.4;r=u(0,3.88)
    lump(r*cos(a),2-r*.73,r*sin(a),u(1.9,3.2),u(1.43,2.74),7)
emit('thicket','loam',trees)
# Fluted kapok, climbing strangler and forked rain tree, matched to canopy sites.
for j in range(3):
    ht=[31,24,19][j]
    def spine(t):
        return (sin(t*5+j)*t*(1.26+j),ht*t,cos(t*5+j)*t*2.3)
    for i in range([1,5,2][j]):
        pts=[]
        for k in range(15):
            t=k/14
            x,y,z=spine(t);a=i*2.4+(.55+j*3.1)*t
            reach=[0,1.16+.45*sin(a),.92+3.8*t*t][j]
            pts.append((x+reach*cos(a),y-1,z+reach*sin(a),[2.9,1.21,1.74][j]*(1-.84*t)))
        tube(pts,16,.16)
    for i in range(13):
        a=i*2.4;length=u(4.1,6.4)
        tube([(cos(a+.36*t)*length*t,y,sin(a+.36*t)*length*t,w) for t,y,w in
              [(.14,u(6,10),.45),(.34,4,.6),(.54,2,.52),(.72,.86,.41),(.91,.24,.25),(1.12,-1,.11)]],8,.14,[3.05,1.68,2.1][j])
    for i in range(11):
        phase=i*2.4;t=u(.43,.78)
        x,y,z=spine(t);L=u(6,10)+j*1.61
        branch=[(x+cos(phase+.41*b)*L*b,y+b*5+sin(b*6)*1.06,z+sin(phase+.41*b)*L*b,r) for b,r in [(0,1.08),(.19,.87),(.41,.61),(.72,.43),(1,.21),(1.17,.039)]]
        tube(branch,9,.12)
        for m in (2,3):
            a,b,c,r=branch[m]
            tube([(a,b,c,r*.75),(a+cos(phase-1)*2,b+1,c+sin(phase-1)*2,.31),(a+cos(phase-1)*4,b+4,c+sin(phase-1)*4,.077)],6)
            if j:
                tube([(a+.16*sin(k),b-k*.81,c+.27*cos(k),.095-.006*k) for k in range(8)],5)
    emit('elder'+str(j),'bark',trees)
bpy.ops.object.select_all(action='DESELECT')
parts=sorted(set(bpy.data.objects)-old,key=lambda o:o.name)
for i,o in enumerate(parts):
    o.location=((i%4)*105,-(9+i//4)*99,0)
    o.select_set(True)
    assert o.data.uv_layers.active and o.active_material
assert len(parts)==10
bpy.ops.wm.save_as_mainfile(filepath=str(scene),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out),use_selection=True,export_apply=True,export_materials='EXPORT',export_texcoords=True,export_yup=True)
print([o.name for o in parts])
