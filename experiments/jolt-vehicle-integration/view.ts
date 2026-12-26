import * as T from 'three';
import { coupe } from './car.ts';
import { v, flat, nearest, type Course } from './track.ts';
import { wrap, type Drive } from './drive.ts';

// All static detail uses shared vertex-colour batches.
function scenery(scene:T.Scene,c:Course){
  const points:number[]=[],colors:number[]=[];
  let prev=-1;
  const color=new T.Color();
  function tri(a:T.Vector3,b:T.Vector3,d:T.Vector3,hex:number){
    if(prev!==hex){color.setHex(hex);prev=hex}
    points.push(a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z);
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
  }
  function quad(a:T.Vector3,b:T.Vector3,d:T.Vector3,e:T.Vector3,col:number){
    tri(a,b,d,col);tri(a,d,e,col);
  }
  function batch(lit=true,side:T.Side=T.DoubleSide){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mat=lit?new T.MeshLambertMaterial({vertexColors:true,side}):
      new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const mesh=new T.Mesh(g,mat);mesh.receiveShadow=lit;
    scene.add(mesh);
    points.length=colors.length=0;
    return mesh;
  }
  let seed=c.seed;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const center=c.hubs.at(-1)!.p;
  const palette={
    'living-wilds':[0x286359,0x488063,0x174452,0x345666],
    'lost-ages':[0xb56044,0xd69659,0x7e4841,0x935749],
    'celestial-divide':[0x716dc5,0xd2ae93,0x596595,0x716db3],
    'unfinished-world':[0x778390,0xc5bbb0,0x465169,0x6d778b],
    'glitched-reality':[0xc7448e,0x6151a0,0x3d3058,0x4c387d]
  }[c.dimension];
  function frustum(p:T.Vector3,r:number,h:number,top:number,hex:number,n=6){
    let last=p.clone().add(v(r)),cap=p.clone().add(v(top,h));
    for(let i=1;i<=n;i++){
      const theta=i*2*Math.PI/n,cos=Math.cos(theta),sin=Math.sin(theta);
      const next=p.clone().add(v(r*cos,0,r*sin)),above=p.clone().add(v(top*cos,h,top*sin));
      if(top)quad(last,cap,above,next,hex);else tri(last,cap,next,hex);
      if(top)tri(cap,p.clone().add(v(0,h)),above,hex);
      last=next;cap=above;
    }
  }
  for(let i=0;i<92;i++){
    const a=random()*Math.PI*2,r=235+random()*155;
    const p=v(center.x+r*Math.sin(a),-12,center.z+r*Math.cos(a));
    const h=38+random()*68,rad=40+random()*61;
    frustum(p,rad,h,3,palette[3],7);
    if(h>68)frustum(p.clone().add(v(0,h*.76)),rad*.24+3,h*.245,2,0xc3dde4,7);
  }
  for(let i=0;i<1350;i++){
    const p=v(center.x+random()*460-230,-.5,center.z+random()*360-180);
    const d=Math.min(...c.lanes.map(l=>nearest(l,p).d));
    if(d<9||c.hubs.some(n=>flat(n.p).distanceTo(flat(p))<15))continue;
    const h=8+random()*19;
    if(c.dimension==='glitched-reality'||c.dimension==='celestial-divide'){
      frustum(p,3,h*1.45,3,palette[i%3],4);
      frustum(p.add(v(0,h*1.45)),3,.55,3,0xffdd92,4);
    }else if(i%5===0){
      frustum(p,Math.min(d-6,12),h*.78,2.7,palette[3],6);
    }else{
      frustum(p,.55,h*.72,.22,0x463936,4);
      for(let j=0;j<3;j++)frustum(p.clone().add(v(0,h*(.26+j*.17))),h*(.18-j*.028),h*.48,0,palette[(j+i%2)%3],6);
    }
  }
  batch(true,T.FrontSide).renderOrder=2;
  const water=new T.Mesh(new T.PlaneGeometry(900,900),new T.MeshLambertMaterial({color:0x287180}));
  water.renderOrder=3;water.rotation.x=-Math.PI/2;water.position.set(center.x,-.15,center.z);scene.add(water);

  const pavement=new T.BufferGeometry();
  pavement.setAttribute('position',new T.Float32BufferAttribute(c.surface,3));
  pavement.computeVertexNormals();
  const road=new T.Mesh(pavement,new T.MeshLambertMaterial({color:0x323b49}));
  scene.add(road);road.renderOrder=-1;
  // Retaining panels and the same 1.05 m rail as the Jolt collision mesh.
  for(const [a,b] of c.boundary){
    quad(a,b,b.clone().add(v(0,1.05)),a.clone().add(v(0,1.05)),0x273349);
    quad(a,b,b.clone().add(v(0,-1.15)),a.clone().add(v(0,-1.15)),0x435162);
  }
  for(const l of c.lanes){
    for(let s=4;s<l.length;s+=19){
      const at=l.at(s);frustum(v(at.x,-1,at.z),1.1,at.y+.6,2.1,0x475361);
    }
  }
  batch();
  for(const [a,b] of c.boundary){
    const inward=v(b.z-a.z,0,a.x-b.x).normalize();
    const stripe=(low:number,high:number,hex:number)=>{
      const u=inward.clone().multiplyScalar(.018).add(v(0,low));
      const w=u.clone().add(v(0,high-low));
      quad(a.clone().add(u),b.clone().add(u),b.clone().add(w),a.clone().add(w),hex);
    };
    stripe(.87,1.06,0xdcf5ee);
    stripe(.19,.31,0x34d9c8);
    const on=(p:T.Vector3,d:number)=>p.clone().addScaledVector(inward,d).add(v(0,.032));
    quad(on(a,0),on(b,0),on(b,.42),on(a,.42),Math.floor((a.x+a.z)*.29)%2?0xe75c31:0xe7e2cb);
    quad(on(a,.53),on(b,.53),on(b,.64),on(a,.64),0xe8e3d2);
    if(random()<.045){
      const u=inward.multiplyScalar(.045);
      const side=v(b.x-a.x,0,b.z-a.z).normalize();
      const p=a.clone().add(u).add(v(0,1.04));
      const q=p.clone().addScaledVector(side,.32);
      quad(p,q,q.clone().add(v(0,.19)),p.clone().add(v(0,.19)),0xffb23c);
    }
  }
  for(const lane of c.lanes){
    for(let s=14;s<lane.length-14;s+=6){
      const a=lane.at(s),b=lane.at(s+2);
      const side=v(b.z-a.z,0,a.x-b.x).normalize();
      a.y+=.034;b.y+=.034;
      quad(a.clone().addScaledVector(side,-.065),a.clone().addScaledVector(side,.065),
        b.clone().addScaledVector(side,.065),b.clone().addScaledVector(side,-.065),0xd0d9dc);
    }
    const origin=lane.at(10);
    const dir=flat(lane.at(11).sub(lane.at(9))).normalize();
    const side=v(dir.z,0,-dir.x);
    const arrow=(x:number,z:number)=>origin.clone().addScaledVector(side,x).addScaledVector(dir,z).add(v(0,.055));
    for(const sign of [1,-1])for(const z of [-1.55,0])
      quad(arrow(0,z+1.2),arrow(sign*1.15,z+.2),arrow(sign*1.15,z-.32),arrow(0,z+.68),0x60f3db);
  }
  batch(false);
}

export function createView(canvas:HTMLCanvasElement,c:Course) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.12,590);
  scene.fog=new T.FogExp2(0xbad9e1,.0068);
  const sky=new T.Mesh(new T.SphereGeometry(510,38,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir; void main(){
      vec3 p=normalize(dir);
      float d=distance(p,normalize(vec3(.72,.28,-.59)));
      vec3 c=mix(vec3(1.,.86,.65),vec3(.18,.56,.84),smoothstep(-.06,.53,p.y));
      c+=vec3(1.,.75,.38)*(.12/(.12+d*2.8)+1.-smoothstep(.065,.068,d));
      gl_FragColor=vec4(c,1.);
    }`
  }));
  // Shade opaque pavement first and the sky last to cut full-screen overdraw.
  sky.renderOrder=4;
  scene.add(sky,new T.HemisphereLight(0xe8f6ff,0x8da4b0,1.58));
  const sun=new T.DirectionalLight(0xffecd1,1.89);
  sun.position.set(22,46,-26);
  scene.add(sun,sun.target);
  scenery(scene,c);
  const car=coupe();scene.add(car.root);
  // Optional visual replacement only. Keep the existing chassis, controller and camera.
  let detailed:Awaited<ReturnType<typeof import('../presentation-prototype/porsche/visual.ts').porsche>>|undefined;
  if(new URLSearchParams(location.search).get('car')!=='placeholder'){
    void import('../presentation-prototype/porsche/visual.ts').then(m=>m.porsche()).then(visual=>{
      detailed=visual;
      scene.add(visual.root);
      car.root.visible=false;
      window.addEventListener('keydown',event=>{
        if(event.code==='KeyL'&&!event.repeat)visual.toggle();
      });
    }).catch(error=>console.warn('Using placeholder coupe',error));
  }
  // Navigation paint floats above the collision surface, never a physical gate.
  const guide=new T.Group();
  const glow=new T.MeshBasicMaterial({color:0x43ffcf});
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
    const wing=new T.Mesh(new T.BoxGeometry(1.96,.024,.46),glow);
    wing.rotation.y=sign*.54;
    wing.position.set(.82*sign,0,i*1.28);
    guide.add(wing);
  }
  scene.add(guide);
  const shadow=new T.Mesh(new T.PlaneGeometry(2.16,4.35),
    new T.MeshBasicMaterial({color:0x060d1d,transparent:true,opacity:.52,depthWrite:false}));
  scene.add(shadow);
  function resize(){
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize',resize);
  const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable';
  let yaw=0,slope=0;
  return {gpu,camera,draw(d:Drive,seconds:number,snap=false){
    const a=d.car,p=a.pose.p;
    if(detailed)detailed.update(a,seconds);
    else {car.update(a);car.roll(a.speed*seconds)}
    const lane=d.next;
    const from=lane.at(6),to=lane.at(8);
    guide.position.copy(from);guide.position.y+=.1;
    guide.rotation.y=Math.atan2(to.x-from.x,to.z-from.z);
    guide.visible=d.options.length>1;
    yaw+=wrap(a.yaw-yaw)*(snap?1:1-Math.exp(-seconds*8));
    const f=v(Math.sin(yaw),0,Math.cos(yaw));
    const heights=a.wheels;
    const pitch=v(0,0,1).applyQuaternion(a.pose.q).y+(heights[0]+heights[1]-heights[2]-heights[3])/5.32;
    slope+=(pitch-slope)*(snap?1:1-Math.exp(-seconds*5));
    const gap=7.45+Math.min(1.15,Math.abs(a.speed)*.05);
    camera.position.copy(p).addScaledVector(f,-gap);
    camera.position.y+=3.04-gap*slope;
    camera.lookAt(p.clone().addScaledVector(f,6).add(v(0,.3+6*slope)));
    sky.position.copy(p);
    shadow.position.copy(p);
    shadow.position.y-=heights.reduce((s,h)=>s+h)/4-.055;
    shadow.rotation.set(-Math.PI/2-Math.asin(T.MathUtils.clamp(pitch,-.32,.32)),a.yaw,0,'YXZ');
    renderer.render(scene,camera);
  }};
}
