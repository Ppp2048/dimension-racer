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
export function atmosphere(scene){
  const seen=new Set()
  scene.traverse(obj=>{
    const mat=obj.material
    if(!mat?.fog||!obj.isMesh||mat.isShaderMaterial||seen.has(mat))return
    seen.add(mat)
    const compile=mat.onBeforeCompile, key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-landscape'
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.vertexShader='varying vec3 toSky;\n'+shader.vertexShader.replace('#include <fog_vertex>',`
        #include <fog_vertex>
        toSky = (vec4(mvPosition.xyz,0.) * viewMatrix).xyz;`)
      shader.fragmentShader='varying vec3 toSky;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          {float d=length(toSky);
          float fog=1.-exp(-pow(d*fogDensity,2.));
          vec3 air=fogColor;
          {
            // The sun grazes the upper terraces. Only the lower cliff faces
            // disappear into the suspended layer of cloud below the road.
            float altitude=cameraPosition.y+toSky.y;
            vec2 p=cameraPosition.xz+toSky.xz;
            float bank=4.*sin(p.x*.059+p.y*.027)+2.2*cos(p.x*.08-p.y*.19);
            float mist=(1.-smoothstep(-53.,-11.,altitude+bank))*smoothstep(18.,98.,d);
            fog=mix(fog,.9,mist);
            air+=vec3(.14,.12,.11)*mist;
          }
          if(d>120.){
            vec3 v=toSky/d;
            {
              float m=max(0.,dot(v,normalize(vec3(.49,.077,-1.))));
              vec3 scatter=vec3(.176,.159,.24)+vec3(1.26,.51,.15)*pow(m,22.);
              air=mix(air,mix(vec3(.07,.075,.16),scatter,exp(-max(v.y,0.)*7.8)),smoothstep(200.,420.,d));
            }
          }
          gl_FragColor.rgb=mix(gl_FragColor.rgb,air,max(fog,smoothstep(310.,440.,d)));}
        #endif`)
    }
  })
}
