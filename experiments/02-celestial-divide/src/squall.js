import * as T from 'three'

// A moving bank of spindrift between the colossus and the gate. Sample
// the same density field as the sky, but at local scale with real parallax.
export function squall(group,field,gate){
  const uniforms={field:{value:field},age:{value:0},cover:{value:0},
    energy:{value:0},source:{value:new T.Vector3()}}
  const veil=new T.Mesh(new T.PlaneGeometry(1220,548),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      varying vec3 point;
      void main(){
        point=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D field;
      uniform float age, cover, energy;
      uniform vec3 source;
      varying vec3 point;
      float density(vec3 q){
        float curl=texture(field,q*.86).r;
        return .62*texture(field,q+vec3(.09*curl,.13*curl,0.)).r+
               .25*texture(field,q*2.83).r+.13*texture(field,q*8.27).r;
      }
      void main(){
        vec3 ray=normalize(point-cameraPosition);
        vec3 q=(point+vec3(-2.3*age,.14*age,1.07*age))*vec3(.0053,.0097,.006);
        // Integrate optical depth along a finite column. Lateral parallax
        // and extinction vary with camera distance and bank thickness.
        vec3 stepRay=ray*vec3(.0053,.0097,.006)*6.4;
        vec3 p=q-2.*stepRay;
        float transmittance=1.,scatter=0.,h=0.;
        for(int i=0;i<5;i++){
          float d=density(p);
          float top=38.+(d-.50)*168.+204.*(1.-cover)*(1.-cover);
          float column=1.-smoothstep(top-22.,top+30.,point.y+(float(i)-2.)*ray.y*6.4);
          float a=1.-exp(-column*(.48+.62*d));
          float shadow=texture(field,p+vec3(.063,.122,-.012)).r;
          scatter+=transmittance*a*exp(-max(0.,shadow-.395)*9.);
          transmittance*=1.-a;
          h+=.2*d;
          p+=stepRay;
        }
        float low=1.-transmittance;
        float under=smoothstep(-111.,-17.,point.y);
        float local=1.-smoothstep(.27,.72,abs(ray.x-.19));
        float op=under*(1.07*low+.21*smoothstep(.52,.76,h))*mix(1.,.17+.83*local,cover);
        op*=1.-.34*cover*(1.-smoothstep(4.,30.,point.y));
        float edge=clamp(.47*scatter+3.72*(h-density(q+vec3(.043,.070,-.01))),0.,1.);
        float sunset=pow(max(0.,dot(ray,normalize(vec3(.54,.15,-1.)))),14.);
        vec3 hue=mix(vec3(.022,.038,.08),vec3(.15,.21,.28),edge+.44*(1.-h));
        hue+=vec3(.65,.26,.081)*sunset*(.17+edge+max(0.,h-.47));
        float r=length(cross(source-cameraPosition,ray));
        hue+=vec3(.21,.41,.76)*energy*exp(-.013*r)*(edge+.3);
        gl_FragColor=vec4(hue,clamp(op,0.,1.)*smoothstep(0.,.39,age));
        #include <colorspace_fragment>
      }`
  }))
  veil.position.set(gate.x,gate.y,gate.z-109)
  veil.renderOrder=-1
  group.add(veil)
  return (t,reveal,palm,energy)=>{
    uniforms.age.value=t
    uniforms.cover.value=reveal
    uniforms.source.value.copy(palm)
    uniforms.energy.value=energy
  }
}
