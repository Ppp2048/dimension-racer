// The coast folds: behind a line across the valley the land leaves the ground and rises like a wave.
// Every piece of scenery passes through one last matrix. In story mode only, its shader gets a bend in front of it.
import * as T from 'three'
const glsl=`uniform vec4 offEdge;uniform vec3 landBend;
vec4 landRise(vec4 v){
  // The shadow camera is left alone: light and shade are worked out on the flat land and travel with it.
  if(landBend.x<=0.||projectionMatrix[3][3]>.5)return v;
  mat3 turn=mat3(viewMatrix);
  vec3 p=transpose(turn)*(v.xyz-viewMatrix[3].xyz);
  float s=offEdge.z-dot(p.xz,offEdge.xy);
  if(s<=0.)return v;
  float a=min(s*landBend.x,landBend.y),h=p.y-landBend.z,R=1./landBend.x,rest=s-a*R;
  float along=(R-h)*sin(a)+rest*cos(a),high=R-(R-h)*cos(a)+rest*sin(a);
  p.xz+=offEdge.xy*(s-along);p.y=landBend.z+high;
  return vec4(turn*p+viewMatrix[3].xyz,v.w);
}
`
export function foldable(game){
  const value=new T.Vector3(),done=new Set()
  function prepare(){
    game.scene.traverse(o=>{
      for(const m of [o.material].flat()){
        if(!m?.isShaderMaterial||done.has(m))continue
        done.add(m)
        // A copy of a material that has its bend already only needs the figures.
        if(m.vertexShader.includes('vec4 landRise(')){m.uniforms.offEdge??=game.u.offEdge;m.uniforms.landBend={value};continue}
        const source=m.vertexShader.replace(/gl_Position\s*=\s*projectionMatrix\s*\*\s*([^;]+);/g,'gl_Position=projectionMatrix*landRise($1);')
        if(source===m.vertexShader)continue
        const own=/uniform\s+[^;]*\boffEdge\b/.test(source)
        const at=source.search(/void\s+main\s*\(/)
        m.vertexShader=source.slice(0,at)+(own?glsl.replace('uniform vec4 offEdge;',''):glsl)+source.slice(at)
        m.uniforms.offEdge??=game.u.offEdge;m.uniforms.landBend={value}
        m.needsUpdate=true
      }
    })
  }
  prepare()
  return {
    get up(){return value.x>0},get many(){return done.size},
    /** 0 is just off the ground, 1 is standing overhead. */
    roll(k){const e=k*k*(3-2*k);value.set(1/T.MathUtils.lerp(700,78,Math.pow(e,.5)),.02+1.75*e,game.car.position.y-1.2)},
    flat(){value.set(0,0,0)}
  }
}
