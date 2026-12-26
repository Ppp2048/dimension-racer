"""The nine cabins. Layouts follow each real car's cabin; badges and lettering are our own."""

_trim = (ROOT / 'art' / 'cockpit-trim.py').read_text(encoding='utf-8')
_a = _trim.index('def corsa_shelf():')
_b = _trim.index("    with part('Corsa | upholstered stopwatch hood'):", _a)
_c = _trim.index('NAV_SHIFT=', _b)
exec(_trim[_a:_b].replace('corsa_shelf', 'passenger_shelf'), globals())
exec('def clock_hood():\n' + _trim[_b:_c], globals())
STOCK = dict(ramp_insert=ramp_insert, auto_selector=auto_selector, strale_selector=strale_selector, centre_controls=centre_controls)
nothing = lambda *a: None
CENTRE = (.126, .505, .749)
LEAN = (-.275, 0, -.246)

def tweeters():
    with part('Climate | pillar grilles'):
        for s in (-1, 1):
            with transform(local((.582 * s, .721, .788), (-1.414, 0, -s * .251))):
                lathe(0, 0, 0, [(.051, .004), (.049, -.003), (.046, -.0037), (.044, -.0022)], STEM, 26, .684, .89)
                uvface(0, -.00246, 0, .093, .062, SPEAKER, .031, 7)

def backing(at, turn, w, h, d=.09, m=None, r=.02):
    """Upholstered body behind a stack, buried in the pad."""
    with transform(local(at, turn)):
        plate(0, d * .5 + .008, 0, w, h, d, r, .008, GRAIN if m is None else m, 5)

# ---- Porsche 911 Turbo S: a wide low pod with the rev counter in the middle, chrono clock on top
def porsche():
    with part('Binnacle | five instruments'):
        pod((-.345, .583, .81), .33, 1.04, .94, w=.43, h=.136)
        with transform(local((-.345, .583, .81), (-.33, 0, 0))):
            instrument_rings(0, .064)
    dash_pad(); tweeters()
    with part('Climate | driver vent'): sweep_vent((-.655, .472, .765), (-.23, 0, .27), .13, .034, 2)
    with style(0):
        passenger_shelf(); clock_hood(); instruments_top()
    with part('Centre | wide touch display'):
        backing((.126, .53, .74), LEAN, .29, .15)
        display((.126, .49, .757), LEAN, .27, .118, back=PIANO)
        sweep_vent((.116, .472, .668), (-.3, 0, -.246), .25, .022, 2)
        for i in range(5):
            with transform(local((.116 + (i - 2) * .044, .455 - (i - 2) * .011, .632), (-.36, 0, -.246))):
                plate(0, 0, 0, .034, .016, .012, .003, .0014, BLACK_ICE, 3)
                turned(0, -.008, 0, [(.0052, .004, BLACK), (.0048, -.008, BRUSHED), (.0058, -.013, GLINT), (.005, -.0155, BRUSHED)], 14, cap=True)

# ---- Toyota GR Supra: low flat dash, tablet above the vents, single big rev counter
def nocturne():
    with part('Binnacle | driver display'):
        pod((-.345, .58, .805), .34, .86, .93, w=.345, h=.138)
    dash_pad(); tweeters()
    with part('Dash | slim wing'):
        strip([(-.02, .507, .7), (.2, .47, .7), (.45, .425, .705), (.7, .37, .715)], .034, CARBON)
        sweep_vent((.42, .435, .748), (-.2, 0, -.19), .30, .026, 2)
        sweep_vent((-.65, .468, .76), (-.23, 0, .27), .115, .036, 3)
    with part('Centre | tablet and climate'):
        display((.115, .56, .83), (-.22, 0, -.22), .238, .098, back=STEM, r=.007, foot=.03)
        sweep_vent((.115, .497, .747), (-.24, 0, -.23), .232, .032, 3)
        backing((.112, .5, .68), LEAN, .25, .09, .07, HIDE, .012)
        keys((.11, .462, .7), (-.3, 0, -.24), 7, 1, .026, .012)
        keys((.107, .455, .672), (-.34, 0, -.24), 7, 1, .026, .014)
        knobs((.107, .452, .64), (-.4, 0, -.24), (-.085, .085), .0165)

# ---- Koenigsegg: a small screen on the column, a tall screen in a carbon spine
def carbon():
    with part('Binnacle | column display'):
        with transform(local((-.345, .5, .822), (-.31, 0, 0))):
            back = [(-.13, -.05), (.13, -.05), (.138, .0), (.12, .052), (-.12, .052), (-.138, 0)]
            mould(radiused(back, .022, 6), [(.4, .07, CARBON), (.86, .055, CARBON), (1.03, .02, CARBON), (1.06, .0, CARBON), (1.05, -.007, CARBON), (1.02, -.01, BRUSHED), (1., -.0104, GLINT), (.975, -.008, BLACK_ICE), (.95, -.004, BLACK)])
            grid([[((i / 16 - .5) * .216, -.0055, (j / 4 - .5) * .081) for i in range(17)] for j in range(5)], DIALS, uv=lambda i, j: (i / 16, j / 4))
            tube([(0, .05, -.02), (0, .1, -.06), (0, .18, -.1)], .034, CARBON, 14, axis=(1, 0, 0))
    dash_pad(); tweeters()
    with part('Dash | carbon wing'):
        strip([(-.72, .4, .742), (-.5, .49, .742), (-.25, .52, .742), (-.02, .515, .74)], .02, CARBON)
        strip([(.26, .468, .735), (.45, .43, .735), (.72, .368, .742)], .058, CARBON)
        sweep_vent((-.645, .468, .775), (-.23, 0, .27), .12, .03, 2)
        sweep_vent((.47, .442, .776), (-.2, 0, -.19), .2, .026, 2)
    with part('Centre | tall touch display in a carbon spine'):
        with transform(local((.118, .5, .73), (-.36, 0, -.235))):
            mould(radiused([(-.088, -.15), (.088, -.15), (.1, .02), (.094, .115), (-.094, .115), (-.1, .02)], .02, 6),
                  [(.8, .11, HIDE), (.97, .06, CARBON), (1., .016, CARBON), (.985, .008, CARBON), (.965, .006, BRUSHED), (.95, .006, BLACK)])
        display((.118, .492, .738), (-.36, 0, -.235), .142, .19, back=PIANO, rim=BRUSHED, r=.009)
        for s in (-1, 1): round_vent((.118 + s * .115, .515 - s * .027, .80), (-.24, 0, -.235), .027, BRUSHED, 6)

# ---- Lamborghini Aventador: one large rev counter on a screen, six-sided details, red start cover
def aventador():
    with part('Binnacle | hexagonal hood'):
        with transform(local((-.345, .583, .812), (-.34, 0, 0))):
            hexa = [(-.215, -.065), (.215, -.065), (.238, .012), (.17, .096), (-.17, .096), (-.238, .012)]
            sec = [(.98, .22, -.03, SUEDE), (1.03, .12, -.008, SUEDE), (1.05, .04, .004, SUEDE), (1.05, -.03, .006, SUEDE), (1.035, -.06, .005, SUEDE), (1.01, -.066, .003, SUEDE),
                   (.985, -.066, .001, CARBON), (.965, -.058, 0, CARBON), (.95, -.02, 0, BLACK), (.93, .004, 0, BLACK)]
            base = radiused(hexa, .02, 5)
            grid([[(p.x * s, y + .035 * (p.x / .24) ** 2, p.y * s + dz) for p in base] for s, y, dz, k in sec], lambda j, i: sec[j][3], True)
            plate(0, .03, .012, .45, .16, .04, .02, .004, BLACK, 4)
            grid([[((i / 20 - .5) * .39, -.002, (j / 6 - .5) * .142 + .01) for i in range(21)] for j in range(7)], DIALS, uv=lambda i, j: (i / 20, j / 6))
            tube([(p.x * .955, -.05 + .035 * (p.x / .24) ** 2, p.y * .955) for p in base], .0012, OXBLOOD, 5, loop=True)
    dash_pad(); tweeters()
    with part('Dash | six-sided vents and blades'):
        hex_vent((-.648, .47, .772), (-.23, 0, .3), .043)
        hex_vent((.03, .565, .822), (-.26, 0, -.18), .038)
        hex_vent((.196, .53, .822), (-.26, 0, -.26), .038)
        hex_vent((.655, .395, .772), (-.22, 0, -.36), .043)
        strip([(.3, .462, .738), (.45, .43, .738), (.6, .398, .742)], .05, CARBON)
    with part('Centre | display and toggles'):
        backing(CENTRE, LEAN, .25, .17, .1, SUEDE)
        display((.122, .497, .752), LEAN, .19, .098, back=CARBON, rim=TITANIUM, r=.006)
        with transform(local((.114, .468, .672), (-.34, 0, -.246))):
            plate(0, .004, 0, .236, .046, .016, .008, .002, CARBON, 3)
            for i in range(6):
                with transform(local(((i - 2.5) * .035, -.006, 0), (.35 if i % 2 else -.3, 0, 0))):
                    mould(radiused([(-.011, -.015), (.011, -.015), (.013, 0), (.009, .017), (-.009, .017), (-.013, 0)], .003, 3),
                          [(.9, .008, BLACK), (1., -.002, BRUSHED), (.9, -.009, GLINT), (.75, -.01, BRUSHED)])

# ---- Ferrari Daytona SP3: a wide curved cluster facing the driver, bare spine, no centre screen
def daytona():
    with part('Binnacle | curved display'):
        pod((-.345, .585, .81), .32, 1.1, .9, w=.45, h=.128, bow=-.05, shape=1)
    dash_pad(); tweeters()
    with part('Dash | floating blade'):
        strip([(-.12, .53, .735), (.1, .5, .74), (.35, .455, .745), (.72, .365, .752)], .022, BRUSHED)
        strip([(-.12, .515, .7), (.1, .487, .7), (.35, .44, .702), (.72, .35, .712)], .044, CARBON)
        for x, y, w, a in ((-.648, .47, .11, .28), (.09, .547, .16, -.2), (.6, .43, .16, -.3)):
            sweep_vent((x, y, .782), (-.24, 0, a), w, .028, 2, TITANIUM, OXBLOOD)
    with part('Centre | bridge controls'):
        backing((.112, .5, .68), LEAN, .19, .13, .1, SUEDE, .03)
        with transform(local((.108, .462, .672), (-.42, 0, -.24))):
            plate(0, .002, 0, .172, .1, .014, .03, .003, CARBON, 5)
            for i, k in enumerate((OXBLOOD, BRUSHED, BRUSHED)):
                turned((i - 1) * .052, -.006, .012, [(.0205, .004, BLACK), (.0205, -.002, TITANIUM), (.019, -.004, GLINT), (.0175, -.0038, BLACK_ICE), (.0165, -.006, k), (.012, -.0066, k)], 32, cap=True)
                stamp((i - 1) * .052, -.0130, .012, .016, .013, (47, 9, 10)[i])
            for i in range(5): plate((i - 2) * .03, -.007, -.031, .022, .012, .006, .003, .0011, STEM, 2)

# ---- AMG GT3: a race car. Roll cage, a small race display and a panel of coloured switches
def amg():
    with part('Binnacle | race display'):
        with transform(local((-.345, .53, .815), (-.3, 0, 0))):
            box_ = [(-.125, -.056), (.125, -.056), (.13, .05), (.1, .062), (-.1, .062), (-.13, .05)]
            mould(radiused(box_, .01, 4), [(.9, .06, CARBON), (1.02, .05, CARBON), (1.03, -.004, CARBON), (1.01, -.009, STEM), (.96, -.0095, STEM), (.93, -.006, BLACK)])
            grid([[((i / 16 - .5) * .204, -.0072, (j / 4 - .5) * .092 + .002) for i in range(17)] for j in range(5)], DIALS, uv=lambda i, j: (i / 16, j / 4))
            for s in (-1, 1):
                for z in (-.047, .049): screw(s * .116, -.0105, z, .0035)
            for s in (-1, 1): tube([(s * .06, .05, -.03), (s * .07, .12, -.07), (s * .08, .2, -.1)], .012, ALLOY, 10, axis=(1, 0, 0))
    dash_pad()
    with part('Dash | race switches'):
        backing((.112, .5, .735), (-.36, 0, -.32), .27, .2, .08, CARBON, .014)
        with transform(local((.108, .46, .745), (-.36, 0, -.32))):
            plate(0, .002, 0, .262, .19, .01, .012, .002, STEM, 4)
            colours = (OXBLOOD, VERDE, PORCELAIN, LIGHT_GUIDE, RAIN_LAMP, ALLOY, OXBLOOD, ALLOY, PORCELAIN, VERDE)
            for i in range(10):
                x, z = (i % 5 - 2) * .049, .058 - (i // 5) * .045
                plate(x, -.0045, z, .039, .037, .006, .005, .0014, BLACK_ICE, 3)
                turned(x, -.006, z + .003, [(.0125, .002, TITANIUM), (.0125, -.004, BRUSHED), (.0108, -.0052, GLINT), (.0102, -.004, BLACK), (.0094, -.0085, SEWN if colours[i] == ALLOY else colours[i]), (.0062, -.0094, SEWN if colours[i] == ALLOY else colours[i])], 24, cap=True)
                stamp(x, -.0082, z - .0145, .024, .0072, 33 + i % 7)
            for i in range(3):
                x = (i - 1) * .078
                turned(x, -.004, -.045, [(.027, .002, BLACK), (.027, -.003, BRUSHED), (.0255, -.0042, STEM), (.018, -.0045, STEM), (.0175, -.018, KNURL), (.0165, -.0195, (OXBLOOD, GLINT, LIGHT_GUIDE)[i]), (.012, -.02, (OXBLOOD, GLINT, LIGHT_GUIDE)[i])], 30, cap=True)
                for a in arc(8, .3, pi - .3): tube([(x + .021 * cos(a), -.0088, -.045 + .021 * sin(a)), (x + .025 * cos(a), -.0088, -.045 + .025 * sin(a))], .0007, PORCELAIN, 4)
        round_vent((-.62, .5, .79), (-.3, 0, .3), .03, STEM, 4)
        with transform(local((.47, .43, .74), (-.2, 0, -.25))):
            for i in range(4): plate((i - 1.5) * .07, 0, 0, .056, .036, .01, .004, .0015, STEM, 3)
    with part('Safety | roll cage'): cage()

# ---- Pagani Zonda R: machined metal and bare carbon, gold screws, race display between two dials
def zonda():
    with part('Binnacle | machined instruments'):
        with transform(local((-.345, .575, .815), (-.34, 0, 0))):
            with style(2):
                with transform(scaled(1.0, 1, .9)): leather_brow()
            plate(0, .03, -.004, .43, .155, .05, .04, .006, CARBON, 8)
            rib(0, .0, 0, .42, .148, .014, .04, .004, BRUSHED, 8)
            grid([[((i / 24 - .5) * .4, -.0008, (j / 8 - .5) * .134) for i in range(25)] for j in range(9)], DIALS, uv=lambda i, j: (i / 24, j / 8))
            with style(2):
                for x, r in ((-.137, .056), (0, .064), (.137, .056)): instrument_rings(x, r)
            for s in (-1, 1):
                for z in (-.057, .057): turned(s * .2, -.003, z, [(.0055, .004, BLACK), (.0055, -.001, BRASS), (.0044, -.002, BRASS), (.002, -.0012, BLACK)], 6, cap=True)
    dash_pad(); tweeters()
    with part('Dash | turbines and bright work'):
        for x, y, a in ((-.645, .47, .3), (.02, .57, -.17), (.19, .535, -.25), (.63, .4, -.36)):
            round_vent((x, y, .795), (-.26, 0, a), .036, ALLOY, 9)
            for k in arc(6)[:-1]:
                with transform(local((x, y, .795), (-.26, 0, a))): turned(.0445 * cos(k), -.0008, .0445 * sin(k), [(.0032, .004, BRASS), (.0032, -.0015, BRASS), (.0024, -.0022, BRASS)], 6, cap=True)
        strip([(-.12, .52, .71), (.1, .49, .71), (.35, .443, .712), (.72, .353, .72)], .05, CARBON, ALLOY)
    with part('Centre | milled panel'):
        backing((.112, .5, .68), LEAN, .22, .16, .1, CARBON, .02)
        with transform(local((.112, .462, .69), (-.36, 0, -.24))):
            plate(0, .002, 0, .204, .138, .012, .022, .0025, ALLOY, 6)
            plate(0, -.0035, .034, .11, .048, .004, .006, .001, BLACK_ICE, 3)
            uvface(0, -.0062, .034, .1, .04, RADIO, .003, 3, (0, .2, 1, .8))
            for i in range(4):
                x = (i - 1.5) * .047
                turned(x, -.004, -.026, [(.0175, .002, BLACK), (.0175, -.002, BRASS), (.016, -.003, ALLOY), (.0145, -.013, KNURL), (.0137, -.0145, GLINT), (.01, -.015, OXBLOOD if i == 0 else BRUSHED), (.006, -.0146, OXBLOOD if i == 0 else BRUSHED)], 30, cap=True)
            for s in (-1, 1):
                turned(s * .078, -.004, .034, [(.012, .002, BLACK), (.012, -.003, BRASS), (.009, -.0045, ALLOY), (.004, -.016, BRUSHED), (.005, -.019, GLINT)], 18, cap=True)
                for z in (-.058, .058): turned(s * .09, -.0035, z, [(.0045, .002, BRASS), (.0045, -.0015, BRASS), (.003, -.002, BLACK)], 6, cap=True)

# ---- All-terrain concept: upright dash, one long glass panel, handles to hold on to
def hybrid():
    with part('Binnacle | long display'):
        with transform(local((-.345, .565, .83), (-.2, 0, 0))):
            plate(.0, .05, -.02, .5, .13, .07, .03, .008, STEM, 6)
        display((-.345, .55, .838), (-.2, 0, .05), .36, .128, mat=DIALS, back=STEM, rim=TITANIUM, r=.014)
    dash_pad(); tweeters()
    with part('Centre | long display'):
        backing((.11, .55, .78), (-.2, 0, -.2), .36, .13, .08, STEM, .02)
        display((.1, .522, .826), (-.2, 0, -.2), .3, .14, back=STEM, rim=TITANIUM, r=.014)
        sweep_vent((.1, .5, .72), (-.22, 0, -.2), .3, .03, 2, TITANIUM, LIGHT_GUIDE)
        backing((.1, .5, .67), (-.3, 0, -.2), .28, .08, .07, HIDE, .015)
        knobs((.1, .455, .672), (-.32, 0, -.2), (-.105, 0, .105), .022, LIGHT_GUIDE)
        for i in (-1, 1): keys((.1 + i * .052, .458 - i * .0105, .672), (-.32, 0, -.2), 2, 2, .02, .013)
    with part('Dash | handles and bolts'):
        strip([(.3, .455, .75), (.5, .415, .752), (.72, .36, .757)], .04, BRUSHED, LIGHT_GUIDE)
        grab([(.34, .455, .7), (.37, .41, .7), (.5, .375, .7), (.62, .345, .7), (.655, .38, .7)], .0135)
        sweep_vent((-.655, .468, .765), (-.23, 0, .27), .105, .05, 3, TITANIUM, LIGHT_GUIDE)
        for x, y in ((.31, .448), (.7, .362)):
            with transform(local((x, y, .735), (-.1, 0, -.22))): turned(0, 0, 0, [(.007, .004, BLACK), (.007, -.002, TITANIUM), (.0055, -.0035, BRUSHED), (.003, -.0025, BLACK)], 6, cap=True)

# ---- 1969 Mustang Mach 1: four round clocks deep in the wood, thin wheel, ball-topped lever
def fastback():
    binnacle(); dash_pad(); side_vents()
    strale_furniture(); centre_stack()

def classic_ramp():
    STOCK['ramp_insert']()
def supra_lever(): lever((0, 0, 0), (0, 0, 0), 'grip')
def mach_lever(): lever((0, 0, 0), (0, 0, 0), 'ball')
def bull_console():
    start_guard((0, 0, -.127), (0, 0, 0))
    for s in (-1, 1): keys((s * .056, 0, -.127), (0, 0, 0), 1, 3, .024, .018)

CARS = {
    'porsche': dict(front=porsche, hoop=2, wheel=0, wheel_scale=(1.03, 1, 1.13), dash=0, lower=0, env=0, hood=0, thick=1.02, label='911'),
    'nocturne': dict(front=nocturne, hoop=2, wheel=0, wheel_scale=(1.03, 1, 1.13), dash=0, lower=0, env=0, hood=0, auto_selector=supra_lever, label='GR'),
    'carbon': dict(front=carbon, hoop=0, wheel=0, dash=0, lower=0, env=0, hood=1),
    'aventador': dict(front=aventador, hoop=0, wheel=0, dash=1, lower=0, env=0, hood=1, centre_controls=bull_console),
    'daytona': dict(front=daytona, hoop=1, wheel=1, dash=1, lower=1, env=1, hood=0, ramp_insert=None),
    'amg': dict(front=amg, hoop=1, wheel=1, dash=1, lower=1, env=1, hood=1),
    'zonda': dict(front=zonda, hoop=0, wheel=0, dash=1, lower=0, env=0, hood=0, auto_selector=mach_lever),
    'hybrid': dict(front=hybrid, hoop=2, wheel=0, wheel_scale=(1.03, 1, 1.13), dash=0, lower=0, env=0, hood=1, thick=1.08),
    'fastback': dict(front=fastback, hoop=2, wheel=2, dash=2, lower=2, env=2, hood=2, strale_selector=mach_lever),
}

def make(name):
    global SPEC, collections, origins, store, variant, track, vintage, PIVOTS, holder
    SPEC = CARS[name]
    holder = None
    one = []
    store = [one, one, one]
    for coll in list(bpy.data.collections): bpy.data.collections.remove(coll)
    for block in (bpy.data.objects, bpy.data.meshes):
        for item in list(block): block.remove(item)
    pivot = ((-.345, .306, .813, .272), (-.345, .296, .805, .233), (-.345, .318, .803, .321))[SPEC['wheel']]
    PIVOTS = [pivot] * 3
    collections, origins = [], []
    for k, title in enumerate(('Cabin', 'Wheel', 'Glass', 'Gloves')):
        col = bpy.data.collections.new(title + ' | ' + name)
        sc.collection.children.link(col)
        origin = bpy.data.objects.new('Origin ' + title, None)
        col.objects.link(origin)
        origin.matrix_world = local(pivot[:3], (-pivot[3], 0, 0)) if k in (1, 3) else IDENT
        collections.append(col); origins.append(origin)
    for key, stock in STOCK.items():
        globals()[key] = (nothing if key in SPEC and SPEC[key] is None else SPEC.get(key)) or stock
    with style(SPEC['wheel']):
        wheel_rim()
        old = Assembly.__init__
        grow = Matrix.Diagonal((*SPEC.get('wheel_scale', (1, 1, 1)), 1))
        def init(self, a, b):
            old(self, a, b); self.mx = grow
        Assembly.__init__ = init
        spokes(); controls()
        Assembly.__init__ = old
        wheel_hub(); paddles()
    with style(SPEC['hoop']): gloves()
    with style(SPEC['dash']): SPEC['front']()
    with style(SPEC['env']): envelope()
    with style(SPEC['lower']): lower_cabin()
    with style(SPEC['env']): mirrors()
    with style(SPEC['hood']): hood()
    with style(0):
        bpy.context.view_layer.update()
        bvh = cast_tree(0)
        x, y, z, phi = pivot
        buf = io.BytesIO(); buf.write(b'CKP3'); buf.write(struct.pack('<ffff', x, z, -y, -phi))
        for group in range(4):
            if group == 3: bvh = cast_tree(0, True)
            buf.write(encode(0, group, bvh))
    packed = gzip.compress(buf.getvalue(), compresslevel=5 if quick else 9, mtime=0)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    draft = OUTPUT / (name + '.next'); draft.write_bytes(packed); draft.replace(OUTPUT / (name + '.bin'))
    print('CABIN', name, len(packed), 'bytes', flush=True)

def build(names):
    for name in names or CARS: make(name)
