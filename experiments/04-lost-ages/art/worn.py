"""Dimension SP • worn guardians. Run blender -b --python-exit-code 1 -P art/worn.py
Takes the carving in colossi.py, fuses every part into one block of stone, then
lets four thousand years of wind at it. colossi.glb stays exactly as it was.
Erosion only removes stone, so the statues never outgrow their footprints.
Vertex colour: red = open sky, green = old pigment, blue = exposed edge.
"""
from pathlib import Path
import sys, time
import bpy, bmesh
import numpy as np
from mathutils import Vector as V, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

here = Path(__file__).resolve()
source = (here.parent/'colossi.py').read_text()
source = source[:source.index('bpy.ops.export_scene.gltf(')]
# Occlusion is measured below, on the finished surface.
source = source.replace('    bake_occlusion()\n', "    if current.name == 'Seal': bake_occlusion()\n")
exec(compile(source, str(here.parent/'colossi.py'), 'exec'), {'__file__': str(here.parent/'colossi.py')})
scene = bpy.context.scene
PAINT = {'Sandstone': 0., 'Shadow': .25, 'Lapis': .5, 'Gold': 1.}

def fbm(points, size, octaves, seed):
    o = V((seed*17.3, seed*5.1, seed*29.7))
    return np.array([noise.fractal(V(p)/size+o, .9, 2.1, octaves) for p in points])

def ramp(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)

def amputate(bm, height):
    # Take off the right forearm before the fuse, so that the stump is solid
    # stone and nothing of the arm stays stuck to the kilt.
    seen = set()
    for first in list(bm.verts):
        if not first.is_valid or first in seen: continue
        island, stack = [], [first]; seen.add(first)
        while stack:
            v = stack.pop(); island.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen: seen.add(w); stack.append(w)
        if max(v.co.x for v in island) > -2.05 or min(v.co.z for v in island) > height or max(v.co.z for v in island) < 9: continue
        if max(v.co.z for v in island) < height:
            bmesh.ops.delete(bm, geom=island, context='VERTS'); continue
        geom = island+list({e for v in island for e in v.link_edges})+list({p for v in island for p in v.link_faces})
        cut = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(-4, 0, height), plane_no=(.28, -.15, 1), clear_inner=True)
        rim = [e for e in cut['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        bmesh.ops.holes_fill(bm, edges=rim, sides=0)
        seen = set(v for v in seen if v.is_valid)

def unseat(bm, height):
    # The thin sun disc above the cobra is the first thing to fall.
    seen = set(); gone = []
    for first in list(bm.verts):
        if first in seen: continue
        island, stack = [], [first]; seen.add(first)
        while stack:
            v = stack.pop(); island.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen: seen.add(w); stack.append(w)
        if min(v.co.z for v in island) > height: gone += island
    bmesh.ops.delete(bm, geom=gone, context='VERTS')

def fused(name, voxel, stump=None, disc=None):
    """One watertight skin around all the overlapping parts."""
    parts = [o for o in bpy.data.collections[name].objects if o.type == 'MESH']
    pts, tris, kinds = [], [], []
    bm = bmesh.new()
    for o in parts:
        base = len(pts)
        pts += [v.co.copy() for v in o.data.vertices]
        kind = PAINT[o.data.materials[0].name]
        for f in o.data.polygons:
            tris.append(tuple(base+i for i in f.vertices)); kinds.append(kind)
        bm.from_mesh(o.data)
    if stump: amputate(bm, stump)
    if disc: unseat(bm, disc)
    mesh = bpy.data.meshes.new(name+'_block')
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name+'_block', mesh)
    scene.collection.objects.link(obj)
    mod = obj.modifiers.new('fuse', 'REMESH')
    mod.mode = 'VOXEL'; mod.voxel_size = voxel; mod.adaptivity = 0
    solid = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(obj)
    return solid, BVHTree.FromPolygons(pts, tris, all_triangles=True), kinds

def arrays(mesh):
    n = len(mesh.vertices)
    co = np.empty(n*3, 'f'); mesh.vertices.foreach_get('co', co)
    no = np.empty(n*3, 'f'); mesh.vertex_normals.foreach_get('vector', no)
    return co.reshape(-1, 3).astype('d'), no.reshape(-1, 3).astype('d')

def smooth(mesh, field, rounds):
    e = np.empty(len(mesh.edges)*2, 'i'); mesh.edges.foreach_get('vertices', e)
    a, b = e.reshape(-1, 2).T
    n = len(mesh.vertices)
    count = np.bincount(a, minlength=n)+np.bincount(b, minlength=n)
    f = field.copy()
    for _ in range(rounds):
        for k in range(f.shape[1]):
            f[:, k] = .4*f[:, k]+.6*(np.bincount(a, f[b, k], n)+np.bincount(b, f[a, k], n))/np.maximum(count, 1)
    return f

def carve(name, out, voxel, size, breaks, seed, keep=None, wear=1., head=None, stump=None, groove=.085, openings=None, disc=None):
    """size: scale of one hand's breadth of damage, in metres."""
    t0 = time.time()
    mesh, original, kinds = fused(name, voxel, stump, disc)
    co, no = arrays(mesh)
    # Remaining pigment, read from the part that was nearest before the fuse.
    paint = np.array([kinds[original.find_nearest(V(p))[2]] for p in co])
    # Corners stand proud of their own smoothed surface. Wind takes them first.
    soft = smooth(mesh, co, 9)
    edge = np.einsum('ij,ij->i', co-soft, no)/voxel
    corner = ramp(.12, .75, edge)
    broad = fbm(co, 5.2*size, 4, seed)
    fine = fbm(co, .95*size, 5, seed+3)
    # Bedding planes: soft layers of the quarry recede further than hard ones.
    warp = co[:, 2]+.28*size*broad
    bed = np.array([noise.noise(V((seed*3.7, 0, z/(.62*size))))+.6*noise.noise(V((9.1, seed, z/(.21*size)))) for z in warp])
    exposed = ramp(-.25, .55, broad+.35*no[:, 0]+.2*no[:, 2])
    cut = .05*size*np.clip(broad+.35, 0, 1.4)
    cut += .07*size*ramp(-.05, .5, bed)*(.2+.8*exposed)
    cut += .035*size*np.clip(fine+.2, 0, 1)
    cut += corner*size*(.012+.19*ramp(.22, .6, fine+.5*broad))
    # Honeycomb weathering, in patches.
    patch = ramp(.12, .42, fbm(co, 3.1*size, 3, seed+8))
    where = np.nonzero(patch > .02)[0]
    cell = np.zeros(len(co))
    for i in where:
        d = noise.voronoi(V(co[i])/(.36*size))[0]
        cell[i] = 1-min(1., d[0]/.52)
    cut += .10*size*patch*ramp(.1, .8, cell)
    # A few long fractures run right through the block.
    for k, slope in enumerate([(.9, .2, .42), (-.35, .8, .5)]):
        bend = co@np.array(slope)+1.15*size*fbm(co, 4.4*size, 4, seed+20+k)
        gap = np.abs((bend/(6.3*size)+.31*k+.17*seed) % 1-.5)*6.3*size
        cut += .2*size*(1-ramp(.015*size, .09*size, gap))*ramp(-.3, .25, fbm(co, 6*size, 2, seed+30+k))
    if head is not None:
        # The faces were cut in the hardest stone, and stand clear of the sand.
        centre, radius = head
        q = np.array([centre[0], -centre[2], centre[1]])
        # Inlaid stripes of the headdress were sunk into the stone.
        inlay = smooth(mesh, (np.abs(paint-.5) < .1).astype('d')[:, None], 2)[:, 0]
        local = 1-ramp(radius*.95, radius*1.3, np.linalg.norm(co-q, axis=1))
        cut *= .36+.64*ramp(radius*.85, radius*1.25, np.linalg.norm(co-q, axis=1))
        cut += groove*size*inlay*local
    if keep is not None: cut *= keep(co)
    moved = co-no*(cut*wear)[:, None]
    if openings is not None: moved += openings(co, no)
    # Whole pieces have sheared off. Flatten what lies past the break, then
    # roughen it, so that it reads as snapped stone and not as a clean slice.
    snapped = np.zeros(len(co))
    for (px, py, pz), direction, reach, *limit in breaks:
        # Written in game space: Y up, facing +Z.
        q, d = np.array([px, -pz, py]), np.array([direction[0], -direction[2], direction[1]], 'd')
        d /= np.linalg.norm(d)
        near = np.linalg.norm(moved-q, axis=1) < reach
        over = (moved-q)@d-.17*size*fbm(co, 1.1*size, 5, seed+40)-.09*size*np.round(2*fbm(co, 2.6*size, 2, seed+41))
        hit = near & (over > 0)
        if limit: hit &= limit[0](co[:, 0], co[:, 2], -co[:, 1])
        moved[hit] -= d*(over[hit]*.985)[:, None]
        snapped[hit] = 1
    moved[:, 2] = np.maximum(moved[:, 2], 0)
    mesh.vertices.foreach_set('co', moved.astype('f').ravel()); mesh.update()
    print(out, len(co), 'points sculpted', round(time.time()-t0, 1), 's', flush=True)
    return mesh, paint*(1-snapped), np.maximum(corner, .55*snapped)

def finish(mesh, paint, corner, out, budget, reach):
    layer = mesh.attributes.new('paint', 'FLOAT', 'POINT'); layer.data.foreach_set('value', paint.astype('f'))
    layer = mesh.attributes.new('edge', 'FLOAT', 'POINT'); layer.data.foreach_set('value', corner.astype('f'))
    obj = bpy.data.objects.new(out, mesh); scene.collection.objects.link(obj)
    rich_co, rich_no = arrays(mesh)
    tree = KDTree(len(rich_co))
    for i, p in enumerate(rich_co): tree.insert(p, i)
    tree.balance()
    graph = bpy.context.evaluated_depsgraph_get
    made = []
    faces = sum(len(p.vertices)-2 for p in mesh.polygons)
    for suffix, count in (('', budget), ('_far', budget//6)):
        mod = obj.modifiers.new('thin', 'DECIMATE'); mod.ratio = min(1, count/faces); mod.use_collapse_triangulate = True
        low = bpy.data.meshes.new_from_object(obj.evaluated_get(graph()))
        obj.modifiers.remove(mod)
        co, no = arrays(low)
        shape = BVHTree.FromPolygons([V(p) for p in co], [tuple(p.vertices) for p in low.polygons])
        rays = []
        for i in range(36):
            a, f = i*2.39996323, (i+.5)/36
            rays.append(V((np.cos(a)*f**.5, np.sin(a)*f**.5, (1-f)**.5)))
        colour = np.ones((len(co), 4), 'f')
        for i, (p, n) in enumerate(zip(co, no)):
            n = V(n); turn = n.to_track_quat('Z', 'Y'); start = V(p)+n*.02*reach; shade = 0
            for ray in rays:
                hit = shape.ray_cast(start, turn@ray, reach)[3]
                if hit is not None: shade += 1-hit/reach
            j = tree.find(V(p))[1]
            # The blind wall behind the mouth is simply dark.
            hidden = .2 < paint[j] < .3
            colour[i, :3] = .03 if hidden else max(.12, 1-1.35*shade/36), 0 if hidden else paint[j], corner[j]
        for a in list(low.attributes):
            if a.name in ('paint', 'edge'): low.attributes.remove(a)
        c = low.color_attributes.new('Cavity', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', colour.ravel())
        low.color_attributes.active_color = c
        # Carry the lost relief in the normals of the lighter mesh.
        near = [tree.find_n(V(p), 4) for p in co]
        rich = np.array([sum((rich_no[j] for _, j, _ in n), np.zeros(3)) for n in near])
        rich /= np.maximum(np.linalg.norm(rich, axis=1), 1e-6)[:, None]
        low.shade_smooth(); low.normals_split_custom_set_from_vertices([tuple(n) for n in rich])
        low.materials.clear(); low.materials.append(bpy.data.materials['Sandstone'])
        o = bpy.data.objects.new(out+suffix, low); scene.collection.objects.link(o); made.append(o); o['title'] = out+suffix
        lo, hi = co.min(0), co.max(0)
        print(out+suffix, len(low.polygons), 'triangles', np.round([lo[0], hi[0], lo[2], hi[2], -hi[1], -lo[1]], 2), flush=True)
    bpy.data.objects.remove(obj); bpy.data.meshes.remove(mesh)
    return made

only = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['Fort', 'Pharaoh', 'PharaohB', 'Sphinx', 'SphinxB', 'Gate']
quick = 'quick' in only
v = 2 if quick else 1
made = []
# Break positions: a point on the fracture, the side that fell, how far it reaches.
crown = ((0, 27.2, .3), 3.6)
if 'Pharaoh' in only:
    made += finish(*carve('Pharaoh', 'Pharaoh', .042*v, .8, [
        ((.1, 26.5, 2.62), (.1, -.3, 1), .5),       # tip of the nose
        ((-3.1, 28.1, -.2), (-1, .75, .1), 1.4),    # corner of the headdress
        ((3.9, 10.9, 2.3), (.5, -1, .6), 1.3),      # one fist
    ], 1, head=crown), 'Pharaoh', 78000, 1.8)
if 'PharaohB' in only:
    made += finish(*carve('Pharaoh', 'PharaohB', .042*v, .9, [
        ((1.9, 29.4, 0), (.75, 1, .15), 3.6, lambda x, y, z: x > .75),       # one side of the crown
        ((.2, 26.4, 2.45), (.2, -.2, 1), .75),      # nose and lip
        ((2.6, 24.9, 1.2), (.7, -.5, .8), 1.5),     # end of the lappet
        ((-4.1, 16.9, .1), (-.28, -1, .15), 1.5, lambda x, y, z: x < -3.0),  # stump of the forearm
        ((2.5, 9.5, 3.2), (.5, -.6, 1), 1.4),       # hem of the kilt
        ((1.9, 1.5, 4.0), (.3, .5, 1), 1.2),        # toes
    ], 5, wear=1.15, head=crown, stump=16.5, disc=30.35), 'PharaohB', 78000, 1.8)
crown = ((0, 9.1, 8.6), 3.8)
if 'Sphinx' in only:
    made += finish(*carve('Sphinx', 'Sphinx', .048*v, .8, [
        ((0, 8.35, 11.0), (0, -.3, 1), .55),
        ((-2.9, 2.2, 14.6), (-.6, .6, 1), 1.4),
    ], 2, head=crown, disc=12.4), 'Sphinx', 76000, 1.5)
if 'SphinxB' in only:
    made += finish(*carve('Sphinx', 'SphinxB', .048*v, .95, [
        ((-2.0, 11.4, 8.6), (-.8, 1, .1), 3.4, lambda x, y, z: x < -.8),
        ((0, 8.3, 10.75), (.2, -.2, 1), .9),
        ((2.7, 1.9, 13.3), (.3, .55, 1), 2.6),
        ((3.4, 5.2, -9.6), (.9, .8, -.6), 2.6),
    ], 7, wear=1.15, head=crown, disc=12.4), 'SphinxB', 76000, 1.5)
if 'Gate' in only:
    def mouth(p):
        # The road runs through here. Leave the opening and its lintel alone.
        x, y = np.abs(p[:, 0]), p[:, 2]
        return np.maximum(ramp(11.6, 14.5, x), ramp(12.2, 15, y))
    made += finish(*carve('Gate', 'Gate', .19*v, 2.6, [
        ((23, 50, -2), (1, .8, .1), 7.5),
        ((.4, 18.4, 22.4), (.1, -.3, 1), 3.4),
    ], 3, keep=mouth, head=((0, 24, 5), 27)), 'Gate', 110000, 8.)

if 'Fort' in only:
    # A stronghold, in game space: Y up, long side facing +X.
    mesh = bpy.data.meshes.new('Fort'); bm = bmesh.new()
    def hull(w, h, d, top, lean, dx, dz, y0=0, skew=.72):
        ring = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        low = [bm.verts.new((dx+a*w/2, -(dz+b*d/2), y0)) for a, b in ring]
        high = [bm.verts.new((dx+a*w/2*top+lean, -(dz+b*d/2*(1-(1-top)*skew)), y0+h)) for a, b in ring]
        bm.faces.new(low); bm.faces.new(high[::-1])
        for i in range(4): bm.faces.new((low[i], high[i], high[(i+1) % 4], low[(i+1) % 4]))
    for p in [(150, 64, 210, .62, 26, 0, 0), (92, 112, 120, .55, 18, 26, -22), (46, 158, 58, .62, 9, 44, -52),
              (70, 40, 150, .7, -12, -82, 46), (34, 92, 40, .7, 6, 8, 70)]: hull(*p)
    # Lesser towers, terraces and broken parapets give the mass its scale.
    for p in [(30, 118, 34, .66, 5, 6, -66), (26, 80, 30, .7, 7, 52, 22), (44, 50, 46, .72, 10, 58, 74), (30, 60, 38, .68, -4, -62, -58)]: hull(*p)
    for z in range(-92, 100, 23): hull(17, 50, 8.5, .42, 14, 72, z, skew=.3)
    for z in range(-20, 118, 23): hull(15, 34, 8, .45, -8, -116, z, skew=.3)
    for w, d, x, y, z in [(36, 48, 53, 151, -52), (30, 34, 14, 88, 70), (60, 92, 44, 106, -22), (26, 29, 11, 113, -66), (24, 27, 59, 76, 22)]:
        hull(w, 5, d, 1.05, 0, x, z, y); hull(w*.82, 9, d*.82, .97, 0, x, z, y+4)
    for i, z in enumerate(range(-66, 70, 15)): hull(9, 5+i*7 % 5, 9, .9, 0, 69, z, 61)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(mesh); bm.free(); mesh.materials.append(bpy.data.materials['Sandstone'])
    group = bpy.data.collections.new('Fort'); scene.collection.children.link(group); group.objects.link(bpy.data.objects.new('FortMass', mesh))
    def built(p, n):
        x, y, z = p[:, 0], p[:, 2], -p[:, 1]
        steep = 1-ramp(.45, .8, np.abs(n[:, 2]))
        cut = np.zeros(len(p))
        # Huge courses, each set back a little at its bed.
        bed = np.abs((y/7.4) % 1-.5)*7.4
        cut += 1.5*steep*ramp(2.75, 3.3, bed)
        # Deep window slits, in groups, on the sheltered faces.
        def slit(along, face, lo, hi, step, wide, start, end):
            k = np.abs((along-start+step/2) % step-step/2)
            return (face > .6) & (k < wide) & (y > lo) & (y < hi) & (along > start-step/2) & (along < end)
        deep = slit(z, n[:, 0], 16, 40, 23, 1.7, -80.5, 90) | slit(z, n[:, 0], 74, 92, 8, 1.3, -60, 10)
        deep |= slit(x, -n[:, 1], 60, 74, 9, 1.35, 42, 66) | slit(x, -n[:, 1], 84, 98, 9, 1.35, 44, 66) | slit(x, -n[:, 1], 112, 134, 9, 1.35, 44, 66)
        deep |= slit(z, n[:, 0], 112, 140, 8, 1.3, -68, -36) | slit(z, -n[:, 0], 12, 28, 23, 1.6, 0, 110)
        cut[deep] = 6.5
        return -n*cut[:, None]
    made += finish(*carve('Fort', 'Fort', .86*v, 5.4, [
        ((70, 160, -40), (1, .9, .5), 34.), ((66, 62, 88), (1, .8, .7), 26.), ((20, 98, 84), (.2, 1, .7), 22.), ((-112, 38, 116), (-.8, .8, 1), 26.),
    ], 9, openings=built, wear=.62), 'Fort', 110000, 30.)
gate_leaf = [bpy.data.objects['Seal'], *bpy.data.objects['Seal'].children] if len(only) >= 6 else []

for o in list(bpy.data.objects):
    if o not in made and o not in gate_leaf: bpy.data.objects.remove(o)
# The originals held these names until now.
for o in made: o.name = o.data.name = o['title']
target = here.parent.parent/'public'/('worn-'+only[0]+'.glb' if quick or len(only) < 6 else 'colossi-worn.glb')
bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_yup=True,
    export_vertex_color='ACTIVE', export_tangents=False, export_animations=False, export_texcoords=False, export_extras=False)

def pack(path):
    # Normals and tones need one byte each. Positions stay in metres.
    import json, struct
    d = path.read_bytes(); n = struct.unpack('<I', d[12:16])[0]
    g = json.loads(d[20:20+n]); raw = d[28+n:]
    kinds = {5120: 'i1', 5121: 'u1', 5123: 'u2', 5125: 'u4', 5126: 'f4'}
    wide = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
    def read(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]
        x = np.frombuffer(raw, '<'+kinds[a['componentType']], a['count']*wide[a['type']], v.get('byteOffset', 0)+a.get('byteOffset', 0))
        return x.reshape(a['count'], -1), a
    out, views, access = bytearray(), [], []
    def put(x, comp, kind, target, **more):
        while len(out) % 4: out.append(0)
        views.append(dict(buffer=0, byteOffset=len(out), byteLength=x.nbytes, target=target, **({'byteStride': 4} if kind != 'SCALAR' and comp != 5126 else {})))
        out.extend(x.tobytes())
        access.append(dict(bufferView=len(views)-1, componentType=comp, count=len(x), type=kind, **more)); return len(access)-1
    for m in g['meshes']:
        for p in m['primitives']:
            pos, a = read(p['attributes']['POSITION']); nor, _ = read(p['attributes']['NORMAL']); col, c = read(p['attributes']['COLOR_0']); idx, _ = read(p['indices'])
            top = {5126: 1, 5123: 65535, 5121: 255}[c['componentType']]
            tone = np.round(np.clip(col.astype('f8')/top, 0, 1)*255).astype('u1')
            if tone.shape[1] == 3: tone = np.c_[tone, np.full(len(tone), 255, 'u1')]
            side = np.zeros((len(nor), 4), 'i1'); side[:, :3] = np.round(np.clip(nor, -1, 1)*127)
            small = len(pos) < 65535
            p['attributes'] = dict(POSITION=put(pos, 5126, 'VEC3', 34962, min=a['min'], max=a['max']),
                NORMAL=put(side, 5120, 'VEC3', 34962, normalized=True), COLOR_0=put(tone, 5121, 'VEC4', 34962, normalized=True))
            p['indices'] = put(idx.astype('<u2' if small else '<u4'), 5123 if small else 5125, 'SCALAR', 34963)
    while len(out) % 4: out.append(0)
    g.update(bufferViews=views, accessors=access, buffers=[dict(byteLength=len(out))], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'])
    j = json.dumps(g, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    path.write_bytes(struct.pack('<4sIIII', b'glTF', 2, 28+len(j)+len(out), len(j), 0x4E4F534A)+j+struct.pack('<II', len(out), 0x004E4942)+out)
pack(target)
print('wrote', target, target.stat().st_size)
