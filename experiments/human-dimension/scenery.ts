import * as T from 'three'
import {v} from '../jolt-vehicle-integration/track'
import {Batch,beamProfile} from '../strada-adoption/playable/pass/batch.js'
import {half,point,sample,isPass,type Pass} from '../strada-adoption/playable/pass/route'
import {terrain,town,trees} from './layout'
import {asphalt} from './work/asphalt'

export function horizon(scene:T.Scene,range:T.Texture,grain:T.Texture){
  range.wrapT=T.ClampToEdgeWrapping
  const sky=new T.Mesh(new T.SphereGeometry(3500,48,30),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{ridge:{value:range},cloud:{value:grain}},
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;uniform sampler2D ridge,cloud;
    void main(){
      vec3 r=normalize(ray);
      float y=max(0.,r.y),u=atan(r.x,r.z)/6.2831853+.46;
      vec2 c=r.xz/(.125+y);
      float n=texture2D(cloud,c*.012).r*.54+texture2D(cloud,c*.033).r*.32+texture2D(cloud,c*.087).r*.14;
      vec3 sky=mix(vec3(.84,.84,.78),vec3(.095,.315,.586),smoothstep(0.,.55,y));
      sky=mix(sky,vec3(1.,.968,.91),.87*smoothstep(.49,.7,n));
      float h=distance(r,normalize(vec3(.56,.51,-.69)));
      sky+=vec3(1.,.82,.49)*.064/(h+.012);
      vec4 peak=texture2D(ridge,vec2(u,clamp((r.y+.073)/.655,.002,.997)));
      vec3 rock=mix(peak.rgb*1.28,vec3(.49,.645,.74),.25+.58*(1.-smoothstep(.0,.27,y)));
      gl_FragColor=vec4(mix(sky,rock,peak.a),1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=5;scene.add(sky)
  return sky
}

export function pavement(scene:T.Scene,pass:Pass,chip:T.Texture){
  const g=new T.BufferGeometry(),r=pass.ribbon
  g.setAttribute('position',new T.BufferAttribute(r.positions,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(r.normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(r.uv,2))
  g.setIndex(r.indices)
  const m=asphalt(chip,false)
  m.bumpMap=chip;m.bumpScale=.014
  const road=new T.Mesh(g,m)
  road.receiveShadow=true;scene.add(road)
  const lake=new T.Mesh(new T.PlaneGeometry(8400,11800),new T.MeshStandardMaterial({color:0x28748b,roughness:.29,metalness:.22}))
  lake.rotation.x=-Math.PI/2;lake.position.z=-2000
  lake.material.onBeforeCompile=s=>{
    s.uniforms.wave={value:chip}
    s.vertexShader='varying vec2 water;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwater=position.xy;')
    s.fragmentShader='uniform sampler2D wave;varying vec2 water;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      float rip=texture2D(wave,water*vec2(.004,.033)).b;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.38,.72,.76),smoothstep(.42,.82,rip)*.47);`)
  }
  scene.add(lake)
}

const edges=[half,5.45,7,9,12,16,21,28,36,43,49]
export function slope(pass:Pass,s:number,x:number){
  const r=pass.rows[s],w=Math.abs(x),p=point(r,x)
  p.y=r.p.y+Math.sign(x)*Math.min(w,half)*r.b-.00117*half*half+terrain(s,x)
  if(w>36)p.y=T.MathUtils.lerp(p.y,-4,(w-36)/13)
  if(w>half&&x<0&&s>=1430&&s<=2500)p.y-=Math.max(w-17,0)*.2
  // Narrow the inside of the switchback before its parallel banks converge.
  if(s>2020&&s<2180&&x>18){
    const taper=Math.min(1,(s-2020)/42,(2180-s)/42)
    p.lerp(point(r,18,3),taper)
  }
  return p
}
export function foot(pass:Pass,s:number,x:number){
  const i=edges.findIndex(w=>w>=Math.abs(x)),sign=Math.sign(x)
  const a=edges[i-1]*sign,b=edges[i]*sign,u=(x-a)/(b-a),d=Math.floor(s/4)*4,t=(s-d)/4
  const p=(s:number,x:number)=>slope(pass,s,x)
  return t+u<=1?p(d,a).multiplyScalar(1-t-u).addScaledVector(p(d,b),u).addScaledVector(p(d+4,a),t):
    p(d+4,b).multiplyScalar(t+u-1).addScaledVector(p(d,b),1-t).addScaledVector(p(d+4,a),1-u)
}
function finish(b:Batch,mat:T.Material){
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(b.tone,3))
  geometry.setIndex(b.idx);geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,mat)
  mesh.receiveShadow=true
  return mesh
}
export function cut(pass:Pass,start:number,group:T.Group,rock:T.Texture){
  const earth=new Batch(),rail=new Batch()
  const rgb=(x:number)=>new T.Color(x).toArray()
  const steel=rgb(0xb2b9bb),dark=rgb(0x626b6f)
  for(let d=start;d<start+100;d+=4)for(const sign of [-1,1]){
    const bridge=d>=520&&d<760,bore=d>=1212&&d<1380
    const at=(s:number,x:number,h=0)=>point(pass.rows[s],x*sign,h)
    const a=pass.rows[d].a
    if(!bridge){
      const p=(s:number,i:number)=>slope(pass,s,edges[i]*sign)
      if(d===516||d===760||d===0||d===3896){
        const s=d===516||d===3896?d+4:d
        for(let i=0;i<edges.length-1;i++){
          const a=p(s,i),b=p(s,i+1)
          earth.face(a,b,b.clone().setY(-6),a.clone().setY(-6),rgb(0x827967))
        }
      }
      for(let j=0;j<(bore?2:edges.length-1);j++){
        const tint=j===0?0x8c8478:town(d)>.3&&j<6?0x978d7b:sign<0&&j>5?0x716959:j<3?0x656338:0x525a32
        earth.face(p(d,j),p(d,j+1),p(d+4,j+1),p(d+4,j),rgb(tint))
      }
    }
    if(bridge||bore)continue
    if(town(d)>.32){
      rail.box(at(d+2,half+.13,.075),.26,.15,4.02,a,rgb(0xb5afa1))
      continue
    }
    for(let i=1;i<beamProfile.length;i++){
      const [x,h]=beamProfile[i-1],[y,k]=beamProfile[i]
      rail.face(at(d,half+x,h),at(d,half+y,k),at(d+4,half+y,k),at(d+4,half+x,h),i%3?steel:dark)
    }
    rail.box(at(d,half+.16,.34),.12,.99,.13,a,dark)
    if(d%12===0)rail.box(at(d,half-.02,.72),.06,.105,.23,a,sign<0?rgb(0xff600c):rgb(0xffffff))
  }
  if(earth.pos.length){
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
    mineral(mat,rock)
    group.add(finish(earth,mat))
  }
  if(rail.pos.length){
    const m=finish(rail,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.4,roughness:.45}))
    m.castShadow=true;group.add(m)
  }
}

export function mineral(mat:T.Material,stone:T.Texture){
  mat.onBeforeCompile=s=>{
    s.uniforms.stoneTex={value:stone}
    s.vertexShader='varying vec3 rock;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec4 pos=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        pos=instanceMatrix*pos;
      #endif
      rock=pos.xyz;
      #include <project_vertex>`)
    s.fragmentShader='varying vec3 rock; uniform sampler2D stoneTex;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 t=vec2(rock.x+.48*rock.z,rock.z*.82-rock.y);
      vec4 fine=texture2D(stoneTex,t*.105);
      float broad=texture2D(stoneTex,t*vec2(.016,.045)).b;
      diffuseColor.rgb*=max(.17,.93+(fine.b-.5)*1.62+(broad-.5)*1.65);
    `)
  }
}
export function building(mat:T.MeshStandardMaterial){
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 atlas;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\natlas=vec2(uv1.x,1.-uv1.y);')
    s.fragmentShader='varying vec2 atlas;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 tile=atlas+fract(vec2(vMapUv.x,1.-vMapUv.y))*(376./3072.);
      diffuseColor.rgb*=texture2D(map,vec2(tile.x,1.-tile.y)).rgb;
    `)
  }
}
export function engineer(o:T.Mesh,pass:Pass,tunnel:boolean){
  const lane=pass.road.lanes[tunnel?3:1]
  if(!isPass(lane))throw Error('Missing surveyed lane')
  const pos=o.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const d=-pos.getZ(i)
    const s=tunnel?d/176*lane.length:(d+24)/232*lane.length
    const station=sample(lane,s)
    const x=pos.getX(i),y=pos.getY(i)
    const p=point(station,x,y+(tunnel?.025:-.07)+.00117*x*x)
    if(s<0||s>lane.length){
      const t=s<0?s:s-lane.length
      p.addScaledVector(v(Math.sin(station.a),station.g,-Math.cos(station.a)),t)
    }
    pos.setXYZ(i,p.x,p.y,p.z)
  }
  pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
  o.castShadow=true;o.receiveShadow=true
}

export function distant(t:T.Texture){
  // Two crossed crown views per species from the 4 x 5 authored compass atlas.
  const mat=new T.MeshLambertMaterial({map:t,alphaTest:.39,side:T.DoubleSide})
  return trees.map((name,i)=>{
    const [width,h]=[[17.37,19.37],[18.54,19.09],[16.42,22.58],[11.125,22.224],[3.957,16.827]][i]
    const p:number[]=[],uv:number[]=[],idx:number[]=[]
    for(const j of [0,1]){
      for(let k=0;k<4;k++){
        const u=k%2,y=k>>1,x=(u-.5)*width
        p.push(j?0:x,h*y-.52,j?x:0);uv.push((j+u)/4,1-(i+1-y)/5)
      }
      const n=4*j;idx.push(n,n+1,n+3,n,n+3,n+2)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    const o=new T.Mesh(g,mat);o.name=name;return o
  })
}
