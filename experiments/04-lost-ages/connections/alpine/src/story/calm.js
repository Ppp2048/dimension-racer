// The reflections around the car are photographed one side at a time. Beside trees in low sun every new side would
// arrive as a step in the paint. This holds a second, smaller copy that follows the first one smoothly.
import * as T from 'three'
export function calmly(game){
  const from=game.u.probe,to=game.u.calm??={value:from.value},cube=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false})
  const mix={value:1},side={value:new T.Matrix3()}
  const quad=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)),
    new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,uniforms:{from:{value:null},mix_:mix,side},
      vertexShader:'uniform mat3 side;varying vec3 way;void main(){way=side*vec3(position.xy,1.);gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform samplerCube from;uniform float mix_;varying vec3 way;void main(){gl_FragColor=vec4(textureLod(from,way,.7).rgb,mix_);}'}))
  quad.frustumCulled=false
  const camera=new T.Camera()
  // Where the right, the top and the middle of each side of a cube point.
  const sides=[[0,0,-1, 0,-1,0, 1,0,0],[0,0,1, 0,-1,0, -1,0,0],[1,0,0, 0,0,1, 0,1,0],[1,0,0, 0,0,-1, 0,-1,0],[1,0,0, 0,-1,0, 0,0,1],[-1,0,0, 0,-1,0, 0,0,-1]]
    .map(m=>new T.Matrix3().fromArray(m))
  let fresh=true
  return {
    /** Once a frame, before the picture. */
    follow(on,dt,cut){
      if(!on){to.value=from.value;fresh=true;return}
      const r=game.r,was=r.getRenderTarget(),clear=r.autoClear
      quad.material.uniforms.from.value=from.value
      mix.value=fresh||cut?1:1-Math.exp(-Math.min(.1,dt)*13);fresh=cut
      r.autoClear=false
      for(let i=0;i<6;i++){
        side.value.copy(sides[i]);cube.texture.generateMipmaps=i===5
        r.setRenderTarget(cube,i);r.render(quad,camera)
      }
      r.setRenderTarget(was);r.autoClear=clear
      to.value=cube.texture
    }
  }
}
