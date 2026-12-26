import * as T from 'three'

// A compact, stationary dusk probe. No extra draw of the road or the city.
// The three broad lobes give the lacquer and gilded mouldings a warm key,
// cool rim and reflected light from the cloud bank.
export function duskProbe(){
  const w=128,h=64,pixels=new Uint16Array(w*h*4)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const lat=Math.PI*((y+.5)/h-.5),lon=2*Math.PI*((x+.5)/w-.5)
    const a=Math.cos(lat)*Math.cos(lon),b=Math.sin(lat),c=Math.cos(lat)*Math.sin(lon)
    const key=2.65*Math.pow(Math.max(0,.44*a+.16*b-.88*c),64)
    const ice=Math.pow(Math.max(0,-.7*a+.58*b+.4*c),12)
    const low=.55*Math.exp(-b*b*16)
    const col=[.17+key+low+.19*ice,.16+.7*key+.83*low+.5*ice,.31+.42*key+low+.92*ice,1]
    for(let i=0;i<4;i++)pixels[(y*w+x)*4+i]=T.DataUtils.toHalfFloat(col[i])
  }
  const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType)
  tex.mapping=T.EquirectangularReflectionMapping
  tex.needsUpdate=true
  return tex
}

// Filmic composite with a low-resolution bloom branch and full-size edge filter.
export function polish(r,scene,camera){
  const size=new T.Vector2()
  // Only RGB is sampled after blending. Keep HDR glints without moving
  // eight bytes per pixel through every tap of the full-screen filter.
  const target=new T.WebGLRenderTarget(1,1,r.extensions.has('EXT_color_buffer_float')?
    {format:T.RGBFormat,type:T.UnsignedInt101111Type}:{})
  const lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
  const pixels=new T.Vector2()
  // Extract soft highlights at quarter resolution, then diffuse them
  // over two different radii. The full-resolution colour/depth stay intact.
  const bright=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const fog=bright.clone()
  const blit=(map,fragment)=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthTest:false,depthWrite:false,toneMapped:false,
      uniforms:{source:{value:map},px:{value:pixels}},
      vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 coord;uniform sampler2D source;uniform vec2 px;vec3 tap(vec2 d){return texture2D(source,coord+px*d).rgb;}'+fragment
    }))
    mesh.frustumCulled=false
    return mesh
  }
  const threshold=blit(target.texture,`
    vec3 hot(vec2 p){
      vec3 rgb=tap(p);
      float v=max(rgb.r,max(rgb.g,rgb.b));
      return rgb*(smoothstep(.71,1.8,v)/max(1.,v));
    }
    void main(){
      vec3 c=hot(vec2(-1.,-1.))+hot(vec2(1.,-1.))+hot(vec2(-1.,1.))+hot(vec2(1.));
      gl_FragColor=vec4(.25*c,1.);
    }`)
  const spread=blit(bright.texture,`
    void main(){
      vec3 c=tap(vec2(0.))*.2;
      c+=.14*(tap(vec2(-5.,5.))+tap(vec2(5.,5.))+tap(vec2(-5.,-5.))+tap(vec2(5.,-5.)));
      c+=.06*(tap(vec2(13.,0.))+tap(vec2(-13.,0.))+tap(vec2(0.,13.))+tap(vec2(0.,-13.)));
      gl_FragColor=vec4(c,1.);
    }`)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{bloom:{value:fog.texture},viewMap:{value:target.texture},px:{value:pixels}},
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D viewMap,bloom;
      uniform vec2 px;
      varying vec2 coord;
      float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
      vec3 readAt(vec2 d){return texture2D(viewMap,coord+d*px).rgb;}
      void main(){
        vec3 c=readAt(vec2(0.));
        // Half-texel bilinear samples integrate subpixel gold trim and
        // single-pixel glints that an edge-only tangent filter misses.
        vec3 a=readAt(vec2(-.65,-.65)),b=readAt(vec2(.65,-.65));
        vec3 d=readAt(vec2(-.65,.65)),e=readAt(vec2(.65,.65));
        vec3 mean=(a+b+d+e)*.25;
        float isolated=abs(luma(c-mean));
        c=mix(c,mean,.58*smoothstep(.025,.24,isolated));
        vec2 tangent=vec2(luma(d+e-a-b),luma(a+d-b-e));
        float edge=length(tangent);
        if(edge>.09){
          tangent*=.76/edge;
          vec3 pair=.5*(readAt(tangent)+readAt(-tangent));
          c=mix(c,pair,.53*smoothstep(.09,.48,edge));
        }
        // Cool shadows / warm sun split in linear light, before ACES.
        float y=luma(c);
        c=mix(vec3(y),c,1.095)*mix(vec3(.89,.95,1.12),vec3(1.06,1.018,.953),smoothstep(.055,.93,y));
        c=max(vec3(0.),c+texture2D(bloom,coord).rgb*.205);
        c*=1.04-.52*dot(coord-.5,coord-.5);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  quad.frustumCulled=false
  const finish=()=>{
    r.getDrawingBufferSize(size)
    target.setSize(size.x,size.y)
    const w=Math.ceil(size.x/4),h=Math.ceil(size.y/4)
    bright.setSize(w,h);fog.setSize(w,h)
    pixels.set(1/size.x,1/size.y)
    r.setRenderTarget(target)
    r.render(scene,camera)
    r.setRenderTarget(bright)
    r.render(threshold,lens)
    r.setRenderTarget(fog)
    r.render(spread,lens)
    r.setRenderTarget(null)
    r.render(quad,lens)
  }
  finish.target=target
  return finish
}
