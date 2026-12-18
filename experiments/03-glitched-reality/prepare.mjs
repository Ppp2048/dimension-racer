import {copyFileSync, readFileSync, mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join} from 'node:path'
const basis=join(dirname(fileURLToPath(import.meta.resolve('three'))),'../examples/jsm/libs/basis')
mkdirSync('public/basis',{recursive:true})
for(const name of ['basis_transcoder.js','basis_transcoder.wasm'])copyFileSync(join(basis,name),'public/basis/'+name)
for(const file of ['Web.glb','Gneiss.png']){
  const src='../refinement/glitched-reality/v2/'+file
  if(readFileSync(src).length<512)throw Error('Fetch scene via Git LFS first. See README for the two required files.')
  copyFileSync(src,'public/'+file)
}
