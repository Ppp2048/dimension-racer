import * as T from 'three'
import {rival} from '../series/story/rival.js'
import {build} from '../pencil'

const clamp=T.MathUtils.clamp,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const UP=new T.Vector3(0,1,0)
const grain=(x,y=0)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)}
const sway=x=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return grain(i)*(1-k)+grain(i+1)*k-.5}

/** Vijay wears your shape: the same car, scribbled over until nothing else is left of it. */
export async function vijay(app){
  const car=await app.copy(),root=car.root,blank=app.shade()
  root.name='Vijay';root.visible=false
  root.traverse(o=>{
    if(!o.isMesh||o.material.colorWrite===false)return
    const m=o.material=o.material.clone()
    if(m.emissive){m.emissive.setRGB(0,0,0);m.emissiveMap=null}
    if(m.color)m.color.multiplyScalar(.10);if(m.map)m.map=null
    m.envMapIntensity=.34
  })
  const rest=[.738,.738,.738,.738],fake={pose:{p:root.position,q:root.quaternion},wheels:rest,speed:0,steer:0,braking:false}
  const z=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),m=new T.Matrix4()
  const place=(o,s,offset,yaw,lean)=>{
    const p=app.road(s,offset),a=app.at(s)
    z.set(Math.sin(a.a+yaw),a.g,-Math.cos(a.a+yaw)).normalize();x.set(-Math.cos(a.a+yaw),-a.b,-Math.sin(a.a+yaw)).normalize()
    y.crossVectors(z,x).normalize();x.crossVectors(y,z);m.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(m)
    if(lean)o.rotateZ(lean)
    o.position.set(p.x,p.y,p.z).addScaledVector(y,.738)
    blank.position.set(p.x,p.y+.036,p.z);blank.rotation.set(-Math.PI/2+a.g,-(a.a+yaw),a.b,'YXZ')
  }
  // Measured on the body, which looks the way every other world's cars do.
  const t=rival({root:car.body,update(){}},()=>{})
  Object.assign(t,{root,
    show(s,offset,speed){Object.assign(t,{s,offset,speed,yaw:0,steer:0,lean:0,drift:0,here:true});root.visible=blank.visible=true},
    hide(){t.here=false;root.visible=blank.visible=false},
    pose(dt,brake=false){place(root,t.s,t.offset,t.yaw,t.lean);Object.assign(fake,{speed:t.speed,steer:-t.steer*.33,braking:false});car.update(fake,dt);root.updateMatrixWorld()}})
  blank.visible=false
  return t
}

/** Mittens, knitted in pencil. She cannot do hands. */
export function mittens(){
  const c=document.createElement('canvas');c.width=c.height=256
  const g=c.getContext('2d');g.fillStyle='#e9e4da';g.fillRect(0,0,256,256);g.strokeStyle='#55504a';g.lineCap='round';g.lineWidth=5
  for(let y=0;y<8;y++)for(let i=0;i<8;i++){const u=i*32,v=y*32;g.beginPath();g.moveTo(u+4,v+6);g.quadraticCurveTo(u+13,v+16,u+16,v+29);g.quadraticCurveTo(u+19,v+16,u+28,v+6);g.stroke()}
  g.fillStyle='#8c857b';g.fillRect(0,96,256,20);g.fillRect(0,132,256,20)
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const wool=new T.MeshStandardMaterial({map,roughness:1}),rib=new T.MeshStandardMaterial({color:0xb9b2a5,roughness:1})
  const one=side=>{
    const o=new T.Group(),add=(geo,mat,p,r=[0,0,0],k=[1,1,1])=>{const q=new T.Mesh(geo,mat);q.position.set(...p);q.rotation.set(...r);q.scale.set(...k);q.frustumCulled=false;q.userData.cabin=q.userData.outside=true;o.add(q);return q}
    const ball=new T.SphereGeometry(1,28,20);const uv=ball.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*1.6)
    // The big round part closes over the rim; the thumb lies along it.
    add(ball,wool,[0,.012,.012],[0,0,0],[.047,.066,.040])
    add(ball,wool,[-side*.040,-.004,.020],[0,0,side*.95],[.018,.036,.019])
    add(new T.CylinderGeometry(.036,.041,.052,28,1),wool,[side*.012,-.072,.030],[.42,0,side*.16])
    for(let i=0;i<13;i++){const a=i/13*6.283;add(new T.CapsuleGeometry(.0062,.030,3,6),rib,[side*.014+.039*Math.cos(a),-.090,.038+.039*Math.sin(a)],[.42,0,side*.16])}
    return o
  }
  return [-1,1].map(side=>{const o=one(side);o.userData.side=side;return o})
}

/** White cloud cut-outs hung between the road and the ceiling. */
export function clouds(scene){
  const mat=new T.MeshBasicMaterial({color:0xf4f1ea,side:T.DoubleSide,fog:false}),all=new T.Group()
  for(let i=0;i<7;i++){
    const shape=new T.Shape(),n=9,pts=[]
    for(let j=0;j<n;j++){const a=j/n*6.283,r=1+.22*grain(i,j);pts.push([Math.cos(a)*r*1.5,Math.sin(a)*r*.86])}
    shape.moveTo(...pts[0])
    pts.forEach((p,j)=>{const q=pts[(j+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,l=Math.hypot(mx,my);shape.quadraticCurveTo(mx+mx/l*.62,my+my/l*.62,q[0],q[1])})
    const o=new T.Mesh(new T.ShapeGeometry(shape,14),mat);o.rotation.x=-Math.PI/2;o.userData={a:i*2.4,r:.35+.75*grain(i,3),h:.30+.62*(i/6),k:7+8*grain(i,7)};o.scale.setScalar(o.userData.k);all.add(o)
  }
  all.visible=false;scene.add(all)
  return {group:all,set(on,at,height,spread){all.visible=on;if(!on)return;for(const o of all.children){const {a,r,h}=o.userData;o.position.set(at.x+Math.cos(a)*r*spread,at.y+h*height,at.z+Math.sin(a)*r*spread)}}}
}

/** Pencils of any size. grip rests one with its tip on a point; rubber turns it over. */
export function pencil(scene,scale){
  const o=build(),e=new T.Euler();o.scale.setScalar(scale);o.visible=false;scene.add(o)
  o.traverse(m=>{m.frustumCulled=false})
  // Each part hangs from the tip, so a stub is the same pencil with its long part shortened.
  const length=27.4,rest=o.children.map(m=>[m.position.y,m.scale.y])
  return {o,hide(){o.visible=false},
    stub(k){o.children.forEach((m,i)=>{const [y]=rest[i];if(i===2){m.scale.y=k;m.position.y=3.8+(y-3.8)*k}else if(i>2)m.position.y=y-19.2*(1-k)})},
    grip(at,tilt,yaw,roll=0){o.visible=true;o.position.copy(at);e.set(tilt,yaw,roll,'YXZ');o.quaternion.setFromEuler(e)},
    /** Tip here, the rest of it that way. */
    point(at,dir){o.visible=true;o.position.copy(at);o.quaternion.setFromUnitVectors(UP,dir.normalize())},
    rubber(at,tilt,yaw,roll=0){o.visible=true;e.set(Math.PI+tilt,yaw,roll,'YXZ');o.quaternion.setFromEuler(e);o.position.set(0,-length*scale,0).applyQuaternion(o.quaternion).add(at)}}
}

/** Bare paper lying over part of the road, as if nobody had got round to it. a and b are where it begins and ends. */
export function bare(app,{from,to,side,inner=.25,outer=6.6,edged=true}){
  const pos=[],along=[],index=[],mid=from*.37,ink=[],inks=[]
  for(let s=from,i=0;s<=to;s+=1,i++){
    const rag=inner+.55*sway(s*.55+mid)+.25*sway(s*1.9)
    for(const x of [rag,(rag+outer)/2,outer]){const p=app.road(s,side*x);pos.push(p.x,p.y+.045,p.z);along.push(s)}
    // Where she stopped: one hard line, gone over twice.
    for(const x of [rag-.20,rag-.02,rag-.42,rag-.34]){const p=app.road(s,side*x);ink.push(p.x,p.y+.05,p.z)}
    if(i)for(const k of [0,2]){const j=i*4+k;inks.push(j-4,j-3,j,j-3,j+1,j)}
    if(i)for(const k of [0,1]){const j=i*3+k;index.push(j-3,j-2,j,j-2,j+1,j)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('along',new T.Float32BufferAttribute(along,1));g.setIndex(index)
  const window_={value:new T.Vector2(from,to)}
  const m=new T.ShaderMaterial({uniforms:{span:window_},side:T.DoubleSide,vertexShader:'attribute float along;varying float s;varying vec3 w;void main(){s=along;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // The 2 in alpha tells the lens that nothing is drawn here.
    fragmentShader:'uniform vec2 span;varying float s;varying vec3 w;void main(){float n=sin(w.x*3.1+w.z*1.7)*.5+sin(w.x*7.3-w.z*5.1)*.3;if(s<span.x+n||s>span.y+n)discard;gl_FragColor=vec4(.80,.79,.77,2.);}'})
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;app.scene.add(mesh)
  if(edged){const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(ink,3));h.setIndex(inks);const line=new T.Mesh(h,new T.MeshBasicMaterial({color:0x101012,side:T.DoubleSide,fog:false}));line.frustumCulled=false;mesh.add(line)}
  return {mesh,span:window_.value,from,to,side}
}

/** The first line anybody drew here, and the edges that followed it. */
export function firstLines(app,from,to){
  const pos=[],index=[]
  const line=(x,w,seed,dash=0)=>{
    let was=-1
    for(let s=from;s<=to;s+=.5){
      if(dash&&(s%dash)/dash>.55){was=-1;continue}
      const wob=x+.10*sway(s*.31+seed)+.05*sway(s*1.7+seed),p=app.road(s,wob-w/2),q=app.road(s,wob+w/2),j=pos.length/3
      pos.push(p.x,p.y+.03,p.z,q.x,q.y+.03,q.z);if(was>=0)index.push(was,was+1,j,was+1,j+1,j);was=j
    }
  }
  line(0,.17,4,7);const first=index.length;line(-4.7,.13,9);line(4.7,.13,21);line(-4.95,.05,33);line(4.93,.05,47)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x141416,side:T.DoubleSide,fog:false}));mesh.userData.first=first;mesh.frustumCulled=false;app.scene.add(mesh);return mesh
}

/** What rubbing out leaves behind: little grey rolls, everywhere. */
export function crumbs(scene,count=260){
  const mesh=new T.InstancedMesh(new T.CapsuleGeometry(.030,.10,2,5),new T.MeshStandardMaterial({color:0x6f6c6a,roughness:1,fog:false}),count),p=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),k=new T.Vector3(),at=new T.Vector3()
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
  for(let i=0;i<count;i++)p.push({t:9,at:new T.Vector3(),v:new T.Vector3(),k:1,r:0})
  let next=0
  return {mesh,throw(from,many,spread=1,push=[0,0,0]){for(let i=0;i<many;i++){const c=p[next++%count];c.t=0;c.at.copy(from);c.at.x+=(Math.random()-.5)*spread;c.at.z+=(Math.random()-.5)*spread;c.v.set((Math.random()-.5)*7+push[0],2+Math.random()*5,(Math.random()-.5)*7+push[2]);c.k=.7+Math.random()*1.8;c.r=Math.random()*9;c.floor=from.y+.03}},
    update(dt){
      let any=false
      p.forEach((c,i)=>{
        if(c.t<4&&dt>0){c.t+=dt;c.v.y-=13*dt;c.at.addScaledVector(c.v,dt);if(c.at.y<c.floor){c.at.y=c.floor;c.v.multiplyScalar(.2);c.v.y=0}}
        const s=c.t<4?c.k*smooth(4,3,c.t):0;any||=s>0
        m.compose(at.copy(c.at),q.setFromEuler(e.set(c.r+c.t*5*(c.v.y?1:0),c.r*2,c.r)),k.setScalar(s));mesh.setMatrixAt(i,m)
      })
      mesh.visible=any;mesh.instanceMatrix.needsUpdate=true
    }}
}

/** A soft dark patch on the road, under something about to come down. */
export function gloom(scene){
  const o=new T.Mesh(new T.CircleGeometry(1,40),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(.02,.02,.025,k*(1.-smoothstep(.35,1.,r)));}'}))
  o.frustumCulled=false;o.visible=false;o.renderOrder=3;scene.add(o)
  return {o,set(app,s,x,wide,long,k){o.visible=k>.01;if(!o.visible)return;const p=app.road(s,x),a=app.at(s);o.position.set(p.x,p.y+.07,p.z);o.rotation.set(-Math.PI/2+a.g,-a.a,0,'YXZ');o.scale.set(wide,long,1);o.material.uniforms.k.value=k}}
}
