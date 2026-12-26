import {route} from './navigation.js'
import {HANDOVER,CROSSING,walkerX,camel,caravans,END,objects,stages,whirlwinds,vortex,river,mouthOpen} from './desert.js'
export const distance=(s,metric)=>(s/(metric?1000:1609.344)).toFixed(2)+(metric?' km':' mi')
const $=id=>document.getElementById(id)
const tau=Math.PI*2
const gold='#ffcc6b'
function stroke(c,style,w){
  c.lineWidth=w;c.strokeStyle=style;c.stroke()
}
function circle(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
}

function revCounter(){
  const face=document.createElement('canvas')
  face.width=face.height=520
  const c=face.getContext('2d')
  c.translate(260,260)
  const start=Math.PI*.768, sweep=1.464*Math.PI
  const shade=c.createRadialGradient(0,0,42,0,0,253)
  shade.addColorStop(0,'#07111be8')
  shade.addColorStop(.77,'#03080dbf')
  shade.addColorStop(1,'#01070d00')
  circle(c,0,0,258,shade)
  c.font='500 28px Barlow,sans-serif'
  c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<=85;i++){
    const a=start+i*sweep/85,x=Math.cos(a),y=Math.sin(a)
    const major=i%10===0, r=major?202:i%5?220:213
    const ink=i>=70?'#ff705a':major?'#fff':'#ffffffe0'
    c.beginPath();c.moveTo(x*r,y*r);c.lineTo(x*230,y*230);stroke(c,ink,major?3.2:1.7)
    if(major){
      c.fillStyle=ink
      c.fillText(i/10,x*173,y*173)
    }
  }
  c.beginPath();c.arc(0,0,240,start,start+sweep);stroke(c,'#ffffff89',2)
  c.beginPath();c.arc(0,0,240,start+70*sweep/85,start+sweep);stroke(c,'#ff5c46',6)
  const d=$('dial').getContext('2d')
  return rpm=>{
    d.clearRect(0,0,520,520)
    d.drawImage(face,0,0)
    d.save();d.translate(260,260)
    const a=start+sweep*rpm/8500
    d.beginPath();d.arc(0,0,240,start,a);stroke(d,rpm>7000?'#ff6445':'#fff',6)
    d.rotate(a)
    d.beginPath();d.moveTo(153,0);d.lineTo(248,-6);d.lineTo(248,6)
    d.fillStyle=gold;d.shadowBlur=10;d.shadowColor='#ff9e14';d.fill()
    d.restore()
  }
}

export function instruments(){
  const rev=revCounter(),c=$('map').getContext('2d')
  return (d,metric)=>{
    $('speed').textContent=Math.round(d.speed*(metric?3.6:2.236936))
    $('gear').textContent=d.gear
    $('units').textContent=metric?'km/h':'mph'
    $('driveType').textContent=d.slip>.45?'Drifting':'Sand'
    $('location').textContent=stages.findLast(([s])=>d.s>=s)?.[1]||'The crossing'
    const inside=d.s>END-3
    if(inside)$('location').textContent='The passage'
    $('waypoint').textContent=inside?'Living Wilds':'Pharaoh’s gate'
    const target=inside?Math.max(77,HANDOVER+77-d.s):Math.hypot(d.x,END-d.s)
    $('remaining').textContent=target<110?Math.round(target*(metric?1:3.281))+(metric?' m':' ft'):distance(target,metric)
    const path=d.s>END-8?[d,{x:0,s:d.s+40}]:route(d)
    const turn=Math.atan2(path[1].x-d.x,path[1].s-d.s)-d.h
    const angle=Math.atan2(Math.sin(turn),Math.cos(turn))
    $('courseArrow').style.transform='rotate('+angle+'rad)'
    $('sector').textContent=Math.abs(angle)>2.32?'Turn around':Math.abs(angle)>.48?(angle>0?'Bear right':'Bear left'):''
    $('timing').hidden=target<4
    $('reveal').textContent=d.s>CROSSING-130&&d.s<CROSSING&&Math.abs(walkerX(d)+5-d.x)<18?'Camel caravan':d.storm>.37?'Crosswind':inside?'':mouthOpen(d.x,d.s)>.98?'Enter the mouth':mouthOpen(d.x,d.s)>0?'Climb the ramp':''
    rev(d.rpm)
    c.clearRect(0,0,480,480);c.save()
    c.translate(240,240)
    circle(c,0,0,224,'#1b1712c9');stroke(c,'#ffffff90',2);c.clip()
    c.rotate(-d.h)
    for(let j=1;j<4;j++){
      c.beginPath();c.arc(0,0,60*j,0,tau);stroke(c,'#ffe5ab33',2)
    }
    if(d.s>1420&&d.s<2510){
      c.beginPath()
      for(const side of [1,-1])for(let i=0;i<=105;i++){
        const s=side===1?1650+i*6:2280-i*6
        const bank=river(s)
        c.lineTo(bank.x+bank.width*side-d.x,d.s-s)
      }
      c.fillStyle='#6fc3d07a';c.fill()
    }
    for(const o of objects){
      const x=o.x-d.x,y=d.s-o.s
      if(o.type==='Tower'||o.type==='Pier'){
        c.fillStyle='#e5b68b8c'
        c.fillRect(x-o.halfX,y-o.halfS,o.halfX*2,o.halfS*2)
      }else if(o.type==='Pyramid') {
        c.beginPath();c.moveTo(x,y-13);c.lineTo(x+13,y+10);c.lineTo(x-13,y+10);c.closePath();c.fillStyle='#edcd9d';c.fill()
      }else circle(c,x,y,4,'#e9dfccba')
    }
    caravans.forEach((q,i)=>{if(Math.abs(q.s-d.s)<225)q.places.forEach((_,j)=>{const a=camel(d,i,j);circle(c,a.x-d.x,d.s-a.s,3.4,gold)})})
    whirlwinds.forEach((_,i)=>{
      const q=vortex(i,d.time)
      circle(c,q.x-d.x,d.s-q.s,q.scale*24,'#fc842c51');stroke(c,'#ff9955',2)
    })
    c.beginPath()
    c.moveTo(0,0)
    let pin
    for(const p of path.slice(1)){
      const dx=p.x-d.x,dy=d.s-p.s
      c.lineTo(dx,dy)
      const k=Math.min(1,195/Math.max(.01,Math.hypot(dx,dy)))
      if(!pin||pin.inside)pin={x:dx*k,y:dy*k,inside:k===1}
    }
    c.lineCap=c.lineJoin='round'
    stroke(c,'#301b10b0',14)
    stroke(c,gold,7)
    circle(c,pin.x,pin.y,13,gold)
    c.rotate(d.h)
    c.beginPath();c.moveTo(0,-28);c.lineTo(18,19);c.lineTo(0,13);c.lineTo(-18,19);c.closePath();c.fillStyle='white';c.fill()
    c.restore()
  }
}
