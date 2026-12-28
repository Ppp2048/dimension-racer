// A star too heavy to explode. Its poles have nothing to hold them up and fall in first; the
// waist, which is spinning, goes round instead and is left behind as a disc; and in the middle,
// where the light can no longer climb out, there is a hole. Every pixel is a ray of light that is
// bent on its way past, so the ring, the arch over the top and the dark centre are not drawn:
// they are what the bending does. Lengths inside the shader are in horizon radii.
import * as T from 'three'

const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
/** How dark centre and horizon compare: light passing closer than this never comes out. */
export const SHADOW=2.6,REACH=17
/** Free fall from rest: slow to begin, and then not. */
export const falling=(t,from,to)=>{const x=Math.min(1,Math.max(0,(t-from)/(to-from)));return (1-x*x)**(2/3)}
/** What the star is at a moment, in seconds since it gave way. whole is its radius before. */
export function stage(t,whole){
  return {
    waist:whole*(.30+.70*falling(t,.5,3.3))*falling(t,3.0,4.7),
    poles:Math.max(.85,whole*falling(t,.35,2.8)),
    star:1-smooth(2.7,3.9,t),
    disc:smooth(1.7,3.7,t),puff:1-smooth(2.4,5.0,t),
    hole:smooth(1.5,2.5,t),bend:smooth(.6,2.6,t),
    // It flares once, as the waist lets go, and then the light goes red and thin.
    glare:1+.42*smooth(.1,.8,t)*(1-smooth(.9,2.0,t)),spin:.35*t+.55*Math.max(0,t-.8)**2.1
  }
}

/** Soft noise that repeats in every direction, once, on the way in. */
function grain(n=48){
  const base=[6,12,24].map((f,o)=>{const a=new Float32Array(f**3);let s=7919*(o+1);for(let i=0;i<a.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s/4294967296}return [f,a]})
  const out=new Uint8Array(n**3*4),e=t=>t*t*(3-2*t)
  for(let ch=0;ch<3;ch++){
    const [f,a]=base[ch],at=(x,y,z)=>a[((z%f)*f+(y%f))*f+(x%f)],step=Array.from({length:n},(_,i)=>{const v=i*f/n,j=Math.floor(v);return [j,e(v-j)]})
    for(let z=0;z<n;z++){const [k,w]=step[z];for(let y=0;y<n;y++){const [j,v]=step[y];for(let x=0;x<n;x++){const [i,u]=step[x]
      const l=(p,q,t)=>p+(q-p)*t
      out[((z*n+y)*n+x)*4+ch]=255*l(l(l(at(i,j,k),at(i+1,j,k),u),l(at(i,j+1,k),at(i+1,j+1,k),u),v),l(l(at(i,j,k+1),at(i+1,j,k+1),u),l(at(i,j+1,k+1),at(i+1,j+1,k+1),u),v),w)}}}
  }
  const t=new T.Data3DTexture(out,n,n,n);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true
  return t
}

export function collapse(renderer,scene){
  const uniforms={noise:{value:grain()},basis:{value:new T.Matrix3()},heart:{value:new T.Vector3()},rs:{value:8},time:{value:0},waist:{value:1},poles:{value:1},star:{value:0},disc:{value:0},puff:{value:0},hole:{value:0},bend:{value:0},glare:{value:1},spin:{value:0},fade:{value:1},steps:{value:88},inverseView:{value:new T.Matrix4()}}
  const gas=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,transparent:false,toneMapped:false,
    vertexShader:`varying vec3 wp;uniform mat4 inverseView;
      void main(){vec4 o=modelViewMatrix[3];o.xy+=position.xy*length(modelViewMatrix[0].xyz);wp=(inverseView*o).xyz;gl_Position=projectionMatrix*o;}`,
    fragmentShader:`precision highp sampler3D;
      varying vec3 wp;uniform sampler3D noise;uniform mat3 basis;uniform vec3 heart;
      uniform float rs,time,waist,poles,star,disc,puff,hole,bend,glare,spin,fade;uniform int steps;
      mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      float n4(vec3 p){vec3 a=texture(noise,p).rgb,b=texture(noise,p*3.07+.37).rgb;return dot(a,vec3(.40,.24,.12))+dot(b,vec3(.12,.08,.04));}
      vec3 heat(float t){ // a glowing body, from dull red to blue-white
        vec3 c=mix(vec3(.75,.05,.006),vec3(1.,.23,.028),smoothstep(.05,.40,t));c=mix(c,vec3(1.,.52,.16),smoothstep(.36,.80,t));c=mix(c,vec3(1.,.90,.76),smoothstep(.72,1.15,t));return mix(c,vec3(.80,.90,1.16),smoothstep(1.15,1.8,t));}
      float least(float a,float b){return min(a,b);}
      // Filaments wound round the hole. Two winds take turns, so the shear never tangles them.
      float strands(vec3 p,float r,float turn){
        float w=1.55*pow(r,-1.5),out1=0.;
        vec2 d0=p.xz/r;float wind=2.3*log(r)+turn;
        for(int i=0;i<2;i++){
          float ph=fract(time*.11+float(i)*.5),a=wind-w*(ph-.5)*9.-w*time*.25;vec2 d=rot(a)*d0;float k=1.-abs(2.*ph-1.);
          vec3 A=texture(noise,vec3(d*.21,r*.115+float(i)*.31)).rgb,B=texture(noise,vec3(d*.43+A.r*.05,r*.46+p.y*.2)).rgb,E=texture(noise,vec3(d*.95+B.g*.04,r*1.25)).rgb;
          vec3 F=texture(noise,vec3(d*1.9+E.g*.03,r*2.7)).rgb;float s=.34*A.r+.15*A.g+.21*B.g+.13*B.b+.13*E.g+.08*E.b+.06*F.b;out1+=k*s*s;
        }
        return sqrt(out1);}
      void main(){
        vec3 ro=basis*(cameraPosition-heart)/rs,v=basis*normalize(wp-cameraPosition),p=ro;
        float R=${REACH.toFixed(1)},b=dot(ro,v),q=b*b-dot(ro,ro)+R*R;
        if(q<=0.){gl_FragColor=vec4(0.);return;}
        float enter=max(0.,-b-sqrt(q));p+=v*enter;
        vec3 l=cross(p,v);float h2=dot(l,l),veil=1.,caught=0.;vec3 c=vec3(0.);
        float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float first=1.;
        for(int i=0;i<110;i++){
          if(i>=steps)break;
          float r=length(p);
          if(r<1.03){caught=1.;break;}
          if(r>R+.2&&dot(p,v)>0.)break;
          float thick=(.020+.16*puff)*r+.035,slope=max(abs(v.y)/length(v),.10),dt=min((r<2.?.055:r<3.?.10:.17)*r,(abs(p.y)*.62+thick*.42)/slope);if(disc<.002)dt=.17*r;
          float e=9.;
          if(star>.002){e=length(vec3(p.x/waist,p.y/max(poles,.35),p.z/waist));float least=max(min(waist,poles),.35);dt=min(dt,max(.035*least+.03,(e-1.02)*least*.75));}
          if(first>.5){dt*=.35+.65*jitter;first=0.;}
          if(star>.002&&e<1.10){
            // The star itself. The surface is boiling, and drawn out along the way it turns.
            vec3 u=vec3(p.x/waist,p.y/max(poles,.35),p.z/waist);float up=abs(u.y);u.xz=rot(spin*(1.15-.35*up*up))*u.xz;
            float squash=1.-poles/max(waist,.01);
            vec3 f=vec3(u.xz*mix(.55,.40,squash),u.y*mix(.55,1.1,squash));
            float big=n4(f*.62),cell=n4(f*2.6+big*.35+time*.008),fine=texture(noise,f*9.+cell*.4).g;
            float t=.36+1.05*(cell-.42)+.34*(fine-.5)+.55*(big-.47);
            // Grains the size of countries, and dark lanes between them; darker towards the limb.
            float grit=texture(noise,f*21.+cell).b;t+=.20*(grit-.5)*smoothstep(.2,1.,least(waist,poles)/4.);
            vec3 nn=normalize(vec3(p.x/(waist*waist),p.y/(poles*poles),p.z/(waist*waist)));float mu=clamp(-dot(nn,normalize(v)),0.,1.);
            t=t*mix(.58,1.06,pow(mu,.45))+.34*(glare-1.);
            float vein=pow(1.-abs(2.*n4(f*1.5+cell*.2+time*.006)-.98),10.);t+=vein*.22;
            float edge=1.+.05*(big-.5)+.03*(cell-.5);
            float red=sqrt(max(.02,1.-bend/max(r,1.02)));
            float s=star*smoothstep(edge+.03,edge-.05,e),a=1.-exp(-s*dt*(26./max(.6,min(waist,poles))));
            vec3 glow=heat(t*1.25*mix(1.,red,.9))*(.16+1.5*max(t,0.)*max(t,0.))*glare*red;
            c+=veil*a*glow;veil*=1.-a;
          }
          if(disc>.002&&r>2.2&&abs(p.y)<thick*3.2){
            float reach=mix(9.,14.,smoothstep(.2,1.,disc)),y=p.y/thick,body=exp(-y*y)*smoothstep(2.55,3.35,r)*(1.-smoothstep(reach*.45,reach,r));
            if(body>.002){
              float s=strands(p,r,spin*.25*(1.-disc)),lane=smoothstep(.43,.66,s);
              float rho=body*disc*(.03+2.6*lane*lane);
              // Gas coming towards you is brighter and bluer; gas going away sinks into red.
              vec3 gone=normalize(cross(vec3(0.,1.,0.),p))*sqrt(.5/max(r-1.,.6));
              float g=sqrt(max(.03,1.-1.5/r))/(1.+.86*dot(gone,normalize(v))),t=1.10*pow(3./r,.85)*(.22+.55*s+.75*lane)*g;
              float a=1.-exp(-rho*dt*2.1);
              c+=veil*a*heat(t)*(.05+2.5*t*t)*g*g;veil*=1.-a*.93;
            }
          }
          // What is left hanging around it: thin, red, and thinner the further out.
          float haze=disc*.55*exp(-abs(p.y)*(.62-.35*puff)-r*.30);
          c+=veil*vec3(1.,.27,.07)*haze*dt*.020;
          if(star>.002&&e>1.){float off=(e-1.)*mix(min(waist,poles),waist,.5);vec2 dd=rot(spin*.4)*p.xz/r;float ray=texture(noise,vec3(dd*.33,p.y/r*.5+r*.03-time*.02)).r;
            c+=veil*star*(vec3(1.,.40,.11)*exp(-off*.55)*(.02+.16*ray*ray)+vec3(1.,.62,.30)*exp(-off*3.)*.22)*glare*glare*dt*.55*smoothstep(R,R*.7,r);}
          if(veil<.012)break;
          v-=1.5*bend*h2*p/pow(r,5.)*dt;p+=v*dt;
        }
        // Light that went in does not come out, and nothing behind it can be seen.
        float shut=1.-veil*(1.-caught*hole);
        float far=length(wp-heart)/rs,rim=1.-smoothstep(R*.80,R*.985,far);
        gl_FragColor=vec4(max(c,0.)*rim*fade,shut*rim*fade);
        if(!(gl_FragColor.r>=0.&&gl_FragColor.r<900.))gl_FragColor=vec4(0.);
      }`})
  const size=new T.Vector2(),own=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2*REACH,2*REACH),gas)
  quad.frustumCulled=false;own.add(quad)
  const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  const plate=new T.WebGLRenderTarget(4,4,{type,depthBuffer:false})
  // Soft gas does not need every pixel: it is worked out at a lower size and laid into the picture.
  const mesh=new T.Mesh(new T.PlaneGeometry(2*REACH,2*REACH),new T.ShaderMaterial({uniforms:{plate:{value:plate.texture},size:{value:size}},transparent:true,premultipliedAlpha:true,depthWrite:false,
    vertexShader:`void main(){vec4 o=modelViewMatrix[3];o.xy+=position.xy*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*o;}`,
    fragmentShader:`uniform sampler2D plate;uniform vec2 size;void main(){gl_FragColor=texture2D(plate,gl_FragCoord.xy/size);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}))
  mesh.name='Collapse';mesh.renderOrder=3;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
  let busy=false
  mesh.onBeforeRender=(r,_,camera)=>{
    if(busy)return;busy=true
    const target=r.getRenderTarget(),auto=r.autoClear,clear=r.getClearAlpha(),colour=r.getClearColor(new T.Color())
    if(target)size.set(target.width,target.height);else r.getDrawingBufferSize(size)
    const mirror=size.x<900,w=Math.ceil(size.x*(mirror?.5:.7)),h=Math.ceil(size.y*(mirror?.5:.7))
    // The mirror in the road is small and rippled: a smaller plate will do, and keeps its own size.
    const to=mirror?small:plate;if(to.width!==w||to.height!==h)to.setSize(w,h)
    mesh.material.uniforms.plate.value=to.texture;uniforms.steps.value=mirror?52:96
    quad.position.copy(mesh.position);quad.scale.copy(mesh.scale);quad.updateMatrixWorld();uniforms.inverseView.value.copy(camera.matrixWorld)
    r.autoClear=true;r.setClearColor(0,0);r.setRenderTarget(to);r.render(own,camera);r.setRenderTarget(target);r.autoClear=auto;r.setClearColor(colour,clear)
    busy=false
  }
  const small=plate.clone()
  const up=new T.Vector3(),side=new T.Vector3(),on=new T.Vector3()
  return {mesh,
    /** t is seconds since it gave way, rs the horizon in metres, whole the star's radius before. toward is the way you come from. */
    set(t,time,{heart,rs,whole,toward,fade=1}){
      mesh.visible=t>0;if(!mesh.visible)return
      mesh.position.copy(heart);mesh.scale.setScalar(rs);uniforms.heart.value.copy(heart);uniforms.rs.value=rs;uniforms.time.value=time%500;uniforms.fade.value=fade
      const now=stage(t,whole/rs);for(const k of ['waist','poles','star','disc','puff','hole','bend','glare','spin'])uniforms[k].value=now[k]
      // The disc leans towards the road and a little to one side, so you see across the top of it.
      on.copy(toward).setY(0).normalize();side.set(-on.z,0,on.x);up.set(0,1,0).addScaledVector(on,.27).addScaledVector(side,.17).normalize()
      side.crossVectors(up,on).normalize();on.crossVectors(side,up).normalize()
      uniforms.basis.value.set(side.x,side.y,side.z,up.x,up.y,up.z,on.x,on.y,on.z)
      return now
    }}
}
