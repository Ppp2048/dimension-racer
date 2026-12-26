import * as T from 'three'

// One draw for all the braziers. Keep only the closest pair of fires as
// dynamic lights, fading before the next pair comes into range.
export function watchfires(scene,sites,noise){
  const lights=Array.from({length:2},(_,i)=>{
    const lamp=new T.PointLight(0xff8c36,0,23,2)
    lamp.name='LGT_Brazier_'+(i?'East':'West')
    scene.add(lamp)
    return lamp
  })
  const clock={value:0}
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  geometry.instanceCount=sites.length
  const anchors=sites.flatMap(({x,y,s,size=1})=>[x,y,-s,size])
  geometry.setAttribute('hearth',new T.InstancedBufferAttribute(new Float32Array(anchors),4))
  const flames=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{clock,dust:{value:noise}},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec4 hearth;
      varying vec2 screen;
      varying float seed,clear;
      void main(){
        vec4 p=viewMatrix*vec4(hearth.xyz,1.);
        seed=hearth.x*.21+hearth.z*.58;
        clear=1.-smoothstep(130.,370.,-p.z);
        p.xy+=position.xy*13.*hearth.w;
        gl_Position=projectionMatrix*p;
        screen=position.xy*13.;
      }`,
    fragmentShader:`
      varying vec2 screen;
      varying float seed,clear;
      uniform float clock;
      uniform sampler2D dust;
      void main(){
        float t=clock+seed;
        vec2 p=screen;
        float h=clamp(p.y,0.,4.);
        p.x-=h*(.28+.19*sin(t*3.-h*3.));
        vec2 uv=p*vec2(.19,.15)-vec2(.14,.62)*t;
        float roll=texture2D(dust,uv).r;
        float curls=texture2D(dust,uv*1.8+roll*.4).g;
        float fire=1.-length(p*vec2(.92,.47))+roll*.72+curls*.63-.67;
        float core=smoothstep(-.31,.16,fire)*smoothstep(-.32,-.12,p.y);
        float halo=exp(-length(p)*.95)*.33;
        vec3 light=vec3(1.,.27,.045)*(halo+core*3.8);
        light+=vec3(7.,3.2,.65)*core*smoothstep(.18,.84,fire);
        gl_FragColor=vec4(light,clear);
      }`
  }))
  flames.frustumCulled=false
  scene.add(flames)
  return (s,time)=>{
    clock.value=time
    let dist=Infinity,start=0
    for(let i=0;i<sites.length;i+=2){
      const d=Math.abs(s-sites[i].s)
      if(d<dist){dist=d;start=i}
    }
    const strength=1-T.MathUtils.smoothstep(dist,145,210)
    flames.visible=dist<390
    lights.forEach((lamp,i)=>{
      const site=sites[start+i]
      lamp.position.set(site.x,site.y+.42,-site.s+.54)
      lamp.intensity=(site.power??1)*strength*(188+13*Math.sin(5*time+site.x)+7*Math.sin(time*11))
    })
  }
}
