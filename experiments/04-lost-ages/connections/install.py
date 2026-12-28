"""Apply to a fresh checkout only. See pins.json for the target commit."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
project = here.parent
pins = json.loads((here / 'pins.json').read_text())
if len(sys.argv) != 3 or sys.argv[1] not in pins:
    sys.exit('Expected a world name from pins.json and a clean checkout path')
world = sys.argv[1]
target = Path(sys.argv[2]).resolve()
branch, commit, folder, assets = pins[world]

def git(*args):
    return subprocess.check_output(['git', '-C', str(target), *args], text=True).strip()

if Path(git('rev-parse','--show-toplevel')).resolve() != target or git('rev-parse','HEAD') != commit or git('status','--porcelain'):
    sys.exit(f'Use a fresh {branch} checkout pinned to {commit}')
root = target / 'experiments' / folder
if not root.is_dir():
    sys.exit('Missing target experiment')
files = {p.relative_to(here/world):p for p in (here/world).rglob('*') if p.is_file()}
for folder,ext,header in [('audio','wav',b'RIFF'),('previews','jpg',b'\xff\xd8'),('loading','jpg',b'\xff\xd8'),('fonts','woff2',b'wOF2')]:
    items = list((project/'series'/folder).glob('*.'+ext))
    if len(items) != {'audio':16,'previews':9,'loading':6,'fonts':1}[folder]:
        sys.exit('Missing '+folder+' files in series')
    for src in items:
        with src.open('rb') as f:
            if f.read(len(header)) != header:
                sys.exit('Run git lfs pull on cars first')
        files[Path('series')/folder/src.name] = src
film = project/'series/loading/film.mp4'
if not film.is_file() or film.stat().st_size < 1000000:
    sys.exit('Missing loading film in series')
files[Path('series/loading/film.mp4')] = film
files[Path(assets)/'ENGINE-CREDITS.txt'] = project/'public/ENGINE-CREDITS.txt'
files[Path('series/fonts/LICENSE.txt')] = project/'series/fonts/LICENSE.txt'
shared = ['pedals.js','lamps.js','brand.js','direct.js','phone.js','qr.js','swap.js','pause.js','pause.css','roster.js','recordings.js','renderer.js','surroundings.js','cinema.js','prefs.js','shots.js','cars.js','physics.js','steady.js','rhythm.js','tiles.js','fullscreen.js','road-voice.js','road-car.js','road-cars.js','session.js','damage.js','dynamics.js','instruments.js','online.js','tour.js','strips.js','flocks.js','journal.js','skills.js','trials.js','air.js','worlds.js','specs.js','loading.js','loading.css','patient.js','own-process.mjs']
if world in ('paper','wilds','alpine'):
    shared.extend(['tyres.mjs','route-audio.mjs'])
if world in ('glitch','celestial'):
    shared.extend(['native.js','native.test.js','sound.js'])
    for name in ['aventador-engine.wav','ENGINE-CREDITS.txt']:
        files[Path(assets)/name] = project/'public'/name
for name in shared:
    files[Path('series') / name] = project / 'series' / name
# The cabins: their code, and one model for each of the nine cars.
for src in (project/'series/cabin').glob('*.js'):
    files[Path('series/cabin')/src.name] = src
# The story's voices, screen and pulse, for the worlds that have a chapter.
if world in ('alpine','celestial','glitch','paper','desert','wilds'):
    for src in (project/'series/story').iterdir():
        if src.suffix in ('.js','.css'):
            files[Path('series/story')/src.name] = src
cabins = list((project/'public/cabins').glob('*.bin'))
if len(cabins) != 9:
    sys.exit('Missing cabins in public')
for src in cabins:
    with src.open('rb') as f:
        if f.read(2) != b'\x1f\x8b':
            sys.exit('Run git lfs pull on cars first')
    files[Path(assets)/'cabins'/src.name] = src
for config in ('collection','extra'):
    for car in json.loads((project/'art/fleet'/f'{config}.json').read_text()):
        name = car['id'] + '.glb'
        src = project / 'public' / name
        with src.open('rb') as f:
            if f.read(4) != b'glTF':
                sys.exit('Run git lfs pull on cars first')
        files[Path(assets) / name] = src
if world == 'alpine':
    files[Path(assets)/'porsche.glb'] = project/'public/porsche.glb'
files[Path(assets)/'ZONDA-CREDITS.txt'] = project/'public/ZONDA-CREDITS.txt'
for path,src in files.items():
    dst = root/path
    if not src.is_file() or target not in dst.resolve().parents or (dst.exists() and not git('ls-files','--',str(dst))):
        sys.exit(f'Check source and destination for {path}')
for path,src in files.items():
    dst = root/path
    dst.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src,dst)
print('Installed',len(files),'files in',root)
