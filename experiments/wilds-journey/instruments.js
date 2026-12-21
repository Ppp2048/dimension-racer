import {relief} from './relief.js'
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

// Draw the actual Jolt road survey. Forward is +Z at yaw zero.
export function roadProjection(yaw,x,z){
  return {x:-Math.cos(yaw)*x+Math.sin(yaw)*z,y:-Math.sin(yaw)*x-Math.cos(yaw)*z}
}
export function survey(course){
  const points=[],starts=new Map()
  let station=0
  for(const lane of course.lanes){
    starts.set(lane,station)
    for(const line of lane.lines)points.push({x:line.a.x,z:line.a.z,s:station+line.s})
    station+=lane.length
  }
  const last=course.lanes.at(-1).lines.at(-1).b
  points.push({x:last.x,z:last.z,s:station})
  return {points,starts}
}

const surveys=new WeakMap()
function terrain(course,points){
  if(!surveys.has(course))surveys.set(course,relief(points))
  return surveys.get(course)
}

export function instruments(){
  const rev=revCounter(),c=$('radar').getContext('2d')
  let road,course,drawRelief
  return (d,metric,rpm,gear)=>{
    if(course!==d.course){course=d.course;road=survey(course);drawRelief=terrain(course,road.points)}
    const {points,starts}=road
    const a=d.car,p=a.pose.p,station=starts.get(d.lane)+d.s
    $('speed').querySelector('strong').textContent=Math.round(Math.abs(a.speed)*(metric?3.6:2.236936))
    $('speed').querySelector('em').textContent=gear<0?'R':gear||'N'
    $('unit').textContent=metric?'km/h':'mph'
    $('driveType').textContent=a.slip>4?'Drifting':d.assist?'Assist':'Manual'
    $('waypoint').textContent=d.lane.name
    $('remaining').textContent=d.remaining<110?Math.round(d.remaining*(metric?1:3.281))+(metric?' m':' ft'):
      (d.remaining/(metric?1000:1609.344)).toFixed(2)+(metric?' km':' mi')
    rev(Math.min(8500,Math.max(0,rpm)))
    c.clearRect(0,0,480,480);c.save()
    c.translate(240,240)
    circle(c,0,0,224,'#071b19d9');stroke(c,'#ffffff90',2);c.clip()
    for(let j=1;j<4;j++){
      c.beginPath();c.arc(0,0,60*j,0,tau);stroke(c,'#ffe5ab33',2)
    }
    c.save()
    c.rotate(a.yaw-Math.PI)
    c.translate(-p.x,-p.z)
    drawRelief(c)
    const start=Math.max(0,Math.floor(station)-300),end=Math.min(points.length-1,Math.ceil(station)+300)
    c.lineJoin=c.lineCap='round'
    function path(lo,hi){
      c.beginPath()
      for(let i=lo;i<=hi;i+=2)c.lineTo(points[i].x,points[i].z)
      c.lineTo(points[hi].x,points[hi].z)
    }
    path(start,end);stroke(c,'#061111',20);stroke(c,'#ebe5d193',10)
    path(Math.min(end,Math.max(0,Math.floor(station))),end);stroke(c,gold,7)
    for(const s of starts.values()){
      if(s>start&&s<=end)circle(c,points[s].x,points[s].z,10,gold)
    }
    const pin=points[Math.min(end,Math.round(station+186))]
    circle(c,pin.x,pin.z,13,gold)
    c.restore()
    c.beginPath();c.moveTo(0,-28);c.lineTo(18,19);c.lineTo(0,13);c.lineTo(-18,19);c.closePath()
    c.fillStyle='white';c.fill();stroke(c,'#111a23',2)
    c.restore()
    const ahead=roadProjection(a.yaw,pin.x-p.x,pin.z-p.z)
    $('courseArrow').style.transform='rotate('+Math.atan2(ahead.x,-ahead.y)+'rad)'
  }
}

// The overview and live radar use the same world coordinates, including the
// 90 m approach and the last section beyond the forest.
export function overview(d,metric){
  const {points,starts}=survey(d.course)
  const station=starts.get(d.lane)+d.s
  const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
  const x=Math.min(...xs),z=Math.min(...zs)
  const w=Math.max(...xs)-x,h=Math.max(...zs)-z
  const scale=Math.min(815/h,428/w)
  const c=$('survey').getContext('2d')
  c.save()
  c.fillStyle='#10202a'
  c.fillRect(0,0,960,520)
  c.translate(480,260)
  c.rotate(Math.PI/2)
  c.translate(-scale*(x+w/2),-scale*(z+h/2))
  c.scale(scale,scale)
  terrain(d.course,points)(c)
  c.lineCap=c.lineJoin='round'
  c.beginPath()
  for(const p of points)c.lineTo(p.x,p.z)
  stroke(c,'#081015',13/scale)
  stroke(c,'#aec3c2',5/scale)
  c.beginPath()
  for(const p of points)if(p.s>=station)c.lineTo(p.x,p.z)
  stroke(c,gold,6/scale)
  for(const s of [...starts.values(),points.length-1]){
    circle(c,points[s].x,points[s].z,8/scale,s>=station?gold:'#aec3c2')
    stroke(c,'#07111c',3/scale)
  }
  const a=d.car.pose.p
  circle(c,a.x,a.z,14/scale,'white')
  stroke(c,'#081015',5/scale)
  c.restore()
  c.fillStyle=gold
  c.font='600 21px Barlow'
  c.textAlign='center'
  for(const [point,label] of [[points[0],'GATE'],[points.at(-1),'FINISH']]){
    c.fillText(label,480-scale*(point.z-z-h/2),260+scale*(point.x-x-w/2)+(point.s===0?-19:35))
  }
  const remaining=Math.max(0,points.at(-1).s-station)
  $('map').querySelector('p').textContent=d.lane.name+'   ·   '+
    (remaining/(metric?1000:1609.344)).toFixed(2)+(metric?' km':' mi')+' to finish'
}
