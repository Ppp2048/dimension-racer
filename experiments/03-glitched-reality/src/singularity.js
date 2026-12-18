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

  // A closed streamline avoids any angular seam. Each ring orbits more
  // slowly than the one inside it, stretching streaks in the plasma.
  float noiseAt(vec2 uv) {
    return texture2D(turbulent, (uv + .5) / 256.).r;
  }
  vec3 plasma(float R, vec2 angle, float spin) {
    float a = spin * (.43+.86*inversesqrt(R * R * R+spin*spin*.0026));
    vec2 orbit = mat2(cos(a), -sin(a), sin(a), cos(a)) * angle;
    float warp = noiseAt(orbit * 3.7 + R * 2.);
    float z = R + .043 * warp;
    float vein = noiseAt(orbit * 5. + vec2(0., z * 11.));
    float wisps = noiseAt(orbit * 12. + vec2(z * 31., 8.));
    float silk = noiseAt(orbit * 25. + vec2(4., z * 84.));
    float striation = .23 + .93*vein + .57*wisps + .32*silk;
    float heat = exp(-.75 * (R - 1.38));
    float beam = pow(1. + .43*angle.x*inversesqrt(R), 3.);
    vec3 fire = mix(vec3(1.,.101,.027), vec3(1.,.62,.23), heat*heat);
    fire += vec3(.12,.24,.53) * pow(heat, 4.);
    vec3 color = fire * (striation*striation*heat*beam) * (.29+.98*warp);
    color += vec3(.08,.115,.29)*pow(wisps,4.)*smoothstep(2.1,4.6,R);
    return color;
  }
  void main() {
    // Inclination and axial roll of the accretion plane.
    vec2 p = mat2(.9902,-.1392,.1392,.9902)*impact;
    float r = max(length(p),.0001);
    float aa = max(fwidth(r),.0008);
    if (r > 6.3) discard;
    vec2 dir = p/r;
    vec2 plane = vec2(p.x,p.y/.142);
    float projected = max(length(plane),.0001);
    vec2 polar = plane/projected;
    float lift = .5*(dir.y + sqrt(dir.y*dir.y + .012))/.142;
    float source = projected*r/(r+.86*lift);
    float blur = min(fwidth(source)*.5,.26);
    float outside = smoothstep(1.-aa,1.+aa,r);
    float gap = abs(r-1.);
    float inner = smoothstep(1.29-blur,1.45+blur,source);
    float outer = 1.-smoothstep(3.1,6.1,source);
    float disk = inner*outer;
    float rear = smoothstep(-.03,.04,p.y);
    disk *= mix(1.,outside,rear);
    vec3 c = vec3(0.);
    if(disk>.0001) {
      c += disk*plasma(max(source,1.27),polar,time*1.83);
    }

    float secondary = 1.32 + (r-1.052)*10.;
    float fold = smoothstep(.01,.47,-dir.y)*outside;
    fold *= smoothstep(1.28,1.53,secondary)*(1.-smoothstep(2.,4.6,secondary));
    if (fold>.0001) c += .64*fold*plasma(max(secondary,1.3),-polar,time*1.46);

    // Conserve integrated light when the thin photon ring is subpixel.
    float width = max(.008, aa*.62);
    float photon = exp(-gap/width)*(.008/width);
    float arc = .68+.29*dir.x+.03*dir.y;
    vec3 rim = vec3(1.,.54,.21)*arc;
    c += rim*(8.7*photon+.82*exp(-gap*24.));
    c += vec3(.56,.16,.054)*outside*exp(-gap*3.7);
    c += vec3(.115,.23,.48)*exp(-abs(r-1.037)*76.)*(1.-arc);
    // The faint corona falls away well before the edge of the billboard.
    float veil = exp(-abs(p.y)*3.2)*smoothstep(.77,1.45,r);
    c += vec3(.36,.078,.018)*veil;
    float fade = 1.-smoothstep(4.1,6.25,r);
    float alpha = max(1.-outside, outside*(.99*exp(-gap*1.38)));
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
