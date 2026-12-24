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
for folder,ext,header in [('audio','wav',b'RIFF'),('previews','jpg',b'\xff\xd8')]:
    items = list((project/'series'/folder).glob('*.'+ext))
    if len(items) != (16 if folder == 'audio' else 9):
        sys.exit('Missing '+folder+' files in series')
    for src in items:
        with src.open('rb') as f:
            if f.read(len(header)) != header:
                sys.exit('Run git lfs pull on cars first')
        files[Path('series')/folder/src.name] = src
files[Path(assets)/'ENGINE-CREDITS.txt'] = project/'public/ENGINE-CREDITS.txt'
shared = ['swap.js','pause.js','pause.css','roster.js','recordings.js','renderer.js','session.js','damage.js','dynamics.js']
if world in ('paper','wilds','alpine'):
    shared.extend(['tyres.mjs','route-audio.mjs'])
if world in ('glitch','celestial'):
    shared.extend(['native.js','native.test.js','sound.js'])
    for name in ['aventador-engine.wav','ENGINE-CREDITS.txt']:
        files[Path(assets)/name] = project/'public'/name
for name in shared:
    files[Path('series') / name] = project / 'series' / name
for config in ('collection','extra'):
    for car in json.loads((project/'art/fleet'/f'{config}.json').read_text()):
        name = car['id'] + '.glb'
        src = project / 'public' / name
        with src.open('rb') as f:
            if f.read(4) != b'glTF':
                sys.exit('Run git lfs pull on cars first')
        files[Path(assets) / name] = src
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
