import * as T from 'three'
import {bend} from './survey.mjs'

// Longitudinal UVs are identical on the outgoing and incoming surveys.
// Light travels along the road. Neither the camera nor the palette spins.
const vertexShader=`
 varying vec2 st;
 varying float range;
 void main(){
   st=uv;
   vec4 p=modelViewMatrix*vec4(position,1.);
   range=-p.z;
   gl_Position=projectionMatrix*p;
 }`
const lighting=`
 varying vec2 st;
 varying float range;
 uniform float clock,exitMix;
 float stripe(float d,float width){
   float aa=max(.0001,fwidth(d));
   return (1.-smoothstep(width,width+aa,abs(d)))*width/(width+.48*aa);
 }
 vec3 colour(float u,float z){
   #ifdef ION
     return mix(vec3(.038,.32,.96),vec3(.92,.97,1.),smoothstep(-21.,133.,z));
   #else
     // The bronze of the Valdora dusk gives way to Celestial lapis,
     // crystal and ivory. Keep a warm filament in the blue until the exit.
     float a=sin(6.283*u-.44);
     vec3 dusk=mix(vec3(.96,.48,.18),vec3(.48,.20,.54),smoothstep(-.93,.03,a));
     dusk=mix(dusk,vec3(.13,.48,.75),smoothstep(-.04,.9,a));
     vec3 dawn=mix(vec3(.17,.35,.84),vec3(.38,.75,.92),.5+.5*a);
     dawn=mix(dawn,vec3(1.,.82,.57),.67*pow(.5+.5*cos(18.85*u),8.));
     return mix(dusk,dawn,smoothstep(-114.,52.,z));
   #endif
 }
 vec3 air(){
   #ifdef ION
    return vec3(.31,.35,.50);
   #else
    return vec3(.46,.62,.86);
   #endif
 }
 void main(){
   #ifdef ION
     float z=st.y*224.-56.;
   #else
     float z=st.y*336.-168.;
   #endif
   float u=st.x;
   float edge=min(u,1.-u);
   float wave=cos(.126*z-clock*2.0+u*5.);
   vec3 c;
   float alpha=1.;
   #ifdef DECK
     float x=abs(u-.5)*2.;
     float joint=abs(fract(z/6.)-.5);
     float seam=stripe(joint,.003)+stripe(x-.56,.002);
     vec3 light=colour(u,z);
     c=vec3(.034,.043,.076)*(.77+.26*x+.12*wave);
     c+=light*(.029+.092*x*x*x)*(.8+.2*cos(34.*x+wave));
     c+=vec3(.06,.062,.076)*smoothstep(-72.,67.,z);
     c*=1.-.5*seam;
     #ifdef ION
       float line=x-mix(.97,.86,smoothstep(14.,113.,z));
       c+=light*(.33*exp(-abs(line)*45.)+1.04*stripe(line,.009));
       c+=light*.31*stripe(x-.72,.003);
       float comet=pow(.5+.5*cos(z*.105-3.*clock),6.);
       c+=light*(.11+.48*comet)*exp(-abs(line)*29.)*smoothstep(12.,90.,z);
       alpha=smoothstep(-56.,-36.,z)*(1.-smoothstep(6.,146.,z));
     #else
       c+=light*(.17*exp(-abs(x-.85)*21.)+.52*stripe(x-.85,.008)+.31*stripe(x-.89,.003));
       alpha=smoothstep(-166.,-118.,z)*(1.-smoothstep(51.,140.,z));
     #endif
   #else
     float brace=abs(fract((z+2.)/13.)-.5);
     float bevel=1.-smoothstep(.013,.025+fwidth(brace),brace);
     float skirt=1.-smoothstep(.10,.14,edge);
     float foot=exp(-110.*abs(edge-.047));
     vec3 hue=colour(u,z);
     c=vec3(.017,.026,.061)+vec3(.038,.05,.09)*(.5+.5*sin(34.*u+.5*wave));
     c*=1.-bevel*.49;
     c+=hue*(.072*stripe(brace-.025,.003)+foot*.63);
     #ifdef ION
       float calm=smoothstep(-18.,133.,z);
       float lightDown=smoothstep(8.,154.,z);
       // Two families descend the vault until the arcs become lane lights.
       float lane=(edge-.048)/max(.08,1.-.91*lightDown);
       float fracture=(.017*sin(z*.75-clock*2.)+.008*sin(z*2.18+clock*3.)+.004*sin(z*5.2-clock*4.))*(1.-calm);
       float w=lane*9.+fracture*10.+.065*sin(z*.3+clock*2.)*(1.-calm);
       float arc=fract(w+.5)-.5;
       float live=1.-smoothstep(.38,.48,lane);
       float shine=.66+.27*cos(z*.16-clock*3.+floor(w+.5)*2.);
       c+=live*hue*(.24*exp(-6.*abs(arc))+stripe(arc,.024)*1.24*shine);
       c+=live*vec3(.57,.76,.89)*stripe(arc-.053*wave,.011)*(1.-calm);
       c+=hue*foot*lightDown;
       // Peel the ceiling open in staggered bands. The final arcs
       // travel down the walls and carry into the white lane lights.
       float sweep=cos(clock*2.-z*.088+edge*22.);
       float peel=z+9.*sin(edge*37.)+4.*sweep;
       float aperture=smoothstep(21.,141.,peel+53.*edge-24.*skirt);
       float rim=4.*aperture*(1.-aperture);
       c+=hue*rim*(.095+.15*pow(.5+.5*sweep,3.)+.22*live*exp(-9.*abs(arc)));
       alpha=(1.-aperture)*(1.-smoothstep(138.,167.,z));
     #else
       // A family of long satin bands with a brighter fine edge. The
       // secondary filaments follow the same sweep through both scenes.
       float weave=.076*sin(z*.026+u*9.-clock)+.041*cos(z*.039+clock*2.);
       float w=u*9.+weave;
       float ribbon=fract(w)-.5;
       float thin=fract(3.*w+.18*wave)-.5;
       float sheen=.84+.16*cos(z*.049-clock*2.+u*18.);
       vec3 dye=colour(u,z);
       float core=exp(-ribbon*ribbon*32.);
       float glint=pow(.5+.5*cos(z*.076-clock*3.+u*26.),5.);
       c=mix(c,vec3(.055,.082,.17),.26);
       c+=dye*(.085+.23*core);
       c+=(.81*dye+.11)*sheen*((.44+.18*glint)*stripe(ribbon,.029)+.14*stripe(thin,.043));
       c+=mix(dye,vec3(.91,.86,.76),.43)*.28*stripe(ribbon-.145,.013);
       c+=vec3(.135,.18,.28)*smoothstep(-84.,94.,z)*(.56+.17*wave);
       float emerge=smoothstep(12.,148.,z+43.*edge+5.*sin(26.*u+z*.038));
       alpha=smoothstep(-168.,-115.,z)*(1.-emerge)*(1.-smoothstep(142.,167.,z));
     #endif
   #endif
   // Distant haze hides only the continuation beyond the source survey.
   float haze=smoothstep(23.,84.,range);
   c=mix(c,air(),haze*(1.-exitMix*.84));
   alpha=mix(alpha,1.,smoothstep(24.,77.,z)*(1.-exitMix));
   #ifdef ION
     // Fade the far end too, so the mesh cannot leave a hard cross-section.
     alpha*=1.-smoothstep(142.,167.,z);
   #endif
   if(alpha<.003)discard;
   #ifdef ALPINE
     // Valdora's optical pass uses a darker linear target.
     c=1.36*pow(c,vec3(.81))*(1.-haze*.38);
     c=mix(c,vec3(.58,.69,.85),haze*.52);
   #elif !defined(ION)
     // Ease from the Alpine compositor's darker horizon to open sky.
     c*=mix(.93,1.,exitMix);
   #endif
   gl_FragColor=vec4(c,alpha);
   #include <colorspace_fragment>
 }`

export function threshold(scene,kit,origin,at,electric,receiving,limited){
 const alpine=!electric&&!receiving
 const clock={value:0},exitMix={value:0}
 const parts=[]
 // Extend the last tangent only past the transition trigger. No added
 // drivable road and no sampling beyond the end of Valdora's spline.
 const survey=(s,x)=>{
   if(receiving||s<=origin)return at(Math.max(-98,s),x)
   const a=at(origin,x),b=at(origin-1,x),t=s-origin
   return {x:a.x+t*(a.x-b.x),y:a.y+t*(a.y-b.y),z:a.z+t*(a.z-b.z)}
 }
 for(const name of [electric?'IonBore':'Silk','Deck']){
   const mesh=kit.getObjectByName(name)
   mesh.removeFromParent()
   bend(mesh.geometry,origin,survey)
   mesh.material.dispose()
   // Glitched Reality's reflection pass skips layer 29. Re-drawing the
   // entire sleeve in the tiny mirror adds cost under the covered road.
   if(electric&&receiving)mesh.layers.enable(29)
   mesh.material=new T.ShaderMaterial({
     vertexShader,fragmentShader:lighting,uniforms:{clock,exitMix},
     defines:{...(alpine?{ALPINE:1}:{}),...(electric?{ION:1}:{}),...(name==='Deck'?{DECK:1}:{})},
     transparent:receiving||name!=='IonBore',depthWrite:!(receiving&&electric),side:T.DoubleSide,forceSinglePass:true,toneMapped:false
   })
   // The incoming road uses transparent light strands at orders 4 and 5.
   // Composite the sleeve over those lights, retaining depth against the car.
   mesh.renderOrder=electric&&receiving?(name==='Deck'?7:6):-2
   parts.push(mesh);scene.add(mesh)
 }
 if(!electric){
   const arch=kit.getObjectByName('Meridians')
   arch.removeFromParent()
   bend(arch.geometry,origin,survey)
   arch.material.dispose()
   arch.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false})
   parts.push(arch);scene.add(arch)
 }
 const end=kit.getObjectByName('Horizon')
 end.removeFromParent()
 if(!receiving||electric){
   const a=at(origin,0),b=at(origin-1,0)
   end.position.set(a.x+92*(a.x-b.x),a.y+92*(a.y-b.y),a.z+92*(a.z-b.z))
   end.rotation.y=-Math.atan2(a.x-b.x,b.z-a.z)
   end.material.dispose()
   end.material=new T.MeshBasicMaterial({color:electric?new T.Color(.31,.35,.50):new T.Color(.52,.63,.8),fog:false,toneMapped:false,transparent:receiving,depthWrite:!receiving})
   if(receiving){
     // The first bend hides part of a flat cap at the origin tangent.
     // Seat a feathered haze disc on the actual lane instead.
     const p=at(origin+92,0),q=at(origin+93,0)
     end.position.set(p.x,p.y,p.z)
     end.rotation.y=-Math.atan2(q.x-p.x,p.z-q.z)
     end.scale.set(2,2,1)
     end.layers.enable(29)
     end.material.onBeforeCompile=shader=>{
       shader.vertexShader='varying vec2 mistUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
         '#include <begin_vertex>\n mistUV=uv;')
       shader.fragmentShader='varying vec2 mistUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
         'diffuseColor.a*=1.-smoothstep(.24,.5,length(mistUV-vec2(.5,.34)));\n #include <opaque_fragment>')
     }
   }
   parts.push(end);scene.add(end)
   if(alpine)for(const part of parts)part.layers.enable(12)
 }
 return s=>{
   const d=s-origin
   if(alpine)scene.userData.inBifrost=d>-108
   for(const part of parts)part.visible=receiving?d<196:d>(electric?-420:-510)
   if(receiving&&electric){
     // Keep the same fog colour at the horizon across the renderer exchange.
     end.material.opacity=1-T.MathUtils.smootherstep(d,2,60)
     end.visible=end.material.opacity>0
   }
   clock.value=limited?0:((performance.timeOrigin+performance.now())*(electric ? .001 : .00074))%(2*Math.PI)
   exitMix.value=receiving?T.MathUtils.smootherstep(d,0,electric?97:90):0
 }
}
