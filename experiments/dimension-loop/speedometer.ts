import * as T from 'three'
import {speedIn} from '../strada-adoption/playable/pass/power'
import {model} from './link'
import './speedometer.css'

// One reading for the HTML dial and the instrument in the car. Update on
// presented frames, never interpolate the numbers independently of the HUD.
const sweep=270
const endSpeed=360 // km/h
const radians=Math.PI/180
const accent='#ffc274'
function ring(){
  const speed=document.getElementById('speed')!
  const dial=speed.tagName==='STRONG'?speed.parentElement!:speed
  dial.classList.add('tour-dial')
  dial.setAttribute('role','group')
  dial.setAttribute('aria-label','Speed and gear')
  function scale(metric:boolean){
    // Ten km/h or five mph per division. Keep major ticks exactly on the
    // labelled speeds in either unit. The needle uses the physical speed.
    const end=metric?endSpeed:endSpeed*.621371
    const step=metric?10:5
    const major=metric?60:40
    let face=''
    for(let v=0;v<=end;v+=step){
      const a=-135+v/end*sweep
      const label=v%major===0
      const hot=v/end>=5/6
      const length=label?5.4:v%(major/2)===0?3.7:2.1
      face+=`<path transform="rotate(${a})" d="M0 -43v${length}" stroke="${hot?'#ff785b':'#fff'}" stroke-width="${label?1.35:.72}" opacity="${label?1:.73}"/>`
      if(label)face+=`<text x="${Math.sin(a*radians)*33}" y="${1.85-Math.cos(a*radians)*33}">${v}</text>`
    }
    return face
  }
  dial.insertAdjacentHTML('afterbegin',`<svg viewBox="-52 -52 104 104" fill="none" aria-hidden="true">
    <defs>
      <path id="sweep" d="M-33.23 33.23A47 47 0 1 1 33.23 33.23" pathLength="1"/>
      <linearGradient id="accel"><stop stop-color="#fff7db"/><stop offset=".53" stop-color="#ffbc5c"/><stop offset="1" stop-color="#ff513c"/></linearGradient>
    </defs>
    <use href="#sweep" stroke="#fff" stroke-opacity=".34" stroke-width="1.15"/>
    <path d="M43.42 -17.99A47 47 0 0 1 33.23 33.23" stroke="#ff6143" stroke-width="2.6" stroke-dasharray="5.2 .92"/>
    <use href="#sweep" class="lit" stroke="url(#accel)" stroke-width="2.75" stroke-dasharray="1" stroke-dashoffset="1"/>
    <g class="graduations" fill="white" text-anchor="middle">${scale(true)}</g>
    <path class="hand" d="M-1.7 -51H1.7L.45 -36H-.45Z" fill="#ff482f" stroke="#fff7ed" stroke-width=".48"/>
  </svg>`)
  const line=dial.querySelector<SVGUseElement>('.lit')!,hand=dial.querySelector<SVGPathElement>('.hand')!
  const marks=dial.querySelector('.graduations')!
  let current=true
  return (portion:number,metric:boolean)=>{
    if(current!==metric){marks.innerHTML=scale(metric);current=metric}
    line.setAttribute('stroke-dashoffset',String(1-portion))
    hand.setAttribute('transform',`rotate(${-135+sweep*portion})`)
  }
}

// Maintain the physical screen UVs and steering-wheel occlusion. The two
// analogue cars have needles baked into a larger trim mesh. Fit an opaque
// face just inside each bezel in model metres, without editing the GLB.
const analogueFaces=new WeakMap<T.Object3D,T.Mesh>()
export function analogueFace(root:T.Object3D){return analogueFaces.get(root)}
function cluster(root:T.Object3D){
  const coupe=model===0,mustang=model===3,analogue=coupe||mustang
  if(model===1)return // Obsidian GT has no instruments
  let panel:T.Mesh|undefined
  if(!analogue)root.traverse(o=>{
    if(o instanceof T.Mesh&&o.material.name==='Driver information')panel=o
  })
  if(!analogue&&!panel)return
  const race=model===4||model===7
  const width=analogue?160:256,height=analogue?160:128
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})!
  const face=new T.CanvasTexture(canvas)
  face.colorSpace=T.SRGBColorSpace
  face.flipY=analogue
  if(panel){
    // Preserve chapter shader hooks (paint motion mask, paper assembly).
    const m=panel.material as T.MeshStandardMaterial
    m.map=m.emissiveMap=face
    m.emissive.setScalar(1.25)
    m.color.setScalar(.1)
    m.roughness=.68
  }else{
    const m=new T.MeshBasicMaterial({map:face,toneMapped:false,side:T.DoubleSide})
    panel=new T.Mesh(new T.CircleGeometry(coupe?.049:.059,48),m)
    if(coupe){
      panel.position.set(.358,.791,.495)
      panel.rotation.y=Math.PI
    }else panel.position.set(-.294,.695,-.354)
    panel.layers.mask=root.layers.mask
    analogueFaces.set(root,panel)
    panel.name='Speedometer face'
    root.children[0].add(panel)
  }
  const ink=race?'#5ef3ac':model===9?accent:mustang?'#ffdfac':'#f4fbff'
  const cx=width/2,cy=height/2
  ctx.translate(cx,cy)
  ctx.textAlign='center';ctx.textBaseline='middle'
  let last=''
  return (value:number,unit:string,portion:number,gear:string)=>{
    const key=value+unit+gear
    if(key===last)return
    last=key
    ctx.fillStyle='#060c14';ctx.fillRect(-cx,-cy,width,height)
    const radius=cy-6
    // The GT3 has a tall steering boss across the middle of its LCD.
    // Put the speed on the unobstructed left bank and gear on the right.
    if(model===7){
      ctx.fillStyle=ink;ctx.font='bold 43px Arial'
      ctx.fillText(String(value),-74,0,86)
      ctx.font='bold 19px Arial';ctx.fillText(unit,-74,35)
      ctx.fillStyle=accent;ctx.font='bold 37px Arial';ctx.fillText(gear,84,0)
      for(let j=0;j<16;j++){
        ctx.fillStyle=j<portion*16?ink:'#273846'
        ctx.fillRect(-118+j*15,-51,11,12)
      }
      face.needsUpdate=true
      return
    }
    ctx.save()
    ctx.rotate(-135*radians)
    for(let i=0;i<=36;i++){
      ctx.fillStyle=i>=30?'#ff6133':i%3?'#8298ac':ink
      ctx.fillRect(i%3?-1:-2,-radius,i%3?2:4,i%3?5:10)
      ctx.rotate(7.5*radians)
    }
    ctx.restore()
    ctx.save()
    ctx.rotate((-135+portion*sweep)*radians)
    ctx.fillStyle='#ff532f'
    ctx.fillRect(-2,-radius-3,4,analogue?26:18)
    ctx.restore()
    ctx.fillStyle=ink
    ctx.font='bold '+(analogue?49:44)+'px Arial'
    ctx.fillText(String(value),0,-2,analogue?94:83)
    ctx.font='bold 16px Arial';ctx.fillText(unit,0,analogue?34:28)
    if(!analogue){
      ctx.font='bold 31px Arial';ctx.fillStyle=accent;ctx.fillText(gear,90,-2)
      for(let j=0;j<10;j++){
        ctx.fillStyle=j<portion*10?ink:'#273846'
        ctx.fillRect(-110,42-j*10,30,5)
      }
    }
    face.needsUpdate=true
  }
}

export function speedometer(){
  const point=ring()
  let last=-1,lastMetric=true,screen:ReturnType<typeof cluster>,body:T.Object3D|undefined
  return (car:T.Object3D,speed:number,metric:boolean,gear:number)=>{
    const value=Math.round(speedIn(speed,!metric)),portion=Math.min(1,Math.abs(speed)*3.6/endSpeed)
    if(body!==car.children[0]){
      body=car.children[0]
      analogueFaces.delete(car)
      screen=cluster(car)
    }
    if(portion!==last||lastMetric!==metric){point(portion,metric);last=portion;lastMetric=metric}
    screen?.(value,metric?'km/h':'mph',portion,gear<0?'R':String(gear||'N'))
    return String(value)
  }
}
