import * as T from 'three'
import {frame,ROAD} from './course.js'
import {STORY} from './story/on.js'
import {boulder,dress,maps} from './story/stone.js'

// All transforms derive from this single nonmonotonic clock. Neither
// physics nor the timer can inherit a negative timestep from the effects.
export function localTime(t,limited){
  if(limited)return t
  const u=t%10
  if(u<7.5)return t
  return t-u+(u<8.25?7.5:u<9?7.5-2*(u-8.25):6+4*(u-9))
}
async function strata(id){
  const [map,normalMap,roughnessMap]=await Promise.all(['color','normal','arm'].map(async slot=>{
    const tex=await new T.TextureLoader().loadAsync('./land-'+id+'-'+slot+'.webp')
    tex.flipY=false
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    if(slot==='color')tex.colorSpace=T.SRGBColorSpace
    return tex
  }))
  return new T.MeshStandardMaterial({map,normalMap,roughnessMap,color:0x998a81})
}
export async function fracture(scene,center,kit,camera){
  let seed=71
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const [rock,cliff]=STORY?await maps().then(m=>[dress(new T.MeshStandardMaterial({color:0x8f8a88}),m,{scale:.33,fine:1.3,bump:1.2}),dress(new T.MeshStandardMaterial({color:0x9a908c}),m,{scale:.55,fine:2.6,bump:1.3})])
    :await Promise.all([strata('rock_moss_set_01'),strata('mountainside')])
  // This scan is far darker than the cliffs around it. Bring the two together.
  if(!STORY){
    rock.color.multiplyScalar(2.1)
    rock.emissive.set(0x6f6aa6)
    rock.emissiveMap=rock.map
    rock.emissiveIntensity=.32
  }
  const pieces=[]
  const path=[]
  for(let s=0;s<ROAD;s+=5)path.push(frame(s))
  // Each fault sheds several sizes of aggregate. Reserve the entire road
  // width below each fault.
  const stations=[[91,1],[207,-1],[565,-1],[840,1],[1050,-1],[1240,1],[1430,1],[1520,-1]]
  const ledges=new T.InstancedMesh(STORY?boulder(9,26,5.3,4.4):kit.getObjectByName('mountainside_0').geometry,cliff,stations.length*2)
  const o=new T.Object3D()
  const locations=[]
  let k=0
  for(const [s,side] of stations){
    const p=frame(s*1.68,side*56)
    for(const top of [false,true]){
      const distance=Math.min(...path.map(a=>Math.hypot(a.x-p.x,a.z-p.z)))
      o.position.set(p.x+(top?side*23:0),p.y+(top?93:Math.min(-21,distance-75)),p.z)
      o.rotation.set(top?2.84:.15,-p.h-side*1.35,top?.56:.05)
      o.scale.set(4.6,4.7,4.8)
      o.updateMatrix();ledges.setMatrixAt(k++,o.matrix)
      locations.push(o.clone())
    }
    for(let i=0;i<66;i++){
      const radius=rnd()**3
      const x=p.x+(rnd()-.5)*66,z=p.z+(rnd()-.5)*58
      const y=p.y+(rnd()-.31)*78
      if(y<26&&path.some(a=>Math.hypot(a.x-x,a.z-z)<22))continue
      pieces.push({
        p:new T.Vector3(x,y,z),
        v:new T.Vector3(-side*rnd()*8,4+rnd()*13,rnd()*9-4),
        size:.06+radius*1.92,angle:rnd()*6
      })
    }
  }
  const count=220
  const stream=new T.InstancedMesh(STORY?boulder(12,6,.95,1.05):kit.getObjectByName('rock_moss_set_01_3').geometry,rock,count+pieces.length)
  stream.frustumCulled=false
  scene.add(stream,ledges)
  const ahead=new T.Vector3(),gap=new T.Vector3()
  return (t,power,collapse)=>{
    let i=0
    camera.getWorldDirection(ahead)
    for(const {p,v,size,angle} of pieces){
      const f=.5-.5*Math.cos(t*.65+p.y*.086)
      o.position.copy(p).addScaledVector(v,f)
      const pull=collapse**(2+angle*.19)
      o.position.lerp(center,pull)
      o.position.y+=Math.sin(pull*Math.PI)*28
      // Stones behind you, or smaller than two pixels, are left out.
      if(collapse===0){
        gap.copy(o.position).sub(camera.position);const away=gap.length()
        if(size<away*.0009||gap.dot(ahead)<-12)continue
      }
      o.rotation.set(f*angle,.16+angle,angle*f)
      o.scale.set(size*.89,size*.66,size).multiplyScalar(1-pull)
      o.updateMatrix();stream.setMatrixAt(i++,o.matrix)
    }
    ledges.visible=collapse<.999
    ledges.frustumCulled=false
    locations.forEach((start,i)=>{
      const q=collapse**(1.7+i*.064)
      o.position.copy(start.position).lerp(center,q)
      o.position.y+=Math.sin(q*Math.PI)*48
      o.scale.copy(start.scale).multiplyScalar(1-q)
      o.rotation.copy(start.rotation)
      o.rotation.z+=q*4
      o.updateMatrix()
      ledges.setMatrixAt(i,o.matrix)
    })
    ledges.instanceMatrix.needsUpdate=true
    stream.count=i+(power>0?count:0)
    // Each of these keeps its own number, whoever is left out above.
    for(let k=i,n=pieces.length;k<stream.count;k++,n++){
      const q=1-((n*.61803399+t*.164)%1)
      const r=4+q*q*81
      const a=n*1.71239-q*8.7
      o.position.set(Math.cos(a)*r,Math.sin(a)*r*.47,r*.36+4*Math.sin(n)).add(center)
      o.rotation.set(a+n,a,a*.5)
      const size=power*(.21+Math.sin(n)*.17)*Math.min(1,(1-q)*6)*r*.057
      o.scale.set(size*1.6,size,size*.85)
      o.updateMatrix();stream.setMatrixAt(k,o.matrix)
    }
    stream.instanceMatrix.needsUpdate=true
  }
}

// Spatial fold, temporal displacement, then a short catch-up. The entrance to
// the horizon damps the cycle so the player's last sight of the car stays clear.
export function distortion(seconds,limited,capture){
  if(limited)return {fold:0,slip:0}
  const t=seconds%10
  const envelope=(a,b,c,d)=>{
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
    return ease((t-a)/(b-a))*ease((d-t)/(d-c))*(1-capture)
  }
  return {
    fold:envelope(1.5,2.48,3.42,4.14),
    slip:Math.max(envelope(3.04,3.48,3.84,4.38),envelope(7.11,7.59,8.81,9.35))
  }
}
