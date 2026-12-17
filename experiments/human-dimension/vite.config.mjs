import {defineConfig} from 'vite'
import {readFileSync} from 'node:fs'
export default defineConfig({
 root:'work',publicDir:'../public',build:{outDir:'../dist',emptyOutDir:true},
 preview:{port:5230,host:'127.0.0.1',strictPort:true},
 plugins:[{name:'local-basis',generateBundle(){
   for(const file of ['basis_transcoder.js','basis_transcoder.wasm'])
    this.emitFile({type:'asset',fileName:'basis/'+file,source:readFileSync('../../node_modules/three/examples/jsm/libs/basis/'+file)})
 }}]
})
