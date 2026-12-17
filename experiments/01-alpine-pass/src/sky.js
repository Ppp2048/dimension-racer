import * as T from 'three'

export function probeSky(scene,renderer,p){
  // Capture real scene lighting once, including the neighbouring metalwork.
  const probe=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
  const capture=new T.CubeCamera(.15,1750,probe)
  capture.position.set(p.x,p.y+1.15,p.z)
  capture.update(renderer,scene)
  const pmrem = new T.PMREMGenerator(renderer)
  const environment=pmrem.fromCubemap(probe.texture).texture
  scene.environmentIntensity=1.1
  pmrem.dispose()
  probe.dispose()
  return environment
}

// Blend the far ridges into the actual colour of the sky behind them.
// A flat fog colour leaves conspicuous cutouts against the mountain skyline.
export function atmosphere(scene,alpine){
  const panorama={value:alpine}, horizon={value:.18}
  const seen=new Set()
  scene.traverse(obj=>{
    const mat=obj.material
    if(!mat?.fog||!obj.isMesh||mat.isShaderMaterial||seen.has(mat))return
    seen.add(mat)
    const compile=mat.onBeforeCompile, key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-landscape'
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.uniforms.panorama=panorama
      shader.uniforms.horizon=horizon
      shader.vertexShader='varying vec3 toSky;\n'+shader.vertexShader.replace('#include <fog_vertex>',`
        #include <fog_vertex>
        toSky = (vec4(mvPosition.xyz,0.) * viewMatrix).xyz;`)
      shader.fragmentShader='varying vec3 toSky; uniform sampler2D panorama; uniform float horizon;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          {float d=length(toSky);
          float fog=1.-exp(-pow(d*fogDensity,2.));
          vec3 air=fogColor;
          if(d>120.){
            vec3 v=toSky/d;
            vec2 coord=vec2(.46+atan(v.x,-v.z)/2.47,horizon+asin(v.y)/.865);
            vec3 c=texture2D(panorama,coord).rgb;
            c=mix(c,vec3(.29,.27,.38),1.-smoothstep(-.35,.015,coord.y));
            air=mix(air,c*.88+pow(c,vec3(5.))*.95,smoothstep(120.,365.,d));
          }
          gl_FragColor.rgb=mix(gl_FragColor.rgb,air,max(fog,smoothstep(310.,440.,d)));}
        #endif`)
    }
  })
}
