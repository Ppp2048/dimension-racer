import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {labels,model,chooseCar,requestMenu,garageReady,testPlaying} from './link'
import {tourCar,fitRig,releaseRig} from './vehicle'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {brushed,detailing,epoxy} from './studio'
import './garage.css'

// Start decoding the kit alongside the first car, while the film is playing.
const kitLoader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const getKit=()=>kitLoader.loadAsync('./pit.glb')
let kitJob:ReturnType<typeof getKit>|undefined
let workers=false
export function stagePit(){
 if(kitJob)return
 if(typeof Worker!=='undefined'&&navigator.hardwareConcurrency>=4){
   try{MeshoptDecoder.useWorkers(2);workers=true}catch{/* synchronous decoder */}
 }
 kitJob=getKit()
 void kitJob.catch(()=>{}) // The foreground path below handles the failure.
}

// Reuse the compiled driving renderer and the selected rig. The parked pose
// is visual only. The driving simulation hasn't taken its first tick yet.
export async function pit(renderer:T.WebGLRenderer,car:Awaited<ReturnType<typeof tourCar>>,
 loadRoad:()=>Promise<void>,limited:boolean,ignite:(seconds:number)=>void,sample:(seconds:number|null)=>void){
 const bay=new T.Scene()
 const {scene:kit}=await (kitJob??getKit())
 kitJob=undefined
 const camera=new T.PerspectiveCamera(35,1,.08,70)
 const mirror=new T.WebGLRenderTarget(640,360)
 const buffer=new T.Vector2()
 const floor=epoxy(mirror.texture,buffer)
 const paint:Record<string,number>={Slate:0x080b10,Panel:0x263342,Rib:0x181f28,Rubber:0x0d1013,Alloy:0x8394a4,Line:0xd4dee6,Vermilion:0xb5100b}
 const glow:Record<string,number>={LED:3.4,Ruby:3.5,Softbox:12}
 kit.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   o.material.dispose()
   const id=o.name
   if(id==='Deck'){o.material=floor;return}
   if(glow[id]){
     o.material=new T.MeshBasicMaterial({color:new T.Color(id==='Ruby'?0xff0b04:0xe8f3ff).multiplyScalar(glow[id])})
     return
   }
   const brush=id==='Alloy'
   o.material=new T.MeshStandardMaterial({color:paint[id],metalness:brush?.84:.4,roughness:brush?.36:.55,side:T.DoubleSide})
   brushed(o.material)
 })
 bay.add(kit,new T.HemisphereLight(0xd7e6ff,0x362d31,.42))
 for(const i of [-1,1]){
   const key=new T.DirectionalLight(i>0?0xffeddc:0xc5dcff,i>0?1.08:1.48)
   key.position.set(i*4,5,i*2.65)
   const edge=new T.PointLight(0xff230e,39,7)
   edge.position.set(i*3.6,1.34,-5.27)
   const overhead=new T.PointLight(0xeff6ff,17,7.5)
   overhead.position.set(i*2,4.39,1.33*i)
   const rim=new T.SpotLight(i<0?0xffccb0:0xd4eeff,39,10,.64,.82,1.8)
   rim.position.set(i*3.25,2.38,-2.9)
   rim.target.position.set(i*.7,.81,-.9)
   bay.add(key,edge,overhead,rim,rim.target)
   // Capture the fixture highlights once in the probe.
   rim.name=overhead.name='probe-only'
 }
 const pmrem=new T.PMREMGenerator(renderer)
 // Capture from the beltline instead of under the car, with a dark lower
 // hemisphere. A sharp HDR probe preserves tyre and wheel contrast.
 const deck=kit.getObjectByName('Deck') as T.Mesh
 deck.material=new T.MeshBasicMaterial({color:0x16191d})
 // Let the driver link the capture materials before asking for six faces.
 const probeTarget=new T.WebGLRenderTarget(1,1)
 renderer.setRenderTarget(probeTarget)
 const capture=renderer.compileAsync(bay,camera)
 renderer.setRenderTarget(null)
 await capture
 probeTarget.dispose()
 const env=pmrem.fromScene(bay,0,.1,40,{size:256,position:new T.Vector3(0,.9,0)})
 deck.material.dispose()
 deck.material=floor
 for(const light of bay.children)if(light.name==='probe-only')light.visible=false
 bay.environment=env.texture
 bay.environmentIntensity=.57
 const driver=car
 type Rig=typeof driver
 // Share geometry and textures. The road can tag the original materials
 // while the display owns its independent lacquer and lighting.
 driver.parked()
 const first={...driver,root:driver.root.clone()}
 car=first
 function display(rig:Rig){
   // The bay already has a pair of headlamps.
   rig.root.children[1].visible=false
   return {rig,finish:detailing(rig.root,env.texture)}
 }
 type Display=ReturnType<typeof display>
 const initial=display(first),slots=new Map([[model,initial]])
 let root=car.root,studio=initial.finish
 const tone=renderer.toneMapping,exposure=renderer.toneMappingExposure,ratio=renderer.getPixelRatio()
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.06
 const gl=renderer.getContext() as WebGL2RenderingContext
 const hdr=gl.getExtension('EXT_color_buffer_float')
 const beauty=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType})
 const grade=new T.ShaderMaterial({
   uniforms:{source:{value:beauty.texture}},
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 st;uniform sampler2D source;
   void main(){
     // Restrict the single-pass reconstruction to high contrast edges.
     vec2 p=1./vec2(textureSize(source,0));
     vec3 colour=texture2D(source,st).rgb;
     vec3 a=texture2D(source,st+vec2(p.x,0.)).rgb;
     vec3 b=texture2D(source,st-vec2(p.x,0.)).rgb;
     vec3 c=texture2D(source,st+vec2(0.,p.y)).rgb;
     vec3 d=texture2D(source,st-vec2(0.,p.y)).rgb;
     vec3 l=vec3(.2126,.7152,.0722);
     vec2 grad=vec2(dot(a-b,l),dot(c-d,l));
     vec2 tangent=vec2(-grad.y,grad.x)/max(.001,length(grad))*p*.65;
     vec3 edge=.5*(texture2D(source,st+tangent).rgb+texture2D(source,st-tangent).rgb);
     colour=mix(colour,edge,.65*smoothstep(.045,.26,length(grad)));
     float falloff=1.-.5*smoothstep(.23,.73,length(st-.5));
     colour=pow(colour,vec3(1.065))*falloff;
     gl_FragColor=vec4(colour,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,depthTest:false,depthWrite:false
 })
 const polish=new FullScreenQuad(grade)
 car.parked()
 if(car.telemetry().lit)car.toggle()
 root.position.set(0,0,0);root.rotation.set(0,0,0)
 bay.add(root)
 const beams=[-1,1].map(side=>{
   const beam=new T.SpotLight(0xd4eeff,0,12,.39,.72,1.42)
   beam.position.set(side*.71,.66,2.14)
   beam.target.position.set(side*.96,.18,7.2)
   bay.add(beam,beam.target)
   return beam
 })
 const ui=document.createElement('section')
 ui.id='pit'
 ui.innerHTML=`<header><b>DR</b><span class="pitTitle">Valdora &nbsp;<i>/</i>&nbsp; Garage</span><button data-listen aria-pressed="false" title="Preview this engine (T) · Driving volume and mute are restored afterwards"><svg viewBox="0 0 26 22" width="24" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9v4m5-8v12m5-15v18m5-14v10m5-7v4"/></svg><strong>Test sound</strong></button><button data-lights aria-pressed="false" title="Headlights (H)"><svg viewBox="0 0 30 22" width="25" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3Q27 2 27 11T12 19Q8 11 12 3ZM8 5L1 7M7 10L0 12M8 15L1 17"/></svg>Lights</button><button data-back>Back to menu</button></header>
 <button class="changeCar prev" data-swap="-1" aria-label="Previous car">‹</button>
 <button class="changeCar next" data-swap="1" aria-label="Next car">›</button>
 <footer><div data-selector><small><strong data-number></strong> / ${String(labels.length).padStart(2,'0')} &nbsp; · &nbsp; Select vehicle &nbsp; · &nbsp; <a href="/wilds/motors/ENGINE-CREDITS.txt" target="_blank" rel="noopener" style="color:inherit">Audio credits</a></small><h2 aria-live="polite">${labels[model]}</h2>
 <div class="fleet" role="group" aria-label="Choose a car"></div></div>
 <button data-ignite><kbd>E</kbd> Start engine <span>→</span></button></footer>
 <div class="orbitHint"><span>Drag to rotate</span>
 <div class="lens" role="group" aria-label="Garage zoom">
 <button data-lens="out" aria-label="Zoom out">−</button>
 <button data-lens="fit" aria-label="Reset zoom" title="Reset zoom">100%</button>
 <button data-lens="in" aria-label="Zoom in">+</button></div>
 <span>← → Change car</span></div>`
 document.body.append(ui)
 const listen=ui.querySelector<HTMLButtonElement>('[data-listen]')!
 const caption=listen.querySelector('strong')!
 let preview:number|undefined
 function listening(on:boolean){
   if(on&& (changing||when||document.hidden))return
   if(on===(preview!==undefined))return
   preview=on?performance.now():undefined
   listen.setAttribute('aria-pressed',String(on))
   caption.textContent=on?'Stop test':'Test sound'
   sample(on?0:null)
   testPlaying(on)
 }
 listen.onclick=()=>listening(preview===undefined)
 const start=ui.querySelector('button[data-ignite]') as HTMLButtonElement
 const back=ui.querySelector('button[data-back]') as HTMLButtonElement
 const opened=performance.now()
 let lastFrame=0,lastReflection=0
 const frameCar=()=>{
   const size=new T.Box3().setFromObject(root).getSize(new T.Vector3())
   return T.MathUtils.clamp(Math.min(4.45/size.z,1.55/size.y),.79,.95)
 }
 let fit=frameCar(),changing=false,slide:number|undefined
 const label=ui.querySelector('h2')!
 const number=ui.querySelector('[data-number]')!
 const change=Array.from(ui.querySelectorAll<HTMLButtonElement>('[data-swap]'))
 const strip=ui.querySelector('.fleet')!
 const picks=labels.map((name,index)=>{
   const b=document.createElement('button')
   b.type='button'
   b.title=name
   b.setAttribute('aria-label','Select '+name)
   b.onclick=()=>void select(index,index-desired)
   b.onpointerenter=()=>anticipate(index,90)
   b.onfocus=()=>anticipate(index,90)
   strip.append(b)
   return b
 })
 const credit=document.createElement('a')
 credit.textContent='Model by Govind B Raj · CC BY 4.0'
 credit.href='/wilds/ZONDA-CREDITS.txt';credit.target='_blank';credit.rel='noopener'
 strip.append(credit)
 function describe(){
   picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===model)))
   credit.hidden=labels[model]!=='Pagani Zonda R'
   number.textContent=String(model+1).padStart(2,'0')
   label.textContent=labels[model]
 }
 describe()
 const adjacent=(index:number,step:number)=>(index+step+labels.length)%labels.length
 let desired=model,revision=0,leaving=false,preload=0,direction=1
 const pending=new Map<number,Promise<Display>>()
 function discard(item:Display){
   item.finish.dispose()
   if(item.rig!==first)releaseRig(item.rig.root)
 }
 function trim(){
   // Keep the road anchor and a small working set, not ten sets of GPU buffers.
   for(const [index,item] of slots){
     if(slots.size<=4)break
     if(item.rig===first||item.rig===car||index===desired)continue
     slots.delete(index);discard(item)
   }
 }
 async function load(index:number){
   const rig=await tourCar(index)
   rig.parked()
   const item=display(rig)
   try{
     if(!leaving){
       // Only collect meshes. The live bay already supplies the exact light
       // count. Submit against the linear target, then restore it before yielding.
       const group=new T.Group(),textures=new Set<T.Texture>()
       item.rig.root.traverse(o=>{
         if(!(o instanceof T.Mesh))return
         group.children.push(o)
         for(const t of Object.values(o.material))if(t instanceof T.Texture&&!t.isRenderTargetTexture)textures.add(t)
       })
       const old=renderer.getRenderTarget()
       let compile
       try{
         renderer.setRenderTarget(beauty)
         compile=renderer.compileAsync(group,camera,bay)
       }finally{renderer.setRenderTarget(old)}
       await compile
       for(const t of textures){
         if(leaving)break
         renderer.initTexture(t)
         if(index!==desired)await new Promise(requestAnimationFrame)
       }
     }
   }catch(error){discard(item);throw error}
   if(leaving)discard(item)
   else{slots.set(index,item);trim()}
   return item
 }
 function prepare(index:number){
   const cached=slots.get(index)
   if(cached)return Promise.resolve(cached)
   const waiting=pending.get(index)
   if(waiting)return waiting
   const job=load(index).finally(()=>pending.delete(index))
   pending.set(index,job)
   return job
 }
 function anticipate(index=adjacent(model,direction),delay=60){
   clearTimeout(preload)
   preload=window.setTimeout(async()=>{
     if(changing||leaving||document.hidden||index===model)return
     const at=revision
     // Start two cars ahead at the home end of the carousel. This hides
     // the first textured material compilation while the road is still idle.
     const ahead=adjacent(model,direction)
     const queue=index!==ahead?[index]:[index,...(car===first?[adjacent(index,direction)]:[]),adjacent(model,-direction)]
     for(const key of queue){
       if(at!==revision||leaving||document.hidden)return
       try{await prepare(key)}catch{break}
     }
   },delay)
 }
 async function select(index:number,dir:number){
   if(leaving||index===desired)return
   listening(false)
   clearTimeout(preload)
   const ticket=++revision
   desired=index;direction=Math.sign(dir)
   changing=listen.disabled=start.disabled=true
   strip.setAttribute('aria-busy','true')
   number.textContent=String(index+1).padStart(2,'0')
   picks.forEach((b,i)=>b.toggleAttribute('data-pending',i===index))
   try{
     // Collapse key repeats and rapid swipes before starting a cold download.
     if(!slots.has(index)&&!pending.has(index))await new Promise(r=>setTimeout(r,48))
     if(ticket!==revision)return
     const next=await prepare(index)
     if(ticket!==revision||leaving)return
     slots.delete(index);slots.set(index,next)
     if(next.rig===car){describe();return}
     if(next.rig.telemetry().lit!==car.telemetry().lit)next.rig.toggle()
     root.removeFromParent()
     car=next.rig;root=car.root;studio=next.finish
     bay.add(root)
     fit=frameCar()
     chooseCar(index)
     describe()
     dirty=true
     if(!limited)label.animate([{transform:'translateX('+direction*16+'px)',opacity:.4},{transform:'none',opacity:1}],{duration:165,easing:'ease-out'})
   }catch{
     if(ticket===revision){describe();label.textContent='Could not load car · Retry'}
   }finally{
     if(ticket===revision){
       desired=model
       changing=listen.disabled=start.disabled=false
       strip.removeAttribute('aria-busy')
       for(const b of picks)b.removeAttribute('data-pending')
       trim()
       anticipate()
     }
   }
 }
 function swap(dir:number){return select(adjacent(desired,dir),dir)}
 for(const b of change)b.onclick=()=>void swap(Number(b.dataset.swap))
 let angle=.795,drag:number|undefined,when=0,dirty=true
 // A bounded lens changes the framing without moving the camera through
 // a car or the side cabinets. Reuse the same view for the floor reflection.
 let zoom=1,targetZoom=1
 const resetZoom=ui.querySelector<HTMLButtonElement>('[data-lens=fit]')!
 function magnify(amount:number){
   if(when)return
   targetZoom=amount?T.MathUtils.clamp(targetZoom+amount,.72,1.24):1
   resetZoom.textContent=Math.round(100*targetZoom)+'%'
   dirty=true
 }
 for(const b of ui.querySelectorAll<HTMLButtonElement>('[data-lens]')){
   b.onclick=()=>magnify(b.dataset.lens==='fit'?0:b.dataset.lens==='in'?.08:-.08)
 }
 ui.onwheel=e=>{
   if(e.ctrlKey||e.metaKey||when||!e.deltaY)return
   e.preventDefault()
   magnify(-Math.sign(e.deltaY)*Math.min(.1,Math.abs(e.deltaY)*(e.deltaMode?.027:.0008)))
 }
 const lights=ui.querySelector('[data-lights]') as HTMLButtonElement
 function headlights(){
   if(when)return
   car.toggle()
   lights.setAttribute('aria-pressed',String(car.telemetry().lit))
   dirty=true
 }
 lights.onclick=headlights
 const events=new AbortController(),opts={signal:events.signal}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)listening(false)},opts)
 window.addEventListener('pagehide',()=>listening(false),opts)
 let roadReady=false,progress=0
 function showProgress(){
   if(!leaving||roadReady)return
   start.textContent=progress<.35?'Preparing Valdora':'Preparing lights'
   start.dataset.waiting=''
   start.style.setProperty('--progress',Math.round(100*progress)+'%')
 }
 window.addEventListener('pit:progress',e=>{
   progress=Math.max(progress,(e as CustomEvent<number>).detail)
   showProgress()
 },opts)
 function fire(){
   if(leaving||changing)return
   leaving=true
   clearTimeout(preload)
   listening(false)
   listen.disabled=start.disabled=true
   for(const b of [...picks,...change])b.disabled=true
   if(!roadReady){showProgress();return}
   igniteCar()
 }
 function igniteCar(){
   when=performance.now()
   angle=Math.atan2(Math.sin(angle),Math.cos(angle))
   start.disabled=back.disabled=true
   delete start.dataset.waiting
   start.textContent='Starting…'
   ui.classList.add('fired')
   ignite(0);if(!car.telemetry().lit)car.toggle()
 }
 back.onclick=()=>requestMenu()
 start.onclick=fire
 window.addEventListener('keydown',e=>{
   if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||when)return
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();void swap(e.code==='ArrowLeft'?-1:1)}
   if(e.code==='KeyE'){e.preventDefault();fire()}
   if(e.code==='KeyH')headlights()
   if(e.code==='KeyT'){e.preventDefault();listen.click()}
   if(e.code==='Equal'||e.code==='NumpadAdd')magnify(.08)
   if(e.code==='Minus'||e.code==='NumpadSubtract')magnify(-.08)
   if(e.code==='Digit0'||e.code==='Numpad0')magnify(0)
   if(e.code==='Escape')requestMenu()
 },opts)
 ui.onpointerdown=e=>{
   if(when||(e.target as HTMLElement).closest('button,a'))return
   if((e.target as HTMLElement).closest('[data-selector]'))slide=e.clientX
   else drag=e.clientX
   ui.setPointerCapture(e.pointerId)
 }
 ui.onpointermove=e=>{
   if(drag===undefined||when)return
   angle-=(e.clientX-drag)*.009;drag=e.clientX;dirty=true
 }
 ui.onpointerup=e=>{
   if(slide!==undefined&&Math.abs(slide-e.clientX)>34)void swap(slide>e.clientX?1:-1)
 }
 ui.onlostpointercapture=()=>{drag=slide=undefined}
 window.addEventListener('resize',()=>{dirty=true},opts)
 let failed=false
 await new Promise<void>((done,reject)=>{
   function draw(){
     if(failed)return
     const t=when?(performance.now()-when)/1000:0
     if(preview!==undefined){
       const elapsed=(performance.now()-preview)/1000
       if(elapsed>=5.5)listening(false)
       else sample(elapsed)
     }
     if(when)ignite(Math.min(t,1.5))
     if(t>=1.5){done();return}
     requestAnimationFrame(draw)
     const now=performance.now()
     if(!dirty&&!when&&(leaving||limited||document.hidden||now-lastFrame<(roadReady?46:95)))return
     const delta=Math.min(48,now-lastFrame)
     lastFrame=now
     const orbit=dirty||!!when
     zoom=limited?targetZoom:T.MathUtils.damp(zoom,targetZoom,15,delta*.001)
     dirty=Math.abs(targetZoom-zoom)>.001
     if(!dirty)zoom=targetZoom
     const lit=car.telemetry().lit
     const phase=limited?0:(now-opened)*.00073
     studio.update(4.8*Math.sin(phase))
     for(const beam of beams)beam.intensity=lit?54:0
     floor.uniforms.lamps.value=lit?1:0
     const f=limited?0:T.MathUtils.smootherstep(t,0,1.5)
     const a=angle+((angle<0?-1:1)*Math.PI-angle)*f
     camera.aspect=innerWidth/innerHeight
     const r=6.25-f*.4
     camera.zoom=fit*Math.min(1.14,camera.aspect*.686)*.94*T.MathUtils.lerp(zoom,1,f)
     camera.updateProjectionMatrix()
     const quality=Math.min(1.45,Math.sqrt(2100000/(innerWidth*innerHeight)))
     if(quality!==renderer.getPixelRatio()||renderer.domElement.width!==Math.floor(innerWidth*quality)||renderer.domElement.height!==Math.floor(innerHeight*quality))
       renderer.setDrawingBufferSize(innerWidth,innerHeight,quality)
     renderer.getDrawingBufferSize(buffer)
     beauty.setSize(buffer.x,buffer.y)
     const h=1.22+.65*f
     function pose(sign:number){
       camera.position.set(Math.sin(a)*r,sign*h,Math.cos(a)*r)
       camera.lookAt(0,.55*sign,0)
     }
     if(orbit||now-lastReflection>=230){
       deck.visible=false
       pose(-1);renderer.setRenderTarget(mirror);renderer.render(bay,camera)
       lastReflection=now
     }
     deck.visible=true
     pose(1);renderer.setRenderTarget(beauty);renderer.render(bay,camera)
     renderer.setRenderTarget(null);polish.render(renderer)
   }
   const target=renderer.getRenderTarget()
   renderer.setRenderTarget(beauty)
   const ready=renderer.compileAsync(bay,camera)
   renderer.setRenderTarget(target)
   ready.then(()=>{
     draw()
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       garageReady()
       anticipate()
       window.setTimeout(()=>{
         loadRoad().then(()=>{
           roadReady=true
           dirty=true
           if(leaving)igniteCar()
         },reject)
       },180)
     }))
   }).catch(reject)
 }).catch(error=>{
   failed=leaving=true
   events.abort()
   clearTimeout(preload)
   throw error
 })
 events.abort()
 bay.remove(root)
 // A slow speculative fetch should never hold up a launch. Any late rig
 // disposes itself and the road continues on the original decoder.
 if(workers){
   workers=false
   void Promise.allSettled(pending.values()).then(()=>MeshoptDecoder.useWorkers(0))
 }
 for(const item of slots.values()){
   if(item.rig===car)item.finish.dispose()
   else discard(item)
 }
 if(first!==car){
   car.root.children[1].visible=true
   releaseRig(driver.root)
   fitRig(driver,car)
 }
 slots.clear()
 beauty.dispose();polish.dispose();grade.dispose()
 renderer.toneMapping=tone;renderer.toneMappingExposure=exposure;renderer.setPixelRatio(ratio)
 kit.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose()}})
 mirror.dispose();env.dispose();pmrem.dispose()
 ui.classList.add('away')
 setTimeout(()=>ui.remove(),470)
}
