// Adapted from the Alpine world's cockpit-dials.js (MIT, see NOTICES).
import * as T from 'three'
import {label} from './lettering.js'

const {PI,sin,cos,round,max,min}=Math
const TAU=2*PI
export const left=PI*.716,right=PI*2.284
export const white='#edece7',steel='#afb7ba',orange='#ffb551',red='#ff442b',aqua='#76d4ad'
export const sideSweep=[PI*1.122,PI*1.878]
const auxiliarySweep=[PI*.852,PI*2.15]
export function sheet(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{alpha:false})
}
export function image(c,name){
  const t=new T.CanvasTexture(c.canvas)
  t.name=name
  return t
}
export function line(c,x,y,u,v,tone=white,width=1){
  c.strokeStyle=tone
  c.lineWidth=width
  c.beginPath()
  c.moveTo(x,y)
  c.lineTo(u,v)
  c.stroke()
}
export function box(c,x,y,w,h,tone,r=0,stroke=0){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  if(stroke){c.lineWidth=stroke;c.strokeStyle=tone;c.stroke()}
  else{c.fillStyle=tone;c.fill()}
}
export function arc(c,x,y,r,a,b,tone=white,width=1,fill=false){
  c.beginPath()
  c.arc(x,y,r,a,b)
  if(fill){c.fillStyle=tone;c.fill()}
  else{c.strokeStyle=tone;c.lineWidth=width;c.stroke()}
}
export function gradient(c,x1,y1,x2,y2,stops){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  stops.forEach(([offset,color])=>g.addColorStop(offset,color))
  return g
}
export function face(c,x,y,r,classic=false){
  // The printed scale follows the outer shoulder of the bowl. A second,
  // flatter pressing inside it carries the speed window or spindle ferrule.
  const g=c.createRadialGradient(x-.13*r,y+.27*r,.08*r,x,y,r)
  g.addColorStop(0,classic?'#211e18':'#182128')
  g.addColorStop(.52,classic?'#161513':'#101619')
  g.addColorStop(.73,classic?'#1f1b16':'#1b2024')
  g.addColorStop(.92,classic?'#100e0c':'#0a0d11')
  g.addColorStop(1,'#050505')
  arc(c,x,y,r,0,TAU,g,0,true)
  const inset=classic?.535:.558
  const enamel=gradient(c,x,y-r*inset,x,y+r*inset,
    [[0,'#060709'],[.56,classic?'#161511':'#111417'],[1,classic?'#25201a':'#1b2025']])
  arc(c,x,y,r*inset,0,TAU,enamel,0,true)
  arc(c,x,y,r*inset,0,TAU,classic?'#3a3229':'#31393c',1.22)
  arc(c,x,y,r*inset+1.25,0,TAU,'#080909',1.18)
}
// Draw the switch markings at physical cap proportions so they are legible
// even on a system where the UI typeface has no automotive pictograms.
function pictogram(c,i,x,y){
  function mark(pts,w=8,solid=false){
    c.beginPath()
    c.moveTo(x+pts[0][0],y+pts[0][1])
    for(let j=1;j<pts.length;j++)c.lineTo(x+pts[j][0],y+pts[j][1])
    if(solid){c.fillStyle=white;c.fill()}
    else{c.strokeStyle=white;c.lineWidth=w;c.stroke()}
  }
  if(i===5){
    for(const s of [-1,1])mark([[s*13,-18],[s*36,0],[s*13,18],[s*13,-18]],8)
  }else if(i===6){
    mark([[-33,23],[-22,-22],[0,-29],[22,-22],[33,23],[0,17],[-33,23]],6)
    mark([[0,17],[16,-18]],7)
  }else if(i===15){
    arc(c,x,y+7,29,PI*.79,PI*2.21,white,8)
    mark([[-6,14],[16,-8]],9)
  }else if(i===16){
    for(const a of [-23,0,23])mark([[-31,a],[31,a]],10)
  }else if(i===18||i===19||i===26||i===27){
    const side=i===18||i===26?-1:1
    mark([[-side*12,-27],[side*14,0],[-side*12,27]],13)
  }else if(i===22){
    mark([[0,-32],[31,0],[0,32],[-31,0],[0,-32]],7)
    mark([[0,-14],[14,0],[0,14],[-14,0]],0,true)
  }else if(i===30){
    mark([[-36,-10],[-18,-10],[8,-29],[8,29],[-18,10],[-36,10],[-36,-10]],7)
    arc(c,x+10,y,13,-1,1,white,6)
    arc(c,x+10,y,26,-1,1,white,6)
  }else if(i===34){
    for(let j=0;j<4;j++){
      const a=PI*.5*j
      mark([[4,-6],[8,-23],[17,-36],[31,-33],[34,-16],[25,-7],[10,3]]
        .map(([u,v])=>[.69*(u*cos(a)-v*sin(a)),u*sin(a)+v*cos(a)]),0,true)
    }
    arc(c,x,y,6,0,TAU,white,0,true)
  }else if(i===35){
    mark([[0,-34],[31,27],[-31,27],[0,-34]],9)
    mark([[0,-7],[10,13],[-10,13],[0,-7]],4)
  }else if(i===46){
    mark([[-33,23],[-22,-23],[33,-23],[22,23],[-33,23]],8)
    mark([[-19,8],[18,8]],7)
  }else if(i===47){
    arc(c,x,y+4,30,-1.03,4.17,white,9)
    mark([[0,-35],[0,5]],10)
  }else if(i===51||i===52){
    if(i===51)mark([[-36,-19],[-21,-27],[0,-30],[21,-27],[36,-19],[26,19],[-26,19],[-36,-19]],5.8)
    else mark([[-33,-26],[33,-26],[33,19],[-33,19],[-33,-26]],5.8)
    for(const a of [-15,0,15]){
      mark([[a,34],[a+2,18],[a-2,7],[a,-8]],5.8)
      mark([[a-6,-6],[a,-16],[a+6,-6]],0,true)
    }
  }else if(i===13||i===14||i===28||i===29||i===31||i===32){
    mark([[-27,0],[27,0]],7.2)
    if(i===13||i===29||i===32)mark([[0,-27],[0,27]],7.2)
  }else return false
  return true
}
export function engravings(){
  const density=typeof Path2D==='undefined'?1:2
  const c=sheet(768*density,768*density)
  c.scale(density,density)
  const codes=[
    'DRIFT','V8','RACE','CLASSIC','AIRBAG','↔','◒','PIT',
    'RS','TC','ABS','M','SPORT','+','–','◉',
    '≡','LIM','‹','›','SET','RES','◈','TEL',
    'SRC','OK','‹','›','−','+','◁','−',
    '+','AUTO','◌','△','A/C','SYNC','MAX','ABS',
    'TC','BRAKE','RAIN','4','5','6','▰','◴'
  ]
  codes.forEach((v,i)=>{
    const x=(i%8)*96+48,y=Math.floor(i/8)*96+48
    if(pictogram(c,i,x,y))return
    // The mask cells are square. Most of the mapped keycaps are not.
    // Give narrow legend strips enough cap height after the perspective fit.
    const witness=i>=39&&i<=42
    const scale=witness?1.28:v.length===1?1:i<5?1.6:i<11?1.55:i<33?1.72:1.51
    c.save()
    c.translate(x,y)
    c.scale(1,scale)
    label(c,v,0,0,v.length>1?witness?39:32:57,white,570,'center',i<4?'wide':'',82)
    c.restore()
  })
  for(let i=0;i<3;i++){
    const x=48+96*i,y=624
    if(i===0){
      for(let j=0;j<60;j++){
        const a=j*TAU/60
        const inner=j%5===0?38:42
        line(c,x+inner*cos(a),y+inner*sin(a),x+45*cos(a),y+45*sin(a),white,j%5===0?2:1)
      }
      for(const [txt,dx,dy] of [['60',0,-29],['30',0,29],['15',27.5,0],['45',-27.5,0]])
        label(c,txt,x+dx,y+dy,12.7,white,507)
      arc(c,x,y,18,0,TAU,'#656565',.8)
      arc(c,x,y,20,0,TAU,'#404040',.45)
    }else{
      const [a0,a1]=auxiliarySweep
      for(let j=0;j<=16;j++){
        const a=a0+(a1-a0)*j/16
        const inner=j%4===0?35:39
        line(c,x+inner*cos(a),y+inner*sin(a),x+44*cos(a),y+44*sin(a),white,j%4===0?2:1)
        if(j%4===0)label(c,i===1?j*6.25:(j-8)/4,x+27*cos(a),y+27*sin(a),11.7,white,540,'center','classic')
      }
      label(c,i===1?'Load %':'Lat. g',x,y+20.5,11.5,white,500)
    }
  }
  for(let i=51;i<=52;i++)pictogram(c,i,48+96*(i%8),624)
  return image(c,'Wheel | engraving masks')
}
export function graduations(c,x,y,r,range,count,minor,threshold,tint,classic=false,sweep=[left,right]){
  face(c,x,y,r,classic)
  const [a0,a1]=sweep,span=a1-a0
  const thermal=sweep===sideSweep,velocity=!thermal&&range>=180
  const small=r<82,edge=r*.935
  // The continuous vermilion band ends at the physical stop. Its brighter
  // inner lip is the cut-off itself. The leading part matches the shift cue.
  if(threshold>0){
    const limit=a0+span*min(.999,threshold)
    const band=a0+span*threshold*(thermal?1:.92)
    arc(c,x,y,r*.894,band,a1,classic?'#91422c':'#af291d',r*.098)
    arc(c,x,y,r*.94,band,a1,classic?'#e08e62':'#ff623f',1.72)
    if(!thermal)arc(c,x,y,r*.894,limit,a1,classic?'#bd5833':'#f14829',r*.097)
  }
  for(let i=0;i<=count*minor;i++){
    const t=i/(count*minor),a=a0+span*t,u=cos(a),v=sin(a)
    const major=i%minor===0
    const lens=major?.815:.893
    const col=major?tint:classic?'#bbb099':'#9fa8af'
    const w=major?(small?2.16:classic?2.87:3.26):small?1.13:1.55
    if(major&&!small){
      // A printed foot sits underneath each applied index.
      line(c,x+u*edge+1,y+v*edge+2,x+u*r*lens+1,y+v*r*lens+2,'#090905',w+1.25)
    }
    line(c,x+u*edge,y+v*edge,x+u*r*lens,y+v*r*lens,col,w)
    if(!major)continue
    const size=r*(thermal?(small?.189:.153):velocity?(classic?.154:.165):.18)
    const ring=r*(thermal?.595:velocity?.661:.672)
    // Clear the wider number-wheel aperture without changing the angles
    // of the physical zero and full-scale stops.
    const offset=classic&&velocity?(t===0?.08:t===1?-.08:0):0
    const shift=!classic&&!velocity&&!thermal?r*.029:0
    const limit=thermal?r*.386:velocity?r*.274:99
    label(c,round(range*t),x+cos(a+offset)*ring,y+sin(a+offset)*ring-shift,size,tint,classic?464:498,'center',classic?'classic':'',limit)
  }
}
