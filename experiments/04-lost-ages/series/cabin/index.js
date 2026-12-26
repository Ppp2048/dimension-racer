import {BufferAttribute,BufferGeometry,Color,CustomBlending,DoubleSide,Euler,Group,HalfFloatType,LinearFilter,Matrix3,Matrix4,Mesh,MeshBasicMaterial,OneFactor,OneMinusSrcAlphaFactor,
  PerspectiveCamera,Quaternion,ShaderChunk,ShaderMaterial,SrcAlphaFactor,SRGBColorSpace,Vector2,Vector3,Vector4,WebGLRenderTarget,ZeroFactor,MathUtils} from 'three'
import {cabinShaders} from './shader.js'
import {CabinLight} from './sunlight.js'
import {makeGrip} from './hands.js'
import {makeHide,makeFields} from './grain.js'
import {dials} from './dials.js'
import {trims,airs} from './trims.js'
import {worldView} from '../surroundings.js'

// The driver's seat. One compartment per car, lit by the world it is standing
// in: the sun reaches in through the windscreen and side windows only, the sky
// fills what can see out, and what cannot falls away into shade.
const {clamp,damp,lerp}=MathUtils
const EYE=[-.345,1.105,.18]
let base='./cabins/'
/** Where the cabins are served: a folder, or a function from car to address. */
export function cabinsAt(path){base=path}
const files=new Map()
async function unpack(id){
  const reply=await fetch(typeof base==='function'?base(id):base+id+'.bin')
  if(!reply.ok)throw Error('No cabin for '+id)
  let data=await reply.arrayBuffer()
  if(new Uint8Array(data)[0]===31)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const v=new DataView(data)
  if(v.getUint32(0)!==0x434b5033)throw Error('Not a cabin: '+id)
  const pivot=[4,8,12,16].map(o=>v.getFloat32(o,true))
  let at=20
  const mesh=()=>{
    const n=v.getUint32(at,true),count=v.getUint32(at+4,true);at+=8
    const p=new Float32Array(3*n),k=new Int8Array(3*n),uv=new Float32Array(2*n),f=new Float32Array(3*n)
    for(let i=0;i<n;i++,at+=16){
      for(let j=0;j<3;j++){p[i*3+j]=v.getInt16(at+2*j,true)/12000;k[i*3+j]=v.getInt8(at+6+j)}
      const m=v.getUint8(at+9)
      f[i*3]=m;f[i*3+1]=v.getUint8(at+14)/255;f[i*3+2]=v.getUint8(at+15)
      uv[i*2]=v.getInt16(at+10,true)/8192;uv[i*2+1]=v.getInt16(at+12,true)/(m===12||m===57?64:8192)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('normal',new BufferAttribute(k,3,true))
    g.setAttribute('uv',new BufferAttribute(uv,2));g.setAttribute('finish',new BufferAttribute(f,3))
    g.setIndex(new BufferAttribute(new Uint16Array(data.slice(at,at+count*2)),1));at+=count*2
    return g
  }
  return {pivot,body:mesh(),wheel:mesh(),glass:mesh(),gloves:mesh()}
}
export function fetchCabin(id){
  if(!files.has(id))files.set(id,unpack(id).catch(e=>{files.delete(id);throw e}))
  return files.get(id)
}
export const hasCabin=id=>id in trims
let hide,fields
const ghost=new MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})
ghost.name='Body seen from inside'

let tidy
export function cabin(root,id,world='garage'){
  const trim=trims[id],air=airs[world]||{}
  if(!trim)return null
  const group=new Group()
  group.name='DriverCabin'
  group.visible=false
  group.position.set(0,trim.eye[0]-EYE[1],trim.eye[1]-EYE[2])
  const v=x=>({value:x}),grip=makeGrip(),face=dials(id,trim.accent)
  face.main.colorSpace=face.screen.colorSpace=SRGBColorSpace
  const skin=Array.from({length:81},()=>new Vector4(0,0,0,0))
  for(const [m,c] of Object.entries(trim.skin))skin[m].set(...c,1)
  const rear=new WebGLRenderTarget(384,110,{type:HalfFloatType,minFilter:LinearFilter})
  const u={
    sun:v(new Vector3(.4,.7,.2)),keyLight:v(new Color(1,1,1)),bounce:v(new Color(.3,.3,.3)),mist:v(new Color(.5,.5,.5)),playerPos:v(new Vector3()),playerDir:v(new Vector3(0,0,-1)),
    dusk:v(0),clock:v(0),under:v(0),rainCloud:v(0),shade:v(1),fields:v(fields??=makeFields()),beads:v(hide??=makeHide()),hideMap:v(hide),
    ...grip.uniforms,wingRig:v([new Vector4(1,0,0,0),new Vector4(1,0,0,0)]),wingRise:v(new Vector2()),foldA:v(new Vector4(0,0,0,0)),foldB:v(new Vector4(0,0,0,0)),sweep:v(0),
    carInverse:v(new Matrix3()),modelID:v(trim.model),cabinEye:v(new Vector3(...EYE)),brakeIndicators:v(new Vector3()),paintRGB:v(new Color(.3,.3,.3)),revs:v(0),rearView:v(rear.texture),rearOn:v(air.mirrors===false?0:air.mirror??1),
    chronoTime:v(0),driveLoad:v(0),lateralG:v(0),rainRate:v(0),damp:v(0),odometer:v(0),tunnelHue:v(new Vector3(1,.7,.4)),crashLight:v(new Vector4(0,0,0,0)),
    dialAngle:v(new Vector4(0,0,0,0)),shiftPull:v(new Vector2()),controls:v(new Vector4(0,0,0,0)),clutch:v(0),cabinStep:v(0),cabinShadow:v(null),cabinVP:v(new Matrix4()),
    instruments:v(face.main),navigation:v(face.screen),engraving:v(face.stamps),skin:v(skin),tones:v(trim.tones.map(t=>new Vector3(...t))),
    gain:v(1),screenGain:v(1),glassFilm:v(.6),near0:v(1),tag:v(air.tag??1),worldMap:v(null),worldLevel:v(1)
  }
  const side=DoubleSide
  const solid=new ShaderMaterial({...cabinShaders.trim,uniforms:u,side}),pane=new ShaderMaterial({...cabinShaders.glass,uniforms:u,side,transparent:true,depthWrite:false,forceSinglePass:true,
    blending:CustomBlending,blendSrc:SrcAlphaFactor,blendDst:OneMinusSrcAlphaFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor})
  solid.name='Cabin';pane.name='Cabin glass'
  const empty=new BufferGeometry(),body=new Mesh(empty,solid),wheel=new Mesh(empty,solid),gloves=new Mesh(empty,solid),glass=new Mesh(empty,pane),column=new Group()
  column.add(wheel,gloves);group.add(body,column,glass);root.add(group)
  gloves.renderOrder=-16;wheel.renderOrder=-15;body.renderOrder=-14;glass.renderOrder=40
  for(const m of [body,wheel,gloves,glass]){m.frustumCulled=false;m.userData.cabin=true}
  const lamp=new CabinLight(u,cabinShaders.light,body,column,wheel,gloves)
  const s={kmh:0,rpm:900,gear:1,gas:0,brake:0,hand:0,abs:0,tcs:0,damage:0,time:0,trip:0,avg:0,warm:0,fuel:.92,grip:.5,gx:0,gz:0,lean:0,climb:0,world:'',clock:'0:00',hot:false}
  let ready=false,seated=false,loading,scene,suns=[],skies=[],lastSpeed=0,lastYaw=null,moving=0,turn=0,frame=-1,mirrorAt=-1,shownPmrem=null
  const swapped=new Map(),lamps=[],q=new Quaternion(),e=new Euler(0,0,0,'YXZ'),a=new Vector3(),b=new Vector3(),m4=new Matrix4(),tint=new Color(),lag=new Vector3()
  const rearCam=new PerspectiveCamera(33,384/110,.3,900)
  function load(){
    return loading??=fetchCabin(id).then(g=>{
      body.geometry=g.body;wheel.geometry=g.wheel;gloves.geometry=g.gloves;glass.geometry=g.glass
      column.position.set(g.pivot[0],g.pivot[1],g.pivot[2]);column.rotation.x=g.pivot[3]
      u.paintRGB.value.setRGB(...trim.paint)
      face.update(s,true);ready=true
    }).catch(err=>{loading=null;console.warn(err)})
  }
  function collect(){
    let top=root;while(top.parent)top=top.parent
    scene=top;suns=[];skies=[]
    top.traverse(o=>{if(o.isDirectionalLight)suns.push(o);else if(o.isHemisphereLight||o.isAmbientLight)skies.push(o)})
    suns.sort((x,y)=>(y.castShadow-x.castShadow)*3+y.intensity-x.intensity)
  }
  function light(){
    const key=suns[0],sky=u.bounce.value.setRGB(.02,.02,.022)
    if(key){
      key.getWorldPosition(a);key.target.getWorldPosition(b);u.sun.value.subVectors(a,b).normalize()
      u.keyLight.value.copy(key.color).multiplyScalar(key.visible?key.intensity/Math.PI*(air.sun??1):0)
    }
    for(const h of skies){tint.copy(h.color);if(h.groundColor)tint.lerp(h.groundColor,.35);sky.add(tint.multiplyScalar(h.intensity/Math.PI))}
    for(const f of suns.slice(1))sky.add(tint.copy(f.color).multiplyScalar(f.intensity/Math.PI*.2))
    sky.multiplyScalar(air.sky??1)
    if(air.tint){sky.r*=air.tint[0];sky.g*=air.tint[1];sky.b*=air.tint[2]}
    if(scene.fog)u.mist.value.copy(scene.fog.color);else u.mist.value.copy(sky).multiplyScalar(1.6)
    if(air.mist)u.mist.value.setRGB(...air.mist)
    const view=worldView()
    u.shade.value=clamp(view.level,0,1.4);u.worldLevel.value=view.level*(air.reflect??1)
    // The garage lights itself with a scene environment and keeps no photograph.
    const own=scene.environment?.mapping===306?scene.environment:null,given=view.map||own
    // Newer three.js keeps its maps in another layout. The sky's own colours do there.
    const map=given?.mapping===306&&ShaderChunk.cube_uv_reflection_fragment?given:null
    if(map!==shownPmrem){
      shownPmrem=map
      for(const m of [solid,pane]){
        const high=map?.image?.height
        if(high){
          const top=Math.log2(high)-2
          m.defines={ENVMAP_TYPE_CUBE_UV:'',CUBEUV_TEXEL_WIDTH:1/(3*Math.max(2**top,112)),CUBEUV_TEXEL_HEIGHT:1/high,CUBEUV_MAX_MIP:top.toFixed(1)}
        }else m.defines={}
        m.needsUpdate=true
      }
      u.worldMap.value=map
    }
    air.each?.(u,s)
  }
  body.onBeforeRender=(renderer,sc,camera)=>{
    // The seat is where this camera is, whichever camera draws the cabin.
    group.updateWorldMatrix(true,false)
    u.carInverse.value.setFromMatrix4(m4.extractRotation(group.matrixWorld)).transpose()
    u.cabinEye.value.setFromMatrixPosition(camera.matrixWorld);group.worldToLocal(u.cabinEye.value)
    u.playerPos.value.setFromMatrixPosition(root.matrixWorld)
    if(frame===s.time)return
    frame=s.time
    const auto=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    lamp.update(renderer,1024,false,s.kmh>4)
    if(air.mirrors!==false&&(s.time-mirrorAt>.1||s.time<mirrorAt)){
      mirrorAt=s.time
      rearCam.position.set(0,1.05,2.6).applyMatrix4(root.matrixWorld)
      rearCam.quaternion.setFromRotationMatrix(m4.extractRotation(root.matrixWorld)).multiply(q.setFromEuler(e.set(-.05,Math.PI,0,'YXZ')))
      rearCam.far=camera.far;rearCam.layers.mask=camera.layers.mask;rearCam.updateProjectionMatrix();rearCam.updateMatrixWorld()
      const old=renderer.getRenderTarget(),was=group.visible
      group.visible=false
      renderer.setRenderTarget(rear);renderer.clear();renderer.render(sc,rearCam);renderer.setRenderTarget(old)
      group.visible=was
    }
    renderer.shadowMap.autoUpdate=auto
  }
  function body_(on){
    if(on){
      root.traverse(o=>{if(o.isMesh&&!o.userData.cabin&&!o.userData.outside&&!swapped.has(o)){swapped.set(o,o.material);o.material=ghost}else if(o.isSprite&&o.visible){o.visible=false;lamps.push(o)}})
    }else{swapped.forEach((m,o)=>{if(o.material===ghost)o.material=m});swapped.clear();lamps.splice(0).forEach(o=>{o.visible=true})}
  }
  function show(on){
    if(on===seated)return
    if(on&&!ready){load();return}
    seated=on;group.visible=on;body_(on)
    // The car has its own dials, so the ones drawn on the screen step aside.
    if(world!=='garage'&&!tidy){
      tidy=document.createElement('style')
      tidy.textContent='#cluster{transition:opacity .35s}body[data-seated] #cluster{opacity:0}'
      document.head.append(tidy)
    }
    // In the pencil world the drawn dial is hard to read, so the other one stays.
    if(world!=='garage')document.body.toggleAttribute('data-seated',on&&!/unfinished|paper|pencil/.test(world))
    if(on)collect()
  }
  /** Everything that moves. Speed in metres a second, steering as the wheel angle in radians. */
  function update({speed=0,rpm=900,gear=1,turnBy=0,gas=0,brake=0,hand=0,abs=0,tcs=0,damage=0,dt=0,name='',imperial=false,each}={}){
    s.time+=dt;s.kmh=Math.round(Math.abs(speed)*3.6);s.rpm=damp(s.rpm,rpm||900,18,dt);s.gear=gear===-1?'R':gear||'N'
    Object.assign(s,{imperial,gas,brake,hand,abs,tcs,damage,world:name})
    if(dt>0){
      s.trip+=Math.abs(speed)*dt/1000;if(Math.abs(speed)>1)moving+=dt;s.avg=moving?s.trip/moving*3600:0
      s.warm=damp(s.warm,clamp(rpm/7500,0,1),.03,dt);s.fuel=Math.max(.06,.92-s.trip/260);s.grip=damp(s.grip,clamp(Math.abs(s.gx)*.7+.3,0,1),.2,dt)
      const f=a.set(0,0,-1).applyQuaternion(root.getWorldQuaternion(q)),yaw=Math.atan2(f.x,-f.z)
      const spin=lastYaw===null?0:Math.atan2(Math.sin(yaw-lastYaw),Math.cos(yaw-lastYaw))/dt
      s.gx=damp(s.gx,clamp(-spin*speed/9.81,-2,2),7,dt);s.gz=damp(s.gz,clamp((speed-lastSpeed)/dt/9.81,-2,2),7,dt)
      s.climb=-f.y;s.lean=b.set(1,0,0).applyQuaternion(q).y;lastYaw=yaw;lastSpeed=speed
      s.clock=(s.time/60|0)+':'+String(s.time%60|0).padStart(2,'0')
    }
    turn=turnBy
    if(!seated)return
    wheel.rotation.z=clamp(turnBy,-4.4,4.4)
    grip.pose(trim.hoop,wheel.rotation.z)
    u.clock.value=u.chronoTime.value=s.time;u.driveLoad.value=gas;u.lateralG.value=s.gx;u.revs.value=clamp(rpm/face.limit,0,1.1)
    u.controls.value.set(gas,brake,0,gear<0?-.018:.018);u.brakeIndicators.value.set(abs,tcs,brake)
    face.hands(s,u.dialAngle.value);face.update(s);light();each?.(u,s)
  }
  /** Put a world's camera in the seat. look turns the head, in radians to the left. */
  function seat(camera,{look=0,nod=0,dt=1/60,wide=0}={}){
    show(true)
    if(!seated)return false
    // A world that can see this close keeps the cabin at its true depth.
    u.near0.value=camera.near
    root.updateWorldMatrix(true,false)
    lag.x=damp(lag.x,clamp(s.gx,-1.4,1.4)*.011,9,dt);lag.z=damp(lag.z,clamp(s.gz,-1.4,1.4)*.016,9,dt)
    const buzz=clamp(Math.abs(s.kmh)/300,0,1)*.0011
    camera.position.set(EYE[0]+group.position.x+lag.x,EYE[1]+group.position.y+Math.sin(s.time*47)*buzz,EYE[2]+group.position.z+lag.z).applyMatrix4(root.matrixWorld)
    camera.quaternion.copy(root.getWorldQuaternion(q)).multiply(q.setFromEuler(e.set(-.065+nod-lag.z*.5,look-clamp(turn,-1.6,1.6)*-.045,lag.x*.55,'YXZ')))
    const f=clamp(2*Math.atan(Math.tan(.875)/Math.max(.6,camera.aspect))*180/Math.PI,58,88)
    camera.fov=lerp(f,f+6,wide);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    return true
  }
  function dispose(){show(false);root.remove(group);solid.dispose();pane.dispose();rear.dispose();face.dispose();lamp.target.dispose()}
  return {group,uniforms:u,state:s,load,show,update,seat,dispose,column,get ready(){return ready},get seated(){return seated}}
}
