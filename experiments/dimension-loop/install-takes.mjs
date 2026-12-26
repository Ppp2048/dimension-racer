import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'

// The host keeps its engine across all six chapters. Install the private
// samples in its fresh build only. A standard build needs no Downloads folder.
export function installTakes(dist){
 const source=resolve(import.meta.dirname,'fleet/local-audio')
 const file=resolve(source,'active.json')
 if(!existsSync(file)||process.env.TOUR_SHARED_AUDIO==='1')return
 const bank=JSON.parse(readFileSync(file,'utf8'))
 const ids=['amg','aventador','daytona','fastback','nocturne']
 const names=new Set()
 for(const id of ids){
   const {tracks,rpm}=bank[id]
   if(rpm.length!==2||!rpm.every(n=>Number.isFinite(n)&&n>500&&n<11000)||rpm[0]>=rpm[1]||
      tracks.length!==(id==='nocturne'?3:2))throw Error('Invalid recording set for '+id)
   for(const [i,name] of tracks.entries()){
     if(!new RegExp('^'+id+'-'+(i===2?'release':i)+'-[a-f0-9]{12}\\.wav$').test(name))throw Error('Unexpected take '+name)
     const bytes=readFileSync(resolve(source,name))
     const key=createHash('sha256').update(bytes).digest('hex').slice(0,12)
     if(!name.endsWith('-'+key+'.wav')||bytes.toString('ascii',0,4)!=='RIFF')throw Error('Invalid take '+name)
     names.add(name)
   }
 }
 if(Object.keys(bank).length!==ids.length)throw Error('Unexpected recording profile')
 const module=resolve(dist,'engines.mjs')
 const code=readFileSync(module,'utf8'),marker='export const supplied={}'
 if(!code.includes(marker))throw Error('Missing engine sample selection')
 for(const name of names)writeFileSync(resolve(dist,'motors/audio',name),readFileSync(resolve(source,name)),{flag:'wx'})
 writeFileSync(module,code.replace(marker,()=>('export const supplied='+JSON.stringify(bank))))
 const credits=resolve(dist,'motors/ENGINE-CREDITS.txt')
 writeFileSync(credits,`Local engine recordings · Private preview
User-supplied Toyota Supra turbo clip, Mustang exhaust comparison,
AMG GT3 sound mod V0.8, Aventador SVJ tunnel run and Daytona SP3 powerslide.
Selected, pitch-stabilised, crossfaded and filtered for this preview.
The exact vehicle variants may differ. Redistribution permission unverified.
Carbon, Zonda and Hybrid use the recordings below. Earlier recordings for the
other five remain available in the shared build.

`+readFileSync(credits,'utf8'))
 console.log('Installed',names.size,'local engine samples for',ids.join(', '))
}
