// Valdora's shared-memory profile retains the existing low-resolution air pass.
// Resolve directly from scene colour. No history, motion blur or glare targets.
export function laptopLens(optics){
  const film=optics.passes[3]
  film.material.fragmentShader=`
    varying vec2 uv0;
    uniform sampler2D mainColor,localAir,zBuffer;
    uniform vec2 px;
    uniform float woods,dusk,weatherRain;
    float lum(vec3 c){return dot(c,vec3(.31,.565,.125));}
    void main(){
      vec2 uv=uv0;
      vec3 c=texture2D(mainColor,uv).rgb;
      // Soften high-contrast subpixel edges without moving the projection.
      vec3 n=texture2D(mainColor,uv+vec2(0.,px.y)).rgb;
      vec3 s=texture2D(mainColor,uv-vec2(0.,px.y)).rgb;
      vec3 e=texture2D(mainColor,uv+vec2(px.x,0.)).rgb;
      vec3 w=texture2D(mainColor,uv-vec2(px.x,0.)).rgb;
      vec3 mean=(n+s+e+w)*.25;
      float edge=abs(lum(n-s))+abs(lum(e-w));
      c=mix(c,mean,.30*smoothstep(.18,.66,edge));
      float depth=sqrt(max(0.,1.-texture2D(zBuffer,uv).r))*1.78;
      vec3 air=texture2D(localAir,uv).rgb;
      float weight=1.-smoothstep(.01,.07,abs(air.z-depth));
      c*=1.-air.x*.57*weight;
      float volume=air.y*(.092+.682*woods)*(1.-.614*dusk)*(1.-weatherRain)*weight;
      c=mix(c,mix(vec3(1.,.82,.562),vec3(1.,.497,.238),dusk)*1.48,volume);
      // Preserve the Phase 6 black level, vignette and highlight shoulder.
      float y=lum(c);
      c=(c-.345)*1.087+.351;
      c+=vec3(.009,.011,.016)*(1.-smoothstep(.08,.51,y));
      c=mix(vec3(lum(c)),c,.944+.062*dusk-.091*weatherRain);
      c*=1.033-.479*dot(uv-.5,uv-.5);
      float broad=lum(c),excess=max(0.,broad-.746);
      float compressed=.311*excess/(.311+excess*.771);
      c*=1.-(excess-compressed)*.854/max(.001,broad);
      gl_FragColor=vec4(c,1.);
    }`
  optics.finish=function(r){
    this.u.previousAir.value=this.previousAir.texture
    r.setRenderTarget(this.localAir)
    r.render(this.passes[4],this.camera)
    this.u.localAir.value=this.localAir.texture
    r.setRenderTarget(null)
    r.render(film,this.camera)
    const old=this.previousAir
    this.previousAir=this.localAir
    this.localAir=old
  }
}
