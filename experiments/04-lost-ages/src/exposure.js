import {rehearse as calmly} from '../series/patient.js'
import * as T from 'three'
import {air,airGLSL,airStory} from '../series/air.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// The black-hole capture ends in darkness. The opening in this pass samples
// the *live* forward camera, including movement and the selected vehicle.
// On ordinary visits the lens is inactive. Resets do not replay the arrival.
export function exposure(renderer,scene,camera,dust,mobile,limited,story=null){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const plate=new T.WebGLRenderTarget(1,1,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    samples:mobile?2:4,depthTexture:new T.DepthTexture(1,1),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
  })
  const resolution=new T.Vector2()
  const sky=air(renderer,scene,camera,plate,{contact:1,beams:.4,lamps:.4,crisp:.5,haze:.0016,shade:[.2,.11,.07],bounce:1.5,head:.3,
    // Headlamps hardly show in this sun. They come up in the storm and in the tunnel.
    ...story&&{rich:true,haze:.0009,bounce:.62,beams:.5,shade:[.11,.105,.12],head:()=>.035+.27*Math.min(1,uniforms.wind.value*1.6+uniforms.front.value.z+(camera.position.z<-3225?1:0))}})
  const uniforms={...sky.uniforms,
    frame:{value:plate.texture},dust:{value:dust},aspect:{value:1},
    clock:{value:0},wind:{value:0},exitTime:{value:1},velocity:{value:0},...story?.uniforms
  }
  const final=new FullScreenQuad(new T.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D frame,dust;
      uniform float clock,wind,aspect,exitTime,velocity;
      ${story?airStory:airGLSL}
      ${story?.head??''}
      vec3 sampleAt(vec2 p,float lod){return textureLod(frame,p,lod).rgb;}
      void main(){
        vec2 axis=coord-vec2(.5,.54);
        vec2 q=axis*vec2(aspect,1.);
        float radius=length(q);
        float edge=smoothstep(.24,.82,length(axis*vec2(1.1,1.)));
        vec2 uv=coord;
        vec3 shell=vec3(0.);
        float opening=1.;
        if(exitTime<1.){
          float a=atan(q.y,q.x);
          float radiusAt=mix(-.14,length(vec2(.5*aspect,.56))+.22,pow(exitTime,1.47));
          float delta=radius-radiusAt;
          float seam=exp(-abs(delta)*12.);
          float spiral=a*.159155+.29*log(.055+radius)-exitTime*.72;
          vec2 polar=vec2(spiral*2.,radius*.52-exitTime);
          float strands=texture2D(dust,polar*vec2(2.,.65)).g;
          float eddies=texture2D(dust,polar*vec2(5.,1.)+.12*strands).r;
          float gas=pow(.38*strands+.62*eddies,3.)*(.6+.4*sin(spiral*37.699+eddies*3.));
          float activeLens=1.-smoothstep(.74,1.,exitTime);
          uv+=(-axis*.15+vec2(-axis.y,axis.x)*.21)*seam*activeLens*smoothstep(.23,.53,coord.y);
          opening=1.-smoothstep(-.12,.025,delta+.063*(strands-.5));
          vec3 cold=vec3(.93,.37,.122);
          vec3 hot=vec3(1.79,.94,.42);
          shell=mix(cold,hot,smoothstep(.16,.8,exitTime))*
              (seam*(.25+gas*5.)+exp(-abs(delta)*90.)*(.55+strands)+gas*.41)*
              (1.-opening*.81)*activeLens*smoothstep(0.,.22,exitTime);
        }
        vec3 c=sampleAt(uv,0.);
        float streak=edge*velocity*.021;
        if(streak>.0003){
          ${story?`// Many small steps: three left copies of every lamp on the sand.
          float dither=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
          for(int i=0;i<9;i++)c+=sampleAt(uv-axis*streak*(float(i)+dither)/9.,.3);
          c/=10.;`:`c+=sampleAt(uv-axis*streak,.25)+sampleAt(uv-axis*streak*.44,.12);
          c/=3.;`}
        }
        c=breathe(c,uv);
${story?.air??''}        // Broad scattered skylight and local flare around bright sand.
        vec3 veil=sampleAt(uv,5.5);
        vec3 halo=sampleAt(uv,3.15);
        c+=max(veil-.34,vec3(0.))*.073+max(halo-.67,vec3(0.))*.09;
        c*=1.-.38*edge;
        float lum=dot(c,vec3(.2126,.7152,.0722));
        // Bounce from open sand reaches into shade. Bright areas stay put.
        c*=1.+.34*exp(-lum*9.);
        lum=dot(c,vec3(.2126,.7152,.0722));
        c=mix(vec3(lum),c,${story?'1.0':'1.05'});
        c*=${story?'mix(vec3(.86,.97,1.13),vec3(1.05,.985,.89),smoothstep(.015,.40,lum))':'mix(vec3(1.0,.93,.88),vec3(1.06,.975,.86),smoothstep(.025,.54,lum))'};
        c=pow(max(c,vec3(.0001)),vec3(1.13));
        c=mix(c,vec3(.62,.31,.13)*.5,wind*.2);
        c=mix(c*vec3(.94,.84,.91),c,smoothstep(.08,.89,exitTime));
${story?.tone??''}        gl_FragColor=vec4(c*opening+shell,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy+fract(clock)*61.,vec2(.06711056,.00583715))));
        gl_FragColor.rgb+=vec3((grain-.5)*.036);
      }`
  }))
  // Draw the whole world once behind the loading screen. Otherwise the first
  // sight of a distant material builds its shader in the middle of the drive.
  let warm=false
  function rehearse(){
    const back=[]
    scene.traverse(o=>{
      back.push([o,o.visible,o.frustumCulled,o.autoUpdate])
      o.visible=true;o.frustumCulled=false
      if(o.isLOD)o.autoUpdate=false
    })
    plate.setSize(64,36)
    renderer.setRenderTarget(plate)
    renderer.render(scene,camera)
    for(const [o,visible,culled,auto] of back){
      o.visible=visible;o.frustumCulled=culled
      if(o.isLOD)o.autoUpdate=auto
    }
    renderer.shadowMap.needsUpdate=true
  }
  const film=d=>{
    renderer.getDrawingBufferSize(resolution)
    if(!warm){warm=true;rehearse()}
    if(plate.width!==resolution.x||plate.height!==resolution.y)plate.setSize(resolution.x,resolution.y)
    uniforms.clock.value=limited?0:d.time
    uniforms.wind.value=d.storm
    uniforms.aspect.value=camera.aspect
    uniforms.velocity.value=limited?0:d.speed/65
    uniforms.exitTime.value=limited||!d.fromRift?1:Math.min(1,d.time/1.82)
    renderer.setRenderTarget(plate)
    renderer.render(scene,camera)
    sky.render()
    story?.before?.(renderer,uniforms,resolution)
    renderer.setRenderTarget(null)
    final.render(renderer)
  }
  // Behind another world, take the whole valley a few objects at a time.
  film.lens=uniforms
  film.calmly=async()=>{await calmly(renderer,rehearse);warm=true}
  return film
}
