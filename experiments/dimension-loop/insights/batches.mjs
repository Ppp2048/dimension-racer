// Copy reviewed Git content to a separate incremental checkout.
// The upload cap applies per push. Only the last archive is deployable.
import {resolve,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,copyFileSync,existsSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import assert from 'node:assert/strict'
const base=resolve(import.meta.dirname,'../.site-build')
const dest=resolve(import.meta.dirname,'../.local-insights/site-source')
const files=execFileSync('git',['ls-files','-z'],{cwd:base,encoding:'utf8'}).split('\0').filter(Boolean)
const parts=[0,0,0]
const part=Number(process.argv[2])
const entries=files.map(file=>({file,size:deflateSync(readFileSync(resolve(base,file))).length}))
  .sort((a,b)=>b.size-a.size)
const assignments=entries.map(({file,size})=>{
  const i=file.startsWith('client/')?parts.indexOf(Math.min(...parts)):0
  parts[i]+=size
  return [file,i]
})
console.log('Approximate pack sizes in MiB',parts.map(n=>(n/1048576).toFixed(1)))
assert.ok(Math.max(...parts)<63*1048576)
for(const [file,i] of assignments)if(i<=part){
  const target=resolve(dest,file)
  if(existsSync(target)){
    assert.ok(readFileSync(target).equals(readFileSync(resolve(base,file))),file)
  }else{
    mkdirSync(dirname(target),{recursive:true})
    copyFileSync(resolve(base,file),target)
  }
}
console.log('Prepared through batch',part+1)
