import {frame,LENGTH,TUNNELS,passage,APPROACH,RIDGE,PRACTICE,splits} from './course.js'

export const stops=[
  [0,'Alpine Pass'],[325,'North Tunnel'],[490,'Fir Basin'],[885,'Glacier Tunnel'],
  [1090,'Mirror Lake'],[RIDGE,'Granite Ridge'],[TUNNELS[2].start,'Thunder Tunnel'],[LENGTH,'Finish']
]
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

function navigation(){
  const c=$('map').getContext('2d')
  // Sample the entire corridor in map space at 1.4 pixels per metre.
  // Render only the local window, aligned with the driver's true heading.
  const line=(s,d)=>{
    const p=frame(s,d)
    c.lineTo(p.x,p.z)
  }
  return d=>{
    c.clearRect(0,0,480,480)
    c.save();c.translate(240,240)
    circle(c,0,0,224,'#07111bc4')
    stroke(c,'#ffffffaa',2)
    c.clip()
    const p=frame(d.s,d.offset)
    c.save();c.scale(1.35,1.35)
    c.rotate(-p.h)
    c.translate(-p.x,-p.z)
    const lo=Math.max(-172,Math.floor(d.s/8)*8-208)
    const hi=Math.min(LENGTH,Math.floor(d.s/8)*8+226)
    const edge=(s)=>-45-9*Math.sin(s/27)-8*Math.cos(s/19)-4*Math.sin(s/6)-Math.max(0,110-Math.abs(683-s)*.58)
    if(lo<APPROACH){
      c.save()
      c.beginPath();c.rect(-550,0,1100,LENGTH+500);c.clip()
      c.beginPath()
      for(let i=lo;i<=Math.min(hi,APPROACH);i+=4)line(i,edge(i))
      c.lineTo(-430,p.z-350);c.lineTo(-430,p.z+350)
      c.fillStyle='#325768';c.fill();stroke(c,'#84acba',1.15)
      for(let k=1;k<11;k++){
        c.beginPath()
        for(let i=lo;i<=Math.min(hi,APPROACH);i+=4)line(i,k*26+8*Math.sin(i/34+k*.34)+4*Math.sin(i/9+k))
        stroke(c,'#ffffff28',1)
      }
      c.restore()
    }
    for(const t of TUNNELS){
      c.beginPath()
      for(let i=t.start;i<=t.end;i+=5)line(i,0)
      stroke(c,'#fff3',16)
    }
    const road=from=>{
      c.beginPath()
      for(let i=from;i<hi;i+=4)line(i,0)
      line(hi,0)
    }
    road(lo);stroke(c,'#03090d',12);stroke(c,'#a8b4bc',7)
    road(d.s);stroke(c,gold,7.5)
    for(const [s] of stops){
      if(s<=d.s||s>hi)continue
      const point=frame(s)
      circle(c,point.x,point.z,7,gold);stroke(c,'#132532',2)
    }
    c.restore()
    c.save();c.rotate(d.yaw)
    c.beginPath();c.moveTo(0,-32);c.lineTo(21,23);c.lineTo(0,15);c.lineTo(-21,23);c.closePath()
    c.fillStyle='white';c.fill();stroke(c,'#152330',4);c.restore()
    c.restore()
    c.save();c.translate(240-222*Math.sin(p.h),240-222*Math.cos(p.h))
    circle(c,0,0,16,'#111d24')
    c.fillStyle='#fff';c.font='600 22px Barlow';c.textAlign='center';c.textBaseline='middle'
    c.fillText('N',0,0);c.restore()
  }
}

export function profile(canvas,s,selected,metric){
  const c=canvas.getContext('2d'),w=canvas.width
  const x=d=>24+(w-48)*d/LENGTH, y=d=>88-frame(d).y*3.9
  c.clearRect(0,0,w,190)
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(24,27+i*40);c.lineTo(w-24,27+i*40);stroke(c,'#ffffff21',2)
  }
  for(const t of TUNNELS){
    c.fillStyle='#ffffff14';c.fillRect(x(t.start),18,x(t.end)-x(t.start),129)
  }
  c.beginPath()
  for(let d=0;d<=LENGTH;d+=10)c.lineTo(x(d),y(d))
  stroke(c,'#f6f5ef',3)
  c.lineTo(x(LENGTH),147);c.lineTo(x(0),147)
  const gradient=c.createLinearGradient(0,12,0,155)
  gradient.addColorStop(0,'#ffcf709c');gradient.addColorStop(1,'#ffcf7009')
  c.fillStyle=gradient;c.fill()
  c.textAlign='center';c.font='500 19px "IBM Plex Mono"'
  for(const d of [0,490,885,1090,RIDGE,PRACTICE,LENGTH]){
    circle(c,x(d),y(d),5,'white')
    c.fillStyle='#fff';c.fillText(Number(distance(d,metric).split(' ')[0]).toFixed(1),x(d),180)
  }
  circle(c,x(s),y(s),10,gold);stroke(c,'#111b27',2)
  if(selected!==undefined){circle(c,x(selected),y(selected),14,'#ffffff13');stroke(c,gold,3)}
}

export function instruments(){
  const rev=revCounter(),map=navigation()
  let last=-1,offset,yaw
  return (drive,metric,type,times,rank,formatted)=>{
    const {s,speed}=drive
    const next=stops.findIndex(stop=>stop[0]>s)
    const idx=next<0?stops.length-1:next
    const place=passage(Math.min(s,LENGTH-.001))
    $('location').textContent=place.tunnel?'Tunnel 0'+place.tunnel:stops[idx-1][1]
    $('waypoint').textContent=stops[idx][1]
    $('remaining').textContent=distance(stops[idx][0]-s,metric)
    $('driveType').textContent=type
    $('timing').hidden=type==='Tour'
    $('sector').textContent=type==='Race'?'Position  '+rank+' / 3':'Sector 0'+Math.min(splits.length,times.length+1)+' / 0'+splits.length
    $('time').textContent=formatted
    $('speed').textContent=Math.round(speed*(metric?3.6:2.236936))
    $('units').textContent=metric?'km/h':'mph'
    $('gear').textContent=drive.gear
    rev(drive.rpm)
    if(last!==s||offset!==drive.offset||yaw!==drive.yaw){
      map(drive);last=s;offset=drive.offset;yaw=drive.yaw
    }
  }
}
