import * as T from 'three'

// Dressed stone loses its corners first. These boxes carry extra points along
// their edges, and an outward direction there for the shader to eat into.
export function weatheredBox(long,taper){
  const n={x:3,y:3,z:3,[long]:long==='y'?16:13}
  const g=new T.BoxGeometry(1,1,1,n.x,n.y,n.z),p=g.attributes.position
  const rim=new Float32Array(p.count*3)
  const near=v=>Math.abs(v)>.499?v:Math.sign(v)*(Math.abs(v)>.1?.445:Math.abs(v))
  for(let i=0;i<p.count;i++){
    const v=[p.getX(i),p.getY(i),p.getZ(i)]
    const out=v.map(a=>Math.abs(a)>.499?Math.sign(a):0)
    if(out.filter(Boolean).length>1)rim.set(out,i*3)
    'xyz'.split('').forEach((axis,k)=>{if(axis!==long)v[k]=near(v[k])})
    if(taper){v[0]*=1-.18*(v[1]+.5);v[2]*=1-.23*(v[1]+.5)}
    p.setXYZ(i,...v)
  }
  g.computeVertexNormals()
  g.setAttribute('rim',new T.BufferAttribute(rim,3))
  return g
}
const declare='attribute vec3 rim;varying float vBroken;\n'
const bite=`
  #include <begin_vertex>
  vBroken=0.;
  #ifdef USE_INSTANCING
  {
    vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 at=(instanceMatrix*vec4(position,1.)).xyz;
    // A steady nibble all along, and now and then a whole block gone.
    float a=fract(sin(dot(floor(at*1.7),vec3(12.99,78.23,37.72)))*43758.55);
    float b=.5+.5*sin(at.y*.31+at.x*.17+3.*sin(at.z*.23+at.y*.07));
    float lost=dot(abs(rim),vec3(1.))*(.10+.34*a*a+1.35*smoothstep(.72,1.,b*.55+a*.5));
    lost=min(lost,.16*min(size.x,min(size.y,size.z)));
    transformed-=rim*lost/max(size,vec3(.01));
    vBroken=smoothstep(.12,.7,lost);
  }
  #endif
`
export function erode(shader){
  shader.vertexShader=declare+shader.vertexShader.replace('#include <begin_vertex>',bite)
}
// The shadow has to lose the same corners.
export function erodedShadow(){
  const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  m.onBeforeCompile=erode
  m.customProgramCacheKey=()=>'eroded-shadow'
  return m
}
