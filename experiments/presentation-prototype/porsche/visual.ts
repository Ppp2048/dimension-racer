import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import type {Vehicle} from '../../jolt-vehicle-integration/vehicle.ts';

const labels=['RR','RL','FR','FL'] as const; // same order as mounts in vehicle.ts
const ride=.738;
export async function porsche(){
  const url=new URL('./911.glb',import.meta.url);
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url.href);
  const root=new T.Group(),model=gltf.scene;
  root.add(model);
  function node(name:string){
    const o=model.getObjectByName(name);
    if(!o)throw Error('Missing Porsche pivot '+name);
    return o;
  }
  const wheels=labels.map(label=>{
    const axle=node('Axle'+label),roll=node('Roll'+label);
    if(roll.parent!==axle)throw Error('Invalid roll pivot');
    return {axle,roll,radius:axle.position.y};
  });
  const head:T.MeshStandardMaterial[]=[],tail:T.MeshStandardMaterial[]=[];
  let triangles=0;
  model.traverse(obj=>{
    if(!(obj instanceof T.Mesh))return;
    triangles+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3;
    const material=obj.material;
    if(!(material instanceof T.MeshStandardMaterial))return;
    if(/DRL|Optical projector/.test(material.name))head.push(material);
    if(/Neon optical bar|Ruby lens|Red reflective lens|Parking optic/.test(material.name))tail.push(material);
    if(material.transparent)material.depthWrite=false;
    if(material.map)material.map.anisotropy=4;
  });
  // One inexpensive beam per side, aimed slightly down across the shared road mesh.
  const beams=[-.61,.61].map(x=>{
    const lamp=new T.SpotLight(0xe6f4ff,78,22,.39,.65,1.5);
    lamp.position.set(x,.595,2.14);lamp.target.position.set(x*1.95,0,9.2);
    model.add(lamp,lamp.target);return lamp;
  });
  let lit=true,brake=false;
  function lamps(on:boolean,braking:boolean){
    lit=on;brake=braking;
    for(const lamp of head){
      lamp.emissive.setHex(0xe5f3ff);lamp.emissiveIntensity=lit?2.3:0;
    }
    for(const lamp of tail){
      const bar=lamp.name.includes('Neon');
      lamp.emissive.setHex(0xff0412);
      lamp.emissiveIntensity=braking?(bar?3.2:1.35):on?(bar?.96:.028):.005;
    }
    for(const beam of beams)beam.visible=on;
  }
  lamps(true,false);
  function parked(){
    model.position.y=0;
    wheels.forEach(({axle,radius})=>{axle.position.y=radius;axle.rotation.y=0});
    if(brake)lamps(lit,false);
  }
  function update(a:Vehicle,seconds:number){
    root.position.copy(a.pose.p);root.quaternion.copy(a.pose.q);
    model.position.y=-ride;
    for(const [i,w] of wheels.entries()){
      w.axle.position.y=w.radius+ride-a.wheels[i];
      w.axle.rotation.y=i>=2?a.steer:0;
      w.roll.rotation.x=(w.roll.rotation.x+a.speed*seconds/w.radius)%(2*Math.PI);
    }
    if(brake!==a.braking)lamps(lit,a.braking);
  }
  const telemetry=()=>({triangles,lit,brake,head:head.length,tail:tail.length,
    axle:wheels.map(w=>w.axle.position.y),steer:wheels.map(w=>w.axle.rotation.y),spin:wheels.map(w=>w.roll.rotation.x)});
  return {root,parked,update,telemetry,toggle:()=>lamps(!lit,brake)};
}
