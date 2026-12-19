import * as T from 'three'

// A thin-disc lens approximation in units of the projected black shadow.
// The first image shows the approaching gas in front and the lifted far
// side above the hole. A compressed second image folds under the shadow.
const vertexShader = `
  varying vec2 impact;
  void main() {
    impact = position.xy;
    vec4 origin = modelViewMatrix[3];
    origin.xy += impact * length(modelViewMatrix[0].xyz);
    gl_Position = projectionMatrix * origin;
  }
`
const fragmentShader = `
  varying vec2 impact;
  uniform sampler2D turbulent;
  uniform float time, power;

  float noiseAt(vec2 uv) {
    return texture2D(turbulent, (uv + .5) / 256.).r;
  }

  // Wrapping the polar coordinate on a circle hides the azimuth seam.
  // Local shear bends each band without accumulating distortion over a lap.
  vec2 orbit(vec2 direction, float turn) {
    return mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * direction;
  }
  vec3 plasma(float R, vec2 direction, float spin) {
    float hot = exp(-.69 * (R - 1.27));
    vec2 flow = orbit(direction, .68*spin - 2.7*log(R));
    vec2 eddy = orbit(direction, .41*spin - 4.*log(R));
    float billow = noiseAt(eddy*4.2 + R*3.);
    float whirl = noiseAt(flow*8. + vec2(0., R*7. + billow));
    float layer = R + (.043*whirl+.087*billow-.065)*(.37+.63*R);
    vec2 ribbon = orbit(flow, .017*whirl);
    float band = noiseAt(ribbon*3. + vec2(layer*12., 9.));
    float flame = noiseAt(eddy*17. + vec2(24., layer*32. + band*.51));
    float silk = noiseAt(ribbon*27. + vec2(layer*73. + flame*.7, 4.));
    float dust = noiseAt(eddy*164. + vec2(15., layer*213.));
    float spray = noiseAt(ribbon*64.+vec2(whirl, layer*131.+dust));
    // A dark absorbing layer in front of hotter ribbons keeps the disc
    // granular as the camera crosses it. Mipmaps suppress distant sparkle.
    float density = .49*band + .37*flame + .34*silk + .24*dust + .25*spray;
    float shadow = smoothstep(.16,.78,whirl*.54+billow*.46);
    float flux = (density*density+.045)*(.17+shadow*1.72)*hot;
    flux += 2.1*hot*smoothstep(.56,.89,.49*dust+.51*spray)*shadow;
    float velocity = direction.x*inversesqrt(R);
    float beam = pow(1. + .52*velocity, 3.);
    float temperature = clamp(hot*.91+.19*velocity+.39*(density-.8),0.,1.);
    vec3 fire = mix(vec3(1.,.071,.024),vec3(1.,.67,.37),temperature);
    fire = mix(fire,vec3(.81,.89,1.12),smoothstep(.62,1.,temperature));
    return fire * (flux*beam*1.37);
  }
  void main() {
    // Inclination and axial roll of the accretion plane.
    vec2 p = mat2(.9902,-.1392,.1392,.9902)*impact;
    float r = max(length(p),.0001);
    float aa = max(fwidth(r),.0008);
    if (r > 6.3) discard;
    vec2 dir = p/r;
    // The near sheet passes in front of the shadow. Its far side is
    // lifted into an arc over it, with a compressed second image below.
    vec2 plane = vec2(p.x,p.y/.109);
    float projected = max(length(plane),.0001);
    vec2 polar = plane/projected;
    float lift = .5*(dir.y + sqrt(dir.y*dir.y + .028))/.117;
    float source = projected*r/(r+.72*lift);
    float blur = min(fwidth(source)*.5,.26);
    float outside = smoothstep(1.-aa,1.+aa,r);
    float gap = abs(r-1.);
    float inner = smoothstep(1.25-blur,1.49+blur,source);
    float outer = 1.-smoothstep(3.7,6.1,source);
    float disk = inner*outer;
    float rear = smoothstep(-.03,.04,p.y);
    disk *= mix(1.,outside,rear);
    vec3 c = vec3(0.);
    if(disk>.0001) {
      c += disk*plasma(max(source,1.27),polar,time*1.13);
    }

    float secondary = 1.32 + (r-1.052)*10.;
    float fold = smoothstep(.01,.47,-dir.y)*outside;
    fold *= smoothstep(1.28,1.53,secondary)*(1.-smoothstep(2.,4.6,secondary));
    if (fold>.0001) c += 1.01*fold*plasma(max(secondary,1.3),-polar,time*1.13);

    // Conserve integrated light when the thin photon ring is subpixel.
    float width = max(.0031, aa*.58);
    float photon = exp(-gap/width)*(.0031/width);
    float arc = .68+.29*dir.x+.03*dir.y;
    vec3 rim = vec3(1.,.54,.21)*arc;
    float glint = noiseAt(dir*24. + vec2(.56*time,4.));
    c += rim*((8.+5.*glint)*photon+.42*exp(-gap*39.));
    c += vec3(.98,.42,.12)*exp(-abs(r-1.038)/(width*1.55))*(.003/width);
    c += vec3(.21,.052,.021)*outside*exp(-gap*5.);
    c += vec3(.115,.23,.48)*exp(-abs(r-1.037)*76.)*(1.-arc);
    // The faint corona falls away well before the edge of the billboard.
    float veil = exp(-abs(p.y)*3.2)*smoothstep(.77,1.45,r);
    c += vec3(.18,.064,.025)*veil;
    // Low-density, differentially rotating gas and narrow sparks outside
    // the optically thick sheet. The interior of the shadow stays unlit.
    vec2 haze = orbit(dir, time*.23 - 3.9*log(r));
    float smoke = noiseAt(haze*5. + r*3.);
    float sparks = noiseAt(haze*109. + vec2(r*192., 8.));
    float filaments = noiseAt(haze*12. + vec2(7.,r*32.+smoke*3.));
    float ember = smoothstep(.91,.999,sparks)*smoothstep(.56,.9,filaments);
    c += (vec3(.22,.066,.028)*smoke*smoke*filaments+vec3(3.5,1.6,.7)*ember)
        *outside*exp(-gap*.41-abs(p.y)*.38);
    float fade = 1.-smoothstep(4.1,6.25,r);
    float alpha = max(1.-outside, outside*(.98*exp(-gap*.91)));
    alpha = max(alpha,disk*.87);
    // Premultiplied coverage allows the edge to emit against the sky.
    gl_FragColor = vec4(c,alpha)*(power*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function singularity(scene) {
  let seed = 95948
  const bits = Uint8Array.from({length:256*256},()=>{
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed>>>24
  })
  const field = new T.DataTexture(bits,256,256,T.RedFormat)
  field.wrapS = field.wrapT = T.RepeatWrapping
  field.generateMipmaps = true
  field.minFilter = T.LinearMipmapLinearFilter
  field.magFilter = T.LinearFilter
  field.needsUpdate = true
  const uniforms = {time:{value:0}, power:{value:0}, turbulent:{value:field}}
  const material = new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms,transparent:true,premultipliedAlpha:true,depthWrite:false
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(12.6,12.6),material)
  mesh.name = 'Singularity'
  mesh.visible = false
  mesh.renderOrder = 3
  scene.add(mesh)
  return (center,radius,time,intensity=1,reduced=false)=>{
    mesh.visible = radius>0 && intensity>0
    if(!mesh.visible)return
    mesh.position.copy(center)
    mesh.scale.setScalar(radius)
    uniforms.time.value = reduced ? 0 : time
    uniforms.power.value = T.MathUtils.clamp(intensity,0,1)
  }
}
