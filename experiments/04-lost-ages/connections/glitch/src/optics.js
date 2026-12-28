import * as T from 'three'
import {air,airGLSL,airStory} from '../series/air.js'
import {glow} from './story/glow.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Shade the road and bodywork in linear HDR before applying a single display
// transform. Filtered levels stand in for the wide and narrow lens scatter.
export function optics(renderer,scene,camera,story=false) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const size=new T.Vector2()
  const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,samples:matchMedia('(pointer:coarse)').matches?2:4,
    depthTexture:new T.DepthTexture(1,1),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const well=scene.getObjectByName('Singularity')
  const heart=new T.Vector3(),center=new T.Vector3(),lens=new T.Vector4()
  const sky=air(renderer,scene,camera,target,{contact:1.2,beams:.75,lamps:.42,crisp:.45,haze:.0036,head:.32,shade:[.13,.11,.17],...story&&{rich:true,haze:.0019,contact:1.05,bounce:1.25,shade:[.10,.09,.13],touch:.6}})
  const uniforms={...sky.uniforms,afterglow:{value:0},depthMap:{value:target.depthTexture},lens:{value:lens},strength:{value:0},plate:{value:target.texture},speed:{value:0},gate:{value:0},aspect:{value:1},...story&&{tape:{value:0},drain:{value:0},dim:{value:0},slide:{value:0},now:{value:0}}}
  const quad=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 loc;
      void main(){loc=uv;gl_Position=vec4(position,1.);}`,
    fragmentShader:`
      uniform sampler2D plate,depthMap;
      uniform vec4 lens;
      uniform float strength,afterglow;
      uniform float speed,gate,aspect;
      varying vec2 loc;
      ${story?airStory:airGLSL}
      ${story?`uniform float tape,drain,dim,slide,now;
      float rough(float x){return fract(sin(x*127.1)*43758.5453);}
      // A picture pulled off its reel: whole bands slip sideways, and a bright seam runs through them.
      vec2 reel(vec2 uv){
        float k=abs(tape);if(k<.002)return uv;
        float beat=floor(now*28.),band=floor(uv.y*mix(9.,34.,rough(beat)))+beat*7.;
        float jump=step(.52,rough(band))*(rough(band+3.)-.5)*.11+(rough(floor(uv.y*240.)+beat)-.5)*.010;
        return uv+vec2(k*(jump+.016*sin(uv.y*21.+now*31.)),k*.05*(fract(now*3.1*sign(tape))-.5));
      }
      float band(float h,float at,float w){float d=abs(fract(h-at+.5)-.5);return 1.-smoothstep(w*.55,w,d);}`:''}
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
        blur+=afterglow*edge*.109;
        vec2 uv=deflect(${story?'reel(loc)':'loc'});
        vec3 c=field(uv,0.);
        if(blur>.0002){
          for(int i=1;i<=5;i++) c+=field(uv-ray*blur*(float(i)/5.),.15);
          c/=6.;
        }
        c=breathe(c,uv);
        float tone=dot(c,vec3(.2126,.7152,.0722));
        c=mix(vec3(tone),c,.94)*mix(vec3(.82,.87,1.),vec3(1.1,1.,.89),smoothstep(.03,.6,tone));
        c*=mix(.72,1.12,smoothstep(.02,.5,tone));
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
        if(afterglow>0.){
          // Warm scattered portal light fades from the sky and the clear
          // coat together. Hold the darkest parts of the silhouette.
          float bright=smoothstep(.035,.72,dot(c,vec3(.21,.72,.07)));
          float mist=.072+.46*bright+.72*edge+.28*max(far.r-.14,0.);
          c+=afterglow*vec3(1.42,.78,.21)*mist;
        }
        ${story?`
        float k=abs(tape);
        if(k>.002){
          // Red and blue arrive at different times.
          vec3 a=field(uv+vec2(.011*k,0.),.5),b=field(uv-vec2(.011*k,0.),.5);c=mix(c,vec3(a.r,c.g,b.b)*1.04,k*.85);
          float seam=fract(loc.y*sign(tape)+now*1.9);c+=vec3(.55,.68,.9)*k*(smoothstep(.985,1.,seam)*.6+step(.9965,rough(floor(loc.y*420.)+floor(now*40.)*3.))*.5);
          c=mix(c,vec3(dot(c,vec3(.21,.72,.07))),k*.3);
        }
        // Time straining to go on: the edges run ahead of the middle.
        if(slide>.002){float r=length(ray);c+=vec3(.95,.62,.22)*slide*smoothstep(.32,.85,r)*.42;}
        if(dim>.002){float l=dot(c,vec3(.21,.72,.07));c=mix(c,vec3(l)*vec3(.62,.72,.80)*.16*(1.-smoothstep(.1,.75,length(loc-.5))),dim);}
        if(drain>.001){
          // One colour at a time: greens, blues, violets, golds, and red last of all.
          float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),d=max(hi-lo,1e-5),h=hi==c.r?mod((c.g-c.b)/d,6.):hi==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.;h/=6.;
          float keep=1.;
          keep*=1.-band(h,.36,.17)*smoothstep(0.,.18,drain);keep*=1.-band(h,.57,.15)*smoothstep(.16,.38,drain);
          keep*=1.-band(h,.76,.15)*smoothstep(.34,.54,drain);keep*=1.-band(h,.13,.12)*smoothstep(.5,.72,drain);
          keep*=1.-smoothstep(.72,.97,drain);
          float l=dot(c,vec3(.25,.66,.09));c=mix(vec3(l)*mix(1.,1.08,drain),c,keep);
        }`:''}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  return (speed,gate,afterglow=0,film)=>{
    if(story&&film){
      uniforms.tape.value=film.tape;uniforms.drain.value=film.drain;uniforms.slide.value=film.slip;uniforms.now.value=performance.now()/1000%600
      uniforms.dim.value+=(film.dim-uniforms.dim.value)*.16
    }
    uniforms.afterglow.value=afterglow
    renderer.getDrawingBufferSize(size)
    if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y)
    uniforms.speed.value=speed/80
    uniforms.gate.value=gate
    uniforms.aspect.value=camera.aspect
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    if(story&&glow.star.value.w>.05){sky.aim.at=heart.copy(glow.star.value);sky.aim.colour.copy(glow.starTint.value).multiplyScalar(.36*glow.star.value.w)}else sky.aim.at=null
    sky.render()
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
}
