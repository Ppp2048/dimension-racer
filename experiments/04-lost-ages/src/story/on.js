// Chapter five of the story. Free drive never loads the rest of this folder.
import {caravans,objects,temples,whirlwinds} from '../desert.js'
import {CLEARED,buried} from './lines.js'

export const STORY=globalThis.SP_STORY||new URLSearchParams(globalThis.location?.search||'').get('story')==='5'
// The same valley with its own cast. This runs before anything is built from these lists:
// one long string of camels, no whirlwinds, and open dune faces where the voice leads.
if(STORY){
  caravans.length=1
  caravans[0].places=[0,5.1,10,15.3,20.2,25.6]
  for(const w of whirlwinds)w.splice(0,4,0,-9000,1,1)
  const inTheWay=o=>o.s>CLEARED.from&&o.s<CLEARED.to&&Math.abs(o.x)<CLEARED.half
  for(const list of [objects,temples])for(let i=list.length-1;i>=0;i--)if(inTheWay(list[i]))list.splice(i,1)
  for(const b of buried)objects.push({type:'Buried',x:b.x,s:b.s,scale:b.k,rot:b.turn,halfX:5*b.k,halfS:4.3*b.k})
}
