// Deeper bark and rougher boulders for the forest. The shaders come from the
// shared kit, so change their text here, after it is built and before any of
// it is compiled. Returns what it changed, for the tests.
const swap=(m,from,to)=>{
  if(!m.fragmentShader?.includes(from))return false
  m.fragmentShader=m.fragmentShader.replace(from,()=>to)
  m.needsUpdate=true
  return true
}
// Tilt a normal by the slope of a height, whatever the surface it lies on.
const bump=`
vec3 roughen(vec3 n,vec3 p,float h,float depth){
  vec3 x=dFdx(p),y=dFdy(p),a=cross(y,n),b=cross(n,x);
  float d=dot(x,a);
  return normalize(abs(d)*n-depth*sign(d)*(dFdx(h)*a+dFdy(h)*b)+n*1e-7);
}
`
export function weathering(g,scene){
  const done={bark:0,rock:0,cliff:0}
  const trunk=g.nature.mat
  if(swap(trunk,'vec3 ridges=texture2D(wildTrunk,wood*vec2(2.,2.68)+.049*(fine.rg-.5)).rgb;',`
       vec3 ridges=texture2D(wildTrunk,wood*vec2(2.,2.68)+.049*(fine.rg-.5)).rgb;
       if(passId<.5){
         // Long plates split by furrows, with fine cracks across them.
         vec3 plates=texture2D(wildTrunk,wood*vec2(1.,.74)+.07*(tex.rg-.5)).rgb;
         float height=.62*plates.g+.38*ridges.g;
         float close=1.-smoothstep(16.,62.,length(P-cameraPosition));
         n=roughen(n,P,height,.42*close);
         float open=smoothstep(.05,.30,height);
         c*=mix(1.,.38+.86*open,.35+.65*close);
         c=mix(c,c*vec3(1.16,1.03,.86),open*(tex.a-.3));
       }`)){
    swap(trunk,'void main(){',bump+'void main(){')
    done.bark++
  }
  const seen=new Set()
  scene.traverse(o=>{
    const m=o.material
    if(!m?.fragmentShader||seen.has(m))return
    seen.add(m)
    if(swap(m,'col=mix(col*.79,dust*vec3(.74,.83,.56),.7);',`
        // River boulders, not cut stone: split beds, pitting, damp feet and
        // a grey-brown skin instead of clean white faces.
        vec3 side=abs(face);side/=side.x+side.y+side.z;
        vec3 rough=texture2D(paint,P.zy*.31).rgb*side.x+texture2D(paint,P.xz*.31).rgb*side.y+texture2D(paint,P.xy*.31).rgb*side.z;
        vec3 broad=texture2D(paint,(P.xy+P.zx*.6)*.083).rgb;
        float split=fract((P.y+.34*P.x-.21*P.z)*1.15+2.2*broad.g);
        float crack=1.-smoothstep(.0,.09+fwidth(split),min(split,1.-split));
        float height=rough.g*.7+broad.g*.5-.30*crack;
        n=roughen(n,P,height,.62*(1.-smoothstep(24.,75.,length(P-cameraPosition))));
        vec3 skin=mix(vec3(.17,.155,.135),vec3(.40,.365,.31),smoothstep(.12,.55,rough.g*.6+broad.g*.5));
        skin=mix(skin,vec3(.30,.215,.135),.45*smoothstep(.3,.6,broad.r)*side.y);
        col=mix(skin*tone,dust*vec3(.74,.83,.56),.26)*(.55+.62*rough.g/.45*.6)*(1.-.62*crack);
        col*=mix(.55,1.,smoothstep(.0,.9,P.y+.4*rough.g));`)){
      swap(m,'void main(){',bump+'void main(){')
      done.rock++
    }
    // The sunlit banks burned out to white. Darken the bare stone and keep
    // its veins, so that moss and shadow still read on it.
    if(swap(m,'granite+=vec3(.216,.219,.205)*(','granite=granite*mix(vec3(.66,.60,.52),vec3(.80,.78,.74),bed.r)+vec3(.105,.098,.084)*('))done.cliff++
  })
  return done
}
