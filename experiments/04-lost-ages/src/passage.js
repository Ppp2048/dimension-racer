import * as T from 'three'
import {END,HANDOVER} from './desert.js'

/*
  The way out of the desert. Behind the back wall of the pharaoh's mouth a
  tunnel runs through the hill. It starts as cut sandstone lit by torches.
  Roots and moss take over, and it ends as the lamp-lit stone bore in which
  Living Wilds begins, with that forest showing at the far end.

  Everything repeats every eight metres and takes its colour from its place
  along the tunnel, so the bays behind the car move up ahead of it. The car
  can keep driving for as long as the next world needs to load.
*/
const BAY=8,COUNT=24,FLOOR=8.53,HALF=6.5,SPRING=4.1,RISE=3.6
export const OPENING=END+10.6
const SIGHT=77 // from the car to the light at the end, as in Living Wilds
// Where the torches hang, for the shared fires. Pairs, nearest first.
export const torches=Array.from({length:5},(_,i)=>END+22+16*i)
export const torchAt=side=>side*(HALF-1.02)

// Round the inside of the bore from the left foot to the right one.
function outline(inset,n){
  const w=HALF-inset,top=RISE-inset,row=[[-w,0],[-w,1.35],[-w,2.7],[-w,SPRING]]
  for(let i=1;i<n;i++){const a=Math.PI*(1-i/n);row.push([w*Math.cos(a),SPRING+top*Math.sin(a)])}
  return [...row,[w,SPRING],[w,2.7],[w,1.35],[w,0]]
}
function sweep(rows,zs){
  // rows: outlines to join in order, each at its own z
  const at=[],index=[],n=rows[0].length
  rows.forEach((row,j)=>row.forEach(([x,y])=>at.push(x,y,zs[j])))
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;index.push(a,a+n,a+1,a+1,a+n,a+n+1)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index)
  const flat=g.toNonIndexed();flat.computeVertexNormals()
  return flat
}
function shell(){
  const n=9,z=Array.from({length:n},(_,i)=>-BAY*i/(n-1))
  const g=sweep(z.map(()=>outline(0,22)),z)
  g.deleteAttribute('normal')
  // Shared points give smooth walls. The relief is worked out per pixel.
  const p=g.attributes.position,nor=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    const v=y<=SPRING+.001?[-Math.sign(x),0,0]:[-x/HALF**2,-(y-SPRING)/RISE**2,0],l=Math.hypot(...v)
    nor.push(v[0]/l,v[1]/l,0)
  }
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  return g
}
// A pillar on each side carrying a rib over the road.
function rib(){
  const a=outline(0,22),b=outline(.62,22),w=.58
  b.forEach((q,i)=>{const k=i<4?i:i>=b.length-4?b.length-1-i:4;if(k<4)q[0]-=Math.sign(q[0])*.34*(1-k/4)})
  return sweep([a,b,b,a],[w,w*.82,-w*.82,-w])
}
function kerb(){
  const parts=[]
  for(const side of [-1,1]){
    const g=new T.BoxGeometry(1.55,.34,BAY,1,1,1).translate(side*(HALF-.72),.13,-BAY/2)
    parts.push(g)
  }
  return join(parts)
}
function join(list){
  const at=[],nor=[]
  for(const g0 of list){const g=g0.index?g0.toNonIndexed():g0;at.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  return g
}
const random=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
// Roots that found a joint in the roof and followed the wall down.
function roots(seed){
  const rnd=random(seed),parts=[],leaves=[]
  for(let i=0;i<8;i++){
    let a=Math.PI*(.06+.88*rnd()),z=-BAY*rnd(),points=[]
    const side=Math.cos(a)<0?-1:1,hang=rnd()<.34
    const on=(a,k)=>[(HALF-k)*Math.cos(a),SPRING+(RISE-k)*Math.sin(a)]
    if(hang){
      let [x,y]=on(a,.05);const drop=.7+1.5*rnd()
      for(let j=0;j<=5;j++)points.push(new T.Vector3(x+.16*Math.sin(j*1.7+i),y-drop*j/5,z+.13*Math.cos(j*2.1+i)))
    }else{
      for(let j=0;j<=5;j++){
        const [x,y]=on(a,.03+.05*rnd());points.push(new T.Vector3(x,y,z))
        a+=(side>0?-1:1)*(.10+.16*rnd());a=Math.min(Math.PI,Math.max(0,a));z+=(rnd()-.5)*.8
      }
      const foot=points.at(-1);
      for(let y=foot.y-.8;y>.3;y-=.8+.5*rnd())points.push(new T.Vector3(side*(HALF-.06-.05*rnd()),y,z+=(rnd()-.5)*.55))
    }
    const thick=(hang?.022:.055)+.085*rnd()**2
    const curve=new T.CatmullRomCurve3(points),n=points.length*3
    const tube=new T.TubeGeometry(curve,n,thick,5,false),p=tube.attributes.position
    // Thinner towards the tip.
    for(let j=0;j<=n;j++){const c=curve.getPointAt(j/n),k=1-.72*j/n;for(let q=0;q<=5;q++){const m=j*6+q;p.setXYZ(m,c.x+(p.getX(m)-c.x)*k,c.y+(p.getY(m)-c.y)*k,c.z+(p.getZ(m)-c.z)*k)}}
    tube.computeVertexNormals();parts.push(tube)
    for(let j=0;j<(hang?12:16);j++){
      const c=curve.getPointAt(rnd()),r=.05+.085*rnd(),spin=new T.Euler(rnd()*6,rnd()*6,rnd()*6)
      const leaf=new T.BufferGeometry()
      leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.5,.55,.12,0,1.25,0,0,0,0,0,1.25,0,-.5,.55,.12],3))
      leaf.scale(r,r,r).applyMatrix4(new T.Matrix4().makeRotationFromEuler(spin)).translate(c.x,c.y,c.z);leaf.computeVertexNormals();leaves.push(leaf)
    }
  }
  return {wood:join(parts),leaf:join(leaves)}
}

const common=`
  uniform sampler2D rock,grain,slab,joint;uniform float far,clock;varying vec3 vWorld,vFace;
  vec3 mossy;float wetness,age;
  vec3 around(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}
  vec3 relief(sampler2D t,vec3 p,vec3 n,vec3 w,float k){
    vec2 a=texture2D(t,p.zy).xy*2.-1.,b=texture2D(t,p.xz).xy*2.-1.,c=texture2D(t,p.xy).xy*2.-1.;
    return n+k*(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z);
  }
  // Two rows of lamps, 2.42 m either side and 6.28 m up, one pair to a bay.
  float lampsLit(float s){return smoothstep(${(END+66).toFixed(1)},${(END+104).toFixed(1)},s);}
  vec3 tunnelLight(vec3 p,vec3 n,float gloss){
    float s=-p.z,y=p.y-${FLOOR.toFixed(2)};
    vec3 sum=vec3(0.);
    float bay=(floor((s-${END}.)/8.)*8.+${END}.+4.);
    for(int i=-1;i<=1;i++){
      float at=bay+8.*float(i);
      vec3 f=vec3(-p.x,6.28-y,-(at-s));
      float rr=dot(f,f);vec3 dir=f*inversesqrt(rr);
      float cone=.05+.95*smoothstep(.1,.8,dir.y);
      sum+=vec3(.98,.80,.55)*lampsLit(at)*cone*(.17+.83*max(0.,dot(n,dir)))*15./(9.+rr);
    }
    // Daylight from the forest, falling off quickly.
    float out1=max(0.,far-s);
    sum+=vec3(.50,.66,.52)*(1.25*exp(-out1/9.)+.10*exp(-out1/34.))*(.35+.65*max(0.,dot(n,vec3(0.,.12,-1.))));
    // The last of the desert sun, reaching in from the other side.
    sum+=vec3(1.,.42,.15)*.42*exp(-max(0.,s-${OPENING.toFixed(1)})/15.)*(.4+.6*max(0.,n.z));
    return sum;
  }
  // The lamps and the way out, mirrored in wet stone.
  vec3 mirrored(vec3 p,vec3 n,float blur){
    vec3 r=reflect(normalize(p-cameraPosition),n);
    float up=max(r.y,.002),trip=(6.28-(p.y-${FLOOR.toFixed(2)}))/up;
    vec3 hit=p+r*trip;float s=-hit.z;
    vec2 d=max(vec2(0.),vec2(abs(abs(hit.x)-2.42)-.14,abs(mod(s-${END}.,8.)-4.)-1.13));
    float w=.10+blur*min(30.,trip);
    vec3 c=step(.01,r.y)*vec3(1.,.64,.30)*lampsLit(s)*exp2(-dot(d,d)/(w*w))/(1.+1.6*w);
    float ahead=max(0.,-r.z);
    return c+vec3(.42,.56,.46)*.55*exp2(-dot(r.xy-vec2(0.,.05),r.xy-vec2(0.,.05))*46.)*ahead*exp(-max(0.,far+p.z)/60.);
  }
`
export function passage(scene,maps,forest){
  const [rock,grain,block,joints]=maps
  const far={value:HANDOVER+SIGHT},clock={value:0}
  const root=new T.Group();root.name='Passage'
  function stone(kind){
    const m=new T.MeshStandardMaterial({roughness:.95,side:kind==='leaf'?T.DoubleSide:T.FrontSide})
    m.customProgramCacheKey=()=>'passage-'+kind
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{rock:{value:rock},grain:{value:grain},slab:{value:block},joint:{value:joints},far,clock})
      shader.vertexShader='varying vec3 vWorld,vFace;uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 place=modelMatrix;
        #ifdef USE_INSTANCING
          place=modelMatrix*instanceMatrix;
        #endif
        vec3 at=(place*vec4(position,1.)).xyz;
        vFace=normal;
        ${kind==='shell'?`// Hand-cut rock is never quite flat. The end of the bore is masonry.
        float rough1=1.-.72*smoothstep(${END+60}.,${END+120}.,-at.z);
        float high=clamp((at.y-${FLOOR.toFixed(2)})/1.2,0.,1.);
        float bump=.13*sin(at.z*.9+at.y*1.3)+.10*sin(at.z*2.3-at.y*2.1+at.x)+.06*sin(at.z*4.7+at.y*3.9);
        transformed-=normal*(bump-.10)*rough1*high;`:''}
        ${kind==='wood'||kind==='leaf'?`// Growth starts where the sandstone ends.
        float grown=smoothstep(${END+34}.,${END+92}.,-at.z+9.*sin(at.z*.7));
        ${kind==='leaf'?'transformed*=1.;':''}transformed.y+=(1.-grown)*9.;`:''}
        vWorld=(place*vec4(transformed,1.)).xyz;`)
      shader.fragmentShader=common+shader.fragmentShader.replace('#include <color_fragment>',`
        vec3 n0=normalize(vFace);
        vec3 w=pow(abs(n0),vec3(5.));w/=w.x+w.y+w.z;
        vec3 p=vWorld;float s=-p.z,y=p.y-${FLOOR.toFixed(2)};
        float spread=texture2D(rock,vec2(s*.021,y*.06+p.x*.05)).g;
        age=smoothstep(${END+30}.,${END+112}.,s+46.*(spread-.42));
        vec3 big=around(rock,p*.07,w),mid=around(rock,p.yzx*.23+.31,w.yzx),fine1=around(slab,p*.7,w);
        float tone=dot(big,vec3(.5,.35,.15)),pit=dot(mid,vec3(.5,.35,.15)),dust=dot(fine1,vec3(.34));
        float bed=texture2D(rock,vec2(.13,(p.y+1.4*(tone-.4))*.045)).g;
        vec3 sand=mix(vec3(.30,.17,.09),vec3(.47,.31,.18),smoothstep(.2,.62,bed))*(.55+.6*tone+.5*pit);
        // Coursed blocks, brown on the walls and grey on the pillars.
        vec3 cut=around(slab,p*${kind==='floor'?'.155':'.27'}+.13,w);
        vec3 wall=${kind==='rib'?'vec3(.235,.27,.29)':kind==='floor'?'vec3(.52,.50,.45)':'vec3(.135,.112,.080)'}*(.35+1.25*dot(cut,vec3(.34)))*(.7+.7*pit)*${kind==='floor'?'(.22+1.5*smoothstep(.16,.52,cut.g))':'1.'};
        diffuseColor.rgb=mix(sand,wall,age);
        // Water keeps to the foot of the walls and to every upward face.
        float seep=smoothstep(.42,.58,texture2D(rock,vec2(s*.13,y*.021)).g*.6+pit*.4);
        float moss=age*smoothstep(.40,.60,mid.g*.55+big.r*.45+.16*max(0.,n0.y)+.10*smoothstep(2.2,0.,y)-.05);
        ${kind==='floor'?`
        float edge=smoothstep(2.2,4.9,abs(p.x));
        moss*=edge*.62;
        // Sand blown in from the mouth, thinning as it goes.
        float drift=smoothstep(.72,.30,clamp((s-${END+4}.)/62.,0.,1.)+.5*(spread-.4)-.28*edge);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.245,.12)*(.7+.7*pit),.85*drift*(1.-age));
        wetness=age*(1.-moss)*smoothstep(.34,.56,1.-tone+.18*sin(s*.31+p.x));`:kind==='wood'?`
        diffuseColor.rgb=mix(vec3(.13,.085,.05),vec3(.26,.19,.12),pit)*(.6+.8*tone);moss*=.55;wetness=.2;`:kind==='leaf'?`
        diffuseColor.rgb=mix(vec3(.030,.075,.018),vec3(.085,.15,.035),fract(dot(floor(p*3.),vec3(.37,.71,.13))));moss=0.;wetness=.35;`:`
        diffuseColor.rgb*=1.-.45*seep*(1.-.4*age)*(1.-abs(n0.y));
        wetness=age*seep*.16;`}
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.035,.062,.016),vec3(.10,.135,.035),fine1.g)*(.6+.9*pit),.86*moss);
        diffuseColor.rgb*=1.-.35*wetness;
        // Dust and soot gather under the roof.
        diffuseColor.rgb*=mix(1.,.62,smoothstep(3.6,7.4,y));
        vec3 bent=relief(grain,p*.21,n0,w,.75*(1.-.55*age));
        bent=relief(joint,p*${kind==='floor'?'.155':'.27'}+.13,bent,w,1.25*age);
        bent=normalize(relief(joint,p*1.9,bent,w,.35));`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.34,wetness);')
        .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(bent,0.)).xyz);')
        .replace('#include <opaque_fragment>',`
        outgoingLight+=diffuseColor.rgb*tunnelLight(vWorld,bent,0.)*1.15;
        vec3 calm=normalize(mix(bent,n0,.72));
        outgoingLight+=mirrored(vWorld,calm,.05)*wetness*(.05+.5*pow(1.-max(0.,dot(calm,normalize(cameraPosition-vWorld))),4.));
        #include <opaque_fragment>`)
    }
    return m
  }
  const parts=[]
  function repeat(g,m,which=()=>true){
    const mesh=new T.InstancedMesh(g,m,COUNT)
    mesh.frustumCulled=false;mesh.receiveShadow=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(mesh);parts.push({mesh,which});return mesh
  }
  repeat(shell(),stone('shell'))
  repeat(rib(),stone('rib'))
  repeat(kerb(),stone('kerb'))
  repeat(new T.PlaneGeometry(HALF*2,BAY,1,1).rotateX(-Math.PI/2).translate(0,0,-BAY/2),stone('floor'))
  const wood=stone('wood'),leaf=stone('leaf')
  for(const [i,seed] of [11,47,83].entries()){
    const r=roots(seed*977)
    repeat(r.wood,wood,k=>((k*7)%3+3)%3===i);repeat(r.leaf,leaf,k=>((k*7)%3+3)%3===i)
  }
  // Lamps fade in as the torches run out.
  const lamp=new T.ShaderMaterial({
    vertexShader:`varying float on;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
      on=smoothstep(${END+66}.,${END+104}.,-p.z);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`varying float on;void main(){gl_FragColor=vec4(mix(vec3(.02,.016,.012),vec3(2.3,1.02,.27),on),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})
  repeat(join([-1,1].map(side=>new T.BoxGeometry(.284,.09,2.26).translate(side*2.42,6.28,-BAY/2))),lamp)
  repeat(join([-1,1].map(side=>new T.BoxGeometry(.42,.16,2.5).translate(side*2.42,6.40,-BAY/2))),stone('kerb'))

  // Paving from the top of the climb to the mouth's back wall.
  const sill=new T.Mesh(new T.PlaneGeometry(19,14,1,1).rotateX(-Math.PI/2),stone('floor'));sill.position.set(0,FLOOR-.012,-(OPENING-6.4));root.add(sill)
  // The wall of the mouth, cut through to the bore.
  const face=new T.Shape([[-9.6,-.6],[9.6,-.6],[9.6,10.6],[-9.6,10.6]].map(q=>new T.Vector2(...q)))
  face.holes.push(new T.Path(outline(.05,28).map(q=>new T.Vector2(...q))))
  const front=new T.Mesh(new T.ExtrudeGeometry(face,{depth:1.2,bevelEnabled:false}),stone('face'))
  front.position.set(0,FLOOR,-(OPENING+.9));root.add(front)
  const arch=new T.Mesh(rib(),stone('face'));arch.position.set(0,FLOOR,-(OPENING-.35));arch.scale.set(1.04,1.03,1);root.add(arch)

  // The forest, as it looks from the end of its own tunnel.
  const view=new T.Mesh(new T.PlaneGeometry(30,16.6),new T.ShaderMaterial({
    uniforms:{forest:{value:forest}},
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D forest;varying vec2 at;void main(){
      vec3 c=texture2D(forest,at).rgb;gl_FragColor=vec4(c*2.6+vec3(.05,.075,.06),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}))
  forest.colorSpace=T.SRGBColorSpace
  root.add(view)
  root.visible=false
  scene.add(root)
  const m=new T.Matrix4(),none=new T.Matrix4().makeScale(0,0,0)
  let base=NaN
  return (s,time)=>{
    root.visible=s>END-330
    if(!root.visible)return
    clock.value=time
    // Hold the light at the end back until the forest is ready to be entered.
    far.value=Math.max(HANDOVER+SIGHT,s+SIGHT)
    view.position.set(0,FLOOR+6.3,-far.value-14)
    const k=Math.max(0,Math.floor((s-END-28)/BAY))
    if(k===base)return
    base=k
    for(const {mesh,which} of parts){
      for(let i=0;i<COUNT;i++){
        const bay=k+i,z=OPENING+bay*BAY
        // Nothing past the way out.
        mesh.setMatrixAt(i,which(bay)?m.makeTranslation(0,FLOOR,-z):none)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
