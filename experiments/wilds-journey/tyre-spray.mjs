import * as T from 'three'
import {mounts,reach} from '../jolt-vehicle-integration/vehicle.ts'
import {bank,grade,heading,random,roadPoint,smooth} from './work/env/route.js'
import {common} from './work/env/light.js'

// Match the broad paving bands and worn strips in trail.glsl. Fine per-pixel
// soil noise stays on the GPU. Never read back a texture during a drive.
export function looseSoil(d,lane){
 if(d<96||d>3050||Math.abs(lane)>4.54||d>=520&&d<=760)return 0
 const bed=.44+.19*Math.sin(.021*d+.85)+.18*Math.sin(.052*d)
 const temple=Math.max(1-smooth(24,66,Math.abs(d-405)),1-smooth(35,74,Math.abs(d-1470)))
 const bridge=1-smooth(120,146,Math.abs(d-640))
 const tracks=1-smooth(.13,.48,Math.abs(Math.abs(lane)-.95))
 const shoulder=smooth(3.63,4.52,Math.abs(lane))
 return (1-smooth(.27,.62,bed+.31*Math.max(temple,bridge)-.21*tracks-.39*shoulder))*
   (1-temple)*(1-bridge)*smooth(96,112,d)*(1-smooth(3020,3050,d))
}

const grainLimit=384,hazeLimit=96
function batch(scene,u,haze){
 const geometry=haze?new T.PlaneGeometry():new T.IcosahedronGeometry(1,0)
 const vary='varying vec3 P,pigment;varying vec2 coord;'
 const material=new T.ShaderMaterial({
   uniforms:u,transparent:haze,depthWrite:!haze,
   vertexShader:vary+`
   void main(){
      pigment=instanceColor;
      coord=uv;
      ${haze?`
        vec4 point=viewMatrix*vec4(instanceMatrix[3].xyz,1.);
        point.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        P=instanceMatrix[3].xyz;
        gl_Position=projectionMatrix*point;`:`
        P=(instanceMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);`}
   }`,
   fragmentShader:common+vary+`
   void main(){
      ${haze?`
        vec2 p=coord*2.-1.;
        float radius=dot(p,p);
        float fleck=texture2D(fields,coord*.134+P.xz*.052).g;
        float alpha=pigment.b*sq(max(0.,1.-radius))*(.53+fleck);
        vec3 hue=mix(vec3(.70,.50,.315),vec3(.385,.238,.132),pigment.g);
        vec3 col=hue*(bounce+keyLight*(.18+.41*staticShadow(P)))*pigment.r;
        gl_FragColor=vec4(col,alpha);`:`
        vec3 n=safeNorm(cross(dFdx(P),dFdy(P)));
        float light=staticShadow(P+sun*.034);
        float glint=pow(max(0.,dot(n,normalize(sun+normalize(cameraPosition-P)))),9.);
        vec3 col=pigment*(ambientLight(n,P)+keyLight*light*(.14+.77*max(0.,dot(n,sun))));
        col+=keyLight*glint*(.026+.16*light);
        gl_FragColor=vec4(col,.78);`}
   }`
 })
 // The scene alpha channel identifies moving paint during reprojection.
 if(haze){
   material.blending=T.CustomBlending
   material.blendSrc=T.SrcAlphaFactor;material.blendDst=T.OneMinusSrcAlphaFactor
   material.blendSrcAlpha=T.ZeroFactor;material.blendDstAlpha=T.OneFactor
 }
 const obj=new T.InstancedMesh(geometry,material,haze?hazeLimit:grainLimit)
 obj.layers.set(9);obj.name=haze?'Tyre plume':'Loam fragments'
 obj.frustumCulled=false;obj.visible=false;obj.count=0
 obj.setColorAt(0,new T.Color())
 obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.instanceColor.setUsage(T.DynamicDrawUsage)
 scene.add(obj)
 return obj
}

// Bounded world-space simulation. Only the render adapter owns these
// fragments. The drive, contact solver and their random sequences are read-only.
export function tyreSpray(scene,u){
 const grains=batch(scene,u,false),plumes=batch(scene,u,true)
 const pool=Array.from({length:grainLimit+hazeLimit},()=>({
    p:new T.Vector3(),velocity:new T.Vector3(),color:new T.Color(),age:0,life:0
 }))
 const rng=random(9102048),centre=new T.Vector3(),contact=new T.Vector3()
 const transform=new T.Object3D(),last=mounts.map(()=>new T.Vector3())
 const debt=new Float32Array(4),mistDebt=new Float32Array(4),active=[false,false,false,false]
 const stats={emitted:[0,0,0,0],bounces:0,grains:0,plumes:0,wetness:0}
 let mark=NaN,grain=0,puff=0
 function reset(){
   for(const p of pool)p.life=0
   debt.fill(0);mistDebt.fill(0);active.fill(false)
   grains.visible=plumes.visible=false
   grains.count=plumes.count=stats.grains=stats.plumes=0
 }
 function advance(p,dt){
    p.age+=dt
    if(p.age>=p.life)return
    const v=p.velocity
    const drag=1/(1+dt*(p.haze?3.7:.66))
    v.x*=drag;v.z*=drag
    v.y-=dt*(p.haze?1.28:9.81)
    p.p.addScaledVector(v,dt)
    // Continue the contact tangent locally across the road grade and camber.
    const floor=p.plane+p.p.x*p.dx+p.p.z*p.dz
    if(p.p.y<=floor+p.radius){
       const tangent=p.dx*v.x+p.dz*v.z
       if(p.haze||p.bounced||v.y>=tangent){p.life=0;return}
       p.p.y=floor+p.radius
       p.bounced=true;stats.bounces++
       v.y=(tangent-v.y)*(.4-.19*p.wet)+tangent*.62
       v.x*=.62;v.z*=.62;p.spin*=-.42
    }
 }
 function shed(i,a,wet,speed,slip,fraction,dt,dx,dz,haze){
    const p=pool[haze?grainLimit+puff++%hazeLimit:grain++%grainLimit]
    const side=Math.sign(mounts[i].x),direction=Math.sign(a.speed)
    const yaw=a.yaw+(i>1?a.steer:0),sx=Math.sin(yaw),cz=Math.cos(yaw)
    const across=side*(.025+rng()*.118)
    const outward=side*(1.21+rng()*4.18+slip*.38)*Math.min(1,speed/10)
    const roll=Math.min(1,speed/26)
    const travel=a.speed*(.42+.42*rng())-direction*rng()*2.4
    p.p.lerpVectors(last[i],contact,fraction)
    p.p.x+=cz*across-direction*sx*.19
    p.p.z-=sx*across+direction*cz*.19
    p.dx=dx;p.dz=dz;p.plane=p.p.y-dx*p.p.x-dz*p.p.z
    p.haze=haze;p.wet=wet;p.bounced=false;p.age=0
    p.spin=(rng()-.5)*31;p.angle=rng()*6.28
    p.radius=haze?.04:(.007+.031*rng()**2)*(.73+.47*wet)
    p.p.y+=p.radius+.03
    const hop=haze?1.18+rng()*1.35:.72+roll*(.62+rng()**1.55*4.71)+.095*slip
    p.velocity.set(sx*travel+cz*outward,hop,cz*travel-sx*outward)
    p.velocity.y+=dx*p.velocity.x+dz*p.velocity.z
    p.life=haze?.25+.19*rng():.42+.35*rng()
    const tint=.51+rng()*.79
    if(haze){
       p.opacity=(.346-.16*wet)*(.65+.35*roll)
       p.color.setRGB(tint,wet,0)
    }else{
       p.color.setRGB(.416-.173*wet,.254-.126*wet,.124-.072*wet).multiplyScalar(tint)
       stats.emitted[i]++
    }
    advance(p,dt*(1-fraction))
 }
 function update(d,a,seconds,cut){
    const speed=Math.abs(a.speed),slip=Math.min(6,a.slip)
    if(cut||seconds>.18||Math.abs(mark-d)>Math.max(6,seconds*speed+3))reset()
    mark=d
    const dt=Math.min(seconds,.075)
    for(const p of pool)if(p.age<p.life)advance(p,dt)
    const wet=stats.wetness=Math.max(u.damp.value,u.rain.value)
    const angle=heading(d),s=Math.sin(angle),c=Math.cos(angle)
    const dx=grade(d)*s+bank(d)*c,dz=-grade(d)*c+bank(d)*s
    roadPoint(d,0,0,centre)
    for(let i=0;i<4;i++){
       contact.copy(mounts[i]).applyQuaternion(a.pose.q).add(a.pose.p)
       contact.y-=a.wheels[i]
       const x=contact.x-centre.x,z=contact.z-centre.z
       const ground=a.contact>0&&a.wheels[i]<reach-.0001
       const loose=ground?looseSoil(d+x*s-z*c,x*c+z*s):0
       if(!loose||speed<1.8||dt<=0||cut){
          active[i]=false;debt[i]=mistDebt[i]=0;continue
       }
       if(!active[i])last[i].copy(contact)
       active[i]=true
       // Emit per metre travelled. Backfill the contact segment on slower
       // displays so tyres leave a continuous wake instead of frame bursts.
       const amount=dt*Math.min(65,speed)*loose*smooth(1.8,7,speed)*
          ((i<2?2.85:.96)+.18*slip+(a.braking?.42:0))
       for(let mode=0;mode<2;mode++){
          const reservoir=mode?mistDebt:debt
          const count=amount*(mode?.31:1)
          const n=Math.floor(reservoir[i]+count)
          for(let j=0;j<n;j++){
             const f=(1-reservoir[i]+j)/count
             shed(i,a,wet,speed,slip,f,dt,dx,dz,mode===1)
          }
          reservoir[i]+=count-n
       }
       last[i].copy(contact)
    }
 }
 function publish(){
   grains.count=plumes.count=0
   for(const p of pool){
      if(p.age>=p.life)continue
      const obj=p.haze?plumes:grains
      const t=p.age/p.life
      transform.position.copy(p.p)
      if(p.haze){
         const size=.58+2.55*t
         transform.rotation.set(0,0,0)
         transform.scale.set(size,size*.77,1)
         p.color.b=p.opacity*smooth(0,.074,t)*(1-t)**2
      }else{
         const r=p.radius*(1-smooth(.73,1,t))
         transform.rotation.set(p.angle+p.spin*p.age,p.angle*.7,p.spin*p.age*.55)
         transform.scale.set(r,r*.66,r*1.31)
      }
      transform.updateMatrix()
      obj.setMatrixAt(obj.count,transform.matrix)
      obj.setColorAt(obj.count++,p.color)
   }
   stats.grains=grains.count;stats.plumes=plumes.count
   for(const obj of [grains,plumes]){
      obj.visible=!!obj.count
      if(obj.visible)for(const field of [obj.instanceMatrix,obj.instanceColor]){
         field.clearUpdateRanges();field.addUpdateRange(0,field.itemSize*obj.count);field.needsUpdate=true
      }
   }
 }
 return {grains,plumes,stats,update,publish}
}
