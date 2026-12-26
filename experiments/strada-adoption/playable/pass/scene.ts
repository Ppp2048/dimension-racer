// Isolated variant of presentation-prototype/scene.ts. Only the driving scene and cameras diverge.
import * as T from 'three';
import { v,type Course } from '../../../jolt-vehicle-integration/track';
import {Cameras} from './camera'
import {landscape} from './landscape'
import type {Pass} from './route'
import { wrap,type Drive } from '../../../jolt-vehicle-integration/drive';
import {porsche} from '../../../presentation-prototype/porsche/visual';
import { buildCar,models } from '../../../presentation-prototype/motor';
import { atmosphere,grain,reflection,roadScene,theme } from '../../../presentation-prototype/world';

function gate(radius:number,color:number){
  const group=new T.Group();
  const shell=new T.MeshStandardMaterial({color:0x242935,metalness:.78,roughness:.27});
  const luminous=new T.MeshBasicMaterial({color,fog:false});
  function arc(r:number,width:number,start:number,span:number,material:T.Material){
    const ring=new T.Mesh(new T.TorusGeometry(radius*r,radius*width,6,Math.ceil(span*26),span),material);
    ring.rotation.z=start;group.add(ring);
  }
  arc(1,.044,0,Math.PI*2,shell);
  arc(.949,.009,0,Math.PI*2,luminous);
  for(let j=0;j<12;j++){
    arc(1.066,.021,j*Math.PI/6,.445,shell);
    arc(1.098,.005,j*Math.PI/6,.334,luminous);
    arc(.883,.002,j*Math.PI/6,.46,luminous);
    for(let k=0;k<3;k++)arc(1.13,.018,j*Math.PI/6+k*.024,.009,luminous);
  }
  return group;
}

function stage(scene:T.Scene,noise:T.Texture){
  const runway=new T.Mesh(new T.PlaneGeometry(160,165),new T.ShaderMaterial({
    uniforms:{grain:{value:noise}},
    vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 p;uniform sampler2D grain;
    void main(){
      vec2 uv=p.xz;
      float grit=texture2D(grain,uv*.27).r;
      float noise=texture2D(grain,uv*.029).r*.38+texture2D(grain,uv*.007).r*.48+grit*.14;
      vec3 v=normalize(p-cameraPosition);
      float streak=pow(max(dot(normalize(v.xz),normalize(vec2(.44,.9))),0.),25.);
      float shine=smoothstep(.34,.67,noise)*(.22+.78*grit);
      vec3 c=vec3(.046,.068,.092)*(.45+noise+grit*.43);
      c+=vec3(.92,.44,.16)*shine*streak*pow(1.+v.y,4.);
      float lane=abs(abs(p.x)-3.25);
      if(lane<.08||abs(p.x+2.12)<.04&&fract(p.z*.18)<.6)c+=vec3(.46,.31,.129)*noise;
      if(abs(fract(p.x*.22)-.5)<.002||abs(fract(p.z*.22)-.5)<.002)c*=.47;
      c+=vec3(.36,.018,.003)*exp(-abs(p.z+2.16)*2.-abs(p.x)*1.86)*shine;
      c=mix(c,vec3(.71,.45,.28),smoothstep(12.,68.,length(p.xz)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }));
  runway.rotation.x=-Math.PI/2;
  scene.add(runway);
  const ring=gate(9.4,0xffe6a7);
  ring.position.set(22,2.55,24);ring.rotation.y=.54;scene.add(ring);
  for(const x of [-7.5,7.5]){
    const rail=new T.Mesh(new T.BoxGeometry(.24,.4,92),new T.MeshLambertMaterial({color:0x202b36}));
    rail.position.set(x,.24,19);scene.add(rail);
    const mat=new T.MeshBasicMaterial({color:0xffaf48});
    const panels=new T.InstancedMesh(new T.BoxGeometry(.25,.045,1.6),mat,31);
    for(let i=0;i<31;i++)panels.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.41,i*3-26));
    scene.add(panels);
  }
}

export function graphics(canvas:HTMLCanvasElement,native=false){
  const cameras=new Cameras()
  const glass:T.Mesh[]=[]
  let alpine:ReturnType<typeof landscape>|undefined
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable';
  const menu=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.06,700);
  const grainMap=grain(),reflectionMap=reflection();
  menu.environment=reflectionMap;
  const sky=atmosphere(menu,grainMap,'living-wilds');
  stage(menu,grainMap);
  const cars=models.slice(0,-1).map((_,i)=>buildCar(i));
  let detailed:Awaited<ReturnType<typeof porsche>>|undefined;
  const current=()=>cars[model]??detailed??cars[0];
  async function prepare(){
    try{
      detailed=await porsche();
      detailed.root.traverse(o=>{
        if(o instanceof T.Mesh&&o.material.name==='Thermal glazing')glass.push(o)
      })
      return true;
    }catch(error){
      console.warn('Porsche unavailable, continuing with the coupe.',error);
      return false;
    }
  }
  const shade=new T.Mesh(new T.PlaneGeometry(4.2,6.1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 st;void main(){vec2 p=abs(st-.5)*vec2(3.78,2.77);
      gl_FragColor=vec4(.003,.005,.011,.94*(1.-smoothstep(.54,1.37,length(pow(p,vec2(2.))))));}`
  }));
  let track=new T.Scene(),weather=sky;
  const arrows=new T.Group();
  const paint=new T.MeshBasicMaterial({color:0xd0ff39});
  for(const sign of [-1,1])for(const z of [0,1.45,2.9]){
    const wing=new T.Mesh(new T.BoxGeometry(1.9,.025,.5),paint);
    wing.position.set(.8*sign,0,z);wing.rotation.y=sign*.54;arrows.add(wing);
  }
  let model=0,time=0,angle=-.9,camYaw=0,tilt=0,hood=0,zoom=0;
  function select(i:number){
    current().root.removeFromParent();
    model=i;
  }
  function load(c:Course,portal:string,pass?:Pass){
    alpine?.dispose();alpine=undefined
    renderer.shadowMap.enabled=!!pass
    renderer.shadowMap.type=T.PCFShadowMap
    camera.far=pass?4200:700
    for(const o of glass)o.visible=true
    shade.removeFromParent();arrows.removeFromParent();current().root.removeFromParent();
    track.traverse(obj=>{
      if(obj instanceof T.Mesh||obj instanceof T.Points){obj.geometry.dispose();obj.material.dispose()}
    });
    track=new T.Scene();track.environment=reflectionMap;
    if(pass){alpine=landscape(track,pass,grainMap);return}
    weather=atmosphere(track,grainMap,c.dimension,c);
    roadScene(track,c);
    const at=c.exits(portal)[0],dir=at.at(2).sub(at.at(0));
    const target=gate(6.1,new T.Color(theme(c.dimension).accent).getHex());
    target.position.copy(at.at(0));target.rotation.y=Math.atan2(dir.x,dir.z);track.add(target,arrows);
  }
  function resize(){
    renderer.setPixelRatio(native?1:Math.min(1,Math.sqrt(1280*720/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
  }
  window.addEventListener('resize',resize);resize();
  function show(scene:T.Scene){
    const car=current();
    if(car.root.parent!==scene)scene.add(car.root,shade);
    return car;
  }
  function home(seconds:number,garage:boolean,particles:boolean,level:number,orbit:number){
    for(const o of glass)o.visible=true
    const car=show(menu);
    time+=seconds;
    if(car===detailed)detailed.parked();
    car.root.position.set(0,car===detailed?0:.60,0);car.root.rotation.set(0,0,0);
    shade.position.set(0,.01,0);shade.rotation.set(-Math.PI/2,0,0);
    const portrait=innerWidth<760;
    const desired=garage?orbit:-.94+Math.sin(time*.15)*.045;
    angle+=wrap(desired-angle)*(1-Math.exp(-seconds*5));
    const distance=(car===detailed?1.085:1)*(portrait?Math.max(9.8,4.64/camera.aspect):Math.max(6.4,10.85/camera.aspect,3200/innerWidth*2.2));
    camera.position.set(Math.sin(angle)*distance,1.28+.09*Math.cos(time*.18),-Math.cos(angle)*distance);
    camera.lookAt(0,.57,0);
    camera.fov=portrait?56:41;
    camera.setViewOffset(innerWidth,innerHeight,-innerWidth*(portrait?0:.191),
      -innerHeight*(portrait?(garage?-.04:-.165):.115),innerWidth,innerHeight);
    camera.updateProjectionMatrix();
    sky(camera.position,seconds,particles,level);
    renderer.render(menu,camera);
  }
  function drive(d:Drive,seconds:number,particles:boolean,level:number,snap:boolean,draw=true){
    const car=show(track),a=d.car,p=a.pose.p
    const view=cameras.position(camera,d,seconds,snap)
    car.root.position.copy(p);car.root.position.y-=.128;car.root.quaternion.copy(a.pose.q)
    car.update(a,seconds)
    car.root.visible=view.visible&&(!view.interior||car===detailed)
    for(const o of glass)o.visible=!view.interior
    const slope=v(0,0,1).applyQuaternion(a.pose.q).y+(a.wheels[0]+a.wheels[1]-a.wheels[2]-a.wheels[3])/5.32
    shade.position.copy(p);shade.position.y-=a.wheels.reduce((sum,h)=>sum+h,0)/4-.047
    shade.rotation.set(-Math.PI/2-slope,a.yaw,0,'YXZ')
    if(alpine)alpine.update(camera,p,d)
    else{
      const from=d.next.at(6),to=d.next.at(9)
      arrows.position.copy(from);arrows.position.y+=.105
      arrows.rotation.y=Math.atan2(to.x-from.x,to.z-from.z)
      weather(camera.position,seconds,particles,level)
    }
    if(draw)renderer.render(track,camera)
    car.root.visible=true
  }
  const inspect=()=>({index:cameras.index,angle:cameras.look.angle,rear:cameras.look.rear,
    eye:camera.position.toArray(),dir:camera.getWorldDirection(v()).toArray(),fov:camera.fov,
    glass:glass.some(o=>o.visible),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})
  return {camera,cameras,inspect,load,home,drive,select,gpu,prepare,lights:()=>detailed?.toggle(),
    rig:()=>detailed&&current()===detailed?detailed.telemetry():null};
}
