import {vehicleRig} from './series/renderer.js'
import {cabinsAt} from './series/cabin/index.js'
const asset=name=>import.meta.env.BASE_URL+'grove/drive/'+name
cabinsAt(asset('cabins/'))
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
  const truck=model==='rift',custom=!['porsche','gt','car'].includes(model);
  const gt=model==='gt', porsche=model==='porsche';
  const { scene: root } = await new GLTFLoader().loadAsync(asset(model+'.glb'));
  const wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map(name => {const wheel=root.getObjectByName(name);if(!wheel)throw Error('Missing '+name);return wheel});
  const radii=wheels.map(w=>w.position.y);
  const rig=vehicleRig(root,model,'wilds',loadCar)
  const contactMap = gradient([[0,1], [.58,.93], [.79,.5], [1,0]]);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x070912, map: contactMap, transparent: true, opacity: .89, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(truck?4.65:3.15, truck?7.1:6.55), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .018;
  root.add(shadow);
  for (const wheel of wheels) {
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(truck?1.29:.62, truck?1.66:.91), shadowMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.copy(wheel.position).y = .021;
    root.add(patch);
  }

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


  function update(speed, steer, braking, dt) {
    rig.update(speed,steer,braking,dt)
    halo.opacity = braking ? .92 : .31;

  }
  update(0, 0, false, 0);
  return { sit:rig.sit, damage:rig.damage, root, update, wheels, setTravel(metres){rig.setTravel(metres)} };
}
