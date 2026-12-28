import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {frame,ramp} from './course.js'
import {arches,REACH} from './encounters.js'
import {STORY} from './story/on.js'
import {dress,fluted,maps} from './story/stone.js'

// Branch radius is conserved across splits. Merge the twigs once so the
// moving fossil is a single draw, even when there are hundreds of branches.
function fossil(random){
  const parts=[]
  function limb(p,dir,len,r,level){
    const mid=p.clone().addScaledVector(dir,len*.55)
    mid.z+=(random()-.5)*len*.21
    const end=p.clone().addScaledVector(dir,len)
    const curve=new T.CatmullRomCurve3([p,mid,end])
    const shape=new T.TubeGeometry(curve,4,r,level>1?7:4,false)
    const pos=shape.attributes.position
    for(let i=0;i<pos.count;i++){
      const t=shape.attributes.uv.getX(i)
      const a=new T.Vector3().fromBufferAttribute(pos,i).lerp(curve.getPointAt(t),t*(level?.29:.94))
      pos.setXYZ(i,a.x,a.y,a.z)
    }
    parts.push(shape)
    if(!level)return
    const tip=dir.clone().add(new T.Vector3(random()*.33-.16,.11,random()*.29-.15)).normalize()
    limb(end,tip,len*.77,r*.68,level-1)
    for(let j=0;j<2;j++){
      const a=random()*4+j*Math.PI
      const b=dir.clone().add(new T.Vector3(Math.sin(a),-.16,Math.cos(a))).normalize()
      limb(j?mid:end,b,len*(.43+.28*random()),r*.48,level-1)
    }
  }
  limb(new T.Vector3(),new T.Vector3(0,1,0),3.96,.77,5)
  return mergeGeometries(parts)
}
function column(){
  const shapes=[new T.CylinderGeometry(.91,1.31,12.9,18).translate(0,6.45,0)]
  for(const y of [.12,.54,1.15,4,8.2,11.7,12.2,12.68])
    shapes.push(new T.CylinderGeometry(1.43-y*.023,1.48-y*.023,.23,24).translate(0,y,0))
  return mergeGeometries(shapes)
}
// Weathered surfaces that crumble into embers at the root. Fine relief comes
// from the same photograph, so cracks and stains line up with the colour.
function crumble(material,{height,cracks}){
  material.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vBody;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBody=position;')
    s.fragmentShader=`varying vec3 vBody;
      float grit(vec3 p){return fract(sin(dot(floor(p),vec3(12.99,78.23,37.72)))*43758.5);}
      float cloud(vec3 p){
        vec3 f=fract(p);f*=f*(3.-2.*f);
        return mix(mix(mix(grit(p),grit(p+vec3(1,0,0)),f.x),mix(grit(p+vec3(0,1,0)),grit(p+vec3(1,1,0)),f.x),f.y),
          mix(mix(grit(p+vec3(0,0,1)),grit(p+vec3(1,0,1)),f.x),mix(grit(p+vec3(0,1,1)),grit(p+vec3(1,1,1)),f.x),f.y),f.z);
      }
      `+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      float broad=cloud(vBody*${(6/height).toFixed(3)}),fine=cloud(vBody*${(30/height).toFixed(3)});
      float root=vBody.y/${height.toFixed(3)}-.02-.2*(.62*broad+.38*fine);
      if(root<0.)discard;`)
      .replace('#include <map_fragment>',`#include <map_fragment>
      diffuseColor.rgb*=.5+.75*broad*fine+.45*fine;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float vein=abs(cloud(vBody*${(13/height).toFixed(3)}+fine*.35)-.5);
      float hot=(1.-smoothstep(0.,.018,vein))*smoothstep(.42,.7,broad)*${cracks.toFixed(2)};
      totalEmissiveRadiance+=vec3(2.6,.5,.09)*(hot+${STORY?'.8*exp(-root*88.)':'1.5*exp(-root*52.)'});`)
  }
  material.customProgramCacheKey=()=>'crumble-'+height.toFixed(3)
  return material
}
export async function ruins(scene){
  let seed=216
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const texture=await new T.TextureLoader().loadAsync('./marble_cliff_01_diffuse_1k.jpg')
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.colorSpace=T.SRGBColorSpace
  texture.repeat.set(2,4)
  const ember=new T.MeshBasicMaterial({color:new T.Color(2.6,.42,.085)})
  const tree=fossil(random),pillar=STORY?fluted():column()
  tree.computeBoundingBox()
  const surface=STORY?{}:{map:texture,bumpMap:texture},photos=STORY&&await maps()
  const material=crumble(new T.MeshStandardMaterial({...surface,color:0x9b8b84,bumpScale:5,roughness:.92}),{height:tree.boundingBox.max.y,cracks:.75})
  const bronze=crumble(new T.MeshStandardMaterial({...surface,color:0xcdbda6,bumpScale:4,roughness:.8,metalness:0}),{height:12.8,cracks:.9})
  if(STORY){
    // The columns are the causeway's own marble. The trees have been stone for longer.
    bronze.color.setHex(0xd8d0c4);bronze.roughness=.62
    dress(bronze,photos,{scale:.30,fine:1.5,bump:.55,stain:.62})
    dress(material,photos,{scale:.42,fine:2.1,bump:1.3,tone:[.92,.86,.82]})
  }
  const veil=new T.ShaderMaterial({
    uniforms:{clock:{value:0},shown:{value:0},hole:{value:0}},
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float clock,shown,hole;varying vec2 p;
      float n(vec2 q){return fract(sin(dot(floor(q),vec2(12.99,78.23)))*43758.5);}
      void main(){
        // The tear follows the arch and opens before the car arrives.
        float r=length(p*vec2(.82,1.));
        float rim=1.-smoothstep(13.,16.8,r);
        float slip=(n(vec2(3.,p.y*1.7+floor(clock*9.)))-.5)*2.2;
        float cells=n(vec2((p.x+slip)*.9,p.y*2.6));
        float scan=.5+.5*sin(p.y*9.-clock*7.);
        float edge=exp(-abs(r-hole)*.55);
        float body=step(.8,cells)*.34+scan*.035;
        float open=smoothstep(hole-.6,hole+.9,r);
        vec3 c=mix(vec3(.16,.42,1.),vec3(1.,.46,.13),n(vec2((p.x+slip)*.35,p.y*.8)));
        gl_FragColor=vec4(c*(body+edge*1.7*step(.05,hole))*open*rim*shown*smoothstep(-1.,3.5,p.y),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const events=arches.map(({s,type})=>{
    const p=frame(s),geo=type==='tree'?tree:pillar
    geo.computeBoundingBox()
    const scale=27.4/geo.boundingBox.max.y
    const anchor=new T.Group()
    anchor.position.set(p.x,p.y,p.z)
    anchor.rotation.y=-p.h
    const halves=[-1,1].map(side=>{
      const half=new T.Mesh(geo,type==='tree'?material:bronze)
      half.position.x=side*REACH
      half.scale.setScalar(scale)
      anchor.add(half)
      return {side,half}
    })
    const chips=new T.InstancedMesh(new T.IcosahedronGeometry(.17),ember,90)
    chips.frustumCulled=false
    const tear=new T.Mesh(new T.PlaneGeometry(42,20).translate(0,9,0),veil.clone())
    tear.renderOrder=2
    anchor.add(chips,tear)
    scene.add(anchor)
    return {s,anchor,halves,chips,tear}
  })
  // Dead groves and the disintegrating outer colonnade are off the current.
  const sites=[[246,-1,tree],[845,1,pillar],[1460,1,tree],[1870,-1,pillar],[2320,-1,tree]]
  const dummy=new T.Object3D()
  const banks=sites.map(([s,side,geo])=>{
    const group=new T.InstancedMesh(geo,geo===tree?material:bronze,14)
    for(let i=0;i<14;i++){
      const p=frame(s+10*i,side*(38+random()*19))
      dummy.position.set(p.x,p.y-19+random()*16,p.z)
      dummy.rotation.set(random()*.67,-p.h,side*(random()-.4))
      dummy.scale.setScalar(.65+random()*2.64)
      dummy.updateMatrix()
      group.setMatrixAt(i,dummy.matrix)
    }
    scene.add(group)
    return {group,s}
  })
  return (distance,t,limited)=>{
    for(const {s,group} of banks){
      group.visible=Math.abs(distance-s)<490
      group.position.y=limited?0:Math.sin(t*.6+s)*2.2
    }
    for(const {s,anchor,halves,chips,tear} of events){
      const gap=s-distance
      anchor.visible=gap<300&&gap>-16
      if(!anchor.visible)continue
      // Both halves climb out of the void and lock together well ahead.
      const u=ramp(gap,268,112)
      const join=1-(1-u)**3
      const settle=limited?0:Math.sin(Math.min(1,u*1.25)*Math.PI)*.09
      for(const {side,half} of halves){
        half.position.y=-46*(1-join)-1.4
        half.rotation.set(0,side*2.2*(1-join),side*(-.7+1.56*join+settle+(limited?0:.012*Math.sin(t*1.3+s))))
      }
      dummy.rotation.set(0,0,0)
      for(let i=0;i<90;i++){
        const q=(i*.618+(limited?0:t*.17))%1
        const a=q*Math.PI,r=1+(1-join)*(1.4+Math.sin(i*7.1))+.07*Math.sin(i*3.3+t*2)
        dummy.position.set(-Math.cos(a)*20*r,Math.sin(a)*18*r-26*(1-join),Math.sin(i*5.7)*2.6)
        dummy.scale.setScalar(Math.sin(a)*(.35+.9*join)*(.5+.5*Math.sin(i*2.9)**2))
        dummy.updateMatrix()
        chips.setMatrixAt(i,dummy.matrix)
      }
      const {clock,shown,hole}=tear.material.uniforms
      clock.value=limited?0:t
      shown.value=ramp(gap,170,120)*(1-ramp(gap,2,-10))
      hole.value=17*ramp(gap,112,34)**1.6
      chips.instanceMatrix.needsUpdate=true
    }
  }
}
