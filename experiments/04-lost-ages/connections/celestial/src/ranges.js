import {finish} from '../series/patient.js'
import * as T from 'three'
import {STORY} from './route.js'

// The ridgeline bends away from the road, with sharp folds crossing its spine.
// Use global sample coordinates to join independently culled sections.
function hash(i){
  let h=Math.imul(i^(i>>>16),0x7feb352d)
  h=Math.imul(h^(h>>>15),0x846ca68b)
  return ((h^(h>>>16))>>>0)/4294967296
}
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z)
  const u=x-i,v=z-j
  const row=k=>T.MathUtils.lerp(hash(k*937+i),hash(k*937+i+1),u*u*(3-2*u))
  return T.MathUtils.lerp(row(j),row(j+1),v*v*(3-2*v))
}
function relief(x,z,across){
  let u=x/189+.35*noise(x/97,z/135),v=z/163+.38*noise(z/198,x/140)
  let gain=1,fold=0
  for(let i=0;i<5;i++){
    const ridge=1-Math.abs(noise(u,v)*2-1)
    fold+=gain*ridge*ridge
    gain*=.49
    ;[u,v]=[1.84*u+.81*v,.81*u-1.84*v]
  }
  const crest=Math.sin(Math.PI*across)
  return -126+crest*(50+fold*87+83*noise(z/246,x/318))
}

function mountainMaterial(surface){
  return new T.ShaderMaterial({
    uniforms:{rock:{value:surface.map}},
    vertexShader:`
      varying vec3 p,n;
      void main(){
        p=position;
        n=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      uniform sampler2D rock;
      void main(){
        vec3 N=normalize(n);
        vec3 ray=normalize(p-cameraPosition);
        float dist=length(p-cameraPosition);
        // Project into three planes so a near-vertical face keeps its grain.
        vec3 w=N*N; w*=w; w/=dot(w,vec3(1.));
        vec3 q=p/89.;
        vec3 scan=w.x*texture2D(rock,q.zy).rgb+w.y*texture2D(rock,q.xz).rgb+w.z*texture2D(rock,q.xy).rgb;
        float grain=clamp(scan.g*5.8,.08,1.65);
        float strata=sin(p.y*.73+p.z*.13+p.x*.11+grain*3.);
        float ice=smoothstep(27.,91.,p.y+grain*28.)*smoothstep(.36,.84,N.y+.26*(grain-.6));
        vec3 stone=vec3(.112,.145,.203)*(.47+.72*grain+.1*strata);
        vec3 albedo=mix(stone,vec3(.73,.84,1.)*(.55+.38*grain),ice);
        vec3 light=normalize(vec3(.49,.44,-1.));
        float key=max(0.,dot(N,light));
        vec3 col=albedo*(vec3(.29,.32,.45)*(.63+.47*N.y)+vec3(1.32,.87,.51)*key);
        float m=max(0.,dot(ray,normalize(vec3(.49,.077,-1.))));
        vec3 air=vec3(.176,.159,.24)+vec3(1.26,.51,.15)*pow(m,22.);
        float veil=smoothstep(-84.,30.,p.y+12.*grain);
        float clarity=exp(-dist*.00137)*veil;
        gl_FragColor=vec4(mix(air,col,clarity),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

function echo(blocks,side,material,rows,cols){
  const position=[],normal=[],index=[],wide=cols/2+1
  for(const {geometry:{attributes:{position:p,normal:n}}} of blocks){
    const base=position.length/3
    for(let i=0;i<=rows;i+=2)for(let j=0;j<=cols;j+=2){
      const k=i*(cols+1)+j,a=base+i/2*wide+j/2
      position.push(p.getX(k),p.getY(k),p.getZ(k))
      normal.push(n.getX(k),n.getY(k),n.getZ(k))
      if(i===rows||j===cols)continue
      const b=a+1,c=a+wide,d=c+1
      if(side===1)index.push(a,c,d,a,d,b)
      else index.push(a,b,d,a,d,c)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,material)
  mesh.layers.mask=0
  mesh.userData.reflectedOnly=true
  return mesh
}

export const ranges=(scene,surface)=>finish(rangeSteps(scene,surface))
export function* rangeSteps(scene,surface){
  const material=mountainMaterial(surface)
  const rows=112,cols=52,stride=cols+1
  for(const side of [-1,1]){
    let previous
    const blocks=[]
    for(let block=STORY?-16:-10;block<3;block++){
      const positions=[],indices=[]
      yield
      for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
        const z=(block+i/rows)*528
        const x=side*(245+432*j/cols+60*Math.sin(z/184))
        const k=positions.length/3
        positions.push(x,relief(x,z,j/cols),z)
        if(i&&j){
          const a=k-stride-1,b=k-stride,c=k-1
          if(side===1)indices.push(a,c,k,a,k,b)
          else indices.push(a,b,k,a,k,c)
        }
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      geo.setIndex(indices)
      yield
      geo.computeVertexNormals()
      const normals=geo.attributes.normal
      if(previous){
        for(let j=0;j<=cols;j++){
          const end=rows*stride+j
          const n=new T.Vector3().fromBufferAttribute(previous,end)
            .add(new T.Vector3().fromBufferAttribute(normals,j)).normalize()
          normals.setXYZ(j,n.x,n.y,n.z)
          previous.setXYZ(end,n.x,n.y,n.z)
        }
      }
      previous=normals
      const peak=new T.Mesh(geo,material)
      peak.userData.reflectedAs=true
      scene.add(peak)
      blocks.push(peak)
    }
    // For reflections only: every second row and column, three blocks at a time.
    for(let from=0;from<blocks.length;from+=3){
      yield
      blocks[from].add(echo(blocks.slice(from,from+3),side,material,rows,cols))
    }
  }
}
