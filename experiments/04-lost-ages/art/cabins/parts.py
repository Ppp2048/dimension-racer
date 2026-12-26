"""Parts the garage needs on top of the shared cockpit library."""

SPEC = {}
variant, track, vintage = 0, False, False
OLD_RIM_CENTER, OLD_GRIP = rim_center, grip

@contextmanager
def style(k):
    """0 touring, 1 track, 2 classic. Chooses the materials and the shape of shared parts."""
    global variant, track, vintage
    keep = variant, track, vintage
    variant, track, vintage = k, k == 1, k == 2
    yield
    variant, track, vintage = keep

def scaled(x, y, z):
    return Matrix.Diagonal((x, y, z, 1))

def rim_center(a):
    with style(SPEC['hoop']):
        return OLD_RIM_CENTER(a)

def grip(a):
    return OLD_GRIP(a) * SPEC.get('thick', 1)

def dark_box(w, h, d, r=.012, m=None):
    plate(0, d * .5 + .001, 0, w, h, d, r, .003, BLACK if m is None else m, 4)

def display(at, turn, w, h, mat=None, back=None, rim=None, r=.011, deep=.02, rect=(0, 0, 1, 1), bow=0, foot=None):
    """A glass panel in a thin turned frame. Stands on a foot, or sinks into the pad."""
    mat = RADIO if mat is None else mat
    back = STEM if back is None else back
    rim = GLINT if rim is None else rim
    with transform(local(at, turn)):
        shell = [(deep, -.03, back), (deep * .8, -.004, back), (.004, .012, back), (.0004, .0142, back), (-.0014, .0142, rim),
                 (-.0024, .0129, rim), (-.0027, .0116, BLACK_ICE), (-.0026, .009, BLACK_ICE), (-.0021, .0006, BLACK_ICE)]
        rows = []
        for y, grow, k in shell:
            row = ring(0, y, 0, w + grow, h + grow, r + max(grow, 0) * .4, 6)
            rows.append([(x, d + bow * (x / w) ** 2, z) for x, d, z in row])
        grid(rows, lambda j, i: shell[j][2], True, caps=False)
        grid([[(x, d + bow * (x / w) ** 2, z) for x, d, z in ring(0, deep, 0, w - .03, h - .03, r, 6)],
              [(x * .02, deep + .001, z * .02) for x, _, z in ring(0, deep, 0, w, h, r, 6)]], back, True)
        n = 18
        u, v, a, b = rect
        grid([[((i / n - .5) * w, -.0020 + bow * (i / n - .5) ** 2, (j / 6 - .5) * h) for i in range(n + 1)] for j in range(7)], mat,
             uv=lambda i, j: (u + a * i / n, v + b * j / 6))
        if foot:
            tube([(0, deep * .9, -h * .3), (0, deep + .03, -h * .5 - .01), (0, deep + .045, -h * .5 - foot)], .021, back, 10, axis=(1, 0, 0), factor=.5)

def pod(at, tilt, sx, sz, face=None, w=.4, h=.15, bow=0, brow=True, shape=0, rect=(0, 0, 1, 1)):
    """An instrument binnacle: padded brow, shadow box and one panel of dials."""
    with style(shape):
        with transform(local(at, (-tilt, 0, 0))):
            if brow:
                with transform(scaled(sx, 1, sz)): leather_brow()
            plate(0, .041, -.006, .447 * sx, .176 * sz, .057, .03, .006, BLACK, 6)
            rib(0, .0016, 0, w + .013, h + .009, .014, .02, .0044, BLACK_ICE, 5)
            n = 24
            u, v, a, b = rect
            grid([[((i / n - .5) * w, bow * (i / n - .5) ** 2, (j / 8 - .5) * h) for i in range(n + 1)] for j in range(9)],
                 DIALS if face is None else face, uv=lambda i, j: (u + a * i / n, v + b * j / 8))

def sweep_vent(at, turn, w, h, slats=3, lip=None, metal=None):
    """One wide slim outlet with horizontal blades and a pinch tab."""
    lip = BRUSHED if lip is None else lip
    with transform(local(at, turn)):
        shell = [(.05, -.01, DUCT), (.012, .002, BLACK), (.001, .004, BLACK_ICE), (-.0026, .003, lip), (-.0038, .0006, lip),
                 (-.0036, -.0016, BLACK_ICE), (-.001, -.004, DUCT), (.03, -.008, DUCT)]
        grid([ring(0, y, 0, w + g, h + g, min(h * .45, .012) + g * .4, 5) for y, g, k in shell], lambda j, i: shell[j][2], True)
        plate(0, .028, 0, w - .008, h - .006, .004, .004, .001, DUCT, 2)
        for i in range(slats):
            z = (i + .5 - slats * .5) * (h - .006) / slats
            half = w * .5 - .003
            sec = [(.018, -.003, DUCT), (.0, -.0014, BLACK), (-.0022, -.0007, STEM), (-.003, .0002, TITANIUM), (-.0022, .0011, STEM), (.002, .0014, BLACK), (.018, 0, DUCT)]
            grid([[(a * half, d, z + e) for d, e, k in sec] for a in (-1, 0, 1)], lambda j, q: sec[q][2], rev=True)
        plate(0, -.0046, 0, .017, min(h * .62, .014), .006, .003, .0011, lip if metal is None else metal, 3)

def hex_vent(at, turn, r, lip=None):
    """A six-sided outlet with a Y-shaped vane."""
    lip = TITANIUM if lip is None else lip
    with transform(local(at, turn)):
        prof = [(1.02, .07, SUEDE), (1.1, .03, SUEDE), (1.1, .004, CARBON), (1.06, -.004, CARBON), (1.0, -.006, lip), (.965, -.0065, GLINT),
                (.93, -.004, BLACK_ICE), (.9, .004, BLACK), (.8, .034, DUCT), (.0001, .036, DUCT)]
        base = radiused([(r * cos(a) * 1.13, r * sin(a) * .9) for a in arc(6)[:-1]], r * .16, 5)
        grid([[(p.x * s, y, p.y * s) for p in base] for s, y, k in prof], lambda j, i: prof[j][2], True)
        for a in (pi / 2, pi / 2 + tau / 3, pi / 2 + 2 * tau / 3):
            tube([(0, .001, 0), (r * .94 * cos(a), .003, r * .8 * sin(a))], .0037, STEM, 6, factor=1.7)
        for q in (.36, .62):
            pts = [(p.x * q, .006 + .008 * q, p.y * q) for p in base]
            tube(pts, .0016, TITANIUM, 5, loop=True)
        turned(0, 0, 0, [(.0115, .006, BLACK), (.011, -.002, lip), (.0095, -.0037, GLINT), (.007, -.0041, BLACK_ICE)], 6, cap=True)

def round_vent(at, turn, r=.037, lip=None, spokes=8):
    lip = BRUSHED if lip is None else lip
    with transform(local(at, turn)):
        turned(0, 0, 0, [(r + .01, .05, HIDE), (r + .012, .008, HIDE), (r + .01, .0, BLACK), (r + .007, -.004, lip), (r + .004, -.0062, GLINT),
                         (r + .001, -.0053, lip), (r, -.002, BLACK_ICE), (r - .002, .012, DUCT), (r - .008, .03, DUCT), (.0001, .032, DUCT)], 44)
        for a in arc(spokes)[:-1]:
            tube([(.006 * cos(a), .003, .006 * sin(a)), (r * .97 * cos(a), .005, r * .97 * sin(a))], .0014, STEM, 5, factor=2.6)
        turned(0, 0, 0, [(.009, .01, BLACK), (.009, -.001, lip), (.0075, -.0032, GLINT), (.005, -.0036, BLACK_ICE)], 18, cap=True)

def keys(at, turn, cols, rows, w=.02, h=.015, gap=.004, m=None, lit=None, first=33):
    """A bank of soft keys in a dark tray, with printed legends."""
    m = STEM if m is None else m
    with transform(local(at, turn)):
        W, H = cols * (w + gap) + gap, rows * (h + gap) + gap
        plate(0, .001, 0, W + .006, H + .006, .013, .006, .0018, BLACK_ICE, 3)
        for j in range(rows):
            for i in range(cols):
                x, z = (i - (cols - 1) / 2) * (w + gap), ((rows - 1) / 2 - j) * (h + gap)
                k = lit[(i + j * cols) % len(lit)] if lit else m
                plate(x, -.0072, z, w, h, .006, .003, .0011, k, 3)
                stamp(x, -.0104, z, w * .72, h * .66, first + (i + j * cols) % 7)

def knobs(at, turn, xs, r=.017, cap=None, mark=True):
    cap = BRUSHED if cap is None else cap
    with transform(local(at, turn)):
        for x in xs:
            turned(x, 0, 0, [(r + .002, .004, BLACK), (r + .002, -.001, TITANIUM), (r + .0006, -.0022, KNURL), (r, -.016, KNURL), (r - .0006, -.0174, GLINT),
                             (r - .002, -.0181, cap), (r - .006, -.0178, BLACK_ICE), (r - .009, -.0179, BLACK_ICE)], 34, cap=True)
            if mark: tube([(x, -.0184, r * .5), (x, -.0184, r * .86)], .0008, PORCELAIN, 5)

def strip(points, width, m, edge=None, proud=.003):
    """A trim blade along the dash: soft face with a bright lower edge."""
    edge = GLINT if edge is None else edge
    path = cat(points, 4)
    sec = [(.012, .5, BLACK), (.0, .5, edge), (-proud * .7, .47, edge), (-proud, .42, m), (-proud * 1.2, 0, m), (-proud, -.42, edge), (-proud * .7, -.47, edge), (.0, -.5, BLACK), (.012, -.5, BLACK)]
    rows = [[p + V((0, d, u * width)) for d, u, k in sec] for p in path]
    length = along(path)
    grid(rows, lambda j, i: sec[i][2], rev=True, chart=lambda i, j: (length[j], sec[i][1] * width))

def cage():
    """Welded tubes of a race car: front hoop, door bars and the dash bar."""
    tubes = []
    for s in (-1, 1):
        tubes.append([(s * .775, .66, .30), (s * .772, .64, .62), (s * .765, .60, .83), (s * .69, .41, 1.06), (s * .60, .19, 1.236), (s * .56, .02, 1.262), (s * .55, -.7, 1.25)])
        tubes.append([(s * .752, .6, .62), (s * .735, .1, .50), (s * .74, -.62, .38)])
        tubes.append([(s * .752, .6, .34), (s * .735, .1, .52), (s * .74, -.62, .66)])
        tubes.append([(s * .742, .57, .8), (s * .69, .35, .845), (s * .672, -.05, .85), (s * .69, -.6, .84)])
    tubes.append([(-.6, .16, 1.262), (-.3, .19, 1.3), (.3, .19, 1.3), (.6, .16, 1.262)])
    for t in tubes:
        tube(cat(t, 6), .0205, TRIM, 14, axis=(1, 0, 0))
    for s in (-1, 1):
        for p in ((s * .69, .41, 1.06), (s * .735, .1, .505)):
            turned(*p, [(.026, .012, STEM), (.027, 0, STEM), (.026, -.012, STEM)], 14)

def grab(points, r=.012, m=None):
    path = cat(points, 6)
    tube(path, r, GRAIN if m is None else m, 14, axis=(1, 0, 0), cap=True)
    for p in (path[0], path[-1]):
        with transform(local(p, (0, 0, 0))):
            turned(0, .004, 0, [(.019, .008, BLACK), (.019, -.004, TITANIUM), (.0165, -.007, BRUSHED), (.012, -.008, BRUSHED)], 20, cap=True)

def start_guard(at, turn, cover=None):
    """The start button under a hinged red cover."""
    cover = OXBLOOD if cover is None else cover
    with transform(local(at, turn)):
        plate(0, .001, 0, .07, .07, .012, .012, .002, BLACK_ICE, 4)
        turned(0, 0, 0, [(.0235, -.004, TITANIUM), (.0225, -.0085, GLINT), (.021, -.009, BLACK), (.0195, -.0075, OXBLOOD), (.018, -.0095, STEM), (.013, -.0102, STEM)], 30, cap=True)
        stamp(0, -.0106, 0, .017, .017, 47)
        with transform(local((0, -.012, .031), (1.05, 0, 0))):
            mould(radiused([(-.027, 0), (.027, 0), (.023, .05), (.013, .062), (-.013, .062), (-.023, .05)], .008, 4),
                  [(.95, .005, cover), (1., .002, cover), (1., -.002, cover), (.93, -.0042, cover), (.7, -.0048, cover)])

def lever(at, turn, kind='ball', gate='boot'):
    """Gear levers that move with the drivetrain (role 14)."""
    with transform(local(at, turn)):
        if gate == 'boot':
            prof = [(.062, .004, BLACK), (.06, -.002, GLINT), (.055, -.004, HIDE), (.046, -.016, HIDE), (.034, -.034, HIDE), (.025, -.043, HIDE), (.02, -.055, HIDE), (.013, -.064, HIDE)]
            rows = [[(r * cos(a) * (1 + .05 * sin(a * 9) * (r < .05)), d, r * 1.15 * sin(a)) for a in arc(36)[:-1]] for r, d, k in prof]
            grid(rows, lambda j, i: prof[j][2], True)
        with control(14):
            turned(0, 0, 0, [(.0062, -.05, BRUSHED), (.0058, -.108, ALLOY), (.0088, -.113, GLINT), (.0092, -.12, BRUSHED)], 16)
            if kind == 'ball':
                turned(0, 0, 0, [(.009, -.12, ALLOY), (.018, -.125, PIANO), (.0245, -.134, PIANO), (.0266, -.146, PIANO), (.0245, -.158, PIANO), (.018, -.167, PIANO), (.009, -.1712, PORCELAIN)], 34, cap=True)
            else:
                specs = [(.013, -.112, .018, BRUSHED), (.018, -.12, .026, HIDE), (.0235, -.142, .034, HIDE), (.0245, -.158, .036, HIDE), (.023, -.169, .034, GLINT), (.019, -.1725, .029, PIANO)]
                grid([[(w * sp(cos(a), .7), y, h * sp(sin(a), .7)) for a in arc(32)[:-1]] for w, y, h, k in specs], lambda j, i: specs[j][3], True, caps=True)
