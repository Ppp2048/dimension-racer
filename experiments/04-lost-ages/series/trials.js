import {paint} from './brand.js'
import {CanvasTexture,BoxGeometry,BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,ShaderMaterial,SRGBColorSpace,Vector3} from 'three'
import {live} from './tour.js'
import {drifted,drifting,smashed} from './skills.js'
import {found,watch} from './journal.js'

// Drift zones and hidden boards. Both follow the rendered car, like the
// boost strips, and neither one touches the physics of any world.
export const zones=[],boards=[]
const clock={value:0}
const tail=`
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`

/** The most winding stretch in each part of the route. Curvature is in 1/m.
 *  @param {number} from
 *  @param {number} to
 *  @param {(s:number)=>number} curvature
 *  @param {{count?:number,run?:number}} [options] */
export function bends(from,to,curvature,{count=2,run=180}={}){
  const out=[],size=(to-from)/count
  for(let i=0;i<count;i++){
    let best=from+i*size,most=-1
    for(let s=from+i*size;s+run<=from+(i+1)*size;s+=10){
      let sum=0
      for(let d=0;d<=run;d+=10)sum+=Math.abs(curvature(s+d))
      if(sum>most+1e-6){most=sum;best=s}
    }
    out.push({s:Math.round(best),run})
  }
  return out
}

/** One spot per part of the route, just past its tightest bend and on the
 *  inside edge, so the bend itself hides the board.
 *  @param {number} from
 *  @param {number} to
 *  @param {(s:number)=>number} curvature
 *  @param {(s:number)=>number} edge
 *  @param {number} [count] */
export function hideaways(from,to,curvature,edge,count=5){
  const out=[],size=(to-from)/count
  for(let i=0;i<count;i++){
    let best=from+i*size,most=-1
    for(let s=from+(i+.1)*size;s<from+(i+.9)*size;s+=5){
      const k=Math.abs(curvature(s))
      if(k>most+1e-6){most=k;best=s}
    }
    const s=Math.round(best+14)
    out.push({s,offset:(Math.sign(curvature(best))||1)*edge(s)})
  }
  return out
}

function ribbon(at,from,to,left,right,up,step=1){
  const p=[],uv=[],index=[],rows=Math.max(1,Math.round((to-from)/step)),cols=right-left>1?6:1
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const q=at(from+(to-from)*i/rows,left+(right-left)*j/cols),n=p.length/3
    p.push(q.x,q.y+up,q.z);uv.push(j/cols,i/rows)
    if(i<rows&&j<cols)index.push(n,n+1,n+cols+1,n+cols+1,n+1,n+cols+2)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index)
  return g
}
function lettering(){
  const c=document.createElement('canvas');c.width=512;c.height=512
  const g=c.getContext('2d')
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
  g.font='italic 900 150px "Barlow Condensed",Barlow,system-ui'
  g.save();g.translate(256,300);g.scale(1,1.7);g.fillText('DRIFT',0,0,470);g.restore()
  for(let i=0;i<9;i++)g.fillRect(i*58,470,34,26)
  const t=new CanvasTexture(c);t.anisotropy=8
  return t
}
let words
// Neither zones nor boards count in the story, so neither is there.
const telling=new URLSearchParams(globalThis.location?.search).has('story')
/** Paint each drift zone: a marked start, lit edges and a chequered finish.
 *  @param {any} scene
 *  @param {(s:number,offset:number)=>{x:number,y:number,z:number}} at
 *  @param {{s:number,run:number}[]} spots
 *  @param {{half?:number,offset?:number,layer?:number,tint?:number,reach?:number}} [options] */
export function driftZones(scene,at,spots,{half=4,offset=0,layer=0,tint=0xff3f86,reach=30}={}){
  words??=lettering()
  for(const {s,run} of spots){
    const lit={value:0}
    const paint=(geometry,kind)=>{
      const m=new Mesh(geometry,new ShaderMaterial({
        uniforms:{clock,lit,tint:{value:new Color(tint)},words:{value:words}},
        transparent:true,depthWrite:false,side:DoubleSide,
        polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
        vertexShader:'varying vec2 u;varying float far;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);far=length(p.xyz);gl_Position=projectionMatrix*p;}',
        fragmentShader:`uniform float clock,lit;uniform vec3 tint;uniform sampler2D words;varying vec2 u;varying float far;
          void main(){
            ${kind==='edge'?`float dash=step(.32,fract(u.y*${(run/6).toFixed(1)}-clock*lit*2.));float a=dash*smoothstep(0.,.25,u.x)*(1.-smoothstep(.75,1.,u.x))*(.5+.5*lit);`
            :kind==='start'?'float a=texture2D(words,u).a*.88;'
            :'vec2 q=floor(u*vec2(16.,2.));float a=mod(q.x+q.y,2.)*.85;'}
            vec3 c=${kind==='finish'?'mix(vec3(.92),tint*1.6,lit)':'tint*(1.05+1.5*lit)'};
            gl_FragColor=vec4(c,a*(1.-smoothstep(130.,260.,far)));${tail}
          }`
      }))
      m.name='Drift zone';m.visible=!telling;m.layers.set(layer);m.renderOrder=3;m.frustumCulled=false
      scene.add(m)
    }
    const wide=Math.min(half,3)
    paint(ribbon(at,s,s+7,offset-wide,offset+wide,.05,.5),'start')
    paint(ribbon(at,s+run-.9,s+run+.9,offset-half,offset+half,.05,.45),'finish')
    for(const side of [-1,1]){
      const x=offset+side*half
      paint(ribbon(at,s,s+run,x-.13,x+.13,.055),'edge')
    }
    const spine=[]
    for(let d=0;d<=run;d+=3){const q=at(s+d,offset);spine.push(new Vector3(q.x,q.y,q.z))}
    const gate=(a,b,c)=>({center:c,along:new Vector3(b.x-a.x,0,b.z-a.z).normalize(),side:0})
    zones.push({index:zones.length,spine,half:half+1.8,reach,lit,on:false,score:0,near:0,far:0,room:0,
      start:gate(spine[0],spine[1],spine[0]),end:gate(spine.at(-2),spine.at(-1),spine.at(-1))})
  }
}

const looks={
  alpine:{base:'#d8a51c',ink:'#17140d',grain:'#7d5a10',metal:0,rough:.62},
  celestial:{base:'#e9e2d2',ink:'#a9781f',grain:'#9d94a4',metal:.1,rough:.38},
  glitch:{base:'#2a211f',ink:'#ff8a35',grain:'#080606',metal:.5,rough:.55},
  paper:{base:'#e4dccb',ink:'#c5301c',grain:'#9f9380',metal:0,rough:.95},
  desert:{base:'#a5623a',ink:'#f0d9ac',grain:'#46230f',metal:.45,rough:.72},
  wilds:{base:'#5b4a30',ink:'#c9f0a0',grain:'#22301a',metal:0,rough:.88}
}
// Worn planks with a stencilled mark. Fixed noise keeps every load alike.
function face({base,ink,grain}){
  const c=document.createElement('canvas');c.width=512;c.height=384
  const g=c.getContext('2d')
  let seed=7
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  g.fillStyle=base;g.fillRect(0,0,512,384)
  for(let row=0;row<4;row++){
    g.globalAlpha=.05+.13*rnd();g.fillStyle=grain;g.fillRect(0,row*96,512,96)
    for(let i=0;i<70;i++){
      g.globalAlpha=.04+.12*rnd();g.fillRect(rnd()*512,row*96+rnd()*94,40+rnd()*210,.6+rnd()*1.5)
    }
    g.globalAlpha=.85;g.fillStyle='#0b0806';g.fillRect(0,row*96-2,512,4)
  }
  g.globalAlpha=.94;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
  g.save();g.translate(150,46);g.scale(2.15,2.15);paint(g,ink);g.restore()
  g.font='italic 700 62px "Barlow Condensed",Barlow,system-ui';g.fillText('+1000',262,318)
  g.lineWidth=11;g.strokeStyle=ink;g.strokeRect(17,17,478,350)
  // Chips and scuffs cut through the paint.
  g.fillStyle=grain
  for(let i=0;i<260;i++){g.globalAlpha=.2+.5*rnd();const r=rnd()**4*13+1;g.beginPath();g.ellipse(rnd()*512,rnd()*384,r*1.8,r*.6,rnd()*.5,0,7);g.fill()}
  const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=8
  return t
}
const HIGH=1.2,LOW=.62
/** Stand the hidden boards. They break on contact and never slow the car.
 *  @param {any} scene
 *  @param {(s:number,offset:number)=>{x:number,y:number,z:number}} at
 *  @param {{s:number,offset:number}[]} spots
 *  @param {string} world
 *  @param {{width?:number,layer?:number,glow?:number,coat?:(map:any,color:string)=>any}} [options] */
export function hide(scene,at,spots,world,{width=1.6,layer=0,glow=0,coat}={}){
  const look=looks[world],map=face(look)
  const front=coat?coat(map,'#ffffff'):new MeshStandardMaterial({map,roughness:look.rough,metalness:look.metal,side:DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow})
  const post=coat?coat(null,look.grain):new MeshStandardMaterial({color:look.grain,roughness:.8,metalness:look.metal})
  const panel=new BoxGeometry(width,HIGH,.06),leg=new BoxGeometry(.09,LOW+HIGH*.8,.09)
  for(const {s,offset} of spots){
    const a=at(s,offset),b=at(s+1,offset),root=new Group(),index=boards.length
    root.position.set(a.x,a.y,a.z)
    root.rotation.y=Math.atan2(-(b.x-a.x),-(b.z-a.z))
    const sign=new Mesh(panel,front)
    sign.position.y=LOW+HIGH/2
    root.add(sign)
    for(const x of [-1,1]){
      const m=new Mesh(leg,post)
      m.position.set(x*width*.36,(LOW+HIGH*.8)/2,.08)
      root.add(m)
    }
    root.name='Hidden board'
    root.traverse(o=>{o.layers.set(layer);if(o.isMesh)o.castShadow=o.receiveShadow=true})
    root.visible=!telling&&!found(world,index)
    scene.add(root)
    boards.push({index,world,s,offset,root,width,front,scene,layer,bits:null,age:0,
      along:new Vector3(b.x-a.x,0,b.z-a.z).normalize(),side:0})
  }
}
watch(()=>{for(const b of boards)if(!b.bits&&found(b.world,b.index))b.root.visible=false})

function shatter(board,speed){
  const {root,front,width,scene,layer}=board,cols=6,rows=5
  board.bits=[];board.age=0;board.floor=root.position.y
  root.visible=false
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const w=width/cols,h=HIGH/rows,g=new BoxGeometry(w*.97,h*.9,.05),uv=g.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,(i+uv.getX(k))/cols,(j+uv.getY(k))/rows)
    const m=new Mesh(g,front)
    m.position.set((i+.5)*w-width/2,LOW+(j+.5)*h,0).applyQuaternion(root.quaternion).add(root.position)
    m.quaternion.copy(root.quaternion)
    m.layers.set(layer)
    const push=Math.min(30,speed)*(.55+.5*Math.random()),out=(i+.5)/cols-.5
    m.userData.v=board.along.clone().multiplyScalar(push)
      .add(new Vector3(-board.along.z,0,board.along.x).multiplyScalar(out*9+Math.random()*3-1.5))
    m.userData.v.y=2.5+Math.random()*6
    m.userData.r=new Vector3(Math.random()*18-9,Math.random()*18-9,Math.random()*18-9)
    scene.add(m);board.bits.push(m)
  }
}
function fall(board,dt){
  board.age+=dt
  for(const m of board.bits){
    const {v,r}=m.userData
    v.y-=9.8*dt
    m.position.addScaledVector(v,dt)
    if(m.position.y<board.floor+.05){m.position.y=board.floor+.05;v.y=Math.abs(v.y)*.3;v.x*=.7;v.z*=.7;r.multiplyScalar(.6)}
    m.rotation.x+=r.x*dt;m.rotation.y+=r.y*dt;m.rotation.z+=r.z*dt
    m.scale.setScalar(Math.min(1,Math.max(.001,(2.6-board.age)*2)))
  }
  if(board.age<2.6)return
  for(const m of board.bits){board.scene.remove(m);m.geometry.dispose()}
  board.bits=[]
}

// Which side of a line across the road the car is on, and how far along it.
const local=(line,center,here)=>{
  const x=here.x-center.x,z=here.z-center.z
  return {ahead:x*line.along.x+z*line.along.z,across:Math.abs(x*line.along.z-z*line.along.x),level:Math.abs(here.y-center.y)<4}
}
// These two worlds hold the tail in tighter, so a small angle counts for more.
const swing={celestial:2.6,glitch:2.6}
/** Drift points for one frame. Longer, faster and wider slides earn more. */
export const slideScore=(metres,angle,speed)=>
  speed<8||angle<.1||angle>1.5?0:metres*Math.min(angle,.9)*20*Math.min(1.5,speed/22)

export function trials(world,here,moved,speed,angle,dt,jumped){
  clock.value=(clock.value+dt)%1000
  const on=live()
  for(const z of zones){
    z.lit.value+=((z.on?1:0)-z.lit.value)*(1-Math.exp(-dt*7))
    if(z.on){
      let gap=Infinity
      for(let i=Math.max(0,z.near-8);i<Math.min(z.spine.length,z.near+9);i++){
        const d=here.distanceTo(z.spine[i])
        if(d<gap){gap=d;z.near=i}
      }
      if(jumped||!on||gap>z.reach){z.on=false;drifting();continue}
      // Only progress through the zone pays, so circling earns nothing.
      if(z.near>z.far){z.room+=(z.near-z.far)*4;z.far=z.near}
      const metres=Math.min(moved,z.room)
      z.room-=metres
      z.score+=slideScore(metres,Math.abs(angle)*(swing[world]||1),speed)
      const start=local(z.start,z.start.center,here)
      if(z.near<4&&start.ahead<-3){z.on=false;z.start.side=-1;drifting();continue}
      if(z.near>z.spine.length-6&&local(z.end,z.end.center,here).ahead>=0){
        z.on=false
        drifting()
        drifted(world,z.index,Math.round(z.score))
      }else drifting(world,z.score)
      continue
    }
    const q=local(z.start,z.start.center,here),near=q.level&&Math.abs(q.ahead)<30&&q.across<z.half
    const side=near?Math.sign(q.ahead)||1:0
    if(z.start.side<0&&side>0&&!jumped&&on){z.on=true;z.score=0;z.near=z.far=0;z.room=4}
    z.start.side=side
  }
  for(const b of boards){
    if(b.bits){if(b.bits.length)fall(b,dt);continue}
    if(!b.root.visible)continue
    const q=local(b,b.root.position,here),near=q.level&&Math.abs(q.ahead)<20
    // The nose reaches a board about two metres before the car's middle.
    const side=near?(q.ahead>-2.2?1:-1):0
    if(b.side*side<0&&!jumped&&on&&q.across<b.width/2+1.08){
      shatter(b,speed)
      dispatchEvent(new CustomEvent('sp-smash'))
      smashed(b.world,b.index)
    }
    b.side=side
  }
}
