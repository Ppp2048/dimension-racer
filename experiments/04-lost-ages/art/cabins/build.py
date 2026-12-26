"""One driver's compartment for each car in the garage.

Built from the parts library in the Alpine world (art/cockpit*.py, MIT, see NOTICES).
  blender -b --factory-startup --threads 2 --python-exit-code 1 --python art/cabins/build.py -- ALPINE [--preview] [id ...]
ALPINE is the folder of the Alpine world. Writes public/cabins/<id>.bin.
--preview skips the baked contact shade, for quick looks.
Coordinates are metres: X right, Y forward, Z up. The driver's eye is at (-.345,-.18,1.105).
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
given = sys.argv[sys.argv.index('--') + 1:]
ALPINE = Path(given[0]).resolve()
wanted = [a for a in given[1:] if not a.startswith('--')]
quick = '--preview' in given
sys.argv = [sys.argv[0], '--', '--audit'] + (['--preview'] if quick else [])
source = ALPINE / 'art' / 'cockpit.py'
code = source.read_text(encoding='utf-8')
# The upper pad and the centre display are one function there. Cars here
# choose them separately.
head = code.index('def dashboard():')
stack = code.index("    with part('Centre | rally trip counter'", head)
tail = code.index('def glass_pt(', stack)
pad_end = code.index('    side_vents()\n    instruments_top()', head)
code = (code[:head] + code[head:pad_end].replace('def dashboard():', 'def dash_pad():') + '\ndef centre_stack():\n'
        + code[stack:tail] + code[tail:])
scope = {'__file__': str(source), '__name__': 'cabin_parts'}
exec(compile(code, str(source), 'exec'), scope)
scope.update(quick=quick, OUTPUT=PROJECT / 'public' / 'cabins')
for name in ('parts.py', 'cars.py'):
    exec(compile((HERE / name).read_text(encoding='utf-8'), str(HERE / name), 'exec'), scope)
scope['build'](wanted)
