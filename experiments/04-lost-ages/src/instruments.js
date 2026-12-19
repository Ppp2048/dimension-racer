import {END,objects,stages,whirlwinds,vortex} from './desert.js'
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
    $('waypoint').textContent='Pharaoh’s gate'
    const target=Math.hypot(d.x,END-d.s)
    $('remaining').textContent=target<110?Math.round(target*(metric?1:3.281))+(metric?' m':' ft'):distance(target,metric)
    $('timing').hidden=true
    $('reveal').textContent=d.storm>.37?'Crosswind':d.s>END-115?'Enter the open mouth':''
    rev(d.rpm)
    c.clearRect(0,0,480,480);c.save()
    c.translate(240,240)
    circle(c,0,0,224,'#1b1712c9');stroke(c,'#ffffff90',2);c.clip()
    c.rotate(-d.h)
    for(let j=1;j<4;j++){
      c.beginPath();c.arc(0,0,60*j,0,tau);stroke(c,'#ffe5ab33',2)
    }
    for(const o of objects){
      const x=o.x-d.x,y=d.s-o.s
      if(o.type==='Pyramid') {
        c.beginPath();c.moveTo(x,y-13);c.lineTo(x+13,y+10);c.lineTo(x-13,y+10);c.closePath();c.fillStyle='#edcd9d';c.fill()
      }else circle(c,x,y,4,'#e9dfccba')
    }
    whirlwinds.forEach((_,i)=>{
      const q=vortex(i,d.time)
      circle(c,q.x-d.x,d.s-q.s,q.scale*24,'#fc842c51');stroke(c,'#ff9955',2)
    })
    const k=Math.min(1,195/Math.max(target,.01))
    circle(c,-d.x*k,(d.s-END)*k,16,gold)
    c.rotate(d.h)
    c.beginPath();c.moveTo(0,-28);c.lineTo(18,19);c.lineTo(0,13);c.lineTo(-18,19);c.closePath();c.fillStyle='white';c.fill()
    c.restore()
  }
}
