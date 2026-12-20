import * as T from 'three'
import {FILM_ASPECT, GATE_HEIGHT,GATE_RADIUS} from './finale.js'
import {frame,LENGTH} from './course.js'

// Decode just the head of the local clip once. Use its ungraded sRGB values
// as a material reference in the display pass. The motor, wheels, bridge,
// portal and camera remain live. Missing media leaves the procedural look.
export function matchLight(video){
  const reference={value:null}
  function cache(){
    if(!video.videoWidth||video.currentTime>.04||reference.value)return
    const sheet=document.createElement('canvas')
    sheet.width=video.videoWidth
    sheet.height=video.videoHeight
    sheet.getContext('2d').drawImage(video,0,0)
    reference.value=new T.CanvasTexture(sheet)
  }
  if(video){
    if(video.readyState>=2)cache()
    video.addEventListener('loadeddata',cache)
  }
  const gate=frame(LENGTH)
  const center=new T.Vector3(gate.x,gate.y+GATE_HEIGHT,gate.z)
  const uniforms={
    reference,hasReference:{value:false},finishCoat:{value:0},
    eyeToCar:{value:new T.Matrix4()},eyeToSky:{value:new T.Matrix3()},
    unproject:{value:new T.Matrix4()},ring:{value:new T.Vector3()}
  }
  return {uniforms,update(camera,car,coat){
    uniforms.hasReference.value=!!reference.value
    uniforms.finishCoat.value=coat
    uniforms.unproject.value=camera.projectionMatrixInverse
    uniforms.eyeToCar.value.copy(car.matrixWorld).invert().multiply(camera.matrixWorld)
    uniforms.eyeToSky.value.setFromMatrix4(camera.matrixWorld)
    const disc=uniforms.ring.value.copy(center).applyMatrix4(camera.matrixWorldInverse)
    const radius=-.5*GATE_RADIUS*camera.projectionMatrix.elements[5]/disc.z
    disc.applyMatrix4(camera.projectionMatrix).multiplyScalar(.5).addScalar(.5)
    disc.z=radius
  }}
}

export const projection=`
uniform sampler2D reference,sceneDepth;
uniform bool hasReference;
uniform mat4 eyeToCar,unproject;
uniform mat3 eyeToSky;
uniform vec3 ring;
uniform float finishCoat;
const float filmAspect=${FILM_ASPECT};
vec3 matchLight(vec3 c,vec2 uv){
  float depth=texture2D(sceneDepth,uv).r;
  vec4 eye=unproject*vec4(uv*2.-1.,depth*2.-1.,1.);
  vec3 p=eye.xyz/eye.w;
  vec3 ray=normalize(eyeToSky*p);
  // Sample only the upper cloud bank along world rays. The near volume
  // remains animated. Exclude the photographed gate, skyline and rail.
  if(-p.z>65.&&ray.z<-.4){
    vec2 sky=vec2(.5,.425)+ray.xy/(-ray.z)*vec2(1./filmAspect,1.)*1.178;
    float occ=smoothstep(66.,135.,-p.z);
    float bank=exp(-abs(ray.y-.14)*7.2);
    float mist=.45+.37*bank;
    vec3 ceiling=vec3(.07,.118,.145)+vec3(.46,.49,.49)*bank;
    float horizon=1.-smoothstep(.046,.12,abs(ray.y-.11));
    float drift=.025*sin(38.*ray.x+16.*ray.y);
    c=mix(c,ceiling+drift,occ*mist);
    c+=horizon*occ*vec3(.054,.063,.065);
    if(hasReference){
      float clear=smoothstep(.142,.214,length((sky-vec2(.50,.632))*vec2(filmAspect,1.)));
      // The filmed roof reaches v=.63 and the top rail reaches v=.543.
      // Never project either onto the horizon as the chase camera descends.
      float aboveRoof=mix(.644,.555,smoothstep(.183,.245,abs(sky.x-.5)));
      float cover=smoothstep(aboveRoof,aboveRoof+.044,sky.y)*(1.-smoothstep(.978,1.06,sky.y));
      cover*=1.-smoothstep(.465,.54,abs(sky.x-.5));
      c=mix(c,textureLod(reference,sky,0.).rgb,clear*cover*occ*.92);
    }
  }
  // The opening is attached to the actual gate at 3000 m. Keep the car
  // and the nearer railing in front of the scattered gold light.
  if(-p.z>18.&&ring.z>0.){
    float d=length((uv-ring.xy)*vec2(aspect,1.))/ring.z;
    float aura=exp(-abs(d-1.)*2.2);
    float rim=exp(-abs(d-.96)*18.);
    vec3 amber=vec3(1.,.61,.21);
    c=mix(c,vec3(.78,.82,.81)+.33*(c-.62),1.-smoothstep(.78,1.01,d));
    c=mix(c,vec3(.88,.735,.57),exp(-abs(d-.99)*5.5)*.94);
    c+=amber*(.15*aura+.12*rim);
  }
  // Rear projection is anchored to the moving 911, never to screen UVs.
  // 4.08 m, 46 degrees vertical, lamp centre 295 px down the 480 px plate.
  if(hasReference&&finishCoat>0.&&-p.z<10.){
    vec3 body=(eyeToCar*vec4(p,1.)).xyz;
    if(abs(body.x)<1.06&&body.z>-.85&&body.z<2.4&&body.y>.065){
      vec2 st=vec2(.5,.526)+vec2(body.x/filmAspect,body.y-1.)*(1.178/(4.08-body.z));
      float rear=smoothstep(-.85,.12,body.z)*smoothstep(.065,.27,body.y);
      rear*=1.-smoothstep(.86,1.01,abs(body.x));
      rear*=1.-smoothstep(.175,.237,abs(st.x-.5))*(1.-smoothstep(.16,.24,st.y));
      rear*=1.-smoothstep(.61,.623,st.y);
      vec3 lacquer=textureLod(reference,st,0.).rgb;
      c=mix(c,lacquer,.91*finishCoat*rear);
    }
  }
  return c;
}
`
