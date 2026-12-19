import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Shade the road and bodywork in linear HDR before applying a single display
// transform. Filtered levels stand in for the wide and narrow lens scatter.
export function optics(renderer,scene,camera) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:matchMedia('(pointer:coarse)').matches?2:4,
    depthTexture:new T.DepthTexture(1,1),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  // Keep two sparse, half-resolution history samples. Never recycle the
  // composited result, otherwise refraction accumulates on the racing line.
  const history=Array.from({length:2},()=>new T.WebGLRenderTarget(1,1,{type:target.texture.type}))
  let next=0,last=-1,previousView=-1,warm=0
  const copy=new FullScreenQuad(new T.ShaderMaterial({
    uniforms:{source:{value:target.texture}},depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D source;
      void main(){gl_FragColor=textureLod(source,v,1.);}`
  }))
  const well=scene.getObjectByName('Singularity')
  const center=new T.Vector3(),lens=new T.Vector4()
  const uniforms={depthMap:{value:target.depthTexture},lens:{value:lens},strength:{value:0},past:{value:null},older:{value:null},fold:{value:0},plate:{value:target.texture},clock:{value:0},fault:{value:0},speed:{value:0},gate:{value:0},aspect:{value:1}}
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 loc;
      void main(){loc=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate,past,older,depthMap;
      uniform vec4 lens;
      uniform float strength;
      uniform float speed,gate,aspect,clock,fault,fold;
      varying vec2 loc;
      vec3 field(vec2 uv,float level){return textureLod(plate,uv,level).rgb;}
      // Deflect background rays towards the well. Both ends of the sample
      // must be beyond the lens plane, so near silhouettes stay intact.
      vec2 deflect(vec2 uv){
        if(strength<=0.)return uv;
        vec2 delta=uv-lens.xy;
        vec2 impact=delta*vec2(aspect,1.)/lens.w;
        float r=length(impact);
        if(r<1.4||r>5.6)return uv;
        float reach=smoothstep(1.4,2.86,r)*(1.-smoothstep(3.25,5.6,r));
        // Keep plasma streaks continuous across foreground debris. Their
        // own lens equation already accounts for the bent paths.
        float elevation=dot(impact,vec2(-.1392,.9902));
        reach*=smoothstep(.62,1.46,abs(elevation-.79));
        vec2 sampleUV=uv-delta*(strength*reach*.58/(r*r));
        float surface=min(textureLod(depthMap,uv,0.).r,textureLod(depthMap,sampleUV,0.).r);
        return mix(uv,sampleUV,smoothstep(lens.z,lens.z+.000035,surface));
      }
      void main(){
        vec2 ray=loc-vec2(.5,.56);
        float edge=smoothstep(.23,.62,length(ray));
        float mask=smoothstep(.22,.34,abs(ray.x)*aspect)+smoothstep(.36,.47,abs(ray.y));
        float blur=edge*min(mask,1.)*(speed*.029+gate*.063);
        vec2 p=ray*vec2(aspect,1.);
        float guard=smoothstep(.096,.31,length(vec2(p.x,min(.0,p.y)*.17+max(0.,p.y))));
        float energy=guard*max(fault,fold);
        vec2 uv=loc;
        float rim=0.;
        // Reflect the sky across moving radial facets. Opposite banks
        // counter-rotate and the lower central wedge stays on the road.
        if(fold>.001&&guard>0.){
          float az=atan(p.y,abs(p.x)+.0001);
          float opening=.42+.085*sin(clock*2.5);
          float sector=floor((az+.36)/opening);
          float side=mod(sector,2.)*2.-1.;
          float mid=(sector+.5)*opening-.36;
          float theta=mid+side*(az-mid)+.21*side+.085*sin(clock*2.+sector);
          float r=length(p)*(.84+.14*cos(sector+clock));
          vec2 other=vec2(sign(p.x)*cos(theta),sin(theta))*r;
          float act=fold*guard*smoothstep(.14,.58,loc.y);
          uv+=act*(other-p)/vec2(aspect,1.);
          float seam=abs(abs(mid-az)-opening*.5)*length(p);
          rim=act*exp(-seam*490.);
        }
        // Thread the real earlier silhouettes through the present. Use
        // coherent streaks along the shear direction, plus torn scan lines.
        float v=loc.y+.096*sin(loc.x*4.1+clock*2.3);
        float line=floor(v*640.);
        float noise=fract(sin(line*44.27)*983.834);
        float slice=fract(sin(floor(v*26.)*71.+floor(clock*8.))*425.4);
        float tear=guard*fault*smoothstep(.18,.69,loc.y);
        float shift=tear*(step(.68,slice)*(slice-.79)*.38+.028*sin(v*49.+clock*4.)+.016*noise);
        uv.x+=shift;
        uv=1.-abs(1.-abs(uv));
        uv=deflect(uv);
        vec3 c=field(uv,0.);
        if(tear>.001){
          vec2 drag=vec2(.058*noise+.017,.013*sin(v*20.))*tear;
          vec3 old=texture2D(past,uv-drag).rgb;
          vec3 ghost=texture2D(older,uv+drag*1.65).rgb;
          c=mix(c,mix(old,ghost,smoothstep(.18,.85,noise)),tear*(.37+.55*noise));
          c+=abs(old-ghost)*vec3(.15,.26,.32)*tear;
        }
        if(energy>.001){
          float fringe=(.0014*fold+.0035*fault)*guard;
          c.r=mix(c.r,field(uv+vec2(fringe,0.),0.).r,.58);
          c.b=mix(c.b,field(uv-vec2(fringe,0.),0.).b,.58);
        }
        c+=rim*vec3(.39,.68,.81);
        if(blur>.0002){
          for(int i=1;i<=5;i++) c+=field(uv-ray*blur*(float(i)/5.),.15);
          c/=6.;
        }
        vec3 near=field(uv,3.5), far=field(uv,5.7);
        c+=max(near-.59,vec3(0.))*.108 + max(far-.35,vec3(0.))*.098;
        if(strength>0.){
          // Energy from the brightest gas scatters through the lens.
          vec2 dx=vec2(.023/aspect,0.);
          vec3 streak=field(uv-dx,3.6)+field(uv+dx,3.6);
          streak+=field(uv-dx*3.,4.6)+field(uv+dx*3.,4.6);
          float dist=length((loc-lens.xy)*vec2(aspect,1.))/lens.w;
          float scatter=mix(.032,.103,smoothstep(.85,1.3,dist));
          c+=strength*(max(streak-vec3(2.9),0.)*.014+max(field(uv,6.7)-.23,vec3(0.))*scatter);
        }
        c+=vec3(.009,.044,.104)*gate*(.15+edge);
        c*=vec3(1.01,1.02,1.04)*(1.-edge*.1);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  return (speed,gate,time,fold,fault,view)=>{
    uniforms.clock.value=time
    uniforms.fold.value=fold
    renderer.getDrawingBufferSize(size)
    if(target.width!==size.x||target.height!==size.y||time<last||previousView!==view){
      warm=0
      last=-1
      previousView=view
      target.setSize(size.x,size.y)
      for(const frame of history)frame.setSize(Math.max(1,size.x>>1),Math.max(1,size.y>>1))
    }
    uniforms.past.value=history[1-next].texture
    uniforms.older.value=history[next].texture
    uniforms.fault.value=warm===2?fault:0
    uniforms.speed.value=speed/80
    uniforms.gate.value=gate
    uniforms.aspect.value=camera.aspect
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    uniforms.strength.value=0
    if(well?.visible){
      center.copy(well.position).applyMatrix4(camera.matrixWorldInverse)
      if(center.z < -camera.near){
        const radius=well.scale.x*camera.projectionMatrix.elements[5]/(-2*center.z)
        center.applyMatrix4(camera.projectionMatrix).multiplyScalar(.5).addScalar(.5)
        lens.set(center.x,center.y,center.z,radius)
        uniforms.strength.value=well.material.uniforms.power.value
      }
    }
    quad.render(renderer)
    if(time-last>=.095){
      renderer.setRenderTarget(history[next])
      copy.render(renderer)
      renderer.setRenderTarget(null)
      last=time
      next=1-next
      warm=Math.min(2,warm+1)
    }
  }
}
