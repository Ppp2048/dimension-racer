// Progress shared by every world: experience, records, stars and boards.
// Cookies ignore the port, so worlds on one host share a single journal.
// Inside the grand tour the outermost page keeps the record.
import {trusted,relay} from './tour.js'
const key='sp-journal',ids=['alpine','celestial','glitch','paper','desert','wilds']
export const TRAPS=2,ZONES=2,BOARDS=5
export const STARS=(TRAPS+ZONES)*3
export const targets={alpine:[150,190,230],celestial:[180,220,255],glitch:[180,220,255],paper:[170,205,240],desert:[110,140,170],wilds:[120,155,190]}
export const slides={alpine:[150,350,700],celestial:[300,700,1200],glitch:[300,700,1200],paper:[300,700,1200],desert:[300,700,1200],wilds:[300,700,1200]}
export const slideStars=(world,score)=>slides[world].filter(t=>score>=t).length
export const starsFor=(world,kmh)=>targets[world].filter(t=>kmh>=t).length
export const levelOf=xp=>1+Math.floor(Math.sqrt(xp/1500))
export const floorOf=level=>1500*(level-1)**2
export function clean(data){
 const out={xp:0,traps:{},drifts:{},boards:{}}
 if(!data||typeof data!=='object')return out
 if(Number.isFinite(data.xp))out.xp=Math.max(0,Math.min(1e8,Math.floor(data.xp)))
 for(const id of ids)for(let i=0;i<TRAPS;i++){
  const v=data.traps?.[id+i]
  if(Number.isFinite(v)&&v>0)out.traps[id+i]=Math.min(600,Math.round(v))
 }
 for(const id of ids){
  for(let i=0;i<ZONES;i++){
   const v=data.drifts?.[id+i]
   if(Number.isFinite(v)&&v>=1)out.drifts[id+i]=Math.min(99999,Math.round(v))
  }
  // One bit for each board.
  const bits=data.boards?.[id]
  if(Number.isInteger(bits)&&bits>0&&bits<1<<BOARDS)out.boards[id]=bits
 }
 return out
}
export function add(book,gain){
 const next=clean(book)
 if(Number.isFinite(gain?.xp))next.xp+=Math.max(0,Math.min(60000,Math.floor(gain.xp)))
 const {trap,speed,drift,score,world,board}=gain||{}
 if(typeof trap==='string'&&Number.isFinite(speed))next.traps[trap]=Math.max(next.traps[trap]||0,speed)
 if(typeof drift==='string'&&Number.isFinite(score))next.drifts[drift]=Math.max(next.drifts[drift]||0,score)
 if(ids.includes(world)&&Number.isInteger(board)&&board>=0&&board<BOARDS)next.boards[world]|=1<<board
 return clean(next)
}
function read(){
 let stored,cookie
 try{stored=clean(JSON.parse(localStorage.getItem(key)))}catch{stored=clean()}
 try{cookie=clean(JSON.parse(decodeURIComponent(document.cookie.split('; ').find(c=>c.startsWith(key+'='))?.slice(key.length+1)||'null')))}catch{cookie=clean()}
 const best=(a,b)=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,Math.max(a[k]||0,b[k]||0)]))
 const boards={...stored.boards}
 for(const [id,bits] of Object.entries(cookie.boards))boards[id]|=bits
 return clean({xp:Math.max(stored.xp,cookie.xp),traps:best(stored.traps,cookie.traps),drifts:best(stored.drifts,cookie.drifts),boards})
}
const root=typeof window==='undefined'||window===top
let book=typeof window==='undefined'?clean():read()
function save(){
 const text=JSON.stringify(book)
 if(globalThis.document?.body?.classList.contains('sp-story'))return // the story keeps its own score
 try{localStorage.setItem(key,text)}catch{}
 document.cookie=key+'='+encodeURIComponent(text)+'; path=/; max-age=31536000; samesite=lax'
}
const listeners=new Set()
export const watch=fn=>{listeners.add(fn);return()=>listeners.delete(fn)}
const tell=()=>listeners.forEach(fn=>fn(book))
export const journal=()=>root&&typeof window!=='undefined'?(book=read()):book
export function gain(item){
 if(root){book=add(read(),item);save()}
 else{book=add(book,item);relay({spGain:item})}
 tell()
 return book
}
export const stars=(world,data=book)=>{
 let n=0
 for(let i=0;i<TRAPS;i++)n+=starsFor(world,data.traps[world+i]||0)
 for(let i=0;i<ZONES;i++)n+=slideStars(world,data.drifts[world+i]||0)
 return n
}
export const found=(world,index,data=book)=>!!((data.boards[world]||0)>>index&1)
export const boardCount=(world,data=book)=>Array.from({length:BOARDS},(_,i)=>+found(world,i,data)).reduce((a,b)=>a+b)
if(typeof window!=='undefined'){
 addEventListener('message',e=>{
  if(!e.data||!(e.data.spGain||e.data.spJournal||e.data.spAsk)||!trusted(e))return
  if(root){
   if(e.data.spGain){book=add(read(),e.data.spGain);save();tell()}
   e.source?.postMessage({spJournal:journal()},e.origin)
  }else if(e.source===top&&e.data.spJournal){book=clean(e.data.spJournal);tell()}
 })
 if(!root)relay({spAsk:1})
}
