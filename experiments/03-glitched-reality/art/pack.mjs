import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
execFileSync(process.env.BLENDER || 'blender',['-b','--factory-startup','--disable-autoexec','--python-exit-code','1','-P','art/rift.py'],{stdio:'inherit'})
execFileSync(process.execPath,['node_modules/gltfpack/cli.js','-i','art/Rift.glb','-o','public/rift.glb','-cc','-ce','ext','-noq','-kn','-ke','-kv'],{stdio:'inherit'})
assert.ok(fs.statSync('public/rift.glb').size<fs.statSync('art/Rift.glb').size)
