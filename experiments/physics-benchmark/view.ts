import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { surfaces, mounts, radius, barrierZ, chassis, v, type Trial } from './model.ts';

export function view(host:HTMLElement) {
  const renderer = new T.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
  host.append(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50,1,.12,420);
  const sky = new T.Mesh(new T.SphereGeometry(360,32,22), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 dir; void main(){
      vec3 p=normalize(dir);
      float d=distance(p,normalize(vec3(-.41,.22,1.)));
      vec3 c=mix(vec3(1.,.69,.49),vec3(.26,.46,.66),smoothstep(-.035,.45,p.y));
      c+=vec3(.9,.56,.24)*(.11/(.12+d*3.)+1.-smoothstep(.058,.061,d));
      gl_FragColor=vec4(c,1.);
    }`
  }));
  scene.add(sky);
  scene.fog = new T.FogExp2(0xffc29e,.008);
  const sun = new T.DirectionalLight(0xffe4c5,2.15);
  sun.position.set(-20,28,16);
  scene.add(new T.HemisphereLight(0xfff5ff,0x9995b5,1.7),sun);

  // Merge scenery into a single static vertex-colour draw.
  const pieces:T.BufferGeometry[] = [];
  const matte = new T.MeshLambertMaterial({vertexColors:true});
  function add(g:T.BufferGeometry,color:number,x:number,y:number,z:number,angle=0) {
    const b = g.index ? g.toNonIndexed() : g;
    b.rotateX(angle).translate(x,y,z);
    const c = new T.Color(color), values = new Float32Array(b.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3) c.toArray(values,i);
    b.setAttribute('color',new T.BufferAttribute(values,3));
    pieces.push(b);
  }
  function block(x:number,y:number,z:number,w:number,h:number,d:number,c:number,a=0) {
    add(new T.BoxGeometry(w,h,d),c,x,y,z,a);
  }
  let seed=2026;
  const random=()=> ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  block(0,-1.4,100,450,2,480,0xb58066);
  for(let i=0;i<145;i++){
    const x=(i%2?1:-1)*(34+random()*135), z=random()*350-45;
    const h=7+random()*.54*Math.abs(x);
    const g=new T.ConeGeometry(Math.min(Math.abs(x)-14,18+random()*50),h,6).toNonIndexed();
    g.rotateY(random()*6); g.computeVertexNormals();
    add(g,[0x77545a,0x955e53,0xbe7658,0x62485b][i%4],x,h/2-1,z);
  }
  for(const s of surfaces){
    block(0,s.y,s.z,18,1,s.hz*2,0x303641,s.angle);
    const length=s.end-s.start;
    const y=(z:number)=>s.y+.5*Math.cos(s.angle)+(z-s.z-.5*Math.sin(s.angle))*s.grade;
    for(const sign of [-1,1]){
      block(sign*7.8,y((s.start+s.end)/2)+.015,(s.start+s.end)/2,.16,.025,s.hz*2,0xf5e9d8,s.angle);
      for(let i=0;i<length;i+=2){
        const z=s.start+i+1;
        block(sign*8.54,y(z)+.015,z,.9,.035,2.01,i%4?0xe45832:0xf4e3c7,s.angle);
        if((z+29)%6===0) block(sign*3,y(z)+.02,z,.12,.02,2,0xdfd9cc,s.angle);
        if(i%4===0){
          block(sign*9.55,y(z)+.18,z,.14,1.1,.15,0x464854);
          block(sign*9.55,y(z)+.61,z,.32,.3,4.05,0x9399a3,s.angle);
          block(sign*9.55,y(z)+.82,z,.38,.13,.18,0xf39340);
        }
      }
    }
  }
  for(let i=0;i<18;i++){
    const z=i*10;
    for(const sign of [-1,1]){
      const y=surfaces.find(s=>s.end>=z)!.grade;
      const base=z<18||z>86?0:z<42?(z-18)*y:z<62?2.4:(z-86)*y;
      block(sign*10.8,base+2,z,.1,5,.1,0x273145);
      block(sign*10.8,base+3,z,.13,3,1,i%3?0xff683a:0x263245);
      block(sign*10.8,base+3.9,z,.16,.14,1.02,0xfff4dc);
    }
  }
  for(let i=0;i<18;i++) block(i-8.5,1.25,barrierZ+.5,1,2.5,1,i%2?0xf14624:0xfff0bf);
  for(const z of [14,56,102,153]){
    const base=z===56?2.4:0;
    for(const sign of [-1,1]) block(9.9*sign,base+3,z,.45,7,.5,0x293348);
    block(0,base+6.55,z,20.3,.9,.65,0x21293a);
    for(let i=-8;i<=8;i++) block(i,base+6.55,z-.34,.85,.14,.05,Math.abs(i)<3?0xff6332:0xe9e6d9);
  }
  scene.add(new T.Mesh(mergeGeometries(pieces),matte));
  pieces.length=0;
  const car = new T.Group();
  scene.add(car);
  const paint=0x13d5cf, dark=0x101725;
  block(0,-.04,0,1.68,.39,3.85,paint);
  block(0,-.205,0,1.83,.115,4.02,dark);
  block(0,.14,.04,1.51,.24,3.45,paint);
  block(0,.34,-.09,1.33,.38,1.62,0x15273d);
  block(0,.54,-.15,1.38,.085,1.45,paint);
  block(0,.57,-.15,.35,.04,1.46,dark);
  block(0,.3,.8,1.3,.12,.61,0x273957,.72);
  block(0,.3,-1.02,1.3,.1,.6,0x192539,-.68);
  block(0,.46,-1.84,1.94,.08,.33,dark);
  block(0,.04,-1.95,1.6,.16,.08,dark);
  for(const sign of [-1,1]){
    block(.62*sign,.285,-1.81,.065,.36,.13,dark);
    block(.955*sign,.5,-1.84,.06,.19,.4,paint);
    block(.49*sign,.04,-2,.55,.065,.03,0xff271e);
    block(sign*.79,.05,0,.17,.22,1.78,dark);
    block(sign*.79,.25,.55,.31,.1,.17,paint);
    block(.42*sign,-.19,-2,.2,.09,.09,0x5e6673);
  }
  car.add(new T.Mesh(mergeGeometries(pieces),matte));
  const wheels=mounts.map(m=>{
    const wheel=new T.Group();
    for(const [r,w,c] of [[radius,.31,0x11121a],[.21,.322,0x556576],[.136,.33,0x18212f],[.055,.34,paint]]){
      const part=new T.Mesh(new T.CylinderGeometry(r,r,w,20),new T.MeshLambertMaterial({color:c}));
      part.rotation.z=Math.PI/2;
      wheel.add(part);
    }
    wheel.position.copy(m); car.add(wheel);
    return wheel;
  });
  const shadow=new T.Mesh(new T.PlaneGeometry(2.2,4.5),
    new T.MeshBasicMaterial({color:0x100e1b,transparent:true,opacity:.63}));
  scene.add(shadow);
  const gl=renderer.getContext(), debug=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'Unavailable';
  function draw(trial?:Trial) {
    const p=trial?.pose.p ?? v(0,chassis.y,0);
    car.position.copy(p);
    car.quaternion.copy(trial?.pose.q ?? new T.Quaternion());
    wheels.forEach((wheel,i)=>{
      wheel.position.y=radius-(trial?.wheels[i] ?? chassis.y);
      wheel.rotation.y=i>1 ? trial?.steer ?? 0 : 0;
    });
    const s=surfaces.find(g=>g.end>=p.z) ?? surfaces.at(-1)!;
    shadow.position.set(p.x,s.y+.5*Math.cos(s.angle)+(p.z-s.z-.5*Math.sin(s.angle))*s.grade+.035,p.z);
    shadow.rotation.set(-Math.PI/2+s.angle,0,0);
    shadow.rotateZ(car.rotation.y);
    camera.position.copy(p).add(v(2.55,2.2,-6.9));
    camera.lookAt(p.x,p.y+.52,p.z+2.9);
    sky.position.copy(camera.position);
    renderer.render(scene,camera);
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    draw();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  return {draw,gpu};
}
