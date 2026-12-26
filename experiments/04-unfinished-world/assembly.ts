import * as T from 'three'
import {smooth} from '../strada-adoption/playable/pass/route'

// Work in the GLB's unscaled part coordinates. No new vehicle, physics or animation clock.
export function assembly(root:T.Group){
 const metre={value:0},ghosts=new Map<T.Object3D,number>()
 const parts:T.Mesh[]=[]
 root.traverse(o=>{if(o instanceof T.Mesh)parts.push(o)})
 const styled=new Map<T.Material,number>()
 for(const original of parts){
   const m=original.material as T.MeshStandardMaterial
   const wheel=original.userData.wheel||m.name.startsWith('58Z')
   const early=/^Cabin|heat shield|Heat patina|Basalt valance|Titanium|Technical black|Metal aero/.test(m.name)
   const start=wheel?'222.':early?'316.':'441.'
   const span=wheel?'103.':early?'130.':'269.'
   const timing=`float filled(vec3 p){
     float u=${wheel?'clamp(.5+p.y*1.4,0.,1.)':early?'clamp(p.y*.78,0.,1.)':'clamp(.5-p.z*.208,0.,1.)'};
     return smoothstep(u*.78,u*.78+.22,(station-${start})/${span});
   }`
   if(!styled.has(m)){
     styled.set(m,Number(start))
     const grade=m.onBeforeCompile
     m.customProgramCacheKey=()=>timing
     m.onBeforeCompile=(s,r)=>{
       grade.call(m,s,r)
       s.uniforms.station=metre
       s.vertexShader='varying vec3 part;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=position;')
       s.fragmentShader='uniform float station; varying vec3 part;\n'+timing+'\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
         #include <clipping_planes_fragment>
         if(station<711.){
           float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
           if(filled(part)<=threshold)discard;
         }`)
     }
   }
   // Restricted contour set keeps stitching and cabin bolts out of the illustration.
   if(!wheel&&!/^Glass$|^Carbon$|^Clear carbon$|^Satin graphite$|Pearl|Obsidian glass|Forged carbon|Paint_Vanadium|Thermal glazing|sidewall|carcass|EPDM|aerofoil|Ruby lens|Showroom plaque|Headlamp polycarbonate|Basalt valance|Basalt nappa|Sky display|Roof suede/.test(m.name))continue
   const windowPane=m.name==='Thermal glazing'||m.name==='Obsidian glass'||m.name==='Glass'
   const surface=new T.ShaderMaterial({uniforms:{station:metre},transparent:true,depthWrite:false,
     vertexShader:`varying vec3 part,n,v; void main(){
       part=position;n=normalMatrix*normal;
       vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz;gl_Position=projectionMatrix*p;
     }`,
     fragmentShader:`varying vec3 part,n,v; uniform float station;
       ${timing}
       void main(){
        float edge=abs(dot(normalize(n),normalize(v)));
        float hatch=smoothstep(.81,.94,fract(dot(gl_FragCoord.xy,vec2(.128,.086))));
        float value=smoothstep(.035,.31,edge)*${windowPane?'.62':'.99'}-.135*hatch*(1.-edge);
        gl_FragColor=vec4(vec3(.16,.139,.122)+vec3(.86,.85,.83)*value,
          (1.-filled(part))*(.86-.35*edge));
       }`})
   const white=new T.Mesh(original.geometry,surface)
   original.add(white);ghosts.set(white,Number(start)+Number(span))
   if(/nappa|carcass|suede/.test(m.name))continue
   const stroke=new T.LineBasicMaterial({color:0x362f2a,transparent:true,opacity:.78,depthWrite:false})
   stroke.customProgramCacheKey=()=>timing
   stroke.onBeforeCompile=s=>{
     s.uniforms.station=metre
     s.vertexShader='varying vec3 part;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npart=position;')
     s.fragmentShader='uniform float station; varying vec3 part;\n'+timing+'\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=1.-filled(part);\n#include <opaque_fragment>')
   }
   const outline=new T.LineSegments(new T.EdgesGeometry(original.geometry,36),stroke)
   outline.renderOrder=2
   original.add(outline);ghosts.set(outline,Number(start)+Number(span))
 }
 // The exterior GLB omits the frame pan. Show a temporary sectional drawing between real axles.
 const frame=new T.Group()
 const steel=new T.MeshStandardMaterial({color:0x584e42,roughness:.6,transparent:true})
 const rail=new T.BoxGeometry()
 for(const x of [-.54,.54,0]){
   const beam=new T.Mesh(rail,steel)
   beam.scale.set(.12,.11,3.19);beam.position.set(x,.29,0);frame.add(beam)
 }
 for(const z of [-1.23,-.56,.53,1.23]){
   const brace=new T.Mesh(rail,steel)
   brace.scale.set(1.52,.09,.12);brace.position.set(0,.31,z);frame.add(brace)
 }
 root.getObjectByName('Body')!.add(frame)
 return (s:number)=>{
   const ready=metre.value>=711
   metre.value=s<90?1000:s
   if(!ready||metre.value<711){
     for(const [material,start] of styled)material.visible=metre.value>=start
     for(const [piece,end] of ghosts)piece.visible=metre.value<end
   }
   frame.visible=s>316&&s<657
   steel.opacity=smooth(316,372,s)*(1-smooth(520,657,s))
   return {wheels:smooth(222,325,metre.value),chassis:smooth(316,446,metre.value),shell:smooth(441,710,metre.value)}
 }
}
