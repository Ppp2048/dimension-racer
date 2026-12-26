import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {bank,Synth} from './audio/dsp.js'

test('engine, lift, shift cut, slip, brake and wind produce bounded, distinct PCM',()=>{
  const rate=48000,n=128,data=bank(rate),L=new Float32Array(n),R=L.slice()
  const phases={
    idle:{0:900,10:1,19:1,15:.88},
    drive:{0:5200,1:1,2:.8,3:.24,82:2},
    shift:{0:3890,9:.98,83:.98,82:3},
    release:{1:0,2:0,9:0,83:0},
    brake:{15:0,16:.78,85:1},
    tyre:{6:1,85:0},
    wind:{6:0,17:.6,3:.4}
  }
  const synth=new Synth(rate,data),packet=new Float32Array(103)
  const report={rate,frames:n,node:process.version,phases:{}}
  for(const [name,changes] of Object.entries(phases)){
    Object.assign(packet,changes)
    synth.set(packet)
    const costs=[]
    let energy=0,peak=0
    for(let j=0;j<1000;j++){
      const begin=performance.now()
      synth.process(L,R)
      if(j<250)continue
      costs.push((performance.now()-begin)*1000)
      for(let i=0;i<n;i++){
        energy+=L[i]**2+R[i]**2
        peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
      }
    }
    const rms=Math.sqrt(energy/(costs.length*2*n))
    assert.ok(rms>0&&peak<=1,name)
    costs.sort((a,b)=>a-b)
    report.phases[name]={rms,peak,us:[.5,.95,.99].map(q=>costs[Math.ceil(q*costs.length)-1])}
  }
  assert.equal(new Set(Object.values(report.phases).map(x=>x.rms)).size,7)
  if(process.env.DSP_REPORT)writeFileSync(process.env.DSP_REPORT,JSON.stringify(report,null,2)+'\n',{flag:'wx'})
})
