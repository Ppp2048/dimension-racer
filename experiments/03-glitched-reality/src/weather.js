import * as T from 'three'
import {frame,ROAD} from './course.js'

export function weather(scene,uniforms){
  let seed=301
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const pos=[],speck=[]
  // High-altitude dust hangs in crosswinds between decks. Sparse hot cinders
  // rise above seams. Both fields arrest and reverse with the world clock.
  for(let i=0;i<520;i++){
    const a=frame(random()*ROAD,(random()-.5)*225)
    pos.push(a.x,-61+random()**2*66,a.z)
  }
  for(let i=0;i<8400;i++){
    const a=frame(random()*ROAD,(random()-.5)*42)
    speck.push(a.x,a.y+random()**2*16,a.z)
  }
  for(const [points,fog] of [[pos,true],[speck,false]]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    const mat=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:fog?T.NormalBlending:T.AdditiveBlending,
      defines:{VAPOR:fog?1:0},
      vertexShader:`
        uniform float phase;
        varying float depth,id;
        void main(){
          vec3 p=position;
          id=fract(p.x*1.417+p.z*.914);
          #if VAPOR
            p+=vec3(8.*sin(id+phase*.13),3.*cos(phase*.15+id*8.),0.);
          #else
            p.y+=2.7*sin(phase*1.4+id*8.);
            p.x+=1.3*sin(id*20.+phase*1.7);
          #endif
          vec4 mv=modelViewMatrix*vec4(p,1.);
          depth=-mv.z;
          gl_Position=projectionMatrix*mv;
          #if VAPOR
            gl_PointSize=min(420.,29600./max(1.,depth));
          #else
            gl_PointSize=clamp((18.+id*35.)/max(1.,depth),1.,4.);
          #endif
        }`,
      fragmentShader:`
        varying float depth,id;
        uniform sampler2D wear;
        uniform float phase,dusk;
        void main(){
          vec2 uv=gl_PointCoord-.5;
          float r=length(uv);
          if(r>.5)discard;
          #if VAPOR
            float density=texture2D(wear,uv*.65+id+phase*.005).g;
            float alpha=pow(max(0.,1.-r*2.),1.8)*smoothstep(.24,.74,density)*.56;
            gl_FragColor=vec4(mix(vec3(.086,.112,.16),vec3(.45,.38,.32),id)*(1.-.66*dusk),alpha*smoothstep(16.,62.,depth));
          #else
            float fade=smoothstep(2.,9.,depth)*(1.-smoothstep(12.,57.,depth));
            gl_FragColor=vec4(mix(vec3(.32,.46,.65),vec3(3.4,.68,.1),step(.65,id)),fade*(1.-r*2.)*.83);
          #endif
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    })
    scene.add(new T.Points(g,mat))
  }
}
