import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Shade the road and bodywork in linear HDR before applying a single display
// transform. Filtered levels stand in for the wide and narrow lens scatter.
export function optics(renderer,scene,camera,tidal) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:renderer.userData?.tour?0:matchMedia('(pointer:coarse)').matches?2:4,
    depthTexture:new T.DepthTexture(1,1),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const well=scene.getObjectByName('Singularity')
  const center=new T.Vector3(),lens=new T.Vector4()
  const uniforms={depthMap:{value:target.depthTexture},lens:{value:lens},strength:{value:0},plate:{value:target.texture},speed:{value:0},gate:{value:0},aspect:{value:1}}
  if(tidal)Object.assign(uniforms,tidal.uniforms)
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 loc;
      void main(){loc=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate,depthMap;
      uniform vec4 lens;
      uniform float strength;
      uniform float speed,gate,aspect;
      varying vec2 loc;
      ${tidal?.fragment??''}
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
        vec2 uv=deflect(loc);
        vec3 c=field(uv,0.);
        if(blur>.0002){
          const int taps=${renderer.userData?.tour?2:5};
          for(int i=1;i<=taps;i++) c+=field(uv-ray*blur*(float(i)/float(taps)),.15);
          c/=float(taps+1);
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
        ${tidal?'c=bendBody(c,uv);':''}
        c*=vec3(1.01,1.02,1.04)*(1.-edge*.1);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  const draw=(speed,gate)=>{
    renderer.getDrawingBufferSize(size)
    if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
    uniforms.speed.value=speed/80
    uniforms.gate.value=gate
    uniforms.aspect.value=camera.aspect
    renderer.setRenderTarget(target)
    if(tidal)tidal.render(renderer,target)
    else renderer.render(scene,camera)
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
  }
  draw.target=target
  return draw
}
