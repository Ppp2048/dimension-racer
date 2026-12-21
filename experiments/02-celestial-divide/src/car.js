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
  const gt=model==='gt', porsche=model==='porsche';
  const { scene: root } = await new GLTFLoader().loadAsync(asset(model+'.glb'));
  const wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map(name => root.getObjectByName(name));
  let tail;
  root.traverse(obj => {
    if (!obj.isMesh) return;
    obj.castShadow = obj.receiveShadow = true;
    const mat = obj.material;
    if (mat.name === 'Tail') tail = mat;
    if (mat.name === 'Head') mat.emissiveIntensity = 2;
    if(mat.name==='Lens'){
      mat.transparent=true;
      mat.opacity=.21;
      mat.depthWrite=false;
    }
    if (mat.name === 'Pearl') {
      mat.envMapIntensity = 1.5;
    }
  });

  contactShadow(root,wheels)
  const halo = new THREE.SpriteMaterial({
    map: gradient([[0,.77], [.23,.32], [.54,.095], [1,0]]),
    blending: THREE.AdditiveBlending, color: 0xff1709, transparent: true, depthWrite: false,
  });
  for (const side of [-1, 1]) {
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
  let travel = 0;
  function update(speed, steer, braking, dt, storm=0) {
    if(guide){
      guide.visible=storm>0
      guide.material.opacity=storm
    }
    travel += speed*dt;
    wheels.forEach((wheel, i) => {
      const radius=porsche?(i<2?.339:.355):.351;
      wheel.rotation.set(-travel/radius % (Math.PI * 2), i < 2 ? -steer * .33 : 0, 0, 'YXZ');
    });
    halo.opacity = braking ? .92 : .31;
    tail.emissiveIntensity = braking ? 7 : (porsche?2.7:1.32);
  }
  update(0, 0, false, 0);
  return { root, update };
}

// A small local reflection probe adds the moving skyline, gate lights and
// the gate to the glass and clear coat. The broad lighting comes from PMREM.
// Updating by distance avoids doing six extra passes when the car is parked.
export function bodyReflections(renderer,scene,fleet){
  const mobile=matchMedia('(pointer:coarse)').matches
  const target=new THREE.WebGLCubeRenderTarget(mobile?64:128,{
    generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
  })
  const camera=new THREE.CubeCamera(.35,96,target)
  const local={value:target.texture}
  const decorated=new Set()
  for(const car of fleet){
    car.root.traverse(mesh=>{
      if(!mesh.isMesh)return
      const mat=mesh.material
      const glass=mat.name==='Glass'||mat.name==='Obsidian glass'
      const imported=mat.name==='Strada'
      if(!glass&&mat.name!=='Pearl'&&!imported)return
      if(decorated.has(mat))return
      decorated.add(mat)
      const surface=mat.onBeforeCompile
      mat.customProgramCacheKey=()=>imported?'strada-coat':glass?'glazing':'clearcoat'
      mat.onBeforeCompile=shader=>{
        if(imported)surface(shader)
        shader.uniforms.localView=local
        shader.fragmentShader='uniform samplerCube localView;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float grazing=1.-saturate(dot(normalize(vViewPosition),normal));
          vec3 scenery=textureLod(localView,ray,${glass?'0.25':'1.3'}).rgb;
          outgoingLight+=scenery*${imported?'(tag==0?.48:tag==1?.88:.015)*occlusion*':''}(.12+pow(grazing,2.)) * ${glass?'1.12':'.44'};
          #include <opaque_fragment>`)
      }
    })
  }
  let previous=-999,side=0,active
  return (car,s,x)=>{
    const threshold=mobile?32:9
    if(Math.abs(previous-s)<threshold&&Math.abs(side-x)<1.8&&active===car)return
    previous=s;side=x;active=car
    camera.position.copy(car.root.position)
    camera.position.y+=1.08
    car.root.visible=false
    const auto=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    try{camera.update(renderer,scene)}
    finally{car.root.visible=true;renderer.shadowMap.autoUpdate=auto}
  }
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
