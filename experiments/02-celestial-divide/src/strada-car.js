// STR1 finish codes and livery functions from the supplied Strada source.
// See STRADA-LICENSE.txt. The destination owns its own Three.js buffers.
import * as T from 'three'
import {liveryShader} from './strada-livery.js'
import {contactShadow} from './car.js'

const names=['Corsa 6S','Falco R','Strale 82']
function geometry({position,normal,finish,index}){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(position,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  g.setAttribute('finish',new T.BufferAttribute(finish,2))
  g.setIndex(new T.BufferAttribute(index,1))
  g.computeBoundingSphere()
  return g
}

// One material for body, wheels and calipers. The first byte identifies
// the original surface, the second holds Blender's per-vertex occlusion.
function coachMaterial(data,brake){
  const material=new T.MeshStandardMaterial({side:T.DoubleSide})
  material.name='Strada'
  material.onBeforeCompile=shader=>{
    shader.uniforms.coachFinish={value:new T.Vector4().fromArray(data.design)}
    shader.uniforms.paintRGB={value:new T.Color().fromArray(data.paint)}
    shader.uniforms.stopping=brake
    shader.vertexShader='attribute vec2 finish; varying vec2 surfaceTag; varying vec3 localPoint;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        surfaceTag=finish;
        localPoint=position;`)
    shader.fragmentShader=liveryShader+`
      uniform vec3 paintRGB;
      uniform float stopping;
      varying vec2 surfaceTag;
      varying vec3 localPoint;
      vec3 pigment(int m){
        if(m==0)return coachFinish.x>.5?racingPaint(paintRGB,localPoint):paintRGB;
        if(m==1)return vec3(.025,.038,.049);
        if(m==2)return vec3(.032,.035,.042);
        if(m==3)return vec3(.021,.022,.026);
        if(m==4)return vec3(.38,.395,.427);
        if(m==5)return vec3(.58,.584,.589);
        if(m==6)return vec3(.072,.071,.074);
        if(m==7)return vec3(.39,.009,.023);
        if(m==8||m==9)return vec3(.54,.014,.028);
        if(m==10)return localPoint.z< -1.38?vec3(.143,.174,.198):vec3(.74,.81,.94);
        if(m==11)return vec3(.91,.891,.813);
        if(m==12)return vec3(.02,.197,.54);
        if(m==13)return vec3(.95,.634,.038);
        if(m==14)return vec3(.053,.056,.064);
        if(m==15)return coachFinish.z>.5?forgedRim(coachFinish.z):vec3(.126,.14,.164);
        if(m==16)return vec3(.74,.053,.015);
        if(m==17)return vec3(.23,.22,.21);
        if(m==18)return vec3(.092,.091,.088);
        if(m==19)return vec3(.018,.021,.023);
        return vec3(.39,.357,.293);
      }
    `+shader.fragmentShader
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      int tag=int(surfaceTag.x+.5);
      float occlusion=mix(.09,1.,surfaceTag.y/255.);
      bool metal=tag==4||tag==5||tag==15||tag==17;
      diffuseColor.rgb=pow(pigment(tag),vec3(1.72))*occlusion;
      if(tag==9||tag==8)totalEmissiveRadiance=vec3(1.,.032,.013)*((tag==9?1.88:.12)+stopping*3.1);
      if(tag==10&&localPoint.z< -1.45)totalEmissiveRadiance=vec3(.62,.81,1.)*.85;
      if(tag==11)totalEmissiveRadiance=diffuseColor.rgb*.16;
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=tag==0?(coachFinish.y==1.?.46:.21):tag==1?.115:metal?.32:tag==9?.22:.66;
    `).replace('#include <metalnessmap_fragment>',`
      float metalnessFactor=metal?.84:tag==0?.46:tag==1?.27:.04;
    `).replace('#include <opaque_fragment>',`
      outgoingLight*=mix(.36,1.,occlusion);
      #include <opaque_fragment>`)
  }
  return material
}

export function stradaCar(data){
  const root=new T.Group(),brake={value:0}
  root.name=names[data.id]
  if(!root.name)throw Error('Unknown Alpine car')
  const material=coachMaterial(data,brake)
  function add(g){
    const mesh=new T.Mesh(g,material)
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
    return mesh
  }
  add(geometry(data.body))
  if(data.calipers)add(geometry(data.calipers))
  const wheels=[],wheel=geometry(data.wheel)
  for(const z of [data.rear,data.front]){
    const radius=z>0?data.radius:data.frontRadius
    for(const sign of [-1,1]){
      const rim=add(wheel)
      rim.position.set(sign*data.offset,radius,z)
      rim.scale.set(sign,radius/data.radius,sign*radius/data.radius)
      rim.rotation.order='YXZ'
      wheels.push(rim)
    }
  }
  contactShadow(root,wheels)
  return {root,update(speed,steer,braking,dt,storm,phase){
    brake.value=braking?1:0
    wheels.forEach((rim,i)=>{
      if(phase)rim.rotation.x=phase[i]
      rim.rotation.x-=speed*dt/(i<2?data.radius:data.frontRadius)
      if(i>=2)rim.rotation.y=-steer*.33
    })
  }}
}
