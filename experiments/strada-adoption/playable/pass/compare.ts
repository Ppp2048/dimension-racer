import type {RecordRun} from '../session'
export function mismatch(a:RecordRun,b:RecordRun){
  const reasons=[]
  for(const key of ['version','section','seed','dimension','setup','surface','weather','dt','audio'] as const)
    if(a[key]!==b[key]||a[key]==null)reasons.push(key)
  if(!a.initial.length||JSON.stringify(a.initial)!==JSON.stringify(b.initial))reasons.push('starting state')
  if(!a.rows.length||a.rows.length!==b.rows.length||[a,b].some(r=>r.rows.length!==r.inputs.length||r.summary.ticks!==r.rows.length))reasons.push('ticks')
  if(a.inputs.length!==b.inputs.length||a.inputs.some((input,i)=>
    (['gas','turn','assist','boost','slide','choice','recover'] as const).some(k=>input[k]!==b.inputs[i][k])))reasons.push('inputs')
  return reasons
}
