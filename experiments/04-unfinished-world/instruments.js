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

// The book's one-metre centreline and building transforms are the same
// samples used by the road mesh, Jolt and the instanced city.
export function instruments(rows,sites,plates,gate){
  const rev=revCounter(),c=$('radar').getContext('2d')
  const points=rows.map(r=>r.p)
  const plan=document.createElement('canvas')
  const x0=Math.floor(Math.min(...points.map(p=>p.x)))-120
  const z0=Math.floor(Math.min(...points.map(p=>p.z)))-120
  plan.width=Math.ceil(Math.max(...points.map(p=>p.x))-x0)+120
  plan.height=Math.ceil(Math.max(...points.map(p=>p.z))-z0)+120
  const pen=plan.getContext('2d')
  pen.translate(-x0,-z0)
  pen.fillStyle='#b0aca37a'
  for(const [name,objects] of sites){
    if(/Ink|Foldline|Flute|Block|Paper|Truss/.test(name))continue
    for(const {matrix} of objects){
      const m=matrix.elements
      pen.save()
      pen.transform(m[0],m[2],m[8],m[10],m[12],m[14])
      pen.fillRect(-3,-3,6,6)
      pen.restore()
    }
  }
  function line(ctx,lo,hi,color,width){
    ctx.beginPath()
    for(let i=lo;i<hi;i+=2)ctx.lineTo(points[i].x,points[i].z)
    ctx.lineTo(points[hi].x,points[hi].z)
    stroke(ctx,color,width)
  }
  const station=s=>Math.max(0,Math.min(gate,Math.round(s)))
  const distance=(m,metric)=>m<110?Math.round(m*(metric?1:3.28084))+(metric?' m':' ft'):
    (m/(metric?1000:1609.344)).toFixed(2)+(metric?' km':' mi')
  function update(a,s,metric,rpm,gear,assist,muted){
    const at=station(s),p=a.pose.p,q=a.pose.q
    const yaw=Math.atan2(2*(q.x*q.z+q.y*q.w),1-2*(q.x*q.x+q.y*q.y))
    const lo=Math.max(0,at-202),hi=Math.min(gate,at+202)
    const next=plates.find(([start])=>start>at&&start<gate)
    const name=plates.findLast(([start])=>start<=at)?.[1]
    $('speed').textContent=Math.round(Math.abs(a.speed)*(metric?3.6:2.236936))
    $('gear').textContent=gear<0?'R':gear||'N'
    $('unit').textContent=metric?'km/h':'mph'
    $('driveType').textContent=a.slip>4?'Drifting':assist?'Assist':'Manual'
    $('muteDrive').setAttribute('aria-pressed',String(muted))
    $('title').textContent=at<90?'Event horizon':'Unfinished World'
    $('waypoint').textContent=next?.[1]??'Clock portal'
    $('remaining').textContent=distance((next?.[0]??gate)-at,metric)
    rev(Math.min(8500,Math.max(0,rpm)))
    c.clearRect(0,0,480,480)
    c.save();c.translate(240,240)
    circle(c,0,0,224,'#07111bd9');stroke(c,'#ffffffaa',2);c.clip()
    for(let n=1;n<=3;n++){
      c.beginPath();c.arc(0,0,n*60,0,tau);stroke(c,'#ffe5ab31',2)
    }
    c.save();c.scale(1.35,1.35);c.rotate(yaw-Math.PI);c.translate(-p.x,-p.z)
    c.drawImage(plan,x0,z0)
    c.lineJoin=c.lineCap='round'
    line(c,lo,hi,'#060e16',14)
    line(c,lo,hi,'#a8b4bc',7)
    line(c,at,hi,gold,7.5)
    for(const [i] of plates)if(i>at&&i<=hi){
      circle(c,points[i].x,points[i].z,8,gold);stroke(c,'#132532',2)
    }
    c.restore()
    c.beginPath();c.moveTo(0,-32);c.lineTo(21,23);c.lineTo(0,15);c.lineTo(-21,23);c.closePath()
    c.fillStyle='#fff';c.fill();stroke(c,'#152330',4)
    c.restore()
    const aim=points[Math.min(points.length-1,at+52)]
    $('courseArrow').style.transform='rotate('+(yaw-Math.PI+Math.atan2(aim.x-p.x,p.z-aim.z))+'rad)'
    $('map').textContent=name+'   ·   '+distance(gate-at,metric)+' to the clock'
  }
  function overview(s){
    const at=station(s),ctx=$('survey').getContext('2d')
    ctx.fillStyle='#101f2d';ctx.fillRect(0,0,1050,380)
    ctx.save()
    const k=Math.min(947/plan.height,270/plan.width)
    ctx.translate(525,190);ctx.rotate(Math.PI/2);ctx.scale(k,k)
    ctx.translate(-x0-plan.width/2,-z0-plan.height/2)
    ctx.drawImage(plan,x0,z0)
    ctx.lineCap=ctx.lineJoin='round'
    line(ctx,0,gate,'#070f18',14/k)
    line(ctx,0,gate,'#9aaabb',6/k)
    line(ctx,at,gate,gold,6/k)
    for(const [i] of plates){
      circle(ctx,points[i].x,points[i].z,9/k,i<at?'#9aaabb':gold);stroke(ctx,'#07121e',3/k)
    }
    circle(ctx,points[at].x,points[at].z,14/k,'#fff');stroke(ctx,'#07121e',4/k)
    ctx.restore()
    ctx.font='600 23px Barlow';ctx.textAlign='center';ctx.fillStyle='#ffe3aa'
    for(const [i,label] of [[90,'RIFT'],[1290,'TERRACES'],[1850,'DRAGON'],[2830,'JUMPS'],[gate,'CLOCK']]){
      const x=525-(points[i].z-z0-plan.height/2)*k,y=190+(points[i].x-x0-plan.width/2)*k
      ctx.fillText(label,x,y>190?y+49:y-30)
    }
  }
  return {update,overview}
}
