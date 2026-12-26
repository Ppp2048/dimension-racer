import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import { mounts,radius,type Vehicle } from './vehicle.ts';

// Low-poly coupe. Coordinates are local to the simulated rigid body.
export function coupe(){
  const root=new T.Group();
  const paint=new T.MeshStandardMaterial({color:0xff4014,roughness:.28,metalness:.12});
  const trim=new T.MeshStandardMaterial({color:0x151a26});
  const glass=new T.MeshStandardMaterial({color:0x233449,roughness:.43});
  const alloy=new T.MeshStandardMaterial({color:0xb3c6cf,metalness:.38});
  const light=new T.MeshBasicMaterial({color:0xff2418});
  const hot=new T.MeshBasicMaterial({color:0xffb5a3});
  const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,parent=root)=>{
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);
    o.position.set(x,y,z);parent.add(o);return o;
  };
  function panels(rows:number[][],material:T.Material){
    const pts:number[]=[],ids:number[]=[];
    for(const [z,y,x,h] of rows){
      const j=pts.length/3;
      pts.push(-x,y,z,-x*.83,y+h,z,x*.83,y+h,z,x,y,z);
      if(j)for(let k=j;k<j+3;k++)ids.push(k-4,k,k+1,k-4,k+1,k-3);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setIndex(ids);g.computeVertexNormals();
    material.side=T.DoubleSide;
    root.add(new T.Mesh(g,material));
  }
  panels([[-1.99,.09,.91,.11],[-1.41,.16,.98,.13],[-.5,.16,.9,.1],
    [1.22,.145,.97,.09],[1.98,.03,.84,.14]],paint);
  panels([[-1.35,.235,.78,0],[-.46,.255,.765,.36],[.29,.245,.73,.35],[1.14,.2,.79,0]],glass);
  box(paint,0,.61,-.085,1.23,.049,.81).rotation.x=.023;
  box(trim,0,.643,-.085,.38,.018,.82);
  box(paint,0,-.015,0,1.78,.37,3.95);
  box(trim,0,-.211,0,1.86,.11,4.02);
  box(trim,0,.037,-1.991,1.77,.155,.067);
  box(trim,0,-.165,-1.996,1.34,.136,.06);
  box(alloy,0,-.10,-2.037,.32,.103,.018);
  box(trim,0,.43,-1.83,1.96,.055,.27).rotation.x=.09;
  for(let i=-2;i<=2;i++)box(trim,i*.127,-.22,-2.01,.025,.14,.14);
  for(const s of [-1,1]){
    box(paint,s*.69,.42,-.86,.105,.052,1.17).rotation.x=-.40;
    box(paint,s*.61,.43,.72,.07,.07,1.01).rotation.x=.43;
    box(trim,s*.905,.28,.42,.21,.085,.12);
    box(paint,s*.94,.31,.42,.19,.071,.13);
    box(trim,s*.895,-.04,0,.06,.20,1.49);
    box(paint,s*.894,.045,-.04,.08,.21,1.67).rotation.x=-.04;
    box(trim,s*.63,.32,-1.82,.055,.24,.12).rotation.x=.32;
    box(paint,s*.97,.438,-1.83,.035,.144,.32);
    box(light,s*.577,.045,-2.032,.59,.086,.022);
    box(hot,s*.577,.055,-2.045,.56,.026,.012);
    box(light,s*.844,.006,-2.034,.059,.085,.026);
    box(alloy,s*.572,-.174,-2.044,.18,.08,.056);
    box(trim,s*.572,-.174,-2.079,.14,.054,.026);
    box(alloy,s*.61,.045,1.99,.48,.07,.025);
  }
  // Batch rigid panels by material. Keep the steering/suspension pivots separate.
  const groups=new Map<T.Material,T.BufferGeometry[]>();
  for(const obj of root.children){
    if(!(obj instanceof T.Mesh))continue;
    obj.updateMatrix();
    const geo=obj.geometry as T.BufferGeometry;
    geo.deleteAttribute('uv');
    geo.applyMatrix4(obj.matrix);
    if(!groups.has(obj.material))groups.set(obj.material,[]);
    groups.get(obj.material)!.push(geo);
  }
  root.clear();
  for(const [mat,geos] of groups)root.add(new T.Mesh(mergeGeometries(geos),mat));
  const wheels=mounts.map(m=>{
    const mount=new T.Group(),wheel=new T.Group();
    mount.position.copy(m);mount.add(wheel);root.add(mount);
    for(const [r,w,mat] of [[radius,.29,trim],[.227,.295,alloy],[.196,.31,trim]] as const){
      const mesh=new T.Mesh(new T.CylinderGeometry(r,r,w,20),mat);
      mesh.rotation.z=Math.PI/2;wheel.add(mesh);
    }
    for(let i=0;i<5;i++)box(alloy,.16*Math.sign(m.x),0,0,.025,.038,.411,wheel).rotation.x=i*Math.PI/5;
    return {mount,wheel,m};
  });
  root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true});
  return {root,update(car:Vehicle){
    root.position.copy(car.pose.p);root.quaternion.copy(car.pose.q);
    light.color.set(car.braking?0xff7474:0xff211d);
    for(const [i,{mount,m}] of wheels.entries()){
      mount.position.y=radius-car.wheels[i];
      mount.rotation.y=m.z>0?car.steer:0;
    }
  },roll:(s:number)=>wheels.forEach(w=>w.wheel.rotation.x+=s/radius)};
}
