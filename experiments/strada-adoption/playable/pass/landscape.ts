import * as T from 'three'
import {v} from '../../../jolt-vehicle-integration/track'
import type {Drive} from '../../../jolt-vehicle-integration/drive'
import {point,noise,random,smooth,half,roadAt,bridge,tunnel,type Pass} from './route'
import {Batch,beamProfile} from './batch.js'

// Surface wear and lane paint adapted from surface.js. Use the same UV stations as the collider.
function asphalt(grain:T.Texture,straight:boolean){
  const mat=new T.MeshStandardMaterial({roughness:.84})
  mat.onBeforeCompile=s=>{
    s.uniforms.grainTex={value:grain}
    s.vertexShader='varying vec2 roadUV;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nroadUV=uv;')
    s.fragmentShader='uniform sampler2D grainTex; varying vec2 roadUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 coord=roadUV;float d=coord.y,lane=abs(coord.x);
      vec4 top=texture2D(grainTex,coord*.013);
      vec4 shape=texture2D(grainTex,coord*vec2(.075,.019));
      float fine=texture2D(grainTex,coord*.38).r-.5;
      float large=(top.r-.5)*.55+(shape.r-.5)*.45;
  float grain=large+fine;
  float shoulder=smoothstep(3.63,4.52,lane+.19*grain);
  float sideGutter=smoothstep(3.85,4.334,lane+grain*.07);
  float laneWear=.5+.5*sin(lane*3.59+.3+shape.r*.49);
  float wear=smoothstep(.03,1.,laneWear)*smoothstep(.19,.62,lane)*(1.-shoulder);
      vec3 base=mix(vec3(.095,.102,.11),vec3(.215,.21,.19),sideGutter);
      base+=large*.074+fine*.095;
      base*=1.-.17*wear;
  // Worn thermoplastic paint with antialiased edges and intermittent centre line.
  float fw=max(.002,fwidth(coord.x));
  float broken=1.-smoothstep(1.692,1.72+fwidth(d),abs(mod(d+5.,9.)-4.5));
  float x=lane+grain*.008;
  float edge=1.-smoothstep(.049-fw*.52,.06+fw*.54,abs(x-3.937));
  float stripe=1.-smoothstep(.05-fw*.45,.062+fw*.57,x);
  float lines=max(edge,stripe*broken);
  lines*=smoothstep(-.44,-.16,fine+.41*large-top.r*.57);
  base=mix(base,vec3(.812,.79,.719)+grain*.29,lines*.83);
      base=mix(base,vec3(.98,.57,.09),edge*.75);
      float dark=${straight?'0.0':'smoothstep(1208.,1224.,d)*(1.-smoothstep(1366.,1382.,d))'};
      diffuseColor.rgb=base*(1.-dark*.68)+vec3(.15,.075,.024)*dark*(.5+.5*cos(.785398*d));
    `)
  }
  return mat
}

function geometry(b:Batch){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.tone,3))
  g.setIndex(b.idx);g.computeVertexNormals()
  return g
}
const rgb=(hex:number,gain=1)=>new T.Color(hex).multiplyScalar(gain).toArray()
function pine(){
  const b=new Batch(),rng=random(495)
  b.box(v(0,.25),.027,.5,.027,0,rgb(0x583e29))
  for(let j=0;j<11;j++){
    const y=.14+j*.073,r=(1-y)*.205
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+j*1.72
      const end=(t:number,k:number,h:number)=>v(Math.sin(t)*k*r,h,Math.cos(t)*k*r)
      b.face(end(a-.38,.68,y+.02),end(a,1+rng()*.4,y-rng()*.052),
        end(a+.38,.69,y+.012),end(a,.02,Math.min(1.03,y+.24)),rgb(j>6?0x55824f:0x225447,.63+rng()*.7))
    }
  }
  return geometry(b)
}

// Distant ranges are independent of collision and follow the horizon.
function horizon(scene:T.Scene,grain:T.Texture){
  const sky=new T.Mesh(new T.SphereGeometry(3400,40,24),new T.ShaderMaterial({
    uniforms:{map:{value:grain}},side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D map;varying vec3 ray;
    void main(){
      vec3 r=normalize(ray); float y=max(r.y,0.);
      vec3 c=mix(vec3(.9,.815,.667),vec3(.086,.317,.617),smoothstep(0.,.52,y));
      vec2 uv=r.xz/(.12+y);
      float n=texture2D(map,uv*.009).r*.46+texture2D(map,uv*.019).r*.32+texture2D(map,uv*.049).r*.15+texture2D(map,uv*.11).r*.07;
      c=mix(c,vec3(.975,.982,1.),smoothstep(.5,.74,n)*.86);
      float h=distance(r,normalize(vec3(.54,.43,-.84)));
      gl_FragColor=vec4(c+vec3(1.,.84,.52)*(.045/(h+.013)+1.-smoothstep(.026,.03,h)),1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=4;scene.add(sky)
  const ridges=new T.Group()
  const rng=random(708)
  for(let layer=0;layer<3;layer++){
    const g=new T.BufferGeometry(),pos:number[]=[],col:number[]=[],idx:number[]=[]
    const count=480
    for(let j=0;j<=24;j++)for(let i=0;i<=count;i++){
      const angle=i/count*Math.PI*2,x=Math.sin(angle),z=Math.cos(angle),f=j/24
      const sample=(s:number)=>noise(x*s+81*layer,z*s+f*s*.36)
      const ridge=.37+.17*sample(5)+.09*sample(14)+.035*sample(44)+.018*sample(128)-.09*layer
      const h=-.19+(ridge+.19)*f,dist=(1740-420*layer)*(1-.35*(1-f)+.047*sample(21))
      pos.push(dist*x,h*dist,dist*z)
      const snow=layer===0&&h>.277+.057*sample(24)+.027*rng()
      const c=new T.Color(snow?0xf4f7ff:[0x596c89,0x415e6a,0x234a4a][layer])
      c.multiplyScalar(.64+.46*rng()).lerp(new T.Color(0xa2bdcc),.22+.22*(2-layer))
      col.push(...c.toArray())
      const k=i+j*(count+1)
      if(i&&j)idx.push(k-count-2,k-1,k,k-count-2,k,k-count-1)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
    g.setIndex(idx);g.computeVertexNormals()
    ridges.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false,flatShading:true})))
  }
  scene.add(ridges)
  return (eye:T.Vector3)=>{sky.position.copy(eye);ridges.position.copy(eye)}
}

export function landscape(scene:T.Scene,pass:Pass,grain:T.Texture){
  const {rows,ribbon,straight}=pass
  const rng=random(2048),length=rows.length-1
  const sky=horizon(scene,grain)
  scene.fog=new T.FogExp2(0xadc5cd,.0025)
  const sun=new T.DirectionalLight(0xffe2b2,2.55),hemi=new T.HemisphereLight(0xdbecff,0x989383,1.42)
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-47,right:47,top:47,bottom:-47,near:.5,far:280})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00024;sun.shadow.normalBias=.06
  scene.add(sun,sun.target,hemi)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(ribbon.positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(ribbon.normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(ribbon.uv,2))
  g.setIndex(ribbon.indices)
  const road=new T.Mesh(g,asphalt(grain,straight));road.receiveShadow=true;scene.add(road)
  const lake=new T.Mesh(new T.PlaneGeometry(5400,10800),new T.MeshStandardMaterial({color:0x207889,roughness:.23}))
  lake.rotation.x=-Math.PI/2;lake.position.set(280,0,-2100);scene.add(lake)
  const steel=rgb(0xabb7b9),coal=rgb(0x454951),orange=rgb(0xff6b27)
  const conifer=pine(),rock=new T.DodecahedronGeometry(1,0)
  const painted=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  const stone=new T.MeshLambertMaterial({flatShading:true})
  // Granite grain and broad mineral streaks in world space, shared across boulders.
  for(const material of [stone,painted])material.onBeforeCompile=s=>{
    s.uniforms.rockTexture={value:grain}
    s.vertexShader='varying vec3 stonePoint;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec4 rp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        rp=instanceMatrix*rp;
      #endif
      stonePoint=rp.xyz;
      #include <project_vertex>`)
    s.fragmentShader='uniform sampler2D rockTexture;varying vec3 stonePoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvStone=vec2(stonePoint.z+.6*stonePoint.x,stonePoint.y-.31*stonePoint.z);
      float a=texture2D(rockTexture,uvStone*vec2(.006,.024)).r;
      float b=texture2D(rockTexture,uvStone*.078).r;
      diffuseColor.rgb*=.54+.56*a+.36*b;`)
  }
  const sections:T.Group[]=[]
  const at=(d:number,l:number,h=0)=>point(rows[Math.max(0,Math.min(length,Math.round(d)))],l,h)
  function instanced(group:T.Group,geo:T.BufferGeometry,mat:T.Material,items:[T.Matrix4,T.Color][]){
    if(!items.length)return
    const mesh=new T.InstancedMesh(geo,mat,items.length)
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  }
  for(let start=0;start<length;start+=100){
    const group=new T.Group(),b=new Batch(),lights=new Batch()
    const trees:[T.Matrix4,T.Color][]=[],blocks:[T.Matrix4,T.Color][]=[]
    const end=Math.min(length,start+100)
    const beam=(a:T.Vector3,z:T.Vector3,width:number,color:number[])=>{
      const axis=z.clone().sub(a).normalize()
      const n=axis.clone().cross(v(0,1)).normalize().multiplyScalar(width/2)
      const t=axis.clone().cross(n)
      for(const [u,w] of [[n,t],[t,n.clone().negate()],[n.clone().negate(),t.clone().negate()],[t.clone().negate(),n]])
        b.face(a.clone().add(u),a.clone().add(w),z.clone().add(w),z.clone().add(u),color)
    }
    const high=(d:number,l:number)=>Math.min(1,Math.max(0,(Math.abs(l)-5)*.23))*
      (l<0?Math.abs(l)*(.61+noise(d*.018,l*.1)*.48):Math.abs(l)*(-.58+noise(d*.032,l*.2)*.33))
    // Plant roots on the same two terrain triangles used by Batch.face.
    const widths=[half-.02,5.4,7,11,17,25,36]
    const ground=(d:number,s:number,l:number)=>{
      const i=widths.findIndex(x=>x>=Math.abs(l))
      const lo=widths[i-1]*Math.sign(l),hi=widths[i]*Math.sign(l)
      const u=(l-lo)/(hi-lo),t=(s-d)/4
      const land=(s:number,x:number)=>at(s,x,high(s,x)-.035)
      return u+t<=1?land(d,lo).multiplyScalar(1-u-t).addScaledVector(land(d,hi),u).addScaledVector(land(d+4,lo),t):
        land(d+4,hi).multiplyScalar(u+t-1).addScaledVector(land(d,hi),1-t).addScaledVector(land(d+4,lo),1-u)
    }
    for(let d=start;d<end;d+=4){
      const viaduct=!straight&&d>=bridge[0]&&d<bridge[1]
      const bore=!straight&&d>=tunnel[0]&&d<tunnel[1]
      const a=rows[d].a
      for(const sign of [-1,1]){
        const x=half*sign
        for(let i=1;i<beamProfile.length;i++){
          const [l,h]=beamProfile[i-1],[k,z]=beamProfile[i]
          const p=x+sign*l,q=x+sign*k
          b.face(at(d,p,h),at(d,q,z),at(d+4,q,z),at(d+4,p,h),i%3===0?coal:steel)
        }
        b.box(at(d,x+sign*.14,.39),.13,.98,.11,a,coal)
        if(d%12===0)lights.box(at(d,x-sign*.035,.72),.06,.12,.24,a,sign<0?orange:rgb(0xfffbc3))
        if(viaduct){
          b.box(at(d,x+sign*.28,.3),.17,2.7,.16,a,steel)
          beam(at(d,x+sign*.28,1.55),at(d+4,x+sign*.28,1.55),.16,steel)
        }else{
          let last=half-.02
          for(const width of widths.slice(1)){
            const land=(s:number,w:number)=>at(s,w*sign,high(s,w*sign)-.035)
            const color=width<6?0x917f6c:sign<0&&width>=11?0x756c5b:0x82964c
            b.face(land(d,last),land(d,width),land(d+4,width),land(d+4,last),rgb(color,.68+rng()*.44))
            last=width
          }
          if(!bore){
            for(let j=0;j<(sign<0?3:1);j++){
              const l=sign*(8+17*rng()),s=d+Math.floor(4*rng())
              const p=ground(d,s,l).add(v(0,-.55)),scale=sign<0?6+rng()*12:3+rng()*8
              const matrix=new T.Matrix4().makeRotationY(rng()*6).scale(v(scale,scale,scale)).setPosition(p)
              trees.push([matrix,new T.Color().setScalar(.4+.8*rng())])
            }
            if(sign<0||rng()<.22){
              const r=1.1+rng()*4.9,l=sign*(6.2+1.55*r)
              const p=ground(d,d,l).add(v(0,-.6))
              const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rng(),rng(),rng())).scale(v(r,r*1.55,r)).setPosition(p)
              blocks.push([m,new T.Color(0x8b8276).multiplyScalar(.44+.62*rng())])
            }
          }
        }
        if(Math.abs(rows[d].k)>.007&&sign*rows[d].k<0&&d%16===0){
          const l=x+sign*.48
          b.box(at(d,l,1.52),.99,.95,.09,a,coal)
          b.box(at(d,l,.8),.09,1.5,.09,a,steel)
          for(const y of [-.35,.35])beam(at(d,l+.27*sign,1.52+y),at(d,l-.18*sign,1.52),.24,orange)
        }
      }
      if(viaduct){
        b.box(at(d+2,0,-.68),10.4,1.3,4.15,a,coal)
        if(d%36===0)b.box(at(d,0,-25),5,48,2,a,steel)
      }
      if(bore){
        const arc=(d:number,i:number)=>at(d,5.8*Math.cos(i*Math.PI/12),-.35+7.7*Math.sin(i*Math.PI/12))
        for(let i=0;i<12;i++)b.face(arc(d,i),arc(d,i+1),arc(d+4,i+1),arc(d+4,i),rgb(d%24===0?0x252329:0x474344))
        if(d-4<tunnel[0]||d+4>=tunnel[1]){
          const mouth=d-4<tunnel[0]?d:d+4
          const surround=(i:number)=>at(mouth,6.65*Math.cos(i*Math.PI/12),-.35+8.6*Math.sin(i*Math.PI/12))
          for(let i=0;i<12;i++)b.face(arc(mouth,i),arc(mouth,i+1),surround(i+1),surround(i),i%2?steel:rgb(0x88847a))
          for(const side of [-1,1]){
            b.box(at(mouth,side*7.8,3.4),2.6,11,2,rows[mouth].a,coal)
            b.box(at(mouth,side*6.6,1.55),.42,3.7,2.25,rows[mouth].a,orange)
          }
          b.box(at(mouth,0,8.88),18.9,1.4,2.25,rows[mouth].a,coal)
          b.box(at(mouth,0,9.65),19.2,.25,2.4,rows[mouth].a,steel)
        }
        for(const sign of [-1,1]){
          lights.box(at(d,sign*3.6,5.18),.31,.12,3.5,a,rgb(0xffdf95,2))
          lights.box(at(d+2,sign*5.35,1.3),.1,.055,4.12,a,rgb(0xff812a))
        }
      }
    }
    const mesh=new T.Mesh(geometry(b),painted);mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh,new T.Mesh(geometry(lights),new T.MeshBasicMaterial({vertexColors:true})))
    instanced(group,conifer,painted,trees);instanced(group,rock,stone,blocks)
    scene.add(group);sections.push(group)
  }
  if(!straight){
    const b=new Batch()
    for(const d of [580,700])for(const side of [-1,1]){
      const x=side*5.56
      b.box(at(d,x,11),1.3,46,1.7,0,orange)
      b.box(at(d,0,31),12,.94,1,0,orange)
      for(let i=-5;i<=5;i++)if(i){
        const z=d+i*11
        const p=at(d,x,30),q=at(z,x,.4)
        b.face(p,q,q.clone().add(v(.14)),p.clone().add(v(.14)),steel)
      }
    }
    const tower=at(1850,17,-11)
    b.box(tower,4,57,4,.5,steel)
    for(let i=0;i<5;i++)b.box(tower.clone().add(v(0,27+i,0)),12-i,1,12-i,.5,i%2?orange:coal)
    b.box(tower.clone().add(v(0,35)),.55,11,.55,0,orange)
    const span=new T.Mesh(geometry(b),painted);span.castShadow=true;scene.add(span)
  }
  return {
    update(cam:T.Camera,p:T.Vector3,d:Drive){
      sky(cam.position)
      sun.position.copy(p).add(v(64,84,-46));sun.target.position.copy(p)
      const inside=roadAt(d).zone==='tunnel'
      hemi.intensity=inside?.47:1.42;sun.intensity=inside?.14:2.55
      sections.forEach((group,i)=>{group.visible=rows[i*100+50].p.distanceToSquared(p)<460**2})
    },
    dispose(){
      sun.shadow.dispose()
      scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
    }
  }
}
