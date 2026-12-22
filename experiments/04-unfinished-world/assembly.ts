import * as T from 'three'
import {smooth} from '../strada-adoption/playable/pass/route'

// Ink the selected mesh in place. Its own depth, brake lamps, steering and
// tyre rotation survive the sketch, even on a car with no interior meshes.
export function assembly(root:T.Group){
  const metre={value:1000}
  const parts:T.Mesh[]=[]
  const outlines:T.LineSegments[]=[]
  const materials=new Set<T.Material>()
  root.traverse(o=>{
    if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial)parts.push(o)
  })
  for(const original of parts){
    const m=original.material as T.MeshStandardMaterial
    if(/Head|Tail|Lens/.test(m.name))continue
    const wheel=/Tyre|Tread|Wheel|Rim|Rotor|Caliper/.test(m.name)
    const early=/Dark|Trim|Titanium|Carbon|carbon|Steel|Cavity|Forged/.test(m.name)
    const start=wheel?222:early?316:441
    const span=wheel?103:early?130:269
    const timing=`float inkAmount(vec3 p){
      float u=clamp(.5+p.z*.208,0.,1.);
      return (1.-smoothstep(u*.7,u*.7+.3,(station-${start}.)/${span}.))*smoothstep(81.,90.,station);
    }`
    if(!materials.has(m)){
      materials.add(m)
      m.customProgramCacheKey=()=>timing
      m.onBeforeCompile=shader=>{
        shader.uniforms.station=metre
        shader.vertexShader='varying vec3 part;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=position;')
        shader.fragmentShader='uniform float station; varying vec3 part;\n'+timing+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          if(station<711.){
            float facing=abs(dot(normal,normalize(vViewPosition)));
            float l=dot(outgoingLight,vec3(.2126,.7152,.0722));
            float hatch=smoothstep(.76,.94,fract(dot(gl_FragCoord.xy,vec2(.113,.095))));
            float shade=smoothstep(.015,.4,facing)*(.19+.81*smoothstep(.0,.55,l));
            vec3 pencil=mix(vec3(.023,.018,.015),vec3(.94,.88,.79),shade*(1.-.29*hatch*(1.-shade)));
            outgoingLight=mix(outgoingLight,pencil,.96*inkAmount(part));
          }
          #include <opaque_fragment>`)
      }
    }
    if(!/Pearl|Glass|glass/.test(m.name))continue
    const stroke=new T.LineBasicMaterial({color:0x33291f,transparent:true,opacity:.76,depthWrite:false})
    stroke.customProgramCacheKey=()=>timing
    stroke.onBeforeCompile=shader=>{
      shader.uniforms.station=metre
      shader.vertexShader='varying vec3 part;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=position;')
      shader.fragmentShader='uniform float station; varying vec3 part;\n'+timing+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=inkAmount(part);\n#include <opaque_fragment>')
    }
    const edges=new T.LineSegments(new T.EdgesGeometry(original.geometry,36),stroke)
    original.add(edges)
    outlines.push(edges)
  }
  return (s:number)=>{
    metre.value=s<81?1000:s
    for(const piece of outlines)piece.visible=metre.value<711
    return {wheels:smooth(222,325,metre.value),chassis:smooth(316,446,metre.value),shell:smooth(441,710,metre.value)}
  }
}
