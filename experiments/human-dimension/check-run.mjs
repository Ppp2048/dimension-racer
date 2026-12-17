import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// Use the recorded baseline only for deterministic rows, never for timings.
const baseline=JSON.parse(readFileSync('../strada-adoption/playable/pass/native-final.json')).runs[0]
export function verifyRun(run){
  assert.deepEqual(run.edges,Array.from({length:10},(_,i)=>'human/pass-'+i))
  assert.equal(run.digest,baseline.digest)
  assert.equal(run.vehicle.recoveries,0)
  assert.equal(run.vehicle.impact,0)
  const s=run.stream
  assert.equal(s.failed,'')
  assert.equal(s.pending,0)
  assert.ok(s.peak<=2&&run.chunks.at(-1)<=9)
  assert.ok(s.released>=34)
  assert.equal(s.builds-s.released,s.chunks.length)
  assert.deepEqual(s.chunks.slice().sort((a,b)=>a-b),[34,35,36,37,38])
  for(const key of ['Villages','Viaducts','Tunnels','Osservatorio'])assert.ok(!s.kits.includes(key))
}
