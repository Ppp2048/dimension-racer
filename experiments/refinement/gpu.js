import * as T from 'three/webgpu'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const d=location.hash.slice(1)||'living-wilds'
if(!/^[a-z-]+$/.test(d))throw Error('Expected environment name')
const r=new T.WebGPURenderer({antialias:true})
await r.init()
const ktx=new KTX2Loader().setTranscoderPath('/node_modules/three/examples/jsm/libs/basis/').setWorkerLimit(2).detectSupport(r)
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx).loadAsync('./'+d+'/v2/Web.glb')
document.body.append(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.2,3200),orbit=new OrbitControls(cam,r.domElement)
const sun=new T.DirectionalLight(0xffdfb5,3.4)
sun.position.set(-180,240,120)
const color=({'celestial-divide':0x353058,'unfinished-world':0xfff4d9,'glitched-reality':0x443557,'lost-ages':0xffdfba})[d]||0xb1d7dc
scene.background=new T.Color(color)
scene.fog=new T.FogExp2(color,.0011)
scene.add(g.scene,sun,new T.HemisphereLight(0xf9faff,0xe0cbbb,1.52))
const small=/lost|glitched/.test(d)
cam.position.set(...(small?[38,112,208]:[82,220,505]))
orbit.target.set(0,16,0);orbit.update()
const mixer=new T.AnimationMixer(g.scene)
for(const a of g.animations)mixer.clipAction(a).play()
function resize(){r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.onresize=resize;resize()
let t=0,n=0
r.setAnimationLoop(ms=>{
 mixer.update(Math.min(.05,(ms-t)/1000));t=ms;r.render(scene,cam)
 if(++n===12)document.querySelector('aside').textContent=d+' / '+(r.backend.isWebGPUBackend?'WebGPU':'WebGL2')+' / GLB only'
})
