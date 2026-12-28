"""The home screen's song, made here note by note: python garage/music/song.py OUT.wav
Our own melody and sounds, so it may be published. Only the engine swell is a recording: see public/ENGINE-CREDITS.txt.
32 bars at 132 beats a minute, half-time drums. The file repeats without a seam between PRE and PRE + 32 bars."""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
SR = 48000; B = 60 / 132; BAR = 4 * B; BARS = 32; L = BARS * BAR; PRE = .5; rng = np.random.default_rng(66)
N = round(L * SR); TAIL = 5 * SR
T = lambda s: np.arange(round(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
noise = lambda s: rng.normal(0, 1, round(s * SR))
filt = lambda x, f, k, o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
low = lambda x, f, o=2: filt(x, f, "low", o); high = lambda x, f, o=2: filt(x, f, "high", o); band = lambda x, a, b: filt(x, (a, b), "band")
bus = {k: np.zeros((N + TAIL, 2)) for k in ("bass", "drum", "hat", "pad", "lead", "wet", "fx")}
def put(b, x, bar, beat=0., g=1., pan=0.):
    i = round((bar * BAR + beat * B) * SR) % N; x = x[:N + TAIL - i]; a = (pan + 1) * np.pi / 4
    bus[b][i:i + len(x)] += x[:, None] * g * np.array([np.cos(a), np.sin(a)]) * 1.414
def fade(x, a=.004, b=.03): x = x.copy(); i, j = max(1, round(a * SR)), max(1, round(b * SR)); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j); return x
def saw(f, s, ph=0.):                                    # a saw without harsh folding: only the partials that fit
    x = T(s); p = 2 * np.pi * np.cumsum(np.broadcast_to(f, len(x))) / SR + ph; top = int(min(48, 9000 / np.max(f))); return sum(np.sin(p * k) / k for k in range(1, top + 1)) * .6
# ---- drums
def kick(bar, beat, g=1.):
    x = T(.42); y = np.sin(2 * np.pi * np.cumsum(46 + 150 * np.exp(-x * 34)) / SR) * np.exp(-x * 8.5); put("drum", fade(np.tanh(y * 2.4) * .8 + high(noise(.42), 2500) * np.exp(-x * 220) * .16, .001), bar, beat, g * .62); kicks.append((bar * 4 + beat) * B)
def clap(bar, beat, g=1.):
    x = T(.4); y = sum(np.where(x >= d, band(noise(.4), 850, 6500) * np.exp(-(x - d) * k), 0) for d, k in ((0, 95), (.012, 95), (.025, 17))) + np.sin(2 * np.pi * 188 * x) * np.exp(-x * 30) * .9
    y = fade(np.tanh(y * 1.2), .001); put("drum", y, bar, beat, g * .44); put("wet", y, bar, beat, g * .16)
def hat(bar, beat, g=1., open_=False, pan=0.):
    s = .30 if open_ else .055; x = T(s); y = high(noise(s), 7800) * np.exp(-x * (12 if open_ else 80)); put("hat", fade(y, .0005, .004), bar, beat, g * .15, pan)
def rim(bar, beat, g=1.): x = T(.09); y = (np.sin(2 * np.pi * 1720 * x) + np.sin(2 * np.pi * 1130 * x)) * np.exp(-x * 75); put("drum", y, bar, beat, g * .13, .25); put("wet", y, bar, beat, g * .08)
kicks = []
# ---- bass that slides
def sub(bar, beat, m, beats, g=1., to=None):
    s = beats * B; x = T(s); n = np.full(len(x), float(m))
    if to is not None: n += (to - m) * np.clip((x - s * .5) / (s * .28), 0, 1) ** .7
    p = 2 * np.pi * np.cumsum(hz(n) * (1 + 1.4 * np.exp(-x * 55))) / SR; y = np.sin(p) * np.exp(-x * .85)
    y = np.tanh(y * 2.6) * .72 + .10 * low(np.tanh(6 * np.sin(p)), 900); put("bass", fade(y, .003, .05), bar, beat, g * .60)
# ---- dark chords, wide and breathing
def pad(bar, bars, notes, g=1., bright=700):
    s = bars * BAR + .5; x = T(s)
    for side in (-1, 1):
        y = sum(saw(hz(m) * (1 + side * d), s, rng.uniform(0, 6.28)) for m in notes for d in (.0022, -.0035)) / len(notes)
        a = low(y, bright, 4) * (.78 + .22 * np.sin(2 * np.pi * x / (2 * BAR) - side)); a = fade(a, .35, .5)
        i = round(bar * BAR * SR); bus["pad"][i:i + len(a), (side + 1) // 2] += a * g * .20
        bus["wet"][i:i + len(a), (side + 1) // 2] += a * g * .05
# ---- the hook: a cold bell, an octave of glass over it, and a voice that is not a voice
def bell(bar, beat, m, g=1., s=1.5, pan=-.15):
    x = T(s); f = hz(m); mod = np.sin(2 * np.pi * f * 3.01 * x) * np.exp(-x * 7) * 1.9; y = np.sin(2 * np.pi * f * x + mod) * np.exp(-x * 3.1) + .28 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x * 5)
    y = fade(y, .002, .1); put("lead", y, bar, beat, g * .19, pan); put("wet", y, bar, beat, g * .17, -pan)
def ooh(bar, beat, m, beats, g=1., to=None):
    s = beats * B; x = T(s); n = np.full(len(x), float(m))
    if to is not None: n += (to - m) * np.clip((x - s * .45) / .11, 0, 1)
    f = hz(n + .22 * np.sin(2 * np.pi * 5.1 * x) * np.clip(x / .5 - .3, 0, 1)); y = saw(f, s) + low(noise(s), 3000) * .05
    y = 1.5 * band(y, 330, 520) + .8 * band(y, 760, 1050) + .20 * band(y, 2300, 2900); y = fade(y, .09, .22); put("lead", y, bar, beat, g * .22, .18); put("wet", y, bar, beat, g * .24, -.2)
def swell(bar, beats=4, g=1.):                           # noise that is sucked in and stops dead on the bar
    s = beats * B; x = T(s) / s; y = band(noise(s), 400, 7000) * x ** 3.2 + np.sin(2 * np.pi * np.cumsum(70 + 520 * x ** 2) / SR) * x ** 3 * .25; put("fx", fade(y, .01, .012), bar - beats / 4, 0, g * .20)
def boom(bar, g=1.): x = T(2.6); y = np.sin(2 * np.pi * np.cumsum(33 + 95 * np.exp(-x * 14)) / SR) * np.exp(-x * 1.9) + low(noise(2.6), 700) * np.exp(-x * 9) * .5; put("fx", np.tanh(y * 1.7), bar, 0, g * .42); put("wet", high(noise(2.6), 2500) * np.exp(-x * 4), bar, 0, g * .05)
def engine(bar, beats, g=1., car="daytona"):             # the game's own recording climbs through the gears into the bar
    sr, x = wavfile.read(Path(__file__).parents[2] / f"series/audio/{car}-1.wav"); x = x.astype(float) / 32768; x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = resample_poly(x, SR, sr)
    s = beats * B; u = T(s) / s; r = np.where(u < .55, .62 + .85 * u, .80 + 1.35 * (u - .55)); p = np.cumsum(r) % (len(x) - 2); i = p.astype(int); y = x[i] + (x[i + 1] - x[i]) * (p - i)
    y = fade(high(y / np.sqrt((y ** 2).mean()), 90) * u ** 1.5, .02, .015); put("fx", y, bar - beats / 4, 0, g * .085); put("wet", y, bar - beats / 4, 0, g * .02)
# ---- the song. C minor: Cm9, Abmaj7, Fm9, G minor with a flat nine leaning back home
CHORDS = [([48, 55, 58, 62, 63], 24), ([44, 51, 55, 60, 63], 20), ([41, 53, 56, 60, 67], 29), ([43, 50, 58, 62, 65], 31)]
HOOK = [(0, 0, 75), (0, 1.5, 74), (0, 2.5, 70), (0, 3.5, 67), (1, .5, 72), (1, 2, 70), (1, 2.75, 67)]
HOOK2 = [(0, 0, 79), (0, .75, 75), (0, 1.5, 74), (0, 3, 72), (1, 0, 70), (1, 1.5, 72), (1, 3, 67)]
def drums(bar, k, full=True):
    for b, g in (((0, 1), (1.5, .8), (2.75, .9)) if k % 2 == 0 else ((0, 1), (.75, .75), (2.5, .95), (3.5, .7))): kick(bar, b, g)
    clap(bar, 2)
    if not full: return
    for e in range(8):
        b = e / 2; g = 1. if e % 2 == 0 else .62
        if (k % 4, e) == (1, 7): [hat(bar, b + j / 12, .45 + .1 * j, pan=.3) for j in range(6)]              # a fast roll
        elif (k % 4, e) == (3, 5): [hat(bar, b + j / 8, .9 - .13 * j, pan=-.3) for j in range(4)]
        elif (k % 2, e) == (0, 3): [hat(bar, b + j / 6, .8 - .1 * j) for j in range(3)]
        else: hat(bar, b, g); hat(bar, b + .27, .32, pan=.35 if e % 2 else -.35)
    if k % 2: hat(bar, 3.5, .8, True, .2)
    rim(bar, 3.25 if k % 2 else 1.25)
def bass(bar, k, root):
    if k % 2 == 0: sub(bar, 0, root, 1.4); sub(bar, 1.5, root, 1.1, .9); sub(bar, 2.75, root, 1.2, .95, root + 12)
    else: sub(bar, 0, root, .7); sub(bar, .75, root + 12, .6, .7); sub(bar, 2.5, root, 1.0, 1., root + 7); sub(bar, 3.5, root - 2 if root > 24 else root + 3, .48, .85)
for k in range(BARS):
    notes, root = CHORDS[(k // 2) % 4]; first = k % 2 == 0
    drop, quiet, last = 2 <= k < 18 or 22 <= k < 30, 18 <= k < 22, k >= 30
    if first: pad(k, 2, notes, 1.15 if quiet or k < 2 else .85, 1100 if quiet else 620 if k < 10 else 820)
    if drop: drums(k, k); bass(k, k, root)
    if k < 2: clap(k, 2, .7); sub(k, 0, root, 3.4, .8); [hat(k, e / 2, .5) for e in range(8)]
    if quiet:
        sub(k, 0, root, 3.2, .75)
        if k >= 20: clap(k, 2, .8); [hat(k, e / 2, .4 + .05 * e) for e in range(8)]
    if last: kick(k, 0); clap(k, 2); sub(k, 0, root, 3.0, .9); [hat(k, e / 2, .6) for e in range(8)]
    if first and not (14 <= k < 18):
        for a, b, m in (HOOK if k % 4 == 0 else HOOK2) if k >= 10 or k < 2 or k % 4 == 2 else HOOK:
            lean = {1: 0, 2: 1 if m in (74, 79) else 0, 3: 0, 0: 0}[(k // 2) % 4]; bell(k + a, b, m + lean, .85 if quiet else 1.)
            if k >= 22 and not last: bell(k + a, b + .02, m + lean + 12, .35, .8, .4)
for k, b, m, s, to in ((10, 0, 67, 3.5, 63), (12, 2, 68, 3, 67), (14, 0, 72, 4, 70), (15, 1, 67, 3, None), (16, 0, 70, 5, 67), (18, 0, 75, 5, 74), (19, 2, 70, 3, None), (20, 0, 72, 4, 67), (24, 0, 67, 3.5, 63), (26, 0, 72, 4, 70), (28, 0, 70, 5, 67)): ooh(k, b, m, s, 1.25 if 18 <= k < 22 else .85, to)
for k, g in ((2, 1.), (10, .6), (22, 1.), (0, .5), (18, .7)): boom(k, g)
for k in (2, 10, 18, 22): swell(k, 4, .8)
engine(2, 6, 1.); engine(22, 8, 1.15, "aventador"); swell(32, 4, .6)
# ---- mix. Everything makes room for the kick, and what rings past the end rings over the start
wrap = lambda b: b[:N] + np.vstack([b[N:], np.zeros((N - TAIL, 2))])
t = np.arange(N) / SR; push = np.ones(N)
for k in kicks: i = round(k * SR) % N; n = min(N - i, round(.34 * SR)); push[i:i + n] = np.minimum(push[i:i + n], 1 - .72 * np.exp(-np.arange(n) / SR / .11))
s = 2.6; ir = np.column_stack([low(high(noise(s), 260), 5200) * np.exp(-T(s) * 2.6) * np.clip(T(s) / .02, 0, 1) for _ in (0, 1)]); ir /= np.sqrt((ir ** 2).sum(0))
b = {k: wrap(v) for k, v in bus.items()}; ring = np.zeros((N + len(ir), 2))
for c in (0, 1): ring[:, c] = np.pad(fftconvolve(b["wet"][:, c], ir[:, c]), (0, 1))[:N + len(ir)]
ring[:len(ir)] += ring[N:]; ring = ring[:N]
gain = lambda a: (1 - a + a * push)[:, None]
mix = b["drum"] * 1.12 + b["hat"] * 1.9 + b["bass"] * 1.08 * gain(.75) + b["pad"] * .62 * gain(.7) + b["lead"] * gain(.25) + ring * .72 * gain(.5) + b["fx"]
mix = mix + .55 * np.column_stack([high(mix[:, c], 3500) for c in (0, 1)])      # air
two = np.vstack([mix, mix, mix]); two = np.column_stack([high(two[:, c], 27) for c in (0, 1)])          # filter over the seam, keep the middle
mono = low(two.mean(1), 120)[:, None]; two = two - np.column_stack([low(two[:, c], 120) for c in (0, 1)]) + mono      # deep bass in the centre
two /= np.sqrt((two[N:2 * N] ** 2).mean()); two = np.tanh(two * .23 * 1.25) / 1.25; two *= .80 / np.abs(two).max()
i = N - round(PRE * SR); out = two[i:i + N + round(2 * PRE * SR)]
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16)); print("loop from", PRE, "to", PRE + L, "seconds; seam", float(np.abs(two[N] - two[2 * N]).max()))
