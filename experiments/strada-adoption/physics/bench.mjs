import assert from 'node:assert/strict'
import { readFileSync,writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import os from 'node:os'
import { names,fixture,seed } from './fixtures.ts'
import { variants,trial } from './trial.mjs'
import { pin } from './reference.mjs'
import { tuning } from './tuned.ts'
import { dt,mass,radius,reach,mounts } from '../../jolt-vehicle-integration/vehicle.ts'

const files=['fixtures.ts','jolt.ts','tuned.ts','trial.mjs','reference.mjs','road.mjs','bench.mjs']
const hash=createHash('sha256')
for(const file of files)hash.update(readFileSync(new URL(file,import.meta.url),'utf8').replaceAll('\r\n','\n'))
const results={version:hash.digest('hex'),files,base:'9613cbd72e11a60f4082e999ca7b1c65e11ede8e',
  pin,seed,dt,host:[os.platform(),os.release(),os.cpus()[0].model,os.totalmem(),process.version],
  jolt:JSON.parse(readFileSync(new URL('../../jolt-vehicle-integration/node_modules/jolt-physics/package.json',import.meta.url))).version,
  configs:{A:{mass,radius,reach,mounts},B:{extends:'A',tuning},C:'pin setup[0], road.mjs','C-limit':'C + radius governor'},
  trace:'fixtures.ts request(name,tick), jolt.ts edge policy and recovery, reference.mjs adapter',
  passes:['90Hz jitter capped 30 (check only)','forward','reverse'],runs:[]}
function quantiles(a){
  const sorted=a.slice().sort((a,b)=>a-b)
  return [.5,.95,.99].map(p=>sorted[Math.ceil(p*a.length)-1])
}
for(const name of names){
  const f=fixture(name),ids=variants(f),rows=new Map()
  for(const id of ids){
    const {metrics,skips,grip}=await trial(f,id,true)
    rows.set(id,{...metrics,skips,grip,us:[],repeatHashes:[]})
  }
  for(const order of [ids,ids.toReversed()])for(const id of order){
    const row=rows.get(id)
    const {metrics,us}=await trial(f,id)
    for(const key of Object.keys(metrics))assert.deepEqual(metrics[key],row[key])
    row.repeatHashes.push(metrics.stateHash)
    row.us.push(quantiles(us))
  }
  results.runs.push(...rows.values())
  console.log(name,ids.join(' '),'verified')
}
writeFileSync(process.argv[2]||'stage2-local.json',JSON.stringify(results,(_,v)=>
  typeof v==='number'?Number(v.toPrecision(10)):v,2)+'\n',{flag:'wx'})
