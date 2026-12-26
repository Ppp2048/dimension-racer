// Schedule uploads across browser tasks. In particular, don't submit the
// entire incoming material set on the outgoing driver's next animation frame.
export const breathe=()=>new Promise(resolve=>setTimeout(resolve,12))
// Separate processes share one GPU. Only pause work in the hidden desert.
let resume,blocked
const params=typeof location==='undefined'?null:new URLSearchParams(location.search)
if(params?.get('chapter')==='ages'&&params.has('loop')&&window!==parent){
  addEventListener('message',event=>{
    if(event.origin!==params.get('journey')||event.source!==parent||event.data?.type!=='loop:yield')return
    if(event.data.hold){
      blocked??=new Promise(resolve=>{resume=resolve})
    }else{
      resume?.()
      blocked=resume=undefined
    }
  })
}
export async function budget(){
  if(blocked)await blocked
}
// Avoid queuing several full hidden draws ahead of a visible frame.
export async function drain(renderer){
  const gl=renderer.getContext()
  const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  if(!sync)return
  try{
    while(!gl.isContextLost()&&gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED)await breathe()
  }finally{gl.deleteSync(sync)}
}
const uploaded=new WeakMap()
export async function prime(renderer,scene,camera,target=null,batchSize=18){
  const materials=new Set(),textures=new Set()
  const batch=new scene.constructor()
  scene.traverseVisible(obj=>{
    if(!obj.material||Array.isArray(obj.material))return
    // Valley courtyards and freestanding obelisks share the same bronze
    // and masonry. Their instanced and ordinary vertex programs differ.
    const variant=obj.material.id+'/'+!!obj.isInstancedMesh+'/'+!!obj.instanceColor+'/'+!!obj.isSkinnedMesh
    if(materials.has(variant))return
    materials.add(variant)
    for(const prop of Object.values(obj.material))if(prop?.isTexture&&!prop.isRenderTargetTexture)textures.add(prop)
    batch.children.push(obj) // read-only list for compile. Keep original parents.
  })
  let count=0
  for(const texture of textures){
    if(uploaded.get(texture)===texture.version)continue
    await budget()
    renderer.initTexture(texture)
    uploaded.set(texture,texture.version)
    if(++count%6===0||texture.image?.width>=1024){
      await drain(renderer)
      await breathe()
    }
  }
  // Compile against the real scene lights in bounded batches.
  const meshes=batch.children
  const old=renderer.getRenderTarget()
  try{
    if(target)renderer.setRenderTarget(target)
    for(let i=0;i<meshes.length;i+=batchSize){
      // Allow asynchronous compiler polls to run under the flyby. Only
      // the heavy live-scene draws need to wait for an unobstructed view.
      if(blocked)await budget()
      batch.children=meshes.slice(i,i+batchSize)
      await renderer.compileAsync(batch,camera,scene)
      // KHR reports link completion before Three asks the driver for its
      // interface. Drain that work here, away from the first full draw.
      if(['ages','paper'].includes(params?.get('chapter')))for(const {material} of batch.children){
        const program=renderer.properties.get(material).currentProgram
        program?.getUniforms()
        program?.getAttributes()
      }
      if(params?.get('chapter')==='paper')await drain(renderer)
      await breathe()
    }
  }finally{renderer.setRenderTarget(old)}
}
