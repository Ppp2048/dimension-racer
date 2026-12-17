"""Build the alpine road's packed weathering field and local PBR textures.

From repository root, run
    python3 art/alpine-road.py /path/to/Poly-Haven-2k-JPG-files
If the source directory is omitted, only the authored masks are regenerated.
The 2K JPG Diffuse and Normal (GL) pairs are unmodified Poly Haven assets,
transcoded for WebGL with cwebp. Credits and license
https://polyhaven.com/a/asphalt_02          Rob Tuytel
https://polyhaven.com/a/concrete            Rob Tuytel
https://polyhaven.com/a/stone_brick_wall_001  Dimitrios Savva and Rico Cilliers
https://polyhaven.com/license               CC0
"""
from pathlib import Path
from hashlib import md5
from subprocess import run
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import zoom


def output(stem):
    return Path("public") / ("alpine-road-" + stem + ".webp")


def pack(path):
    # Digests from the published asset manifests.
    assets = [
        ("asphalt_02", "pavement", 2048, "336af399fd98a39ab986d8b3bf73b4ff", "77ebd1cc0b020ccaa1c6b58f103d1f75"),
        ("concrete", "vault", 1536, "8ddd1a273bbde0e4095cba8647c79b96", "73f9112331204512b2612792367f506a"),
        ("stone_brick_wall_001", "wall", 1024, "d0ae8ede03545ce2e7d25e10ec02e789", "3c1e8ac4bd764957de06794c4f1f0ba9"),
    ]
    for source, name, size, diffuse, normal in assets:
        for channel, suffix, digest in [("diff", "", diffuse), ("nor_gl", "-n", normal)]:
            file = path / f"{source}_{channel}_2k.jpg"
            if md5(file.read_bytes()).hexdigest() != digest:
                raise ValueError(f"Unexpected Poly Haven asset {file}")
            run(["cwebp", "-quiet", "-resize", str(size), str(size), "-q", "91",
                 "-m", "6", str(file), "-o", str(output(name + suffix))], check=True)


if len(sys.argv) == 2:
    pack(Path(sys.argv[1]))


# Covers the entire 10 m width and 64 m along the road. The pavement shader
# mixes this with a second sample at a different scale to break repetition.
rng = np.random.default_rng(33895)
H, W = 4096, 1024


def noise(w, h):
    nodes = rng.standard_normal((h, w)).astype("f")
    return zoom(nodes, (H/h, W/w), order=1, grid_mode=True, mode="grid-wrap")


def sat(x):
    return np.clip(x, 0., 1.)


def save(name, *layers):
    data = np.uint8(255 * sat(np.stack(layers, axis=-1)))
    Image.fromarray(data).save(output(name), quality=93, method=5)


s, x = np.indices((H, W), dtype="f")
s = 64 - s * 64/H
x = x * 10/W - 5
macro = noise(8, 26)
fines = noise(224, 940) + .62*noise(452, 1956) + .45*noise(W, H)
ripples = .31*noise(65, 298) + .17*noise(127, 590) + .06*fines
bands = .34*noise(44, 14) + .19*noise(91, 25) + .13*noise(332, 41)
edge = sat((abs(x) - 4.02)*1.42)
track = abs(abs(x+.09*noise(3, 8))-2.06)
tyres = np.exp(-((track-.87)/.34)**2)
# Low areas collect water. Wind and overlaid repair courses break up the border.
basin = .77*macro + noise(14, 62) + .4*noise(35, 128) + ripples*.82 + .62*bands
water = sat(.26 + .51*basin - .14*tyres + .31*edge)
# Longitudinal marks, washing, compressed aggregate and edge contamination.
track_soil = .53 + .18*bands + .06*ripples + .04*fines + .053*macro - .19*tyres + .09*edge
# Recent dark resurfacing patches have feathered shoulders and black tar edges.
repair = np.zeros_like(x)
for _ in range(18):
    w, h = rng.uniform(.26, 1.3), rng.uniform(.35, 2.72)
    cx = rng.uniform(-4.5+w, 4.5-w)
    cs = rng.uniform(1+h, 63-h)
    dx = abs(x-cx+(s-cs)*rng.uniform(-.11,.11))-w
    ds = abs(s-cs+(x-cx)*rng.uniform(-.16,.16))-h
    d = np.maximum(dx, ds) + .058*ripples + .004*fines
    patch = sat(.5 - d*21)*(rng.uniform(.3,.64) + .065*bands)
    bead = .64*sat(1.0-abs(d)*36)
    repair = np.maximum(repair, patch + bead)
save("weather", water, track_soil, repair)

# Galvanized sheets use a different scale of oxide and impact flecks.
W, H = 1024, 256
peen = noise(205, 63)*.05 + noise(W, H)*.04
streak = noise(62, 3)*.055 + noise(7,3)*.071
oxide = sat((noise(21,8) + .32*noise(90,16) + peen - 1.26)*.95)
zinc = .69 + peen + streak
save("zinc", zinc-.16*oxide, zinc+.014-.38*oxide, zinc+.025-.5*oxide)
