import {ShaderChunk,Vector3,Vector4} from 'three'

/** Where the star stands and how strongly it shines, for the rock that has its own shading. */
export const glow={star:{value:new Vector4(0,128,0,0)},starTint:{value:new Vector3(1,.56,.27)},night:{value:0},shown:1}
/** What the star adds to a rock: broad, because it fills a fifth of the sky. */
export const starlight=`uniform vec4 star;uniform vec3 starTint;uniform float night;
      vec3 fromStar(vec3 at,vec3 n){vec3 l=normalize(star.xyz-at);float k=dot(n,l);return starTint*star.w*max(0.,(k+.18)/1.18);}
      `
// Distance has one colour here. The scanned rocks, trees and columns used to
// fade into a lavender that is nowhere in this sky, and stood out as flat
// cards. Now they fade into the same air as the mountains: blue, and warm
// towards the sun and the star.
export function sameAir(uniforms){
  ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogWay;\n#endif'
  ShaderChunk.fog_vertex='#ifdef USE_FOG\n vFogDepth=-mvPosition.z;vFogWay=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif'
  ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogWay;uniform float fogDensity;\n#endif'
  const d=uniforms.sunDir.value,s=n=>n.toFixed(5)
  ShaderChunk.fog_fragment=`#ifdef USE_FOG
    {vec3 way=normalize(vFogWay);float k=1.-exp(-vFogDepth*.0012-max(0.,vFogDepth-240.)*.0012);
     vec3 air=vec3(.050,.076,.135)+fogColor*pow(max(0.,dot(way,vec3(${s(d.x)},${s(d.y)},${s(d.z)}))),8.);
     #ifdef TONE_MAPPING
       air=toneMapping(air);
     #endif
     gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(air,1.)).rgb,k);}
  #endif`
}
