import {reflecting} from './reflection.js'
import {vehicleRig} from '../series/renderer.js'
import {asset} from './assets.js'
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function gradient(stops) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [radius, alpha] of stops) fade.addColorStop(radius, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return new THREE.CanvasTexture(canvas);
}

/** Metre-scale, facing -Z, tyre contact plane y=0. Inputs: m/s, right-positive steer, brake, seconds. */
export async function loadCar(model) {
  const custom=!['porsche','gt','car'].includes(model);
  const gt=model==='gt', porsche=model==='porsche';
  const { scene: root } = await new GLTFLoader().loadAsync(asset(model+'.glb'));
  const wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map(name => root.getObjectByName(name));
  const rig=vehicleRig(root,model,'celestial',loadCar)
  contactShadow(root,wheels)
  const halo = new THREE.SpriteMaterial({
    map: gradient([[0,.77], [.23,.32], [.54,.095], [1,0]]),
    blending: THREE.AdditiveBlending, color: 0xff1709, transparent: true, depthWrite: false,
  });
  for (const side of custom?[]:[-1, 1]) {
    for (let i = 0; i < (gt?2:4); i++) {
      const glow = new THREE.Sprite(halo);
      glow.scale.set(.64, .29, 1);
      glow.position.set(side * (gt?.491+i*.229:.29 + i * .17), gt?.676:.689 + i * .009, gt?2.34:2.307);
      if(porsche){
        const x=.08+i*.181;
        glow.position.set(side*x,.78,2.224-.44*x*x);
        glow.scale.set(.46,.175,1)
      }
      root.add(glow);
    }
  }

  // A thin continuous light guide follows the curved 911 rear lens.
  // Keep the original brake lamps in normal gameplay.
  let guide
  if(porsche){
    const profile=[2.224,2.221,2.213,2.197,2.173,2.14,2.08,1.99,1.844]
    const path=new THREE.CatmullRomCurve3(Array.from({length:17},(_,i)=>{
      const x=(i-8)*.1
      return new THREE.Vector3(x,.775-.034*x*x,profile[Math.abs(i-8)])
    }))
    guide=new THREE.Mesh(new THREE.TubeGeometry(path,48,.0045,5),
      new THREE.MeshBasicMaterial({color:new THREE.Color(1.8,.004,.022),transparent:true}))
    root.add(guide)
  }

  function update(speed, steer, braking, dt, storm=0) {
    if(guide){
      guide.visible=storm>0
      guide.material.opacity=storm
    }
    rig.update(speed,steer,braking,dt)
    halo.opacity = braking ? .92 : .31;

  }
  update(0, 0, false, 0);
  return { sit:rig.sit, damage:rig.damage, root, update };
}

// A small local reflection probe adds the moving skyline, gate lights and
// the gate to the glass and clear coat. The broad lighting comes from PMREM.
// Updating by distance avoids doing six extra passes when the car is parked.
export function bodyReflections(renderer,scene,fleet){
  const mobile=matchMedia('(pointer:coarse)').matches
  // Two views take turns. One is on the paint while the other is drawn, a
  // side per frame, so that no single frame carries all six.
  const make=()=>new THREE.WebGLCubeRenderTarget(mobile?64:128,{
    generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
  })
  let target=make(),next=make()
  const camera=new THREE.CubeCamera(.35,96,target)
  const local={value:target.texture}
  const decorated=new Set(),probes=new Set()
  function decorate(car){
    if(car.probe){car.probe.value=target.texture;probes.add(car.probe)}
    car.root.traverse(mesh=>{
      if(!mesh.isMesh)return
      const mat=mesh.material
      const glass=mat.name==='Glass'||mat.name==='Obsidian glass'
      if(!glass&&mat.name!=='Pearl')return
      if(decorated.has(mat))return
      decorated.add(mat)
      mat.customProgramCacheKey=()=>glass?'glazing':'clearcoat'
      mat.onBeforeCompile=shader=>{
        shader.uniforms.localView=local
        shader.fragmentShader='uniform samplerCube localView;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float grazing=1.-saturate(dot(normalize(vViewPosition),normal));
          vec3 scenery=textureLod(localView,ray,${glass?'0.25':'1.3'}).rgb;
          outgoingLight+=scenery*(.12+pow(grazing,2.)) * ${glass?'1.12':'.44'};
          #include <opaque_fragment>`)
      }
    })
  }
  fleet.forEach(decorate)
  let previous=-999,side=0,active,face=6
  function shoot(renderer,car,job){
    // Dim the brake glow, but leave the light itself in the scene. A change in
    // the number of lights makes every material in the world start over.
    const parts=car.root.children.filter(o=>o.visible&&!o.isLight),lights=car.root.children.filter(o=>o.isLight)
    const power=lights.map(o=>o.intensity)
    for(const o of parts)o.visible=false
    for(const o of lights)o.intensity=0
    const auto=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    try{reflecting(scene,false,job)}
    finally{
      for(const o of parts)o.visible=true
      lights.forEach((o,i)=>o.intensity=power[i])
      renderer.shadowMap.autoUpdate=auto
    }
  }
  function turn(){
    ;[target,next]=[next,target]
    local.value=target.texture
    for(const probe of probes)probe.value=target.texture
  }
  function polish(car,s,x){
    const threshold=mobile?32:9
    if(face<6&&active===car&&Math.abs(previous-s)<60){
      const was=renderer.getRenderTarget()
      shoot(renderer,car,()=>{
        next.texture.generateMipmaps=face===5
        renderer.setRenderTarget(next,face)
        renderer.render(scene,camera.children[face])
      })
      renderer.setRenderTarget(was)
      if(++face===6)turn()
      return
    }
    if(Math.abs(previous-s)<threshold&&Math.abs(side-x)<1.8&&active===car)return
    // A new car, a restart or a first view needs all of it at once.
    const fresh=active!==car||Math.abs(previous-s)>60
    previous=s;side=x;active=car
    camera.position.copy(car.root.position)
    camera.position.y+=car.probe?1.224:1.08
    camera.updateMatrixWorld()
    face=fresh?6:0
    if(!fresh)return polish(car,s,x)
    camera.renderTarget=next
    shoot(renderer,car,()=>camera.update(renderer,scene))
    turn()
  }
  polish.decorate=decorate
  // Forget the last view, so the next drawing refreshes it.
  polish.again=()=>{previous=-999}
  return polish
}

export function contactShadow(root,wheels){
  const contactMap = gradient([[0,1], [.58,.93], [.79,.5], [1,0]]);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x070912, map: contactMap, transparent: true, opacity: .89, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.15, 6.55), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .018;
  root.add(shadow);
  for (const wheel of wheels) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(.62, .91), shadowMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.copy(wheel.position).y = .021;
    root.add(patch);
  }
}
