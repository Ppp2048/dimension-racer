// Sequential checks keep peak memory bounded on integrated graphics systems.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const refinement = path.join(root, 'experiments/refinement')
const read = p => JSON.parse(readFileSync(path.join(refinement, p)))
const run = (...args) => execFileSync(process.execPath, args, { cwd: refinement, stdio: 'inherit' })
const dimensions = Object.keys(read('inventory.json'))
assert.equal(dimensions.length, 5)
run('verify.mjs', '--check')
for (const folder of ['scans', 'living-wilds/textures']) {
  for (const dir of readdirSync(path.join(refinement, folder), { withFileTypes: true })) {
    if (!dir.isDirectory() || ['ktx2','asphalt_03','forest_ground_06'].includes(dir.name)) continue
    const base = path.join(folder, dir.name)
    const manifest = read(path.join(base, 'asset-manifest.json'))
    assert.equal(manifest.status, 'complete', base)
    for (const file of manifest.files) {
      const data = readFileSync(path.join(refinement, base, file.file))
      assert.equal(createHash('sha256').update(data).digest('hex'), file.sha256, file.file)
    }
  }
}
for (const id of dimensions) {
  const refs = path.join(root, 'references', id.replaceAll('-', '_'))
  const files = readdirSync(refs).filter(n => n.endsWith('.png'))
  assert.equal(files.length, 4, id)
  for (const name of files) assert.equal(readFileSync(path.join(refs, name)).readUInt32BE(), 0x89504e47, name)
  const original = id === 'lost-ages' ? '../lost-ages' : '../environments/' + id
  const v2 = id + '/v2/'
  console.log('Checking', id)
  if (id === 'living-wilds') {
    run(original + '/scripts/check.mjs')
    run('living-wilds/check.mjs')
  } else run(original + '/check.mjs')
  const layout = ['glitched-reality','lost-ages'].includes(id) ? 'routes.json' : 'layout.json'
  const src = original + (id === 'living-wilds' ? '/exports/' : '/') + layout
  assert.deepEqual(read(src), read(v2 + layout), id + ' layout changed')
  run(v2 + 'check.mjs')
}
console.log('All environment checks passed.')
