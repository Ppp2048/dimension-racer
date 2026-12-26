import {ShaderChunk} from 'three'

// The Alpine and forest kits provide their own double-buffered comparison
// samplers. Reuse the published pair, including the overlap on handoff.
// Work in world space so the driver can orbit without moving the shade.
const sample=`
uniform sampler2DShadow driveMap,driveOld;
uniform mat4 driveVP,driveOldVP;
uniform float driveBlend,drivePixel,driveEnabled;
float roadLight(sampler2DShadow depth,mat4 vp,vec3 p){
  vec3 q=(vp*vec4(p,1.)).xyz*.5+.5;
  if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
  // Two bilinear comparison taps per atlas, also on the cabin trim.
  vec3 a=vec3(.51,.33,0.)*drivePixel;
  return .5*(texture(depth,q+a)+texture(depth,q-a));
}
float driveLight(vec3 p){
  if(driveEnabled<.5)return 1.;
  float visibility=roadLight(driveMap,driveVP,p);
  if(driveBlend>0.)visibility=mix(visibility,roadLight(driveOld,driveOldVP,p),driveBlend);
  return visibility;
}
`
export function roadLighting(g,shade){
  const enabled={value:0}
  const bind=shader=>{
    const u=g.u
    Object.assign(shader.uniforms,{
      driveMap:u.shadeDepth,driveOld:u.shadeLast,driveVP:u.shadeVP,
      driveOldVP:u.shadeLastVP,driveBlend:u.shadeHistory,drivePixel:u.shadePixel,driveEnabled:enabled
    })
    shader.fragmentShader=sample+shader.fragmentShader
  }
  const m=shade.material
  m.onBeforeCompile=shader=>{
    bind(shader)
    shader.vertexShader='varying vec3 roadPos;\n'+shader.vertexShader.replace('gl_Position=', 'roadPos=(modelMatrix*vec4(p,0.,1.)).xyz;gl_Position=')
    shader.fragmentShader='varying vec3 roadPos;\n'+shader.fragmentShader.replace('sunlight*silhouette',
      'sunlight*silhouette*driveLight(roadPos+vec3(0.,.12,0.))')
  }
  m.needsUpdate=true
  const lights=ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`
    getDirectionalLightInfo( directionalLight, directLight );
    directLight.color*=mix(.09,1.,sunThrough);`)
  return {
    enabled,
    paint(shader){
      bind(shader)
      shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',`
        vec3 driveWorld=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        float sunThrough=driveLight(driveWorld+vec3(0.,.08,0.));
        ${lights}`).replace('wetEnvironment,.29*','wetEnvironment,(.13+.13*sunThrough)*')
    }
  }
}
