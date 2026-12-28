import * as T from 'three'
import {STORY} from './route.js'

// A thin layer of wind-driven fog threads between the deeper islands.
// Start below the lowest point on the track. Opaque scenery masks the
// expensive part of the shader from the road and from its reflection.
export function cloudbank(scene){
  const clock={value:0}
  let seed=991
  const pixels=Uint8Array.from({length:256*256},()=>{
    seed=Math.imul(seed,1664525)+1013904223>>>0
    return seed>>>24
  })
  const noise=new T.DataTexture(pixels,256,256,T.RedFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=noise.minFilter=T.LinearFilter
  noise.needsUpdate=true
  const bank=new T.Mesh(new T.PlaneGeometry(2000,STORY?8400:5600),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock,noiseMap:{value:noise}},
    vertexShader:`
      varying vec3 point;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D noiseMap;
      uniform float clock;
      varying vec3 point;
      float noiseAt(vec2 uv){
        vec2 p=fract(uv);
        return texture2D(noiseMap,(floor(uv)+p*p*(3.-2.*p)+.5)/256.).r;
      }
      float density(vec3 p){
        vec2 q=(p.xz+clock*vec2(1.5,.52)+p.y*vec2(.45,.21))/61.;
        float a=noiseAt(q);
        q=mat2(1.85,1.2,-1.2,1.85)*q;
        a+=.48*noiseAt(q+p.y*.026);
        a+=.23*noiseAt(q*2.44-p.y*.043);
        a+=.11*noiseAt(q*5.76+clock*.07);
        return a-.91-(p.y+42.)*.026;
      }
      void main(){
        vec3 delta=point-cameraPosition;
        vec3 ray=normalize(delta);
        float entry=length(delta);
        float fade=smoothstep(24.,90.,entry)*(1.-smoothstep(205.,480.,entry));
        if(fade<.001)discard;
        float sun=pow(max(dot(ray,normalize(vec3(.49,.077,-1.))),0.),8.);
        float stepSize=min(15.,4.8/max(.01,-ray.y));
        // Interleaved sampling softens visible layers along grazing rays.
        float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        vec3 p=point+ray*stepSize*jitter;
        vec4 sum=vec4(0.);
        for(int i=0;i<12;i++){
          float d=density(p);
          if(d>0.){
            float s=clamp((d-density(p+vec3(5.,6.,-8.)))*2.,0.,1.);
            float h=smoothstep(-69.,-20.,p.y);
            vec3 col=mix(vec3(.08,.078,.146),vec3(.30,.32,.47),h);
            col+=vec3(1.,.58,.34)*(.38+sun*.82)*(.09+s*h);
            float a=(1.-sum.a)*(1.-exp(-.25*d*stepSize));
            sum+=vec4(col,1.)*a;
            if(sum.a>.98)break;
          }
          p+=ray*stepSize;
        }
        gl_FragColor=vec4(sum.rgb/max(.001,sum.a),sum.a*fade*.89);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  bank.rotation.x=-Math.PI/2
  bank.position.set(0,-21,STORY?-3080:-1680)
  bank.renderOrder=-1
  scene.add(bank)
  return t=>clock.value=t
}
