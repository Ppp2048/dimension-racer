import * as T from 'three'

// View into an amber atmosphere behind the last gate. The planet is sampled
// along the sightline to an actual sphere, while foreground vapour is in
// the ring's frame. This keeps the horizon stable as the camera rushes in.
export function aperture(field){
  const disk=new T.Mesh(new T.CircleGeometry(15.95,96),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{open:{value:0},clock:{value:0},field:{value:field}},vertexShader:`
    varying vec2 disk;
    varying vec3 sight;
    void main(){
      disk=uv*2.-1.;
      sight=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    precision highp sampler3D;
    varying vec2 disk;
    varying vec3 sight;
    uniform float clock,open;
    uniform sampler3D field;
    float rock(vec3 q){
      return .54*texture(field,q).r+.27*texture(field,q*2.3).r+
          .13*texture(field,q*5.17).r+.06*texture(field,q*13.).r;
    }
    void main(){
      float r=length(disk);
      vec3 v=normalize(sight);
      vec3 sun=normalize(vec3(.24,.11,-1.));
      float forward=pow(max(0.,dot(v,sun)),26.);
      float opening=smoothstep(4.94,6.41,clock);
      float layer=rock(v*2.41+vec3(clock*.004,0.,0.));
      float dust=1.-smoothstep(.22,.71,layer);
      vec3 sky=mix(vec3(.092,.058,.105),vec3(1.,.59,.29),dust*forward);
      sky+=vec3(1.,.48,.14)*forward*pow(dust,2.)*1.8;
      vec3 center=vec3(-.346,.205,-1.);
      float t=dot(v,center);
      float h=.059-dot(center,center)+t*t;
      if(h>0.){
        vec3 n=normalize((t-sqrt(h))*v-center);
        float relief=rock(n*1.46);
        float fissure=1.-smoothstep(.001,.016,abs(relief-.53));
        float light=max(0.,dot(n,normalize(vec3(1.,-.08,-.52))));
        float rim=pow(1.-max(0.,dot(n,-v)),3.);
        sky=mix(vec3(.018,.024,.045)+vec3(.37,.15,.081)*light*relief,
                vec3(.84,.43,.24),rim)+vec3(1.2,.16,.014)*fissure*light;
      }
      vec3 q=vec3(disk,clock*.047);
      float eddy=rock(q*1.35);
      float fold=r+.085*(eddy-.5);
      float fringe=exp(-abs(fold-.963)*18.);
      float energy=rock(vec3(disk*2.61,clock*.14)+eddy*.31);
      float haze=smoothstep(.39,.74,eddy)*smoothstep(.17,.99,r);
      vec3 c=mix(vec3(.012,.021,.048)*(.26+1.56*dust),sky,.045+.9*opening);
      c+=vec3(.064,.155,.291)*haze;
      c+=vec3(1.46,.78,.19)*fringe*(.02+energy*energy*4.);
      // Overexposed gold lip and pale storm light inside the last ring.
      c=mix(c,vec3(.47,.64,.65)*(.76+.72*eddy),.66);
      c+=vec3(3.2,1.15,.067)*(.78+energy)*exp(-abs(fold-.94)*17.);
      gl_FragColor=vec4(c,open);
      #include <colorspace_fragment>
    }`
  }))
  // Scatter just beyond the physical rim. Deck and car still occlude it.
  const spill=new T.Mesh(new T.PlaneGeometry(62,62),new T.ShaderMaterial({
    uniforms:{open:disk.material.uniforms.open},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 uvRing;
      void main(){uvRing=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 uvRing; uniform float open;
      void main(){
        float d=abs(length(uvRing)*3.88-1.);
        float falloff=exp(-d*4.6);
        gl_FragColor=vec4(vec3(1.,.33,.028)*(.37*falloff+.84*exp(-d*16.)),open);
      }`
  }))
  spill.position.z=4.5
  disk.add(spill)
  return disk
}
