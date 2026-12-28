import * as T from 'three'
import {frame} from '../route.js'
import {rival} from '../../series/story/rival.js'
import {driver} from '../../series/story/driver.js'
import {emerald} from '../../series/story/paint.js'
import {bodyReflections} from '../car.js'

const place=(root,s,offset,yaw=0,lean=0)=>{
  const p=frame(s,offset);root.position.set(p.x,p.y+.006,p.z);root.rotation.set(p.pitch,-p.h-yaw,lean,'YXZ')
}
/** Tara's car. It gets everything yours has: its own reflections, brake light, springs and lamps. */
export async function taraCar({scene,loadCar,renderer}){
  const car=await loadCar('zonda'),{root}=car
  root.userData.rival=true;root.visible=false;scene.add(root);emerald(root)
  const polish=bodyReflections(renderer,scene,[car]),heads=new Set()
  root.traverse(o=>{if(o.isMesh&&o.material.name==='Head')heads.add(o.material=o.material.clone())})
  const glow=new T.PointLight(0xff1a05,.17,3);glow.position.set(0,.22,2.5);root.add(glow)
  // The two lamps, for the moment they come on.
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(64,64,0,64,64,64)
  for(const [at,a] of [[0,1],[.12,.6],[.35,.13],[1,0]])f.addColorStop(at,`rgba(226,238,255,${a})`)
  g.fillStyle=f;g.fillRect(0,0,128,128)
  const flare=new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false})
  const box=new T.Box3(),found=new T.Box3();root.updateWorldMatrix(true,true)
  root.traverse(o=>{if(o.isMesh&&heads.has(o.material))found.union(box.setFromObject(o))})
  const lamp=[-1,1].map(k=>{const s=new T.Sprite(flare);s.position.set(k*found.max.x*.86,(found.min.y+found.max.y)/2,found.min.z-.02);s.scale.setScalar(.9);root.add(s);return s})
  const t=rival(car,place),wheel=driver(),body=root.children.filter(o=>!/^(Wheel|Caliper)/.test(o.name)&&!o.isSprite&&!o.isLight).map(o=>[o,o.quaternion.clone(),o.position.clone()])
  const tilt=new T.Quaternion(),lean=new T.Euler(),pivot=new T.Vector3(0,.32,0);let on=1
  return Object.assign(t,{wheel,lamp:lamp.map(s=>s.position),
    /** How bright the headlamps are, 0 to 1. */
    lights(k){on=k;for(const m of heads)m.emissiveIntensity=.05+3.2*k;flare.opacity=.62*k},
    show(...a){Object.assign(t,{s:a[0],offset:a[1],speed:a[2],yaw:0,steer:0,lean:0,pitch:0,drift:0,here:true});wheel.reset(t);root.visible=true},
    pose(dt,brake=false){
      place(root,t.s,t.offset,t.yaw,0);car.update(t.speed,t.steer,brake,dt);glow.intensity=brake?1.06:.17
      // The body rides on its springs; the wheels stay on the road.
      tilt.setFromEuler(lean.set(t.pitch||0,0,t.lean||0))
      for(const [o,q,p] of body){o.quaternion.copy(tilt).multiply(q);o.position.copy(p).sub(pivot).applyQuaternion(tilt).add(pivot)}
    },
    /** What the paint sees, from where this car stands. */
    shine(){if(root.visible)polish(car,t.s,t.offset)}})
}

// The same face as every statue on the causeway, fifteen metres tall.
export async function colossus({divide,figure,textures},s){
  const model=(await figure).clone(),group=new T.Group(),p=frame(s,10.6),size=8.6
  model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
  model.scale.setScalar(size);model.position.y=2.4+.952*size;model.rotation.y=-.62
  const stone=new T.MeshStandardMaterial({map:textures.road,color:0xfffcf8,roughness:.58,envMapIntensity:.53})
  // One clear slab of the marble atlas, so no gold crosses the drum.
  const cut=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.635+.1*u.getX(i),.635+.1*u.getY(i));return g}
  const drum=(r0,r1,h,y,flutes)=>{
    const g=new T.CylinderGeometry(r0,r1,h,flutes?192:72,1),P=g.attributes.position
    if(flutes)for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),r=Math.hypot(x,z);if(r<.1)continue;const a=Math.atan2(z,x),k=1-.045*Math.abs(Math.sin(a*12))**.6;P.setX(i,x*k);P.setZ(i,z*k)}
    g.computeVertexNormals();const m=new T.Mesh(cut(g),stone);m.position.y=y;m.castShadow=m.receiveShadow=true;group.add(m)
  }
  drum(3.7,3.9,62,-33,true)
  drum(4.15,3.8,1,-1.5);drum(4.5,4.5,.7,-.65);drum(4.25,4.45,.5,-.05);drum(3.9,3.9,2.1,1.25);drum(4.1,4.1,.2,2.3)
  group.position.set(p.x,p.y,p.z);group.rotation.y=-p.h;group.add(model);divide.add(group)
  return {s,group,face:frame(s,10.6),height:2.4+1.75*size}
}

// Cracks where a wall was touched: they run across the paving and stay.
export function cracks({divide}){
  const size=512,canvas=document.createElement('canvas');canvas.width=canvas.height=size
  const c=canvas.getContext('2d');let seed=9;const r=()=>(seed=seed*16807%2147483647)/2147483647
  c.lineCap='round'
  // From the wall (the right edge) inwards, each crack splitting into finer ones.
  function run(x,y,a,w,left){
    while(left>0&&w>.5){
      const l=9+r()*22,nx=x+Math.cos(a)*l,ny=y+Math.sin(a)*l
      c.strokeStyle='rgba(14,13,20,'+Math.min(.95,.45+w*.12)+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke()
      c.strokeStyle='rgba(255,250,240,.30)';c.lineWidth=w*.4;c.beginPath();c.moveTo(x+w*.7,y+w*.7);c.lineTo(nx+w*.7,ny+w*.7);c.stroke()
      if(r()<.34)run(nx,ny,a+(r()<.5?-1:1)*(.5+r()*.6),w*.62,left*.55)
      x=nx;y=ny;a+=(r()-.5)*.8;w*=.93;left-=l
    }
  }
  for(let i=0;i<9;i++)run(size-4,size*.5+(r()-.5)*70,Math.PI+(i-4)*.29+(r()-.5)*.2,4+r()*4.5,330+r()*150)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const paint=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})
  const marks=Array.from({length:14},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1,1,8),paint);m.visible=false;m.frustumCulled=false;divide.add(m);return m});let next=0
  // Chips of marble thrown off the wall.
  const many=90,chips=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0xf0ebe2,roughness:.75,flatShading:true}),many)
  chips.castShadow=true;chips.frustumCulled=false;chips.count=0;divide.add(chips)
  const bits=[],o=new T.Object3D()
  return {
    at(s,side){
      const m=marks[next++%marks.length],P=m.geometry.attributes.position,long=5.6+Math.random()*2.4,wide=side*(4.6+Math.random()),edge=side*5.98
      // Laid on the road's own curve, a millimetre above it.
      for(let i=0;i<P.count;i++){const u=i%2,v=(i/2|0)/8,q=frame(s-long/2+long*v,edge-wide*(1-u));P.setXYZ(i,q.x,q.y+.006,q.z)}
      P.needsUpdate=true;m.geometry.computeVertexNormals();if(m.geometry.attributes.normal.getY(4)<0){const n=m.geometry.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}
      paint.side=T.DoubleSide;m.visible=true
    },
    burst(s,x,y,speed,count=26){
      const q=frame(s,x),a=q.h
      for(let i=0;i<count&&bits.length<many;i++){
        const f=speed*(.35+Math.random()*.55),out=-Math.sign(x)*(1+Math.random()*4.5)
        bits.push({p:new T.Vector3(q.x,q.y+y+Math.random()*.5,q.z),v:new T.Vector3(Math.sin(a)*f+Math.cos(a)*out,1.5+Math.random()*4.5,-Math.cos(a)*f+Math.sin(a)*out),r:new T.Vector3(Math.random()*6,Math.random()*6,0),w:4+Math.random()*13,k:.018+Math.random()**3*.085,floor:q.y+.02,left:1.6+Math.random()})
      }
    },
    step(dt){
      for(let i=bits.length-1;i>=0;i--){
        const b=bits[i];b.left-=dt;if(b.left<=0){bits.splice(i,1);continue}
        b.v.y-=9.8*dt;b.p.addScaledVector(b.v,dt);b.r.x+=b.w*dt
        if(b.p.y<b.floor&&b.v.y<0){b.p.y=b.floor;b.v.y*=-.32;b.v.x*=.62;b.v.z*=.62;b.w*=.5}
      }
      chips.count=bits.length
      bits.forEach((b,i)=>{o.position.copy(b.p);o.rotation.set(b.r.x,b.r.y,0);o.scale.set(b.k,b.k*.7,b.k*1.2);o.updateMatrix();chips.setMatrixAt(i,o.matrix)})
      if(bits.length)chips.instanceMatrix.needsUpdate=true
    },
    clear(){bits.length=0;chips.count=0;for(const m of marks)m.visible=false}
  }
}

/** The way out: a white light standing in the last ring. */
export function gate({divide},s){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),f=g.createRadialGradient(128,128,0,128,128,128)
  for(const [at,a] of [[0,1],[.16,.96],[.34,.46],[.62,.12],[1,0]])f.addColorStop(at,`rgba(255,250,238,${a})`)
  g.fillStyle=f;g.fillRect(0,0,256,256)
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,toneMapped:false}))
  const p=frame(s);glow.position.set(p.x,p.y+6,p.z);glow.material.forceSinglePass=true;divide.add(glow)
  return at=>{const far=s-at;glow.visible=far<900;const k=Math.max(0,1-far/900);glow.scale.setScalar(16+70*k**3);glow.material.opacity=.15+.85*k**1.3}
}
