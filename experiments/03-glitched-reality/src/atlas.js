import {frame,stops,ROAD} from './course.js'
const route=new Path2D()
for(let s=0;s<=ROAD;s+=2){
  const p=frame(s)
  route.lineTo(p.x,p.z)
}
export function localChart(c){
  c.lineCap='round'
  c.lineWidth=10
  c.strokeStyle='#8eacc34d'
  c.stroke(route)
}
export function atlas(canvas,s,index,focus){
  const c=canvas.getContext('2d')
  const gold='#ffd17c'
  c.fillStyle='#0b1420'
  c.fillRect(0,0,2000,1300)
  c.save()
  c.translate(1030,643)
  c.scale(2.33,2.33)
  c.strokeStyle='#183042'
  c.lineWidth=.65
  for(let x=-450;x<450;x+=50){
    c.beginPath()
    c.moveTo(x,-260);c.lineTo(x,260)
    c.moveTo(-450,x);c.lineTo(450,x);c.stroke()
  }
  localChart(c)
  c.lineWidth=3
  c.strokeStyle='#9baec2'
  c.stroke(route)
  const [a,label]=stops[index],b=stops[index+1][0]
  c.beginPath()
  for(let i=a;i<=Math.min(ROAD,b);i++){
    const p=frame(i)
    c.lineTo(p.x,p.z)
  }
  c.strokeStyle=gold;c.lineWidth=8;c.stroke()
  function dot(p,r,color){
    c.beginPath();c.arc(p.x,p.z,r,0,Math.PI*2)
    c.fillStyle=color;c.fill();c.strokeStyle='#0a1623';c.lineWidth=2;c.stroke()
  }
  const markers=stops.slice(0,-1).map(([pos],i)=>{
    const p=frame(pos+38)
    if(i===4)Object.assign(p,frame(pos+139))
    dot(p,14,i===index?gold:'#183647')
    c.fillStyle=i===index?'#102034':'white'
    c.font='bold 17px Barlow';c.textAlign='center'
    c.fillText(i+1,p.x,p.z+5)
    return p
  })
  dot(frame(ROAD),13,'#050409')
  c.strokeStyle='#ffa873';c.stroke()
  dot(frame(s),8,'white')
  c.restore()
  c.font='italic 800 66px Barlow'
  c.fillStyle='#f8f4ec';c.fillText('Glitched Reality',68,87)
  c.textAlign='right';c.fillStyle=gold;c.fillText('0'+(index+1)+'   '+label,1928,87)
  c.fillStyle='#adc4d7';c.font='500 38px "IBM Plex Mono"'
  c.fillText('02   /   05    SHARED BYPASS',1928,1250)
  c.textAlign='left';c.fillText('N ↑     50 M GRID',68,1250)
  canvas.onclick=e=>{
    const x=(e.offsetX*2000/canvas.clientWidth-1030)/2.33
    const z=(e.offsetY*1300/canvas.clientHeight-643)/2.33
    const ds=markers.map(p=>Math.hypot(p.x-x,p.z-z))
    focus(ds.indexOf(Math.min(...ds)))
  }
}
