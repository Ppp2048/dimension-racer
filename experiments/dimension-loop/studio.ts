import * as T from 'three'

// The driving materials use a moving road probe. Keep them completely separate
// from the parked car so the lamp rig can still address its original materials.
export function detailing(root:T.Object3D,env:T.Texture){
 const changes=new Map<T.Mesh,T.MeshStandardMaterial>()
 const finishes=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>()
 const sweep={value:0}
 root.traverse(o=>{
   if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))return
   const original=o.material
   changes.set(o,original)
   const prior=finishes.get(original)
   if(prior){o.material=prior;return}
   const name=original.name
   const paint=/Paint_Vanadium|^Pearl$|^Clear carbon$|^Satin graphite$/.test(name)
   const glass=/^Glass$|Thermal glazing|Obsidian glass|Headlamp polycarbonate/.test(name)
   const m=original.clone()
   // Keep the factory colour, decals, normals and texture maps.
   m.envMap=env
   m.envMapIntensity=/Cabin/.test(name)?.26:/P Zero|Tread|Technical black|Light trap|cavity/i.test(name)?.34:.75
   if(/PCCB carbon ceramic|Magnesium centre|Cast anthracite|P Zero|Tread|Technical black/.test(name))m.color.multiplyScalar(.38)
   if(/P Zero sidewall|Tread/.test(name))m.envMapIntensity=.77
   if(/Turbonite satin alloy|Champagne|Brushed bolts/.test(name)){m.roughness=.21;m.envMapIntensity=1.18}
   if(paint||glass){
     m.roughness=paint?.159:.078
     m.envMapIntensity=paint?.83:.54
     if(m instanceof T.MeshPhysicalMaterial){
       m.clearcoat=paint?1:.64
       m.clearcoatRoughness=paint?.073:.04
     }
     if(name==='Thermal glazing'){m.opacity=.74;m.color.setHex(0x172430);m.depthWrite=false}
     // Ray-plane intersections with the overhead inspection strip and side
     // banks. Highlights travel with each panel's normal, including on orbit.
     m.customProgramCacheKey=()=>paint?'pit-clear':'pit-glass'
     m.onBeforeCompile=shader=>{
       shader.uniforms.sweep=sweep
       shader.fragmentShader='uniform float sweep;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 eye=normalize(vViewPosition);
         vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
         vec3 p=cameraPosition-inverseTransformDirection(eye,viewMatrix)*length(vViewPosition);
         float fres=pow(1.-clamp(dot(eye,normal),0.,1.),4.);
         vec2 top=p.xz+ray.xz*(3.84-p.y)/max(.001,ray.y);
         vec2 wall=p.yz+ray.yz*(4.5-sign(ray.x)*p.x)/max(.001,abs(ray.x));
         float dist=abs(top.y-sweep+top.x*.16);
         float aa=clamp(fwidth(dist),.035,.28);
         float overhead=(1.-smoothstep(.07,.14+aa,dist)+.27*exp(-1.7*dist*dist))
                  *smoothstep(.05,.35,ray.y)*(1.-smoothstep(2.4,3.45,abs(top.x)));
         float line=abs(wall.x-2.2-.09*wall.y);
         float side=(1.-smoothstep(.035,.15+clamp(fwidth(line),.05,.28),line))
                     *(1.-smoothstep(2.6,4.6,abs(wall.y)))*smoothstep(.08,.46,abs(ray.x));
         // Diffused ceiling panels split by dark baffles, with a warm
         // kicker opposite the blue wall. Filter the reflected edges.
         float roof=abs(abs(top.x)-1.74);
         float soft=clamp(fwidth(roof),.04,.35);
         float broad=(1.-smoothstep(.26,.53+soft,roof))*(1.-smoothstep(2.7,4.25,abs(top.y)));
         float rim=1.-smoothstep(.026,.078+soft,abs(roof-.63));
         float panels=(.58*broad+.29*rim)*smoothstep(.17,.62,ray.y)
              *(1.-smoothstep(3.5,4.62,abs(top.y)));
         float belt=1.-smoothstep(.05,.39,abs(wall.x-1.32));
         vec3 spec=vec3(1.,.956,.91)*overhead*1.72+mix(vec3(1.,.14,.044),vec3(.64,.84,1.),step(0.,ray.x))*side;
         spec+=panels*mix(vec3(1.24,1.14,1.07),vec3(.79,1.,1.28),smoothstep(-.9,.9,ray.x));
         spec+=vec3(.25,.34,.44)*belt*smoothstep(.24,.6,abs(ray.x))*(1.-smoothstep(2.,4.,abs(wall.y)));
         ${paint?`
           // Fine lacquer flake in model space. Fade micro-detail below one pixel.
           vec3 cell=floor(p*700.);
           float fleck=fract(dot(fract(cell*.1031),fract(cell.yzx*.117)+33.33));
           outgoingLight*=1.+(fleck-.5)*.128/(1.+length(fwidth(p))*400.);
           outgoingLight+=spec*(.55+fres*.91);
         `:'outgoingLight+=spec*(.37+.76*fres);'}
         #include <opaque_fragment>`)
     }
   }
   o.material=m
   finishes.set(original,m)
 })
 function update(z:number){
   sweep.value=z
   for(const [source,m] of finishes)m.emissiveIntensity=source.emissiveIntensity
 }
 return {update,dispose(){
   for(const [node,m] of changes)node.material=m
   for(const m of finishes.values())m.dispose()
 }}
}

export function epoxy(reflection:T.Texture,size:T.Vector2){
 return new T.ShaderMaterial({
   uniforms:{reflection:{value:reflection},size:{value:size},lamps:{value:0}},
   vertexShader:`varying vec3 v;
   void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
   fragmentShader:`varying vec3 v;uniform vec2 size;uniform sampler2D reflection;uniform float lamps;
   float hash(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
     a+=dot(a,a.yzx+19.19);
     return fract((a.x+a.y)*a.z);
   }
   float noise(vec2 p){
     vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);
     return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
   }
   float edge(float v,float r){return 1.-smoothstep(r,r+max(fwidth(v),.004),abs(v));}
   void main(){
     vec2 p=v.xz, a=abs(p);
     float grain=noise(p*121.);
     float cloud=noise(p*3.8)*.5+.5*noise(p*14.);
     vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
     uv+=(vec2(cloud,grain)-.5)*.007;
     float graz=1.-abs(normalize(cameraPosition-v).y);
     vec3 blur=vec3(0.);
     for(int i=-3;i<=3;i++){
       float j=float(i);
       blur+=texture2D(reflection,uv+vec2(.0021*j,.004*j)).rgb*(4.-abs(j))*.0625;
     }
     vec2 tile=1.-abs(mod(p+1.,2.)-1.);
     float join=edge(min(tile.x,tile.y),.0025);
     float pool=exp(-.085*dot(p,p));
     vec3 epoxy=vec3(.054,.065,.085)*(.42+pool)*(.54+.42*cloud+.16*grain);
     float rail=edge(a.x-2.13,.018)+.35*edge(a.x-2.22,.01);
     float hashmark=edge(a.x-2.43,.12)*edge(fract(p.y*2.+p.x)-.5,.19)*step(2.4,a.y);
     epoxy+=vec3(.21,.22,.26)*(rail+hashmark);
     epoxy+=vec3(.32,.008,.004)*edge(a.x-2.72,.039);
     epoxy+=vec3(.47,.53,.62)*lamps*exp(-pow(abs(a.x-1.18)*1.19,2.)-.33*(p.y-3.75)*(p.y-3.75))*smoothstep(2.05,2.57,p.y);
     float base=length(pow(a/vec2(.99,2.22),vec2(4.)));
     float ao=smoothstep(.12,2.18,base);
     float falloffMask=length((a-vec2(.83,1.27))*vec2(3.,2.8));
     ao*=smoothstep(.41,1.62,falloffMask);
     vec3 c=(epoxy+blur*(.036+.19*pow(graz,4.))*(.67+.34*grain))*(1.-join*.57)*(.065+.935*ao);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 })
}

// Procedural brushed cladding with a fine horizontal grain and recessed feet.
export function brushed(m:T.MeshStandardMaterial){
 m.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 p=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
     float streak=fract(sin(dot(floor(vec2(p.x+p.z,p.y)*vec2(2.,510.)),vec2(3.476,5.732)))*698.);
     float falloffMask=.76+.24*cos(2.34*p.z)*cos(1.79*p.x);
     outgoingLight*=(.94+.12*streak)*falloffMask*(.19+.81*smoothstep(0.,1.27,p.y));
     outgoingLight+=vec3(.128,.002,.001)*exp(-abs(p.y-.95)*4.)*smoothstep(6.8,8.5,length(p.xz));
     #include <opaque_fragment>`)
 }
}
