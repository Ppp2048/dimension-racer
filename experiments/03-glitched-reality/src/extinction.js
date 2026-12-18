import * as T from 'three'

// Voronoi cells on a sphere, with a shared, roughened boundary. Each fragment
// keeps its own axis and angular velocity, and its texture remains registered.
function plates(){
  const shell=new T.IcosahedronGeometry(1,88)
  const p=shell.attributes.position
  const pieces=new Float32Array(p.count*4)
  const seeds=[]
  for(let i=0;i<68;i++){
    const h=2*(i+.5)/68-1
    const r=Math.sqrt(1-h*h)
    seeds.push(new T.Vector3(r*Math.cos(i*2.4),h,r*Math.sin(i*2.4)))
  }
  const v=new T.Vector3(),q=new T.Vector3()
  for(let i=0;i<p.count;i+=3){
    v.setScalar(0)
    for(let k=0;k<3;k++)v.add(q.fromBufferAttribute(p,i+k))
    v.normalize()
    v.x+=Math.sin(v.z*53+v.y*35)*.013
    v.y+=Math.sin(v.x*39+v.z*67)*.013
    let best=-2,winner=0
    seeds.forEach((s,j)=>{
      if(s.dot(v)>best){best=s.dot(v);winner=j}
    })
    const a=seeds[winner]
    for(let k=0;k<3;k++)pieces.set([a.x,a.y,a.z,winner],4*(i+k))
  }
  shell.setAttribute('piece',new T.BufferAttribute(pieces,4))
  return shell
}

export async function extinction(scene,uniforms){
  const lunar=await new T.TextureLoader().loadAsync('./lunar.jpg')
  lunar.colorSpace=T.SRGBColorSpace
  lunar.wrapS=T.RepeatWrapping
  const material=new T.ShaderMaterial({
    uniforms:{...uniforms,lunar:{value:lunar}},
    vertexShader:`
    attribute vec4 piece;
    varying vec3 surface,normalDir,eye;
    varying float indexP;
    uniform float phase,echo,collapse;
    uniform vec3 well;
    void main(){
      surface=position;
      indexP=piece.w;
      vec3 axis=normalize(cross(piece.xyz,vec3(.5,.9,.3)));
      float pulse=.5+.5*sin(piece.w*37.+phase*.29);
      float amount=.018+.031*echo+.074*pow(pulse,4.)+.52*collapse;
      vec3 p=position+piece.xyz*amount;
      p+=cross(axis,position-piece.xyz)*amount*1.3;
      normalDir=mat3(modelMatrix)*position;
      vec4 world=modelMatrix*vec4(p,1.);
      float rate=fract(piece.w*.618);
      float pull=smoothstep(rate*.47,1.,collapse);


      vec3 arc=vec3(sin(6.*rate+pull*5.),cos(rate*17.+pull*3.),-.2);
      world.xyz+=arc*(pull*(1.-pull)*420.);
      world.xyz=mix(world.xyz,well,pull);
      eye=world.xyz-cameraPosition;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader:`
    varying vec3 surface,normalDir,eye;
    varying float indexP;
    uniform sampler2D lunar,field,wear;
    uniform float phase,dusk;
    vec2 random2(vec2 p){
      return fract(sin(vec2(dot(p,vec2(123.4,378.7)),dot(p,vec2(533.5,147.1))))*43758.5453);
    }
    float cracks(vec2 p){
      float a=8.,b=8.;
      vec2 id=floor(p),v=fract(p);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 off=vec2(float(i),float(j));
        vec2 r=off+.14+.72*random2(id+off)-v;
        float d=dot(r,r);
        b=min(b,max(d,a));
        a=min(a,d);
      }
      return sqrt(b)-sqrt(a);
    }
    void main(){
      vec3 n=normalize(normalDir),s=normalize(surface);
      vec2 uv=vec2(.5+atan(s.x,s.z)/6.283185,.5+asin(s.y)/3.14159);
      vec3 land=texture2D(lunar,uv).rgb*vec3(.29,.43,.67);
      vec2 q=s.xy*1.48+s.z*.17;
      float c=texture2D(field,q*.52).r*.55+texture2D(field,q*1.7).r*.3+texture2D(field,q*6.).r*.15;
      float cover=smoothstep(.58,.82,texture2D(wear,q*.33).g)*.23;
      vec3 atmosphere=mix(land*1.42,vec3(.76,.86,.94),cover);
      float rim=pow(1.-abs(dot(normalize(eye),n)),3.);
      float key=max(0.,dot(n,normalize(vec3(.88,.32,.22))));
      vec3 body=atmosphere*(vec3(.055,.094,.17)+vec3(1.,.89,.81)*key);
      body+=vec3(.046,.228,.65)*(.075+key*.24+rim*1.24);
      vec2 drift=texture2D(field,q*.95).rg-.5;
      vec2 vein=texture2D(field,q*14.).rg-.5;
      float fissure=cracks(uv*vec2(17.,9.)+c*.42+drift*.63+vein*.086);
      float flame=.28+1.26*smoothstep(.36,.8,c);
      body+=vec3(1.,.135,.022)*(exp(-fissure*30.)*.26+exp(-fissure*173.)*3.7)*flame*smoothstep(.27,.65,c);
      body+=vec3(1.,.53,.19)*rim*key*3.;
      gl_FragColor=vec4(body*(1.-.89*dusk),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  const shell=new T.Mesh(plates(),material)
  shell.position.set(-243,227,-748)
  shell.rotation.set(.37,.46,-.43)
  shell.scale.setScalar(209)
  scene.add(shell)
  // Beneath the separated plates is a partially exposed incandescent mantle.
  const mantle=new T.Mesh(new T.SphereGeometry(.981,72,40),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform sampler2D field;uniform float phase,dusk;
      void main(){
        float a=texture2D(field,v.xy*1.75+v.z*.4+phase*.007).r;
        vec3 glow=mix(vec3(.15,.007,.001),vec3(4.1,.82,.13),smoothstep(.25,.84,a));
        gl_FragColor=vec4(glow*(1.-.95*dusk),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  shell.add(mantle)
  return (collapse)=>{
    mantle.scale.setScalar(Math.max(0,1-collapse*3))
    shell.visible=collapse<.994
  }
}
