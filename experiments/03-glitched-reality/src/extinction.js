import * as T from 'three'

// Give each crust fragment its own closed volume. Weld vertices only within a
// plate and bridge unpaired edges to the underside so the faults have depth.
function plates(tour){
  const width=tour?166:300,height=tour?84:152,columns=width+1,plateCount=67
  const surface=new T.SphereGeometry(1,width,height)
  const src=surface.attributes.position
  const seeds=[],positions=[],pieces=[],faces=[],dust=[]
  const vertices=new Map(),edges=new Map()
  const v=new T.Vector3(),q=new T.Vector3()
  const hash=i=>Math.abs(Math.sin(i*87.64)*21609)%1
  for(let i=0;i<plateCount;i++){
    const h=2*(i+.5)/plateCount-1
    const r=Math.sqrt(1-h*h),a=i*2.4+.27*hash(i)
    seeds.push(new T.Vector3(r*Math.cos(a),h,r*Math.sin(a)))
  }
  function vertex(i,plate){
    if(i<columns)i=0
    else if(i>=columns*height)i=columns*height
    else if(i%columns===width)i-=width
    const id=i*plateCount+plate
    if(vertices.has(id))return vertices.get(id)
    const j=positions.length/3
    vertices.set(id,j)
    q.fromBufferAttribute(src,i)
    // Break up the regularity of the triangulation without separating seams.
    q.x+=.012*(hash(i)-.5)
    q.y+=.012*(hash(i+90)-.5)
    q.z+=.012*(hash(i+19)-.5)
    q.normalize().multiplyScalar(1+.006*hash(i+5))
    const seed=seeds[plate]
    for(const scale of [1,.92]){
      positions.push(q.x*scale,q.y*scale,q.z*scale)
      pieces.push(seed.x,seed.y,seed.z,plate)
    }
    return j
  }
  const stride=2*surface.index.count
  function edge(a,b){
    if(!edges.delete(b*stride+a))edges.set(a*stride+b,true)
  }
  const index=surface.index.array
  for(let i=0;i<index.length;i+=3){
    v.setScalar(0)
    for(let k=0;k<3;k++)v.add(q.fromBufferAttribute(src,index[i+k]))
    v.normalize()
    v.x+=Math.sin(v.z*43+v.y*33)*.019
    v.y+=Math.sin(v.x*39+v.z*67)*.016
    let best=-2,winner=0
    for(let j=0;j<seeds.length;j++){
      const dot=seeds[j].dot(v)
      if(dot>best){best=dot;winner=j}
    }
    const a=vertex(index[i],winner),b=vertex(index[i+1],winner),c=vertex(index[i+2],winner)
    faces.push(a,b,c,c+1,b+1,a+1)
    edge(a,b);edge(b,c);edge(c,a)
  }
  const stress=new Float32Array(positions.length/3)
  for(const id of edges.keys()){
    const a=Math.floor(id/stride),b=id%stride
    faces.push(b,a,a+1,a+1,b+1,b)
    stress[a]=stress[a+1]=1
    if(hash(a)>.69)dust.push(a)
  }
  const shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shell.setAttribute('piece',new T.Float32BufferAttribute(pieces,4))
  shell.setAttribute('stress',new T.BufferAttribute(stress,1))
  shell.setIndex(faces)
  const ejecta=new T.BufferGeometry()
  for(const attribute of ['position','piece','stress'])ejecta.setAttribute(attribute,shell.attributes[attribute])
  ejecta.setIndex(dust)
  return {shell,ejecta}
}

const vertexShader=`
  attribute vec4 piece;
  attribute float stress;
  varying vec3 surface,normalDir,eye;
  varying float depth,pull,fault;
  uniform float phase,echo,collapse;
  uniform vec3 well;
  void main(){
    surface=position;
    fault=stress;
    depth=clamp((.99-length(position))/.07,0.,1.);
    float rate=fract(piece.w*.618);
    float pulse=.5+.5*sin(piece.w*37.+phase*.29);
    float amount=.012+.01*echo+.021*pulse*pulse+.076*pow(rate,9.)+collapse*.32;
    vec3 axis=normalize(cross(piece.xyz,vec3(.5,.9,.3)));
    float theta=amount*(.45+rate*1.6);
    mat3 rotation=mat3(modelMatrix);
    vec3 p=position-piece.xyz;
    float rough=fract(dot(position,vec3(58.,43.,71.)));
    p-=position*stress*rough*.011;
    vec3 delta=p*cos(theta)+cross(axis,p)*sin(theta)+axis*dot(axis,p)*(1.-cos(theta));
    normalDir=rotation*(delta+piece.xyz);
    vec3 world=modelMatrix[3].xyz+rotation*(delta+piece.xyz*(1.+amount));
    // Outer plates shear off first. Each piece takes a separate arc into the well.
    pull=smoothstep(rate*.52,.85+rate*.15,collapse);
    float azimuth=rate*23.+pull*5.;
    vec3 arc=vec3(cos(azimuth)*360.,sin(azimuth)*218.,-40.);
    world=mix(world,well,pull)+arc*pull*(1.-pull);
    #ifdef EJECTA
      float id=fract(dot(position,vec3(93.,116.,45.)));
      float rise=id*id*(.66+.34*sin(phase*.5+id*11.));
      world+=rotation*position*rise*(.33+.34*collapse)*(1.-pull);
      world+=rotation*axis*.03*id*rise*(1.-pull);
      gl_PointSize=clamp(1600.*(1.-pull)/length(world-cameraPosition),1.,4.);
      fault=id;
    #endif
    eye=world-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`

const fragmentShader=`
  varying vec3 surface,normalDir,eye;
  varying float depth,pull,fault;
  uniform sampler2D lunar,field,wear;
  uniform float dusk;
  void main(){
    vec3 s=normalize(surface);
    vec2 uv=vec2(.5+atan(s.x,s.z)/6.283185,.5+asin(clamp(s.y,-1.,1.))/3.14159);
    vec3 land=texture2D(lunar,uv).rgb;
    vec2 q=s.xy*1.48+s.z*.17;
    float strata=texture2D(field,q*2.4).r;
    float grain=texture2D(wear,q*1.1).g;
    float ash=texture2D(wear,q*.32+grain*.013).r;
    float ore=.62*strata+.38*ash;
    // Relief follows the lunar albedo plate even when a fragment turns over.
    vec3 base=normalize(normalDir);
    vec3 tx=normalize(cross(base,vec3(.28,1.,.07)));
    vec3 ty=cross(tx,base);
    vec2 d=1.75/vec2(textureSize(lunar,0));
    vec2 slope=vec2(texture2D(lunar,uv+d.xy*vec2(1.,0.)).r,
                    texture2D(lunar,uv+d.xy*vec2(0.,1.)).r)-land.r;
    vec3 n=normalize(base-(tx*slope.x+ty*slope.y)*1.46);
    vec3 light=normalize(vec3(.91,.33,-.33));
    float sun=max(0.,dot(n,light));
    float day=smoothstep(-.16,.28,dot(base,light));
    float rim=pow(max(0.,1.-abs(dot(normalize(eye),base))),2.45);
    vec3 ice=pow(max(land,vec3(.01)),vec3(1.32))*(.46+ore*.73);
    vec3 body=ice*(vec3(.049,.089,.17)+vec3(1.2,.98,.8)*sun*day);
    body+=vec3(.026,.073,.165)*(.15+.32*day);
    body+=mix(vec3(.15,.53,1.17),vec3(1.35,.84,.45),day)*rim*(.53+.74*sun);
    // Hairline branching faults are restricted to stressed portions of the shell.
    vec2 warp=texture2D(wear,q*.54).rg-.5;
    float vein=texture2D(field,q*.45+.038*warp+.005*grain).r;
    float heat=(1.-smoothstep(.21,.48,vein))*smoothstep(.49,.79,ore);
    body+=vec3(1.,.174,.026)*heat*(.81+3.1*heat);
    body*=1.-.64*fault;
    body+=vec3(1.7,.29,.044)*pow(max(0.,fault),3.)*heat;
    float rock=smoothstep(.002,.11,depth);
    float cutNoise=texture2D(field,q*4.7+depth*.13).r;
    float hot=smoothstep(.04,.99,depth+ore*.54+cutNoise*.92-.73);
    vec3 cut=vec3(.014,.008,.005)+vec3(1.95,.32,.039)*hot*hot*ore;
    cut+=vec3(2.3,.65,.14)*hot*hot*hot*max(0.,grain-.45);
    body=mix(body,cut,rock);
    body+=vec3(1.8,.49,.11)*pull*pull*ore;
    gl_FragColor=vec4(body*(1.-.68*dusk),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export async function extinction(scene,uniforms,tour=false){
  const lunar=await new T.TextureLoader().loadAsync('./lunar.jpg')
  lunar.colorSpace=T.SRGBColorSpace
  lunar.wrapS=T.RepeatWrapping
  const {shell:crust,ejecta}=plates(tour)
  const shell=new T.Mesh(crust,new T.ShaderMaterial({
    uniforms:{...uniforms,lunar:{value:lunar}},vertexShader,fragmentShader
  }))
  shell.position.set(-330,161,-912)
  shell.rotation.set(.37,.46,-.43)
  shell.scale.setScalar(249)
  shell.geometry.boundingSphere=new T.Sphere(new T.Vector3(),1.25)
  scene.add(shell)
  const dust=new T.Points(ejecta,new T.ShaderMaterial({
    uniforms,defines:{EJECTA:1},vertexShader,
    fragmentShader:`varying float fault;uniform float dusk;
      void main(){
        float r=length(gl_PointCoord-.5);
        if(r>.5)discard;
        vec3 c=mix(vec3(.014,.01,.008),vec3(3.8,.78,.17),smoothstep(.51,.87,fault));
        gl_FragColor=vec4(c*(1.-.74*dusk),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  dust.geometry.boundingSphere=new T.Sphere(new T.Vector3(),1.6)
  shell.add(dust)
  // A thin envelope of dust catches light beyond the backlit limb.
  const halo=new T.Mesh(new T.SphereGeometry(1.19,90,48),new T.ShaderMaterial({
    uniforms,transparent:true,side:T.BackSide,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`varying vec3 normalDir,eye;
      void main(){
        normalDir=mat3(modelMatrix)*position;
        eye=normalDir+modelMatrix[3].xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 normalDir,eye;uniform float dusk,collapse;
      void main(){
        vec3 n=normalize(normalDir);
        float radius=length(cross(n,normalize(eye)))*1.19;
        float scatter=exp(-abs(radius-1.024)*27.)*smoothstep(.8,1.0,radius);
        vec3 c=mix(vec3(.09,.34,.73),vec3(1.12,.67,.29),smoothstep(-.36,.88,n.x));
        gl_FragColor=vec4(c,scatter*(1.-smoothstep(.0,.3,collapse))*(1.-.88*dusk));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  shell.add(halo)
  // Molten convection behind the cut rock, visible through the open faults.
  const mantle=new T.Mesh(new T.SphereGeometry(.91,80,40),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;uniform sampler2D field,wear;uniform float phase,dusk;
      void main(){
        vec2 q=v.xy*1.32+v.z*.4;
        vec2 eddy=texture2D(wear,q*.46+phase*.004).rg;
        float a=texture2D(field,q+.23*eddy-phase*.007).r;
        float b=texture2D(field,q*4.+.27*eddy+phase*.013).r;
        float heat=smoothstep(.28,.85,.61*a+.39*b);
        vec3 glow=vec3(.31,.017,.002)+vec3(4.7,.57,.07)*heat+vec3(6.,2.8,.63)*pow(heat,5.);
        gl_FragColor=vec4(glow*(1.-.79*dusk),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  shell.add(mantle)
  return (collapse)=>{
    mantle.scale.setScalar(1-T.MathUtils.smoothstep(collapse,.06,.58))
    mantle.visible=collapse<.58
    halo.visible=collapse<.3
    shell.visible=collapse<.994
    shell.frustumCulled=dust.frustumCulled=collapse===0
  }
}
