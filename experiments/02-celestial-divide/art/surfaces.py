"""Regenerate the bridge PBR atlas and cliff stone from the repository root."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import zoom

out = Path("public")
out.mkdir(exist_ok=True)
rng = np.random.default_rng(547)


def noise(n, stretch=1):
    m = max(2, n // stretch)
    raw = rng.standard_normal((m, n)).astype("f")
    return zoom(raw, (N/m, N/n), order=1, mode="grid-wrap", grid_mode=True)


def write(name, data):
    Image.fromarray(np.uint8(np.clip(data, 0, 255))).save(
        out / (name + ".webp"), quality=94, method=5)


def normal(name, h):
    x, y = [np.roll(h, 1, i) - np.roll(h, -1, i) for i in [1, 0]]
    v = np.stack([x, -y, np.ones_like(x)], axis=2)
    write(name, 127.5 + 127.5*v/np.linalg.norm(v, axis=2)[:, :, None])


# Keep the original schist noise sequence independent of changes to the deck.
N = 1024
state = rng.bit_generator.state
state["state"]["state"] = 148126329376524595736780501065497064203
rng.bit_generator.state = state
strata = noise(36)+.85*noise(60)+.7*noise(100)+.52*noise(380)+.38*noise(700)+noise(12)
v = 91+strata*19+noise(N)*13+noise(128, 12)*14
write("schist", v[:, :, None]*[.88, .94, 1])
normal("schist-n", strata*1.3)


# Twelve metres square, with 1.5 m book-matched marble panels. Distort the
# mineral layers at several scales before finding the thin ridges of calcite.
N = 3072
rng = np.random.default_rng(7707)
y, x = np.indices((N, N), dtype="f") * (12 / N) - 6
a, b = abs(x), abs(y)
grain = noise(N)
wisp = noise(64) + .51*noise(148) + .34*noise(292) + .26*noise(720) + .17*grain
cloud = noise(6) + .6*noise(13) + .40*noise(27) + .23*wisp
t = 2*np.pi/12
panel = noise(8)
skew = (x//1.5 + y//1.5) % 2
fold = .84*noise(6) + .32*noise(18) + .089*noise(56) + .039*noise(140) + .016*noise(460)
veins = np.abs(np.sin(t*(8*x + 5*y - 10*y*skew) + 1.28*fold + .015*grain))
fine = np.abs(np.sin(t*(12*x - 4*y) + 2*fold + .04*wisp))
line = np.exp(-veins*21)*(24 + 15*cloud) + np.exp(-veins*4)*(12 + 4*wisp)
line += np.exp(-fine*16)*(14 - 6*cloud)
base = 212 + 7*cloud + 5*panel + 3*wisp + 3.3*grain - line
marble = np.stack((base+7, base, base-11+4*cloud), axis=2)


def band(distance, half_width):
    return np.clip((half_width - abs(distance))*N/12 + .5, 0, 1)


# The gold pattern is drawn in world units. Two fine central strips, paired
# side braids with an inset of blue stone, and a transverse band every 12 m.
joint = np.minimum(abs((x+.75) % 1.5-.75), abs((y+.75) % 1.5-.75))
seam = band(joint + .0015*wisp, .0043)
shoulder = band(joint, .010)
edge = a - 4.5
cross = b - .15
ribbon = abs(.13*np.cos(t*12*y))
brass = np.maximum.reduce([
    band(a-.15, .036), band(cross, .032), band(a-.212, .006),
    band(abs(edge)-.197, .032), band(edge+.343, .014),
    band(abs(edge)-ribbon, .015), band(a-5.77, .026)
])
slate = band(edge+.282, .047)
# Diamond-shaped bosses at the intersections, with an eight-point rosette.
dx = np.minimum(abs(edge), a)
r = np.hypot(dx, y)
angle = np.arctan2(b, dx)
boss = band(dx+b, .53)
rosette = np.maximum.reduce([
    band(dx+b-.486, .026), band(dx+b-.417, .007), band(r-.263, .011),
    band(r-.159-.058*np.cos(8*angle), .014), band(r, .062)
])
brass = brass*(1-boss) + boss*rosette
slate = slate*(1-boss) + boss*band(r, .25)
patina = noise(46)*10 + noise(544)*14 + grain*11 + noise(1170, 48)*9 + cloud*7
bronze = np.stack((197+patina, 147+patina, 78+patina), axis=2)
tarnish = np.clip((patina-6)/20, 0, 1)
gold = np.clip(brass - .09*tarnish, 0, 1)
key = np.maximum(brass, slate)
joint_shadow = seam*(1-key*.85)
recess = band(joint, .019)*(1-key)
grime = np.clip((a-5.56)*2.7, 0, 1)
stone = marble*(1-slate[:, :, None]) + (marble-161+[0, 16, 34])*slate[:, :, None]
stone += (6*shoulder - 9*recess - 88*joint_shadow - (39+10*wisp)*grime)[:, :, None]
stone = stone*(1-gold[:, :, None]) + bronze*gold[:, :, None]
write("road", stone)
height = .012*grain + .016*wisp + .015*cloud - .001*line - .8*joint_shadow
height += -.12*shoulder + .28*brass - .21*slate + .0016*patina*gold
normal("road-n", height)
roughness = 76+6*cloud+6*wisp+6*grain+23*slate+15*gold+59*joint_shadow+21*grime
write("road-orm", np.stack((254 - 49*joint_shadow - 21*grime, roughness, 226*gold), axis=2))
