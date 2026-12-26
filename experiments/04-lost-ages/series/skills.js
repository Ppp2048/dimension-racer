import {BOARDS,boardCount,gain,journal,levelOf,slideStars,starsFor,watch} from './journal.js'
// Skills build one chain. A calm moment banks it, a heavy hit loses it.
export const HOLD=2.4
export class Chain {
 score=0;links=0;rest=0;seen=new Set();name=''
 get multiplier(){return Math.min(5,Math.max(1,this.links))}
 add(name,points){
  if(!this.seen.has(name)){this.seen.add(name);this.links++}
  this.name=name;this.score+=points;this.rest=HOLD
 }
 clear(){this.score=this.links=this.rest=0;this.seen.clear();this.name=''}
 /** Returns the banked total on the frame the chain ends. */
 step(dt){
  if(!this.score)return 0
  this.rest-=dt
  if(this.rest>0)return 0
  const total=Math.round(this.score)*this.multiplier
  this.clear()
  return total
 }
}
export const crashed=(before,now,dt)=>before-now>5&&(before-now)/Math.max(dt,.008)>70
const chain=new Chain()
let box,card,zone,label,points,times,last=0,cardTimer,level=0
function build(){
 box=document.createElement('div')
 box.id='sp-skill'
 box.setAttribute('aria-hidden','true')
 box.style.cssText='position:fixed;left:50%;top:19%;transform:translateX(-50%);z-index:4;pointer-events:none;opacity:0;transition:opacity .25s;color:#fff;text-align:center;font:italic 700 clamp(15px,1.5vw,26px)/1.1 "Barlow Condensed",Barlow,system-ui;letter-spacing:.06em;text-shadow:0 1px 3px #000c,0 0 14px #0007;white-space:nowrap'
 box.innerHTML='<div></div><b></b> <em></em>'
 ;[label,points,times]=box.children
 points.style.cssText='font-size:1.7em;font-variant-numeric:tabular-nums'
 times.style.cssText='color:#ffd15c;font-size:1.25em'
 card=document.createElement('div')
 card.id='sp-card'
 card.setAttribute('role','status')
 card.style.cssText='position:fixed;left:0;top:36%;padding:.7em 2.2em .7em 1.6em;z-index:5;pointer-events:none;color:#fff;background:linear-gradient(90deg,#0b1018f0,#0b1018b8);border-left:5px solid #ffc24b;transform:translateX(-110%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font:600 clamp(13px,1.1vw,19px)/1.35 "Barlow Condensed",Barlow,system-ui;letter-spacing:.05em'
 zone=document.createElement('div')
 zone.id='sp-zone'
 zone.setAttribute('aria-hidden','true')
 zone.style.cssText=box.style.cssText+';top:auto;bottom:6%;padding:.3em 1em;background:#0b1018b0;border-bottom:3px solid #ff5a97;font-size:clamp(14px,1.25vw,22px)'
 document.body.append(box,card,zone)
 level=levelOf(journal().xp)
 watch(book=>{
  const now=levelOf(book.xp)
  if(level&&now>level)announce('Level '+now,'New driver level')
  level=now
 })
}
export function announce(title,info){
 if(!card)return
 card.textContent=''
 const a=document.createElement('div'),b=document.createElement('div')
 a.textContent=title;a.style.cssText='font-size:1.6em;font-style:italic;font-weight:700'
 b.textContent=info;b.style.color='#ffd988'
 card.append(a,b)
 card.style.transform='none'
 clearTimeout(cardTimer)
 cardTimer=setTimeout(()=>card.style.transform='translateX(-110%)',3600)
}
const pretty=n=>Math.round(n).toLocaleString('en')
/** angle is the drift angle in radians, fired is true on a new boost. */
export function skills(speed,angle,dt,{fired}={}){
 if(!box)build()
 if(crashed(last,speed,dt)&&chain.score){
  chain.clear()
  label.textContent='CHAIN LOST';points.textContent=times.textContent=''
  box.style.opacity='1'
  setTimeout(()=>{if(!chain.score)box.style.opacity='0'},900)
 }
 last=speed
 const slide=Math.abs(angle)
 if(speed>13&&slide>.17&&slide<1.35)chain.add('DRIFT',(70+190*slide)*dt*Math.min(1.6,speed/25))
 if(speed>61)chain.add('TOP SPEED',55*dt)
 if(fired)chain.add('BOOST',200)
 const won=chain.step(dt)
 if(won){
  gain({xp:won})
  label.textContent='BANKED';points.textContent='+'+pretty(won);times.textContent=''
  setTimeout(()=>{if(!chain.score)box.style.opacity='0'},1100)
 }else if(chain.score>40){
  box.style.opacity='1'
  label.textContent=chain.name
  points.textContent=pretty(chain.score)
  times.textContent='×'+chain.multiplier
 }
}
export function trapped(world,index,speed){
 const kmh=Math.round(speed*3.6),id=world+index
 const before=journal().traps[id]||0,n=starsFor(world,kmh)
 chain.add('SPEED TRAP',150+350*n)
 gain({xp:n*500,trap:id,speed:kmh})
 announce('★'.repeat(n)+'☆'.repeat(3-n)+'  '+kmh+' km/h',
  before?(kmh>before?'Speed trap · new record':'Speed trap · best '+before+' km/h'):'Speed trap · first pass')
 return n
}
const row=n=>'★'.repeat(n)+'☆'.repeat(3-n)
/** Show the running total inside a drift zone. Call with nothing to hide it. */
export function drifting(world,score){
 if(!zone)return
 zone.style.opacity=world?'1':'0'
 if(world)zone.textContent='DRIFT ZONE  '+pretty(score)+'  '+row(slideStars(world,score))
}
export function drifted(world,index,score){
 const id=world+index,before=journal().drifts[id]||0,n=slideStars(world,score)
 gain({xp:n*500+Math.min(1500,score),drift:id,score})
 announce(row(n)+'  '+pretty(score),
  !score?'Drift zone · hold the handbrake and steer to slide':before?(score>before?'Drift zone · new record':'Drift zone · best '+pretty(before)):'Drift zone · first run')
 return n
}
export function smashed(world,index){
 const all=boardCount(world,gain({xp:1000,world,board:index}))
 if(chain.score)chain.add('BOARD',300)
 if(all===BOARDS)gain({xp:5000})
 announce('Board smashed  '+all+' / '+BOARDS,all===BOARDS?'Every board in this world · +6,000 XP':'Hidden board · +1,000 XP')
}
