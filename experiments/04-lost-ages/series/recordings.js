// Two source takes per car. Pitch anchors are tuning estimates, not
// tachometer readings. Files and authors are listed in ENGINE-CREDITS.txt.
export const donors={
  nocturne:['Toyota Supra A80',1950,3550],
  carbon:['McLaren P1 twin-turbo V8',2150,4290],
  fastback:['2021 Mustang Mach 1',1200,2950],
  amg:['Mercedes-AMG GT · Fi Exhaust',1800,4350],
  daytona:['Daytona SP3 · NOVITEC exhaust',2650,5650],
  zonda:['Pagani Huayra V12',1390,3100],
  hybrid:['2017 Acura NSX hybrid',1600,4180],
  aventador:['Lamborghini Aventador',1620,3090]
}
const limitPitchValue=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
export function recording(ctx,destination,id){
 if((typeof OfflineAudioContext!=='undefined'&&ctx instanceof OfflineAudioContext)||!Object.hasOwn(donors,id))return
 let closed=false
 const nodes=[],abort=new AbortController()
 // At part throttle the exhaust loses upper harmonics. Keep the low
 // sample present at speed on overrun and ease back on the gas.
 const exhaust=ctx.createBiquadFilter()
 exhaust.type='lowpass'
 exhaust.Q.value=-3
 exhaust.frequency.value=4200
 exhaust.connect(destination)
 const pending=Promise.all([0,1].map(async index=>{
   const filename=id+'-'+index
   const response=await fetch(new URL(`./audio/${filename}.wav`,import.meta.url),{signal:abort.signal})
   if(!response.ok)throw Error(filename+' HTTP '+response.status)
   return ctx.decodeAudioData(await response.arrayBuffer())
 })).then(buffers=>{
   if(closed||ctx.state==='closed')return
   for(const buffer of buffers){
     const source=ctx.createBufferSource(),gain=ctx.createGain()
     source.buffer=buffer
     source.loop=true
     gain.gain.value=0
     source.connect(gain).connect(exhaust)
     source.start()
     nodes.push({source,gain})
   }
 }).catch(e=>{if(!closed)console.warn('Using original motor for '+id,e)})
 return {
   pending,get ready(){return nodes.length===2&&!closed},
   update(rpm,power,volume=1){
     if(closed||nodes.length!==2)return
     const rev=limitPitchValue(Number(rpm)||900,650,10000)
     const load=limitPitchValue(Number(power)||0,0,1)
     const [,idle,pull]=donors[id]
     const blend=limitPitchValue((rev-idle*.82)/(pull-idle*.82)+.13*load,0,1)
     const cross=blend*(.83+.17*load)*Math.PI/2
     exhaust.frequency.setTargetAtTime(2200+2600*blend+6300*load,ctx.currentTime,.056)
     const level=(.29+.45*load)*limitPitchValue(volume,0,1)
     for(const [i,{source,gain}] of nodes.entries()){
       source.playbackRate.setTargetAtTime(limitPitchValue(rev/donors[id][i+1],.5,2.65),ctx.currentTime,.05)
       gain.gain.setTargetAtTime(level*(i?Math.sin(cross):Math.cos(cross)),ctx.currentTime,.035)
     }
   },
   stop(){
     if(closed)return
     closed=true
     abort.abort()
     if(!nodes.length)exhaust.disconnect()
     for(const {gain,source} of nodes){
       gain.gain.setTargetAtTime(0,ctx.currentTime,.01)
       source.onended=()=>{source.disconnect();gain.disconnect();exhaust.disconnect()}
       source.stop(ctx.currentTime+.08)
     }
   }
 }
}

// The solver and its audio graph outlive every showroom selection.
export function selectedRecording(ctx,bus){
  let previous,take
  const initial=new URLSearchParams(location.search).get('vehicle')
  return {
    get ready(){return take?.ready},
    update(...args){
      const id=document.body.dataset.vehicle||initial
      if(id!==previous){
        take?.stop()
        previous=id
        take=recording(ctx,bus,id)
      }
      take?.update(...args)
    },
    stop(){take?.stop()}
  }
}
