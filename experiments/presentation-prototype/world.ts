import * as T from 'three';
import {dimensions,type Dimension} from '../route-graph/graph';
import {flat,nearest,v,type Course} from '../jolt-vehicle-integration/track';

export const worlds=[
  {name:'Living Wilds',accent:'#95f6ae',sky:0x265572,dusk:0xffad6e,land:0x1c4146,fog:0xffbd8b},
  {name:'Lost Ages',accent:'#ffb666',sky:0x664b58,dusk:0xffb54a,land:0x99492e,fog:0xeb9c64},
  {name:'Celestial Divide',accent:'#d5b2ff',sky:0x201250,dusk:0xe896df,land:0x6651ae,fog:0xb69feb},
  {name:'Unfinished World',accent:'#b1d8ff',sky:0x8298a8,dusk:0xffffdd,land:0x737987,fog:0xf5eee2},
  {name:'Glitched Reality',accent:'#ff79be',sky:0x130d39,dusk:0xf22576,land:0x1d1548,fog:0xaf438a}
];
export const theme=(id:Dimension)=>worlds[dimensions.indexOf(id)];
function random(seed:number){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function grain(){
  const rand=random(211),pixels=Uint8Array.from({length:256*256},()=>rand()*255);
  const tex=new T.DataTexture(pixels,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export function reflection(){
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const pen=c.getContext('2d')!,grad=pen.createLinearGradient(0,0,0,256);
  for(const [t,col] of [[0,'#477390'],[.32,'#fff1cf'],[.475,'#ffbb70'],[.5,'#282530'],[.55,'#151921'],[1,'#67738a']] as const)grad.addColorStop(t,col);
  pen.fillStyle=grad;pen.fillRect(0,0,512,256);
  for(let i=0;i<22;i++){
    pen.fillStyle=i%3?'#0f1921':'#fffaf2';
    pen.fillRect(i*27,117-i%5*3,12,25);
  }
  const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
  return tex;
}

// Batch low-poly silhouettes and painted track details, with no physics objects.
class Batch {
  p:number[]=[]; c:number[]=[];
  tri(a:T.Vector3,b:T.Vector3,d:T.Vector3,color:T.Color){
    this.p.push(...a.toArray(),...b.toArray(),...d.toArray());
    for(let i=0;i<3;i++)this.c.push(color.r,color.g,color.b);
  }
  quad(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,col:T.Color){
    this.tri(a,b,c,col);this.tri(a,c,d,col);
  }
  pillar(p:T.Vector3,r:number,h:number,cap:number,color:T.Color,n=5){
    let last=p.clone().add(v(r)),top=p.clone().add(v(cap,h));
    for(let i=1;i<=n;i++){
      const a=i*2*Math.PI/n;
      const next=p.clone().add(v(r*Math.cos(a),0,r*Math.sin(a)));
      const head=p.clone().add(v(cap*Math.cos(a),h,cap*Math.sin(a)));
      this.tri(last,top,next,color);
      if(cap){
        this.tri(top,head,next,color);
        this.tri(top,p.clone().add(v(0,h)),head,color);
      }
      last=next;top=head;
    }
  }
  mesh(lit=true){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    if(lit)g.computeVertexNormals();
    return new T.Mesh(g,lit?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):
      new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  }
}

export function atmosphere(scene:T.Scene,noise:T.Texture,id:Dimension,track?:Course){
  const style=theme(id),rand=random(240),center=track?.hubs.at(-1)!.p??v();
  const sun=new T.DirectionalLight(0xffd59a,2.5),hemi=new T.HemisphereLight(0xfff6ef,0x8697ae,1.38);
  sun.position.set(30,14,32);
  const mist=new T.FogExp2(style.fog,track?.0065:.009);
  scene.fog=mist;
  const uniforms={noise:{value:noise},sky:{value:new T.Color(style.sky)},warm:{value:new T.Color(style.dusk)},
    exposure:{value:1},time:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(590,40,24),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;uniform sampler2D noise;uniform vec3 sky,warm;uniform float time,exposure;
    float cloud(vec2 p){return texture2D(noise,p).r*.5+texture2D(noise,p*2.17).r*.26+texture2D(noise,p*4.14).r*.14+texture2D(noise,p*8.17).r*.1;}
    void main(){
      vec3 r=normalize(ray);float y=max(0.,r.y);
      float d=distance(r,normalize(vec3(.44,.135,.90)));
      vec3 c=mix(warm*1.35,sky,smoothstep(-.03,.365,y));
      c*=1.-smoothstep(.3,1.,y)*.71;
      vec2 uv=r.xz/(y+.085)*.012+time*.0001;
      float n=cloud(uv);
      c=mix(c,mix(warm*.88,sky*.28,smoothstep(.08,.38,y)),smoothstep(.46,.73,n)*smoothstep(.03,.15,y)*.8);
      c+=warm*(.12/(d+.035)+.13*exp(-abs(y-.09)*11.));
      c+=vec3(1.,.85,.48)*(1.-smoothstep(.034,.036,d))*3.;
      gl_FragColor=vec4(c*exposure,1.);
      #include <colorspace_fragment>
    }`
  }));
  sky.renderOrder=8;
  scene.add(sky,sun,hemi);
  const props=new Batch(),stone=new T.Color(style.land);
  // Separate ridgelines keep a strong horizon at any chase angle.
  for(let j=0;j<4;j++){
    const radius=(track?215:45)+j*(track?57:39);
    const tone=stone.clone().multiplyScalar(.38+j*.32);
    let last=v(),bottom=v(),delta=0;
    for(let i=0;i<=640;i++){
      const a=i*Math.PI/320;
      delta=delta*.83+(rand()-.5)*.033;
      const h=.095+.043*j+.053*Math.sin(a*9+j*5)+.036*Math.cos(a*22+j)+.021*Math.sin(a*35)+delta;
      const low=v(center.x+radius*Math.sin(a),-16,center.z+radius*Math.cos(a));
      const peak=low.clone();peak.y=radius*(h-(track?0:.135*Math.exp(-Math.pow((a-.48)*3,2))));
      if(i)props.quad(bottom,last,peak,low,tone.clone().multiplyScalar(.85+rand()*.26));
      last=peak;bottom=low;
    }
  }
  const trees=track?560:390;
  for(let i=0;i<trees;i++){
    const a=rand()*Math.PI*2,r=track?Math.sqrt(rand())*230:13+rand()*61;
    const p=v(center.x+Math.sin(a)*r,-1,center.z+Math.cos(a)*r);
    if(track){
      if(track.lanes.some(l=>nearest(l,p).d<9)||track.hubs.some(h=>flat(h.p).distanceTo(flat(p))<15))continue;
    }else if(Math.abs(p.x)<9||a<1.12&&r<30)continue;
    const h=(track?8:3)+rand()*(track?19:12);
    const col=stone.clone().multiplyScalar(.42+rand()*.86);
    if(id==='living-wilds'){
      props.pillar(p,.24,h*.79,.1,col,4);
      for(let k=0;k<(track?3:5);k++)props.pillar(p.clone().add(v(0,h*(.16+k*(track?.21:.134)))),h*(.17-k*.022),h*.37,0,col,7);
    }else{
      const ruins=id==='lost-ages',celestial=id==='celestial-divide';
      props.pillar(p,ruins?4:2,h*(celestial?1.55:1),ruins?2:1.9,col,ruins?6:4);
      p.y+=h*(celestial?1.55:1);
      if(celestial)props.pillar(p,2.6,h*.44,0,new T.Color(0xffc693));
      else props.pillar(p,2.3,.49,2.3,new T.Color(style.accent),4);
    }
  }
  const hills=props.mesh();hills.material.side=T.FrontSide;hills.renderOrder=3;scene.add(hills);
  const dots=new Float32Array(550*3);
  const rain=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({
    color:style.accent,size:.048,transparent:true,opacity:.66,depthWrite:false
  }));
  const attr=new T.BufferAttribute(dots,3);
  for(let i=0;i<dots.length;i++)dots[i]=(rand()-.5)*40;
  rain.geometry.setAttribute('position',attr);rain.frustumCulled=false;scene.add(rain);
  return (eye:T.Vector3,seconds:number,weather:boolean,light:number)=>{
    sky.position.copy(eye);uniforms.time.value+=seconds;uniforms.exposure.value=light;
    sun.intensity=2.55*light;hemi.intensity=1.45*light;
    mist.color.set(style.fog).multiplyScalar(light);
    rain.visible=weather;
    if(weather){
      const rate=id==='living-wilds'||id==='celestial-divide'?.78:5;
      rain.position.copy(eye);
      for(let i=1;i<dots.length;i+=3)dots[i]=dots[i]<-19?19:dots[i]-seconds*rate;
      attr.needsUpdate=true;
    }
  };
}

export function roadScene(scene:T.Scene,c:Course){
  const lines=new Batch(), base=new T.BufferGeometry();
  base.setAttribute('position',new T.Float32BufferAttribute(c.surface,3));base.computeVertexNormals();
  const floor=new T.Mesh(base,new T.MeshLambertMaterial({color:0x303743}));
  floor.renderOrder=-1;scene.add(floor);
  const sea=new T.Mesh(new T.PlaneGeometry(1024,1024),new T.MeshLambertMaterial({color:theme(c.dimension).land}));
  sea.position.copy(c.hubs.at(-1)!.p);sea.position.y=-1;sea.rotation.x=-Math.PI/2;sea.renderOrder=4;scene.add(sea);
  const dark=new T.Color(0x172635),white=new T.Color(0xe5ddcb),accent=new T.Color(theme(c.dimension).accent);
  for(const [a,b] of c.boundary){
    const offset=v(b.z-a.z,0,a.x-b.x).normalize();
    const shift=(p:T.Vector3,y:number,x=0)=>p.clone().add(v(0,y)).addScaledVector(offset,x);
    lines.quad(shift(a,-.8),shift(b,-.8),shift(b,1.05),shift(a,1.05),dark);
    lines.quad(shift(a,.87,.012),shift(b,.87,.012),shift(b,1.05,.012),shift(a,1.05,.012),accent);
    lines.quad(shift(a,.038,.1),shift(b,.038,.1),shift(b,.038,.49),shift(a,.038,.49),
      Math.floor((a.x+a.z)*.32)%2?white:new T.Color(0xff7247));
  }
  for(const l of c.lanes){
    for(let s=13;s<l.length-14;s+=6){
      const a=l.at(s),b=l.at(s+2),side=v(b.z-a.z,0,a.x-b.x).normalize().multiplyScalar(.078);
      a.y+=.044;b.y+=.044;
      lines.quad(a.clone().sub(side),a.add(side),b.clone().add(side),b.sub(side),white);
    }
  }
  scene.add(lines.mesh(false));
}
