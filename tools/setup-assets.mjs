// Restore legacy generator inputs from verified, sanitized LFS files without overwriting work.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = fileURLToPath(new URL('../', import.meta.url))
process.chdir(root)
const manifest = JSON.parse(fs.readFileSync('tools/shared-blends.json'))
const digest = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const pending = []
for (const [working, hashes] of Object.entries(manifest)) {
  const source = working.replace(/\.blend$/, '.shared.blend')
  if (digest(source) !== hashes.shared) throw Error('Verify git lfs pull and shared file hash for ' + source)
  if (!fs.existsSync(working)) pending.push([source, working])
  else if (![hashes.local, hashes.shared].includes(digest(working))) {
    throw Error('Existing edit retained. Preserve it separately before restoring ' + working)
  }
}
for (const [src, dest] of pending) fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL)
console.log('Verified', Object.keys(manifest).length, 'shared scenes. Created', pending.length, 'working copies.')
execFileSync(process.execPath, ['freeze.mjs'], { cwd: 'experiments/refinement', stdio: 'inherit' })
