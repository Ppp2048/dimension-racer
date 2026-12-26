import {height} from '../04-lost-ages/src/desert.js'
import * as T from 'three'
import {loadKit,bend} from './survey.mjs'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Remove the speed-dependent zoom at the renderer boundary. Keep the native
// camera rig's steering, pitch and head turns. Never change the physics pose.
export function archiveLens(camera,cams,speed,z){
  if(cams.index>1||cams.look.enabled||z<=-82||z>=73)return
  const k=T.MathUtils.smoothstep(z,-82,-18)*(1-T.MathUtils.smoothstep(z,12,73))
  const blend=(.72-T.MathUtils.smoothstep(Math.abs(speed),2,70))*k
  camera.translateZ(.28*blend)
  camera.fov+=6*blend
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}

// Grade just the vehicle. The desert sky at the distant opening stays bright.
export function boreLight(car,desert=false){
  const light={value:1},under={value:0},station={value:0},seen=new Set()
  car.traverse(o=>{
    const m=o.material
    if(!m?.isMeshStandardMaterial||seen.has(m))return
    seen.add(m)
    const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
    m.customProgramCacheKey=()=>key+(desert?'-vault-desert':'-vault-paper')
    m.onBeforeCompile=function(shader,r){
      prior.call(this,shader,r)
      shader.uniforms.bore=light;shader.uniforms.under=under;shader.uniforms.vaultStation=station
      shader.fragmentShader='uniform float bore,under,vaultStation;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        `outgoingLight*=mix(vec3(.97,.70,.52),vec3(1.),bore)*bore;
         ${desert?`float cover=1.-smoothstep(.25,1.,bore);
           vec3 indirect=vec3(.076,.063,.054)*(.41+bore)+diffuseColor.rgb*.19;
           outgoingLight=mix(outgoingLight,indirect+outgoingLight/(1.+outgoingLight*6.),cover);`:''}
         // Use the same vault bounce on the painted surfaces in both chapters.
         float roofLight=.28+.72*max(normal.y,0.);
         vec3 bounce=vec3(.96,.70,.47)*(.004+.033*roofLight+diffuseColor.rgb*.20);
         // Ten metre bays. Reflections travel over the roof with the car,
         // continuing at the same phase after the road's station wraps.
         vec3 eye=normalize(vViewPosition),ray=reflect(-eye,normal);
         float phase=(vaultStation-.55+ray.z*6.5)*.62831853;
         float arch=pow(.5+.5*cos(phase),12.)*smoothstep(-.15,.56,ray.y);
         float lamps=pow(.5+.5*cos(phase),4.)*smoothstep(.58,.93,abs(ray.x));
         float edge=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
         float glaze=(.24+.76*edge)*(1.-roughnessFactor*.9);
         vec3 finish=bounce+vec3(1.,.63,.29)*glaze*(.8*arch+1.8*lamps+.12*roofLight);
         finish+=min(totalEmissiveRadiance,vec3(1.35))*.58;
         outgoingLight=mix(outgoingLight,finish,under);
         #include <opaque_fragment>`)
    }
    m.needsUpdate=true
  })
  return z=>{
    station.value=z
    under.value=T.MathUtils.smoothstep(z,-74,-14)*(1-T.MathUtils.smoothstep(z,10,76))
    const approach=T.MathUtils.smoothstep(z,-125,-104)
    const lamp=1-T.MathUtils.smoothstep(z,-104,54)
    const lightPool=.5+.5*Math.cos((z-.55)*.2*Math.PI)
    const rise=T.MathUtils.smoothstep(z,71,100)
    light.value=T.MathUtils.lerp(1,.077+lamp*(.35+.24*lightPool),approach*(1-rise))
  }
}

// The last paper station and the first dune station share the same arch
// spacing and a static pool of warm light. No animated door or screen layer.
export async function vault(scene,origin,point,receiving=false){
  const [kit,stone]=await Promise.all([loadKit('vault'),new T.TextureLoader().loadAsync('/ages/grove/stone.webp')])
  stone.wrapS=stone.wrapT=T.RepeatWrapping
  stone.anisotropy=4
  const bay=kit.getObjectByName('Vault')
  const parts=[]
  const progress={value:0}
  // Continue the surveyed dune profile beyond the last paper station.
  // Rotate it into the local tangent frame so the view up the vault and
  // the sightline through its far end agree before and after the seam.
  const grade=Math.atan((height(0,14)-height(0,12))*.5)
  const c=Math.cos(grade),sin=Math.sin(grade)
  function survey(s,x){
    if(receiving||s<=origin)return point(s,x)
    const d=s-origin
    const h=height(x,13+d)-height(0,13)
    const p=point(origin+d*c+h*sin,x)
    p.y+=h*c-d*sin+.00117*x*x*T.MathUtils.smoothstep(d,0,6)
    return p
  }
  const glow=kit.getObjectByName('Daylight')
  glow.removeFromParent()
  bend(glow.geometry,origin,survey)
  glow.material.dispose()
  glow.material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{distanceIn:progress},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      uniform float distanceIn;
      void main(){
        vec3 dust=mix(vec3(.27,.133,.06),vec3(.96,.65,.34),smoothstep(.04,.55,st.y));
        float sun=exp(-6.*length(st-vec2(.65,.48)));
        float veil=1.-smoothstep(2.,61.,distanceIn);
        gl_FragColor=vec4(dust+sun*vec3(.81,.49,.23),veil);
        #include <colorspace_fragment>
      }`
  })
  scene.add(glow)
  for(let i=receiving?-4:-12;i<10;i++){
    const g=bay.geometry.clone().translate(0,0,-10*i)
    const local=g.attributes.position.clone()
    g.setAttribute('local',local)
    parts.push(bend(g,origin,survey))
  }
  const wall=kit.getObjectByName('Cutting'),lanterns=kit.getObjectByName('Lanterns')
  if(!receiving){
    for(const d of [152,178,204,230,256]){
      const post=lanterns.geometry.clone().translate(0,0,d)
      post.setAttribute('local',post.attributes.position.clone())
      parts.push(bend(post,origin,point))
    }
    const g=wall.geometry.translate(0,0,120)
    g.setAttribute('local',g.attributes.position.clone())
    parts.push(bend(g,origin,point))
  }
  lanterns.geometry.dispose();lanterns.material.dispose()
  if(receiving)wall.geometry.dispose()
  wall.material.dispose()
  const geometry=mergeGeometries(parts)
  for(const part of parts)part.dispose()
  bay.geometry.dispose();bay.material.dispose()
  const mesh=new T.Mesh(geometry,new T.ShaderMaterial({
    vertexColors:true,uniforms:{distanceIn:progress,stone:{value:stone}},
    vertexShader:`attribute vec3 local;varying vec3 q,tint,n;
      void main(){q=local;tint=color;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 q,tint,n;
      uniform float distanceIn;
      uniform sampler2D stone;
      float band(float d,float w){
        float aa=clamp(fwidth(d)*.66,.002,.11);
        return 1.-smoothstep(w-aa,w+aa,abs(d));
      }
      float hash(vec2 p){
        vec3 f=fract(p.xyx*vec3(.103,.111,.137));
        f+=dot(f,f.yzx+31.3);
        return fract((f.x+f.y)*f.z);
      }
      float tooth(vec2 p){
        vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
                   mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      void main(){
        float x=abs(q.x),y=q.y,z=-q.z;
        float dz=mod(z+4.45,10.)-5.;
        float lamp=length(vec3((x-5.34)*.91,(y-1.85)*.81,dz));
        // Lighting follows the signed distance along the masonry on both
        // surveys. Individual pairs fade in stages. The last niches are cold.
        float niche=floor((z+4.45)/10.);
        float power=1.-smoothstep(-10.,5.,niche);
        float daylight=smoothstep(76.,103.,z);
        float ink=1.-smoothstep(-125.,-98.,z);
        float age=smoothstep(-123.,78.,z);
        float dim=.043+.69*power;
        vec3 lit=vec3(.34,.32,.37)*dim+vec3(3.16,1.57,.52)*power/(1.+.48*lamp*lamp);
        lit+=vec3(1.2,.85,.52)*daylight;
        vec3 front=normalize(vec3(-.65,.83,.54));
        float relief=max(dot(n,front),0.);
        lit+=ink*vec3(1.,.87,.7)*(.43+.91*relief);
        lit+=vec3(.18,.10,.05)*power*exp(-abs(dz)*.64);
        float floorMask=1.-step(.044,y);
        vec2 st=vec2(mix(y+max(0.,y-3.)*.32,q.x,floorMask),z)*vec2(1.1,.67);
        st.y+=.5*mod(floor(st.x),2.);
        vec2 seam=abs(fract(st+.5)-.5)/max(fwidth(st),vec2(.007));
        float grain=fract(sin(dot(floor(st),vec2(7.74,58.9)))*64.);
        float mortar=.63+.37*smoothstep(0.,1.15,min(seam.x,seam.y));
        vec3 face=abs(n);
        vec2 uv=face.z>max(face.x,face.y)?q.xy:face.y>face.x?q.xz:q.zy;
        float foot=length(fwidth(uv));
        float cloud=tooth(uv*.86)+.46*tooth(uv*3.14);
        float mineral=(tooth(uv*31.)-.5)*(1.-smoothstep(.014,.071,foot));
        float fleck=(tooth(uv*97.)-.5)*(1.-smoothstep(.003,.025,foot));
        float pattern=mix(1.,mortar*(.82+.28*grain),max(floorMask,step(1.,abs(dz))));
        if(z< -120.){
          // Weathered vellum, staggered ashlar, ruled gilt edges and warm
          // reflected light. Fade the fine engraving as it goes subpixel.
          vec2 block=uv*vec2(.56,1.13);
          block.x+=.5*mod(floor(block.y),2.);
          vec2 line=abs(fract(block)-.5);
          float joint=.5-max(line.x,line.y);
          float seamAA=.008+min(.2,foot*.76);
          float cut=1.-smoothstep(.002,seamAA+.007,joint);
          float paper=.86+.20*hash(floor(block))-.35*cut*(1.-smoothstep(.04,.19,foot));
          pattern=mix(1.,paper,.83*step(3.4,abs(q.z-120.))+.17);
          float flute=abs(fract(uv.x*2.5)-.5);
          float linework=1.-smoothstep(.008,.018+foot*2.5,flute);
          pattern*=1.-.18*linework*(1.-smoothstep(.035,.12,foot));
          float lip=smoothstep(-1.,1.,y)*(1.-.25*exp(-abs(y-12.5)*3.));
          float key=max(dot(normalize(n),normalize(vec3(-.69,.54,.71))),0.);
          float recess=1.-smoothstep(0.,1.9,q.z-120.);
          lit=vec3(.34,.28,.27)*(.58+.42*lip)+vec3(1.38,1.17,.91)*key*(1.-.36*recess);
          lit+=vec3(.36,.17,.06)*pow(1.-abs(n.z),3.);
          lit*=.61+.39*smoothstep(-1.,5.,y);
        }
        vec3 road=mix(vec3(1.),vec3(.7,.75,.85),floorMask);
        float patina=.82+.24*cloud+.29*mineral+.25*fleck;
        vec3 stock=mix(vec3(1.02,1.05,1.14),vec3(1.16,.91,.68),age);
        vec3 rock=texture2D(stone,uv*.284).rgb;
        float salt=dot(rock,vec3(.29,.58,.13));
        float span=smoothstep(-119.,-43.,z);
        float lapis=span*(1.-smoothstep(36.,94.,z));
        float sideWall=step(5.62,x)*step(1.,abs(dz))*(1.-floorMask);
        float inset=band(y-1.84,.73)*sideWall;
        float rings=abs(fract(z*.74)-.5);
        float fold=abs(y-1.84)*.88;
        float braid=band(rings-fold,.037)+band(rings+fold-.52,.027);
        float trim=(band(fold-.514,.019)+.44*braid*band(fold,.462))*sideWall;
        float ceiling=smoothstep(4.,6.,y)*step(1.,abs(dz));
        float runes=(band(x-4.78,.023)+.45*band(x-4.67,.013))*floorMask;
        vec3 metal=vec3(1.02,.57,.135);
        vec3 base=mix(tint,vec3(.046,.116,.157),lapis*max(.7*ceiling,inset));
        base=mix(base,metal,clamp(trim*span+runes,0.,1.));
        float grooves=1.-.21*floorMask*smoothstep(3.5,5.5,x);
        vec3 c=base*lit*pattern*road*patina*stock*grooves*(.72+.72*salt);
        if(z>=-120.){
          float ambient=.56+.44*smoothstep(.0,.48,y);
          ambient=mix(ambient,1.-.53*smoothstep(4.1,5.5,x),floorMask);
          c*=ambient;
          c+=metal*(trim+runes)*(.032+.19*power);
          c+=vec3(.016,.066,.088)*lapis*(.35+power)*(.53+salt);
          c+=vec3(.56,.24,.052)*power*exp(-dz*dz*.57)*floorMask*(.11+.8*smoothstep(2.,5.,x));
          c+=vec3(.12,.079,.041)*floorMask*daylight;
        }
        if(z< -120.&&tint.r>.69){
          float gold=pow(max(dot(normalize(n),normalize(vec3(-.16,.27,1.))),0.),18.);
          c+=vec3(.45,.24,.083)*gold*(.42+.8*cloud);
        }
        c+=vec3(.043,.023,.012)*exp(-abs(x-4.98)*14.)*floorMask;
        if(tint.r>.96)c=vec3(.054,.037,.022)+vec3(3.,1.89,.65)*power;
        c+=vec3(.021,.013,.008)*exp(-.017*abs(z-distanceIn));
        c+=vec3(.043,.048,.056)*lapis*smoothstep(8.,80.,z-distanceIn);
        c+=vec3(.23,.119,.041)*smoothstep(48.,100.,z)*smoothstep(28.,88.,z-distanceIn);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }))
  mesh.name='Archive tunnel'
  scene.add(mesh)
  return s=>{
    progress.value=s-origin
    mesh.visible=receiving?s<origin+260:s>origin-490
    glow.visible=mesh.visible&&progress.value<61
  }
}
export function paperSurvey(rows){
  return (s,x)=>{
    const i=Math.min(rows.length-1,Math.floor(s))
    const {a,p,g,b}=rows[i],ds=s-i
    return {x:p.x+Math.cos(a)*x+Math.sin(a)*ds,y:p.y+g*ds+b*x-.00117*x*x,z:p.z+Math.sin(a)*x-Math.cos(a)*ds}
  }
}
