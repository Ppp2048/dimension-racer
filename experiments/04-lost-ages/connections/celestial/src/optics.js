import {matchLight,projection} from './match-light.js'
import * as T from 'three'
import {air,airGLSL} from '../series/air.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Shade the road and bodywork in linear HDR before applying a single display
// transform. Filtered levels stand in for the wide and narrow lens scatter.
export function optics(renderer,scene,camera,video) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  if(!hdr) return ()=>renderer.render(scene,camera)
  const match=matchLight(video)
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:matchMedia('(pointer:coarse)').matches?2:4,
    generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const sky=air(renderer,scene,camera,target,{contact:1.15,beams:.7,lamps:.42,crisp:.45,haze:.0032,head:.09,shade:[.16,.15,.26]})
  const uniforms={...sky.uniforms,...match.uniforms,sceneDepth:{value:target.depthTexture},emergence:{value:0},storm:{value:0},blast:{value:0},plate:{value:target.texture},speed:{value:0},gate:{value:0},aspect:{value:1}}
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 loc;
      void main(){loc=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate;
      uniform float speed,gate,aspect,blast,storm,emergence;
      varying vec2 loc;
      ${projection}
      ${airGLSL}
      // A sub-pixel triangle can extrapolate occlusion below zero at
      // an MSAA sample. Never spread a non-finite mip through the bloom.
      vec3 field(vec2 uv,float level){
        vec3 c=textureLod(plate,uv,level).rgb;
        if(any(isnan(c))||any(isinf(c))){
          c=texelFetch(plate,ivec2(uv*vec2(textureSize(plate,0))),0).rgb;
          if(any(isnan(c))||any(isinf(c)))return vec3(.012);
          if(level>2.)return vec3(0.);
        }
        return c;
      }
      void main(){
        vec2 ray=loc-vec2(.5,.56);
        float edge=smoothstep(.23,.62,length(ray));
        float mask=smoothstep(.22,.34,abs(ray.x)*aspect)+smoothstep(.36,.47,abs(ray.y));
        float blur=edge*min(mask,1.)*(speed*.029+gate*.063);
        // Radial shutter blur on the road only, behind the near vehicle.
        if(storm>0.){
          blur+=smoothstep(.966,.983,texture(sceneDepth,loc).r)*storm*speed*.23*smoothstep(.35,.64,abs(ray.x)*aspect)*(1.-smoothstep(.39,.53,loc.y));
        }
        // Heat refraction at the expanding pressure front. The impact
        // envelope is monotonic and only present when full effects are on.
        vec2 uv=loc;
        vec3 flare=vec3(0.);
        if(blast>.001){
          vec2 centre=loc-vec2(.50,.292);
          float dist=length(centre*vec2(aspect,1.));
          float age=max(0.,-log(blast/1.15)/9.8);
          float shock=exp(-abs(dist-age*2.49)*38.)*exp(-age*5.);
          uv-=centre*shock*.074;
          float fill=exp(-dist*6.1);
          float streak=exp(-abs(centre.y)*162.-abs(centre.x)*4.8);
          flare=vec3(.47,.74,1.)*(blast*(.086+1.19*fill+.85*streak)*exp(-age*7.)+.15*shock);
        }
        vec3 c=field(uv,storm*.67);
        if(blur>.0002){
          for(int i=1;i<=5;i++) c+=field(uv-ray*blur*(float(i)/5.),.15+storm*.7);
          c/=6.;
        }
        c=breathe(c,uv);
        // Warm the sunlit side and let the shade fall away, as film does.
        float tone=dot(c,vec3(.2126,.7152,.0722));
        c=mix(vec3(tone),c,.9)*mix(vec3(.80,.86,1.),vec3(1.09,1.01,.92),smoothstep(.03,.62,tone));
        c*=mix(.74,1.1,smoothstep(.02,.5,tone));
        vec3 near=field(uv,3.5), far=field(uv,5.7);
        c+=max(near-.59,vec3(0.))*.108 + max(far-.35,vec3(0.))*.098;
        if(emergence>0.){
          // Continue the aperture over distant scenery. Protect foreground
          // paint and tail lamps with the resolved world depth.
          float z=texture(sceneDepth,loc).r;
          float back=smoothstep(.979,.992,z);
          float falloff=exp(-1.4*dot(ray*vec2(aspect,1.),ray*vec2(aspect,1.)));
          c+=vec3(1.32,2.1,2.88)*back*falloff*emergence;
        }
        c+=vec3(.014,.106,.23)*gate*(.22+edge);
        c*=vec3(1.01,1.02,1.04)*(1.-edge*.1);
        if(storm>0.){
          float lum=dot(c,vec3(.2126,.7152,.0722));
          vec3 graded=mix(c,vec3(lum),.14)*mix(vec3(.48,.61,.76),vec3(1.08,.98,.94),smoothstep(.22,1.32,lum));
          graded+=max(far-.145,vec3(0.))*.115;
          c=mix(c,graded*vec3(.62,.81,.75)*(1.-edge*.38),storm);
        }
        gl_FragColor=vec4(c+flare,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if(storm>0.){
          // Compress sunset reflections into the blue-green shadow range
          // while preserving tail-lamp red and the gold at the vanishing point.
          vec3 rgb=gl_FragColor.rgb;
          float y=dot(rgb,vec3(.2126,.7152,.0722));
          float lamp=smoothstep(.12,.44,rgb.r-max(rgb.b,rgb.g));
          float rim=smoothstep(.50,.95,y);
          vec3 slate=vec3(.005,.025,.032)+vec3(.56,.70,.74)*y;
          slate=mix(slate,rgb,clamp(.9*lamp+.86*rim,0.,1.));
          float horizon=exp(-abs(loc.y-.54)*10.);
          slate+=vec3(.135,.165,.18)*horizon*(1.-smoothstep(.13,.4,y)*.6);
          // Amber light spilling out of the near-white portal core.
          float amber=smoothstep(.21,.44,rgb.r-rgb.b)*smoothstep(.47,.95,rgb.g);
          slate+=vec3(.19,.048,-.12)*amber;
          vec3 exposed=matchLight(slate,loc);
          // Feather depth discontinuities against the resolved MSAA colour.
          vec2 texel=1./vec2(textureSize(sceneDepth,0));
          float d=texture(sceneDepth,loc).x;
          vec4 dt=vec4(texture(sceneDepth,loc+vec2(texel.x,0.)).x,
                       texture(sceneDepth,loc-vec2(texel.x,0.)).x,
                       texture(sceneDepth,loc+vec2(0.,texel.y)).x,
                       texture(sceneDepth,loc-vec2(0.,texel.y)).x);
          float edgeWeight=dot(smoothstep(vec4(.001),vec4(.009),abs(dt-d)),vec4(.26));
          vec3 filtered=mix(exposed,slate,min(.84,edgeWeight));
          gl_FragColor.rgb=mix(rgb,filtered,storm);
        }
      }`
  }))
  /** Story shots stand close to the cars: tell the bounced light where they are. */
  const bodies=list=>{
    uniforms.airEase.value=list.length?1:0
    uniforms.airBody.value.forEach((v,i)=>{const o=list[i];if(!o)v.set(0,0,0,0);else{const p=o.position.clone();p.y+=.6;p.applyMatrix4(camera.matrixWorldInverse);v.set(p.x,p.y,p.z,3.5)}})
  }
  const finish=(speed,gate,blast,storm,car,coat,veil=0)=>{
    uniforms.emergence.value=veil
    uniforms.storm.value=storm
    uniforms.blast.value=blast
    renderer.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    uniforms.speed.value=speed/80
    uniforms.gate.value=gate
    uniforms.aspect.value=camera.aspect
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    sky.render()
    if(storm)match.update(camera,car,coat)
    quad.render(renderer)
  }
  finish.bodies=bodies
  return finish
}
