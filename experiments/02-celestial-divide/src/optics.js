import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Shade the road and bodywork in linear HDR before applying a single display
// transform. Filtered levels stand in for the wide and narrow lens scatter.
export function optics(renderer,scene,camera) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  if(!hdr) return ()=>renderer.render(scene,camera)
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:matchMedia('(pointer:coarse)').matches?2:4,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const uniforms={blast:{value:0},plate:{value:target.texture},speed:{value:0},gate:{value:0},aspect:{value:1}}
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 loc;
      void main(){loc=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate;
      uniform float speed,gate,aspect,blast;
      varying vec2 loc;
      vec3 field(vec2 uv,float level){return textureLod(plate,uv,level).rgb;}
      void main(){
        vec2 ray=loc-vec2(.5,.56);
        float edge=smoothstep(.23,.62,length(ray));
        float mask=smoothstep(.22,.34,abs(ray.x)*aspect)+smoothstep(.36,.47,abs(ray.y));
        float blur=edge*min(mask,1.)*(speed*.029+gate*.063);
        vec3 c=field(loc,0.);
        if(blur>.0002){
          for(int i=1;i<=5;i++) c+=field(loc-ray*blur*(float(i)/5.),.15);
          c/=6.;
        }
        vec3 near=field(loc,3.5), far=field(loc,5.7);
        c+=max(near-.59,vec3(0.))*.108 + max(far-.35,vec3(0.))*.098;
        c+=vec3(.014,.106,.23)*gate*(.22+edge);
        c*=vec3(1.01,1.02,1.04)*(1.-edge*.1);
        gl_FragColor=vec4(c+vec3(.44,.76,1.)*blast,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  return (speed,gate,blast)=>{
    uniforms.blast.value=blast
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    uniforms.speed.value=speed/80
    uniforms.gate.value=gate
    uniforms.aspect.value=camera.aspect
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    quad.render(renderer)
  }
}
