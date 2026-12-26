import * as T from 'three'

// The solid rig keeps its original transforms. Distort the whole assembly in
// one coordinate system, so tyres, glass and trim flex with the body panels.
export function tidal(scene,car,camera,limited){
  const state={value:new T.Vector2()},pivot={value:new T.Vector3()}
  const capture={value:0}
  const layer=29,parts=[]
  const plate=new T.WebGLRenderTarget(1,1)
  const oldColor=new T.Color()
  function refit(){
    parts.length=0
    const materials=new Set()
    car.traverse(o=>{
      if(!o.isMesh)return
      o.layers.enable(layer)
      parts.push({mesh:o,mask:o.layers.mask})
      for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)
    })
    scene.traverse(o=>{if(o.isLight)o.layers.enable(layer)})
    for(const m of materials){
      const old=m.onBeforeCompile
      const key=m.customProgramCacheKey()
      m.customProgramCacheKey=()=>key+'-tide'
      m.onBeforeCompile=function(shader,r){
        old.call(this,shader,r)
        Object.assign(shader.uniforms,{tide:state,originCar:pivot})
        shader.vertexShader='uniform vec2 tide; uniform vec3 originCar;\n'+shader.vertexShader.replace(
          '#include <project_vertex>',`
          if(tide.x>0.){
            vec3 q=(modelMatrix*vec4(transformed,1.)).xyz-originCar;
            vec3 v=mat3(viewMatrix)*q;
            float w=tide.y*4.2+v.z*2.36;
            vec3 flex=vec3(.21*sin(w+v.y*3.)+.105*v.x*sin(w*.73),
              (.18*cos(w+v.x*2.)+.26*v.y*sin(w*.7))*smoothstep(-.14,.7,v.y),
              .47*v.z+.23*sin(4.*v.x+tide.y*3.));
            transformed+=inverse(mat3(modelMatrix))*(flex*mat3(viewMatrix))*tide.x*.78;
          }
          #include <project_vertex>`)
      }
      m.needsUpdate=true
    }
  }
  refit()
  car.userData.refit=refit
  return {
    uniforms:{echoPlate:{value:plate.texture},tide:state,capture},
    fragment:`
      uniform sampler2D echoPlate;
      uniform float capture;
      uniform vec2 tide;
      vec3 bendBody(vec3 c,vec2 uv){
        float pull=tide.x;
        // A last speck of hot metal, projected from the physical lens centre.
        vec2 toCore=(uv-lens.xy)*vec2(aspect,1.);
        float pinch=smoothstep(.65,.955,capture)*(1.-smoothstep(.96,1.,capture));
        c+=vec3(1.75,.86,.39)*pinch*exp(-length(toCore)*235.);
        if(pull<=0.)return c;
        vec4 body=texture2D(echoPlate,uv);
        for(int i=0;i<4;i++){
          float j=i<2?1.0:1.66;
          float side=(i==0||i==2)?-1.:1.;
          float w=tide.y*3.8+side*j;
          vec2 d=vec2(side*j*(.31+.043*sin(w+12.*uv.y))/aspect,.024*sin(uv.x*17.+w)+.024*j);
          vec2 echoUV=uv-d*pull;
          if(echoUV.x<0.||echoUV.x>1.)continue;
          vec4 echo=texture2D(echoPlate,echoUV);
          vec3 tint=side<0.?vec3(.05,1.04,1.56):vec3(1.43,.27,.75);
          float k=pull*(i<2?.41:.16)*echo.a;
          c=mix(c,echo.rgb*tint+(.105+.03*sin(uv.y*370.))*tint,k);
        }
        vec3 refractLight=vec3(.038,.23,.38)*pull*(.6+.4*cos(uv.y*63.+tide.y*4.));
        return mix(c,body.rgb+refractLight,body.a*(1.-.40*pull));
      }
    `,
    update(amount,time,fall=0){
      capture.value=fall
      const chase=car.visible&&camera.position.distanceToSquared(car.position)>9
      pivot.value.copy(car.position)
      state.value.set(chase?amount*(limited?.18:1)*(1-T.MathUtils.smoothstep(fall,.02,.85)):0,limited?0:time)
    },
    render(r,target){
      if(state.value.x===0){r.render(scene,camera);return}
      plate.setSize(target.width,target.height)
      const mask=camera.layers.mask,alpha=r.getClearAlpha(),bg=scene.background
      r.getClearColor(oldColor)
      try{
        // Keep the same scene lights and shader variants when separating the
        // body. Hiding the rig would also remove its lamps from the main pass.
        for(const part of parts){
          // The reflection camera can add a layer after the rig is created.
          part.mask=part.mesh.layers.mask
          part.mesh.layers.set(layer)
        }
        r.render(scene,camera)
        camera.layers.set(layer)
        scene.background=null
        r.setClearColor(0,0)
        r.setRenderTarget(plate)
        r.render(scene,camera)
      }finally{
        camera.layers.mask=mask
        for(const part of parts)part.mesh.layers.mask=part.mask
        scene.background=bg
        r.setClearColor(oldColor,alpha)
      }
    }
  }
}
