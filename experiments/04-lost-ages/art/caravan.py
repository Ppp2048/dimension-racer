"""Dimension SP • caravan camel. Run blender -b --python-exit-code 1 -P art/caravan.py
A dromedary built from anatomical sections, then fused, creased and groomed,
with a woven blanket, pack frame, sacks, water skins and halter. In metres,
nose towards +X, feet where src/walker.js expects them. Writes
public/caravan.glb and leaves dromedary.glb and walker.glb as they are.
"""
import json, struct, subprocess, sys, tempfile, time
from math import cos, exp, pi, sin
from pathlib import Path
from random import Random
import bpy
from mathutils import Vector as V, noise
from mathutils.bvhtree import BVHTree

root = Path(__file__).resolve().parents[1]
began = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(4417)
sat = lambda x: max(0., min(1., x))
def smooth(a, b, x):
    t = sat((x-a)/(b-a)); return t*t*(3-2*t)

def build(name, verts, faces, colours=None):
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    ob = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(ob)
    if colours:
        layer = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='POINT')
        mesh.color_attributes.active_color = layer
        for i, c in enumerate(colours): layer.data[i].color = (*c, 1)
    return ob

def spline(rows, t):
    """Catmull-Rom through any number of columns."""
    n = len(rows)-1; f = min(t*n, n-1e-6); i = int(f); f -= i
    a, b, c, d = rows[max(0, i-1)], rows[i], rows[i+1], rows[min(n, i+2)]
    return [.5*(2*q+(r-p)*f+(2*p-5*q+4*r-s)*f*f+(3*q-p-3*r+s)*f**3) for p, q, r, s in zip(a, b, c, d)]

def loft(rows, sides=20, steps=6, box=2.):
    """rows: x, y, z, half width across the animal, half depth in its plane."""
    count = (len(rows)-1)*steps+1
    path = [spline(rows, i/(count-1)) for i in range(count)]
    verts, faces = [], []
    for i, p in enumerate(path):
        a, b = path[max(0, i-1)], path[min(count-1, i+1)]
        along = V((b[0]-a[0], b[1]-a[1], b[2]-a[2])).normalized()
        across = V((0, 1, 0)); across = (across-along*along.dot(across)).normalized()
        up = along.cross(across)
        for j in range(sides):
            t = 2*pi*j/sides; c, s = cos(t), sin(t)
            c = abs(c)**(2/box)*(1 if c > 0 else -1); s = abs(s)**(2/box)*(1 if s > 0 else -1)
            verts.append(V(p[:3])+across*c*max(.002, p[3])+up*s*max(.002, p[4]))
    for i in range(count-1):
        for j in range(sides):
            k = (j+1) % sides
            faces.append((i*sides+j, i*sides+k, (i+1)*sides+k, (i+1)*sides+j))
    faces += [tuple(range(sides))[::-1], tuple(range((count-1)*sides, count*sides))]
    return verts, faces

def lump(center, radius, sides=16):
    verts, faces = [], []
    rings = 10
    for i in range(rings+1):
        a = pi*i/rings
        for j in range(sides):
            b = 2*pi*j/sides
            verts.append(V(center)+V((radius[0]*sin(a)*cos(b), radius[1]*sin(a)*sin(b), radius[2]*cos(a))))
    for i in range(rings):
        for j in range(sides):
            k = (j+1) % sides
            faces.append((i*sides+j, (i+1)*sides+j, (i+1)*sides+k, i*sides+k))
    return verts, faces

parts = []
# Barrel: narrow croup, deep chest, belly drawn up towards the flank.
parts.append(loft([(x, 0, (top+low)/2, w, (top-low)/2) for x, w, top, low in [
    (-.90, .07, 1.58, 1.42), (-.79, .185, 1.68, 1.27), (-.62, .235, 1.765, 1.20), (-.40, .245, 1.80, 1.175),
    (-.15, .285, 1.80, 1.09), (.10, .305, 1.80, 1.02), (.30, .285, 1.785, .985), (.48, .235, 1.73, 1.02), (.63, .15, 1.60, 1.12)]], 28))
# One hump, leaning back slightly, with loose edges.
parts.append(loft([(-.12, 0, 1.70, .20, .43), (-.13, 0, 1.83, .165, .335), (-.15, 0, 1.95, .118, .235), (-.17, 0, 2.045, .07, .145), (-.18, 0, 2.09, .02, .05)], 24))
# The neck leaves the chest low and swings up in one long curve.
parts.append(loft([(.42, 0, 1.45, .17, .28), (.62, 0, 1.36, .135, .235), (.80, 0, 1.31, .105, .175), (.96, 0, 1.38, .09, .14),
    (1.07, 0, 1.55, .079, .12), (1.12, 0, 1.75, .072, .108), (1.135, 0, 1.94, .07, .10), (1.16, 0, 2.08, .074, .095)], 22))
# Skull and jaw. A heavy brow, dished nose and full, split lip.
parts.append(loft([(1.09, 0, 2.085, .058, .082), (1.15, 0, 2.125, .086, .102), (1.225, 0, 2.128, .095, .106), (1.30, 0, 2.098, .085, .102),
    (1.375, 0, 2.058, .070, .090), (1.44, 0, 2.026, .066, .082), (1.495, 0, 1.996, .067, .076), (1.535, 0, 1.968, .046, .052)], 22, box=2.3))
parts.append(loft([(1.14, 0, 2.045, .078, .084), (1.23, 0, 2.008, .074, .074), (1.32, 0, 1.976, .060, .060), (1.405, 0, 1.950, .053, .050), (1.465, 0, 1.928, .050, .042), (1.50, 0, 1.915, .030, .026)], 18))
parts.append(lump((.35, 0, .985), (.13, .095, .055)))
for side in (-1, 1):
    parts += [lump((1.268, side*.072, 2.178), (.066, .036, .027)), lump((1.488, side*.036, 1.975), (.046, .034, .050)),
        lump((1.205, side*.060, 2.065), (.080, .030, .070))]
    parts.append(loft([(1.165, side*.066, 2.185, .022, .02), (1.135, side*.088, 2.232, .028, .016), (1.112, side*.099, 2.277, .019, .011), (1.10, side*.10, 2.30, .006, .005)], 10))
    y = side*.193
    # Shoulder blade, elbow, long forearm, broad knee, thin cannon.
    parts.append(loft([(.43, side*.115, 1.70, .075, .115), (.475, side*.155, 1.52, .10, .165), (.455, side*.183, 1.32, .098, .165), (.45, side*.190, 1.14, .076, .118),
        (.49, y, .97, .055, .074), (.525, y, .80, .045, .055), (.548, y, .655, .055, .061), (.553, y, .585, .051, .053),
        (.546, y, .46, .034, .038), (.536, y, .27, .033, .038), (.536, y, .155, .045, .049), (.565, y, .075, .052, .062)], 16, 5))
    # Haunch, stifle, gaskin, a sharp hock set well back, thin cannon.
    parts.append(loft([(-.60, side*.115, 1.66, .10, .16), (-.565, side*.158, 1.46, .125, .215), (-.515, side*.182, 1.27, .118, .195), (-.49, side*.190, 1.11, .084, .135),
        (-.55, y, .945, .057, .086), (-.645, y, .795, .041, .058), (-.71, y, .675, .049, .064), (-.708, y, .60, .044, .051),
        (-.678, y, .44, .033, .038), (-.645, y, .25, .033, .038), (-.637, y, .15, .044, .048), (-.60, y, .075, .051, .060)], 16, 5))
    # Point of the hip, and the wide two-toed pads.
    parts.append(lump((-.64, side*.150, 1.655), (.11, .065, .075)))
    for x in (.592, -.562):
        parts.append(lump((x-.018, y, .046), (.108, .094, .046)))
        for toe in (-1, 1): parts.append(lump((x+.045, y+toe*.043, .040), (.066, .046, .039)))
parts.append(loft([(-.86, 0, 1.60, .042, .045), (-.93, .01, 1.45, .026, .028), (-.955, .02, 1.27, .019, .02), (-.975, .03, 1.10, .02, .021), (-.985, .035, .97, .032, .033), (-.985, .035, .88, .01, .01)], 12))

verts, faces = [], []
for v, f in parts:
    n = len(verts); verts += v; faces += [tuple(i+n for i in q) for q in f]
hide = build('Walker', verts, faces)
bpy.context.view_layer.objects.active = hide; hide.select_set(True)
hide.data.remesh_voxel_size = .0092
bpy.ops.object.voxel_remesh()
mod = hide.modifiers.new('fuse', 'SMOOTH'); mod.iterations = 7; mod.factor = .6
bpy.ops.object.modifier_apply(modifier=mod.name)
mesh = hide.data
def tight(p):
    """Where hide lies thin over bone or tendon."""
    x, y, z = p; return 1-smooth(.9, 1.15, z)
normals = [v.normal.copy() for v in mesh.vertices]
for v in mesh.vertices:
    x, y, z = v.co; n = normals[v.index]; a = abs(y); d = 0.
    side = smooth(.35, .8, abs(n.y))
    # Ribs, the hollow before the hip, shoulder blade, thigh and neck cords.
    ribs = smooth(-.36, -.22, x)*(1-smooth(.22, .34, x))*smooth(1.12, 1.28, z)*(1-smooth(1.55, 1.70, z))
    d += .0016*ribs*side*sin((x+.22*(z-1.4))*72)
    d -= .012*exp(-((x+.40)/.09)**2-((z-1.52)/.12)**2)*side
    d += .010*exp(-((x-.44-.35*(z-1.45))/.035)**2)*smooth(1.25, 1.4, z)*(1-smooth(1.62, 1.75, z))*side
    d -= .012*exp(-((x-.33-.25*(z-1.4))/.045)**2)*smooth(1.2, 1.35, z)*(1-smooth(1.55, 1.7, z))*side
    d -= .008*exp(-((x+.60+.5*(z-1.2))/.03)**2)*smooth(1.05, 1.2, z)*(1-smooth(1.45, 1.6, z))*side
    d -= .008*exp(-((x-.99-.25*(z-1.5))/.028)**2)*smooth(1.35, 1.5, z)*(1-smooth(1.9, 2.0, z))*side
    d -= .007*(exp(-((x-.51)/.012)**2)+exp(-((x+.672)/.012)**2))*smooth(.2, .28, z)*(1-smooth(.48, .55, z))
    # Folds where the neck and the knees bend, and calloused joints.
    d += .0035*sin(z*150+x*40)*exp(-((x-1.03)/.09)**2-((z-1.42)/.13)**2)*side
    d += .0025*sin(z*210)*(exp(-((z-.62)/.06)**2)+exp(-((z-.15)/.05)**2))
    # Cheek hollow, nostril slit, split lip and the line of the mouth.
    d -= .006*exp(-((x-1.34)/.05)**2-((z-2.06)/.03)**2)*side
    d -= .016*exp(-((x-1.508+.6*(z-2.002))/.011)**2-((z-2.002)/.021)**2)*smooth(.012, .03, a)
    d -= .013*exp(-(y/.006)**2)*smooth(1.515, 1.535, x)*(1-smooth(1.98, 2.01, z))
    mouth = 1.936+.24*(1.52-x)
    d -= .012*exp(-((z-mouth)/.0065)**2)*smooth(1.33, 1.40, x)*(1-smooth(1.40, 1.6, x)*.2)
    d -= .010*exp(-((x-1.285)/.026)**2-((z-2.143)/.017)**2)*side
    q = v.co
    d += .0022*noise.noise(q*21)+.0011*noise.noise(q*58)+.004*noise.noise(q*5.3)*(1-tight(q))
    v.co += n*d
mesh.update()
mod = hide.modifiers.new('thin', 'DECIMATE'); mod.ratio = min(1, 46000/(2*len(mesh.polygons)))
bpy.ops.object.modifier_apply(modifier=mod.name)
mesh = hide.data
for poly in mesh.polygons: poly.use_smooth = True
mesh.update(); mesh.calc_loop_triangles()
bvh = BVHTree.FromPolygons([v.co for v in mesh.vertices], [f.vertices[:] for f in mesh.polygons])
print('hide', len(mesh.loop_triangles), round(time.time()-began, 1))

def shaggy(p):
    x, y, z = p
    hump = smooth(1.86, 2.0, z)*(1-smooth(.2, .4, abs(x+.14)))
    throat = smooth(.62, .8, x)*(1-smooth(1.10, 1.18, x))*smooth(1.1, 1.2, z)*(1-smooth(1.55, 2.0, z-.55*(x-.8)))
    poll = exp(-((x-1.13)/.06)**2-((z-2.21)/.06)**2)
    shoulder = .55*exp(-((x-.42)/.16)**2-((z-1.62)/.14)**2)
    return min(1., hump+throat*.8+poll+shoulder)
cast = Random(9)
def occlusion(p, n, reach=.3, rays=10):
    hit = 0.
    for _ in range(rays):
        d = (n*1.05+V((cast.gauss(0, 1), cast.gauss(0, 1), cast.gauss(0, 1))).normalized()).normalized()
        where = bvh.ray_cast(p+n*.004, d, reach)[3]
        if where is not None: hit += 1-where/reach
    return hit/rays
layer = mesh.color_attributes.new(name='Pelt', type='BYTE_COLOR', domain='POINT')
mesh.color_attributes.active_color = layer
for v in mesh.vertices:
    p, n = v.co, v.normal; x, y, z = p
    tone = .90+.16*noise.noise(p*3.1)+.13*noise.noise(p*17)+.10*noise.noise(p*70)
    tone *= 1-.62*occlusion(p, n)
    # Pale belly and inner legs, dark hump tip, knees, muzzle and feet.
    pale = smooth(.2, -.7, n.z)*smooth(.95, 1.1, z)*.30+.10*smooth(1.33, 1.48, x)*smooth(1.96, 2.02, z)
    dark = .34*shaggy(p)+.30*exp(-((z-.63)/.045)**2)*smooth(-.2, .6, abs(n.x))+.50*smooth(.075, .02, z)
    dark += .34*smooth(1.50, 1.535, x)+.6*(x < -.94)*smooth(1.12, .98, z)
    dark += .55*exp(-((x-1.508+.6*(z-2.002))/.012)**2-((z-2.002)/.021)**2)
    c = V((.44, .262, .128)).lerp(V((.60, .43, .27)), sat(pale*2))
    layer.data[v.index].color = (*(c*tone*(1-sat(dark)*.72)), 1)

# Eyes, lashes and nothing else, so that they alone can shine.
verts, faces = [], []
for side in (-1, 1):
    v, f = lump((1.283, side*.086, 2.143), (.022, .014, .0175), 14)
    n = len(verts); verts += v; faces += [tuple(i+n for i in q) for q in f]
    for k in range(17):
        a = -1.05+2.1*k/16
        base = V((1.287+.023*sin(a), side*.093, 2.146+.017*cos(a)))
        tip = base+V((.012*sin(a)+.004, side*.021, .004-.012))
        n = len(verts); w = V((.0016, 0, 0)); verts += [base-w, base+w, tip]; faces += [(n, n+1, n+2), (n, n+2, n+1)]
eyes = build('Eyes', verts, faces)

# Short hair everywhere is in the shader. Real tufts only where it grows long.
verts, faces, shades = [], [], []
for f in mesh.loop_triangles:
    a, b, c = [mesh.vertices[i] for i in f.vertices]
    p = (a.co+b.co+c.co)/3; full = shaggy(p)
    tail = p.x < -.955 and p.z < 1.13
    # The blanket covers the hump, and long hair must not grow through it.
    if -.53 < p.x < .35 and p.z > 1.30: continue
    coat = smooth(.98, 1.15, p.z)*(1-smooth(1.13, 1.20, p.x))*smooth(-1.0, -.9, p.x)
    density = 5600*full**1.3+(9000 if tail else 0)+2300*coat
    for _ in range(int(f.area*density+rng.random())):
        s, t = rng.random(), rng.random()
        if s+t > 1: s, t = 1-s, 1-t
        at = a.co+(b.co-a.co)*s+(c.co-a.co)*t; n = f.normal
        comb = V((-.55+.3*noise.noise(at*9), .25*noise.noise(at*13), -.8)); comb -= n*n.dot(comb)
        long = max(full, 1. if tail else 0.); lay = (comb.normalized()+n*rng.uniform(.05, .10+.28*long)).normalized()
        size = (.026+.050*full)*rng.uniform(.5, 1.35)*(2.0 if tail else 1)
        w = lay.cross(n).normalized()*min(.0042, size*.11)
        base = at-n*.002; mid = at+lay*size*.55; tip = at+lay*size+V((0, 0, -.22*size))
        k = len(verts); verts += [base-w, base+w, mid-w*.6, mid+w*.6, tip]
        faces += [(k, k+1, k+3), (k, k+3, k+2), (k+2, k+3, k+4)]
        tone = V(layer.data[a.index].color[:3])*rng.uniform(.86-.14*long, 1.12+.16*long)
        for gain in (1-.35*long, 1-.35*long, 1., 1., 1.10+.32*long): shades.append(tuple(min(1, q*gain) for q in tone))
mane = build('Mane', verts, faces, shades)
print('tufts', len(verts)//5, round(time.time()-began, 1))

# Tack. Every piece is laid on the finished hide by casting rays at it.
tack_v, tack_f, tack_c = [], [], []
def add(verts, faces, colour):
    n = len(tack_v); tack_v.extend(verts); tack_f.extend(tuple(i+n for i in q) for q in faces)
    for i, p in enumerate(verts):
        c = colour(i, p) if callable(colour) else V(colour)
        tack_c.append(tuple(sat(q*(.88+.24*noise.noise(V(p)*34))) for q in c))
def on_hide(x, angle, lift, centre=1.45):
    d = V((0, sin(angle), cos(angle))); start = V((x, 0, centre))+d*1.3
    hit = bvh.ray_cast(start, -d, 1.3)
    return (hit[0] if hit[0] else V((x, 0, centre))+d*.2)+d*lift
def tube(points, r, colour, sides=7):
    verts, faces = [], []
    for i, p in enumerate(points):
        t = (points[min(i+1, len(points)-1)]-points[max(0, i-1)]).normalized()
        u = t.cross(V((.31, .2, .93))).normalized(); w = t.cross(u)
        verts += [p+(u*cos(2*pi*j/sides)+w*sin(2*pi*j/sides))*r*(1+.10*sin(i*2.4+j)) for j in range(sides)]
    for i in range(len(points)-1):
        for j in range(sides):
            k = (j+1) % sides; faces.append((i*sides+j, i*sides+k, (i+1)*sides+k, (i+1)*sides+j))
    faces += [tuple(range(sides))[::-1], tuple(range(len(verts)-sides, len(verts)))]
    add(verts, faces, colour)
WOOL, INDIGO, CREAM, ROPE, WOOD, HIDE = (.205, .048, .026), (.035, .040, .058), (.40, .30, .18), (.27, .18, .09), (.12, .062, .030), (.085, .045, .025)
nu, nv = 74, 46
verts, faces, tints = [], [], []
for back in (0, 1):
    for i in range(nv+1):
        x = -.50+.82*i/nv
        for j in range(nu+1):
            angle = (-1+2*j/nu)*1.95
            wave = .006*sin(x*31+angle*3)+.008*noise.noise(V((x*6, angle*2, 3)))
            hang = smooth(1.35, 1.95, abs(angle))
            p = on_hide(x, angle, (.017+wave if not back else .006)+hang*.022)
            verts.append(p)
            u = abs(angle)/1.95; band = u*13; k = int(band); w = band-k
            c = {0: WOOL, 1: WOOL, 2: INDIGO, 3: CREAM, 4: WOOL, 5: WOOL, 6: INDIGO, 7: WOOL, 8: CREAM, 9: INDIGO, 10: WOOL, 11: WOOL, 12: CREAM}.get(k, WOOL)
            if k in (4, 5, 10): c = CREAM if abs(((x*11) % 1)-.5)*2 < abs(w-.5)*1.3+.1 else c
            if min(i, nv-i) < 2: c = INDIGO
            tints.append(V(c)*(.62 if back else 1))
row = nu+1; skip = (nv+1)*row
for i in range(nv):
    for j in range(nu):
        a = i*row+j; faces.append((a, a+1, a+row+1, a+row)); faces.append((a+skip, a+row+skip, a+row+1+skip, a+1+skip))
add(verts, faces, lambda i, p: tints[i])
# Fringe and tassels along the hem.
for side in (0, nu):
    for i in range(1, nv):
        p = verts[i*row+side]; q = p+V((.004*sin(i*3), .004*(1 if side else -1), -.065-.02*rng.random()))
        w = V((.0065, 0, 0)); add([p-w, p+w, q+w*1.3, q-w*1.3, p-w+V((0, .003, 0))], [(0, 1, 2, 3), (3, 2, 1, 0)], CREAM if i % 3 else WOOL)
# Pack frame: crossed poles before and behind the hump, tied to side rails.
for x in (-.43, .20):
    for s in (-1, 1): tube([V((x, -s*.10, 2.10)), V((x, 0, 1.98)), V((x, s*.20, 1.78)), V((x, s*.36, 1.50))], .017, WOOD)
for s in (-1, 1):
    tube([V((-.52+.09*i, s*(.292+.004*(i % 2)), 1.655)) for i in range(10)], .016, WOOD)
    # Two sagging grain sacks, a rolled rug and a water skin on each flank.
    for x, z, size, c in [(-.27, 1.40, (.20, .125, .235), (.33, .235, .135)), (.075, 1.415, (.165, .118, .22), (.25, .155, .085))]:
        v, f = lump((0, 0, 0), (1, 1, 1), 24); out = []
        for p in v:
            q = V([abs(k)**.72*(1 if k > 0 else -1) for k in p]); sag = 1+.17*sat(-q.z)
            r = V((q.x*size[0]*sag, q.y*size[1]*sag*1.02, q.z*size[2]))
            r *= 1+.045*noise.noise(p*2.3+V((x*9, s, 0)))-.035*exp(-((q.z-.62)/.07)**2)
            out.append(V((x, s*.408, z))+r)
        add(out, f, lambda i, p, c=c: V(c)*(.82+.25*(abs(((p.z*17) % 1)-.5) < .22)))
        for dx in (-.09, .07):
            tube([V((x+dx+.012*sin(k), s*(.408+size[1]*1.07*sin(pi*k/9)), z+size[2]*1.05*cos(pi*k/9))) for k in range(10)], .0075, ROPE)
    v, f = loft([(-.50, s*.335, 1.735, .062, .062), (-.2, s*.345, 1.728, .068, .068), (.10, s*.345, 1.728, .068, .068), (.30, s*.335, 1.735, .06, .06)], 16, 8)
    add(v, f, lambda i, p: V(CREAM if abs(((p.x*7.3) % 1)-.5) < .07 else (INDIGO if abs(((p.x*7.3) % 1)-.5) < .16 else (.17, .075, .045))))
    v, f = lump((.335, s*.335, 1.40), (.072, .058, .155)); add(v, f, HIDE)
    tube([V((.335, s*.335, 1.55)), V((.29, s*.31, 1.62)), V((.22, s*.29, 1.66))], .008, ROPE)
# Girth, breast band and a rope under the tail hold it all down.
for x, c in ((.27, HIDE), (-.42, HIDE)):
    tube([on_hide(x, a*pi/18, .012, 1.40) for a in range(8, 29)], .013, c)
tube([V((.30, -.29, 1.60)), V((.52, -.262, 1.47)), V((.70, -.18, 1.36)), V((.79, 0, 1.315-.155)), V((.70, .18, 1.36)), V((.52, .262, 1.47)), V((.30, .29, 1.60))], .012, WOOL)
def side_of(x, z, s):
    hit = bvh.ray_cast(V((x, s*.4, z)), V((0, -s, 0)), .4)[0]
    return hit+V((0, s*.006, 0))
def around(x, z, tilt, lift, n=20):
    pts = []
    for i in range(n+1):
        a = 2*pi*i/n; d = V((sin(tilt)*cos(a), sin(a), cos(tilt)*cos(a))); start = V((x, 0, z))
        hit = bvh.ray_cast(start+d*.3, -d, .3); pts.append((hit[0] if hit[0] else start+d*.07)+d*lift)
    return pts
tube(around(1.41, 2.015, -.30, .006, 34), .0075, WOOL); tube(around(1.15, 2.08, -.50, .008, 34), .0085, WOOL)
for s in (-1, 1):
    tube([side_of(x, z, s) for x, z in [(1.41, 2.03), (1.37, 2.04), (1.33, 2.052), (1.29, 2.064), (1.25, 2.076), (1.21, 2.086), (1.17, 2.094)]], .0065, WOOL)
ring = around(1.06, 1.60, -1.1, .012, 26); tube(ring, .010, INDIGO)
for i, p in enumerate(ring[:-1]):
    if p.x > 1.05 or i % 2: continue
    v, f = loft([(p.x, p.y, p.z, .006, .006), (p.x, p.y*1.04, p.z-.03, .013, .013), (p.x, p.y*1.05, p.z-.085, .017, .017)], 8, 2); add(v, f, WOOL if i % 4 else CREAM)
tube([V((1.40, .03, 1.935)), V((1.32, .06, 1.80)), V((1.22, .10, 1.60)), V((1.02, .135, 1.42)), V((.74, .20, 1.50)), V((.40, .31, 1.68))], .0075, ROPE)
tack = build('Tack', tack_v, tack_f, tack_c)
for poly in tack.data.polygons: poly.use_smooth = True
# One light copy of the whole animal for the distance and for its shadow.
def light(ob, ratio):
    copy = ob.copy(); copy.data = ob.data.copy(); bpy.context.collection.objects.link(copy)
    bpy.ops.object.select_all(action='DESELECT'); copy.select_set(True); bpy.context.view_layer.objects.active = copy
    m = copy.modifiers.new('far', 'DECIMATE'); m.ratio = ratio
    bpy.ops.object.modifier_apply(modifier=m.name)
    return copy
low, load = light(hide, .11), light(tack, .22)
for ob in (low, load):
    names = [a.name for a in ob.data.color_attributes]
    for name in names:
        if name != ob.data.color_attributes.active_color.name: ob.data.color_attributes.remove(ob.data.color_attributes[name])
low.name, load.name = 'Far', 'Load'
print('far', len(low.data.polygons), len(load.data.polygons))
print('tack', len(tack_f), round(time.time()-began, 1))

if 'look' in sys.argv:
    # Studio views for checking the sculpt: blender ... -P art/caravan.py -- look FOLDER
    out = Path(sys.argv[-1]); scene = bpy.context.scene
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 14; scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 900, 660
    low.hide_render = load.hide_render = True
    for ob in (hide, eyes, mane, tack):
        m = bpy.data.materials.new(ob.name); m.use_nodes = True; ob.data.materials.append(m)
        p = m.node_tree.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .15 if ob is eyes else .85
        if ob is eyes: p.inputs['Base Color'].default_value = (.012, .006, .003, 1)
        else:
            n = m.node_tree.nodes.new('ShaderNodeVertexColor'); m.node_tree.links.new(n.outputs[0], p.inputs['Base Color'])
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 2.6; sun.data.angle = .02
    sun.rotation_euler = (.85, .25, .6); scene.collection.objects.link(sun)
    scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.36, .33, .30, 1)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam; cam.data.lens = 44
    for name, at, aim, bare in [('side', (.2, -5.2, 1.6), (.2, 0, 1.17), True), ('packed', (3.3, -3.9, 1.9), (.15, 0, 1.2), False), ('head', (2.35, -1.25, 2.15), (1.27, 0, 2.02), False), ('rear', (-3.4, -3.2, 1.7), (-.1, 0, 1.15), False)]:
        tack.hide_render = bare; cam.location = at
        cam.rotation_euler = (V(aim)-V(at)).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = str(out/(name+'.png')); bpy.ops.render.render(write_still=True)
    sys.exit(0)
with tempfile.TemporaryDirectory() as tmp:
    raw = Path(tmp)/'caravan.glb'
    bpy.ops.export_scene.gltf(filepath=str(raw), export_format='GLB', export_yup=True, export_vertex_color='ACTIVE', export_animations=False)
    subprocess.run([root/'node_modules/.bin/gltfpack', '-i', raw, '-o', root/'public/caravan.glb', '-kn', '-noq', '-cc'], check=True)
data = (root/'public/caravan.glb').read_bytes(); end = 20+struct.unpack_from('<I', data, 12)[0]
head = data[20:end]
for m in json.loads(head)['meshes']:
    for q in m['primitives']:
        if 'COLOR_1' in q['attributes']: assert 'COLOR_0' not in q['attributes']
(root/'public/caravan.glb').write_bytes(data[:20]+head.replace(b'"COLOR_1"', b'"COLOR_0"')+data[end:])
print('bytes', len(data), round(time.time()-began, 1))
