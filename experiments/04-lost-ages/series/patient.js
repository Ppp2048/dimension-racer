// The last world is still being driven while this one gets ready behind it,
// and may share its thread and graphics card. Take one small step at a time,
// and wait for the drive to draw smoothly again before taking the next.
// Opened on its own, a world loads at full speed.
const query=new URLSearchParams(globalThis.location?.search)
export const patient=typeof window!=='undefined'&&parent!==window&&query.has('journey')&&query.has('arrival')
let hurry=false
const rush=()=>{hurry=true}
if(patient)addEventListener('message',e=>{
  // The driver is already at the gate. Nothing is left to keep smooth.
  if(e.source===parent&&e.origin===query.get('journey')&&/^dimension:(hurry|enter)$/.test(e.data?.type))rush()
})
// For a short approach: finish at full speed once this long has passed.
export const patience=ms=>{if(patient)setTimeout(rush,Math.max(0,ms-performance.now()))}

// In a process of its own a hidden world cannot disturb the drive, and Chrome
// gives it only one frame a second. Pace it by the graphics card alone then.
let apart=false
// Timers are slowed down there too, but messages are not.
const post=typeof MessageChannel==='undefined'?null:new MessageChannel(),turns=[]
if(patient&&post)post.port1.onmessage=()=>turns.shift()?.()
const turn=()=>new Promise(resolve=>{turns.push(resolve);post.port2.postMessage(0)})
const frame=()=>new Promise(resolve=>{
  const id=requestAnimationFrame(t=>{clearTimeout(timer);resolve(t)})
  // One missed frame may be a busy moment. Two waits in a row are not. This
  // also covers a tab in the background, which has no frames at all.
  let timer=setTimeout(()=>{timer=setTimeout(()=>{
    cancelAnimationFrame(id);apart=true;resolve(performance.now())
  },90)},90)
})
export async function rest(r){
  if(!patient)return
  if(hurry){await turn();return}
  const gl=r?.getContext()
  const fence=gl?.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl?.flush()
  const settled=()=>!fence||gl.getSyncParameter(fence,gl.SYNC_STATUS)===gl.SIGNALED
  let last=apart?0:await frame()
  const limit=performance.now()+250
  while(apart&&!hurry&&performance.now()<limit){await turn();if(settled())break}
  for(let i=0;i<24&&!apart&&!hurry;i++){
    const now=await frame(),calm=now-last<24
    last=now
    if(calm&&settled())break
  }
  if(fence)gl.deleteSync(fence)
}

// Inside a long calculation: hand the thread back every few milliseconds.
let since=0
export async function pause(r){
  if(!patient||hurry||performance.now()-since<7)return
  if(apart)await turn()
  else{const before=await frame();if(await frame()-before>24)await rest(r)}
  since=performance.now()
}
// The same for a generator that yields between its pieces.
export const finish=steps=>{let step;do step=steps.next();while(!step.done);return step.value}
export async function calmly(steps){
  if(!patient)return finish(steps)
  for(;;){
    const {done,value}=steps.next()
    if(done)return value
    await pause()
  }
}

// Images are otherwise unpacked at the moment they are uploaded, up to a
// fifth of a second for the largest. Unpack them on another thread first.
// Several loaders ask at once. Serve them in turn.
let queue=Promise.resolve()
export function settle(r,t){
  // Behind the loading screen only the large ones matter: they would freeze its film.
  if(!patient){
    const i=t.image
    if(!(i instanceof HTMLImageElement)||i.naturalWidth*i.naturalHeight<1e6){r.initTexture(t);return Promise.resolve()}
    return upload(r,t)
  }
  const mine=queue.then(()=>upload(r,t))
  queue=mine.catch(()=>{})
  return mine
}
const sent=new WeakSet()
async function upload(r,t){
  if(sent.has(t))return
  sent.add(t)
  const image=t.image
  if(!hurry&&t.version>0&&image instanceof HTMLImageElement&&image.src){
    const flip=t.flipY
    let ready
    try{
      ready=await createImageBitmap(await (await fetch(image.src,{cache:'force-cache'})).blob(),{
        imageOrientation:flip?'flipY':'none',premultiplyAlpha:t.premultiplyAlpha?'premultiply':'none',colorSpaceConversion:'none'})
    }catch{}
    if(ready&&ready.width===image.naturalWidth&&ready.height===image.naturalHeight){
      t.image=ready;t.flipY=false
      try{r.initTexture(t)}finally{
        // Keep the original, so that a lost context can still be restored.
        t.image=image;t.flipY=flip
        ready.close()
      }
      await rest(r)
      return
    }
  }
  r.initTexture(t)
  await rest(r)
}
const loaded=t=>t?.isTexture&&!t.isRenderTargetTexture&&!t.isCubeTexture&&t.version>0&&
  (t.image instanceof HTMLImageElement||typeof ImageBitmap!=='undefined'&&t.image instanceof ImageBitmap)
export async function settleAll(r,uniforms){
  if(!patient)return
  for(const {value} of Object.values(uniforms))if(loaded(value))await settle(r,value)
}
// Every picture used anywhere in the scene, one after another.
export async function settleScene(r,scene){
  if(!patient)return
  const found=new Set()
  scene.traverse(o=>{
    for(const m of [o.material].flat())if(m){
      for(const v of Object.values(m))if(loaded(v))found.add(v)
      for(const u of Object.values(m.uniforms||{}))if(loaded(u?.value))found.add(u.value)
    }
  })
  for(const t of found)await settle(r,t)
}

// Repeat a drawing step with a few new objects at a time. Every buffer and
// shader it needs is then ready, without ever filling a whole frame. What it
// draws meanwhile is incomplete, so the caller draws once more afterwards.
const drawn=new WeakMap()
export async function rehearse(r,step,size=10){
  if(!patient)return
  const render=r.render
  if(!drawn.has(r))drawn.set(r,{objects:new WeakMap(),materials:new WeakMap(),ever:new WeakSet()})
  const past=drawn.get(r)
  const book=(map,key)=>{if(!map.has(key))map.set(key,new WeakMap());return map.get(key)}
  let filled=0,held=0,inside=false
  r.render=function(scene,camera){
    // A render within a render prepares light for a material. Leave it whole.
    if(inside||hurry)return render.call(r,scene,camera)
    const pass=r.getRenderTarget()||r
    const objects=book(past.objects,pass),materials=book(past.materials,pass)
    const hidden=[]
    if(scene.matrixWorldAutoUpdate)scene.updateMatrixWorld()
    if(!camera.parent&&camera.matrixWorldAutoUpdate)camera.updateMatrixWorld()
    scene.traverseVisible(o=>{
      if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.layers.test(camera.layers))return
      const known=objects.get(o)||0
      // Out of view it may still cast a shadow. Seeing it later counts anew.
      const need=!o.frustumCulled||sees(camera,o)?2:1
      if(known<need){
        // Another pass over something already prepared costs very little.
        const {ever}=past
        let cost=ever.has(o)?.2:need
        for(const m of [o.material].flat())if(m&&!materials.has(m))cost+=ever.has(m)?.6:4
        if(!filled||filled+cost<=size){
          filled+=cost
          objects.set(o,need)
          if(need>1)ever.add(o)
          for(const m of [o.material].flat())if(m){materials.set(m,true);ever.add(m)}
          return
        }
        held++
      }
      hidden.push([o,o.layers.mask]);o.layers.mask=0
    })
    inside=true
    try{render.call(r,scene,camera)}finally{
      inside=false
      for(const [o,mask] of hidden)o.layers.mask=mask
    }
  }
  try{
    for(let turn=0;turn<240&&!hurry;turn++){
      filled=held=0
      step()
      await rest(r)
      if(!held)break
    }
  }finally{r.render=render}
}
// Six planes against a bounding sphere, without needing the 3D library here.
function sees(camera,o){
  const g=o.geometry
  if(o.isSprite||!g)return true
  let sphere
  if(o.boundingSphere!==undefined){if(o.boundingSphere===null)o.computeBoundingSphere();sphere=o.boundingSphere}
  else{if(g.boundingSphere===null)g.computeBoundingSphere();sphere=g.boundingSphere}
  if(!sphere)return true
  const c=sphere.center.clone().applyMatrix4(o.matrixWorld),radius=sphere.radius*o.matrixWorld.getMaxScaleOnAxis()
  const m=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse.copy(camera.matrixWorld).invert()).elements
  for(const i of [0,1,2])for(const sign of [1,-1]){
    const x=m[3]+sign*m[i],y=m[7]+sign*m[4+i],z=m[11]+sign*m[8+i],w=m[15]+sign*m[12+i]
    if((x*c.x+y*c.y+z*c.z+w)/Math.hypot(x,y,z)<-radius)return false
  }
  return true
}
// The usual order: pictures first, then the drawing itself.
export async function prepareCalmly(r,scene,step){
  if(!patient)return
  r.debug.checkShaderErrors=false
  await settleScene(r,scene)
  await rehearse(r,step)
}
