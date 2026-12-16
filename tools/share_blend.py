"""Python 3.14. Create a NEW shareable copy of a Blender 5.2 seekable Zstandard file.

Only the null-delimited Windows file-browser Documents field is changed. This is
not a general privacy scanner. Inspect packed resources, texts and paths too.
"""
from compression import zstd
from pathlib import Path
from struct import pack, unpack, iter_unpack
import hashlib
import re
import sys

documents = re.compile(rb'(?<=\x00)[A-Za-z]:\\Users\\[^\\\x00]+\\Documents(?=\x00)', re.I)
profile = re.compile(rb'[a-z]:[\\/]+users[\\/]|/(?:users|home)/[^/\\\x00]+/', re.I)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def share(path):
    out = path.with_suffix('.shared.blend')
    require(path.suffix == '.blend' and not path.name.endswith('.shared.blend'), 'Expected a working .blend')
    blob = path.read_bytes()
    count, flags, magic = unpack('<IBI', blob[-9:])
    require(magic == 0x8F92EAB1 and not flags, 'Unsupported seek table')
    size = 8 * count + 9
    require(blob[-size-8:-size] == pack('<II', 0x184D2A5E, size), 'Missing seek table')
    frames, entries, cursor, edits = [], [], 0, 0
    for compressed, length in iter_unpack('<II', blob[-size:-9]):
        frame = blob[cursor:cursor+compressed]
        cursor += compressed
        raw = zstd.decompress(frame)
        require(len(raw) == length, 'Frame length mismatch')
        changed, n = documents.subn(lambda m: b'//'.ljust(len(m[0]), b'\x00'), raw)
        if n:
            edits += n
            frame = zstd.compress(changed, level=3)
        frames.append(frame)
        entries.append(pack('<II', len(frame), length))
    require(cursor == len(blob)-size-8, 'Unexpected frame layout')
    result = b''.join(frames + [blob[-size-8:-size]] + entries + [blob[-9:]])
    raw = zstd.decompress(result)
    require(raw.startswith(b'BLENDER') and not profile.search(raw), 'Inspect remaining profile paths manually')
    require(raw == documents.sub(lambda m: b'//'.ljust(len(m[0]), b'\x00'), zstd.decompress(blob)),
            'Unexpected change to Blender data')
    with out.open('xb') as file:
        file.write(result)
    print(out, edits, hashlib.sha256(result).hexdigest())


if __name__ == '__main__':
    for filename in sys.argv[1:]:
        share(Path(filename))
