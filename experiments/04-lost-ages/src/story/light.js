import {CylinderGeometry,DirectionalLight,Float32BufferAttribute,LatheGeometry,ShaderChunk,Vector2,Vector3} from 'three'

// Light for the chapter only. Free drive never loads this file.
const toSun=new Vector3(-170,81,-245).normalize(),n=v=>v.toFixed(5)
/** Dust lies low and thins out with height, so the tops of the forts stand clear of it. It glows towards
 *  the sun and turns a cool brown away from it. In the storm and the tunnel the fog keeps its own colour. */
export function dustyAir(){
  ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogWay;\n#endif'
  ShaderChunk.fog_vertex='#ifdef USE_FOG\n vFogDepth=-mvPosition.z;vFogWay=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif'
  ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogWay;uniform float fogDensity;\n#endif'
  ShaderChunk.fog_fragment=`#ifdef USE_FOG
    {float dusk=smoothstep(0.,.62,fogColor.r);float thickly=smoothstep(.0024,.009,fogDensity),far=length(vFogWay);vec3 way=vFogWay/max(far,.001);
     float rise=vFogWay.y/58.,low=exp(-max(0.,cameraPosition.y)/58.);
     float layer=low*(abs(rise)>.001?(1.-exp(-clamp(rise,-4.,30.)))/clamp(rise,-4.,30.):1.);
     float plain=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
     float k=mix(1.-exp(-far*fogDensity*(.24+.72*min(layer,1.4))),plain,thickly);
     float s=max(0.,dot(way,vec3(${n(toSun.x)},${n(toSun.y)},${n(toSun.z)})));
     vec3 air=fogColor*mix((mix(vec3(.40,.53,.80),vec3(.86,.84,.80),.12+.88*s*s)+vec3(1.0,.58,.25)*pow(s,14.))*dusk,vec3(1.),thickly);
     #ifdef TONE_MAPPING
       air=toneMapping(air);
     #endif
     gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(air,1.)).rgb,k);}
  #endif`
  // Past the sharp shadows round the car a second, wide map takes over, so a fort half a
  // kilometre away has a dark side and pyramids lay their shadows over the dunes.
  const from='vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\t#endif',light='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'
  const at=ShaderChunk.lights_fragment_begin.lastIndexOf('directionalLight = directionalLights[ i ];')
  let head=ShaderChunk.lights_fragment_begin.slice(0,at),tail=ShaderChunk.lights_fragment_begin.slice(at)
  if(at<0||!tail.includes(from)||!tail.includes(light))return
  tail=tail.replace(from,`vDirectionalShadowCoord[ i ] ) : 1.0;
		#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
		{ vec2 edge = abs( vDirectionalShadowCoord[ 0 ].xy / vDirectionalShadowCoord[ 0 ].w - .5 );
		  float wide = receiveShadow ? getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, 1.0, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ) : 1.0;
		  directLight.color *= mix( 1.0, wide, smoothstep( .40, .48, max( edge.x, edge.y ) ) ); }
		#endif
		#endif`).replace(light,`#if ! ( NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 1 )
		${light}
		#endif`)
  ShaderChunk.lights_fragment_begin=head+tail
}
/** The wide shadow map. It only moves every 60 metres, on its own pixels, so nothing crawls. */
export function wideShadow(scene){
  const l=new DirectionalLight(0xffffff,0),R=520,size=2048,px=2*R/size,at=new Vector3()
  l.name='LGT_Wide_Shadow';l.castShadow=true;l.shadow.autoUpdate=false;l.shadow.mapSize.setScalar(size)
  Object.assign(l.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:20,far:2300})
  l.shadow.bias=-.0004;l.shadow.normalBias=.9;l.shadow.radius=1.6
  scene.add(l,l.target)
  const right=new Vector3(0,1,0).cross(toSun).normalize(),up=toSun.clone().cross(right)
  let was=null
  return s=>{
    const k=Math.round((s+250)/60)
    if(k===was)return
    was=k;at.set(0,0,-k*60)
    const a=Math.round(at.dot(right)/px)*px,b=Math.round(at.dot(up)/px)*px
    l.target.position.set(0,0,0).addScaledVector(toSun,at.dot(toSun)).addScaledVector(right,a).addScaledVector(up,b)
    l.position.copy(l.target.position).addScaledVector(toSun,1150);l.shadow.needsUpdate=true
  }
}

// ---- what the builders left out
const flat=g=>{const f=g.toNonIndexed();f.computeVertexNormals();return f}
/** A roll of stone and a hollow, flaring edge: the top of every building of this kind. Half extents 1, height 1. */
export const cornice=()=>flat(new LatheGeometry([[1,0],[1.022,.05],[1.03,.12],[1.022,.19],[1,.24],[1.004,.42],[1.02,.60],[1.05,.76],[1.092,.88],[1.092,1],[0,1]].map(([r,y])=>new Vector2(r*Math.SQRT2,y)),4).rotateY(Math.PI/4))
/** Stems tied in a bundle, opening into a flower under the roof slab. */
export function papyrus(){
  const g=new LatheGeometry([[1.22,0],[1.22,.035],[1.12,.045],[.80,.055],[.96,.10],[1.0,.16],[.97,.30],[.90,.50],[.82,.70],[.84,.705],[.84,.722],[.80,.727],[.84,.733],[.84,.75],[.80,.755],[.80,.77],
    [.92,.80],[1.05,.84],[1.18,.88],[1.36,.92],[1.52,.945],[1.52,.955],[.92,.957],[.92,1],[0,1]].map(a=>new Vector2(...a)),64),p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x)
    const stem=y>.05&&y<.70?.085*(Math.abs(Math.cos(a*4))-.55):y>.77&&y<.95?.035*Math.cos(a*16):0
    p.setXYZ(i,x*(1+stem),y,z*(1+stem))
  }
  g.computeVertexNormals();return g
}
const post=new CylinderGeometry(1,1,1,7).rotateX(Math.PI/2)
/** Pilasters, slits, beam ends, a flared top and a broken parapet for one leaning block.
 *  `put` places a piece as src/valley.js does; w, h and d are the whole block, `foot` its lowest metre, `side` the wall seen from the road. */
export function dressed(put,{box,stone,dark,wood,rnd,flare},x,s,w,h,d,foot,side,{ruin=.3,windows=true}={}){
  const top=foot+h,tw=w*.41,td=d*.385,lean=.115*d/h,tilt=.09*w/h,lip=Math.min(4.6,1.5+h*.028)
  put(flare,stone,x,top-lip*.12,s,tw,lip,td,.92)
  put(box,stone,x,top-lip*.75,s,tw*2.02,.5,td*2.03,.62)
  const roof=top+lip*.86,front=Math.max(3,Math.round(w/6.6)),flank=Math.max(2,Math.round(d/7.2))
  // Merlons along the two walls you can see. Time has had some of them.
  const step=3.5
  for(let a=-tw+1;a<=tw-1;a+=step)if(rnd()>ruin){const k=rnd()<.25?.45:1;put(box,stone,x+a,roof+1.25*k,s-td*1.03,2.1,2.5*k,1.5,.80+rnd()*.3)}
  for(let a=-td+1;a<=td-1;a+=step)if(rnd()>ruin){const k=rnd()<.25?.45:1;put(box,stone,x-side*tw*1.03,roof+1.25*k,s+a,1.5,2.5*k,2.1,.80+rnd()*.3)}
  // Buttresses with a shadowed bay between each two.
  const tall=h*.80,mid=foot+h*.5,faceZ=s-d*.5*(1-.23*.5),faceX=x-side*w*.5*(1-.18*.5)
  for(let i=0;i<=front;i++){
    const a=(i/front-.5)*w*.86
    put(box,stone,x+a,mid-h*.03,faceZ-.5,1.7,tall,2.1,.90+rnd()*.22,lean)
    if(i===front)continue
    const c=a+w*.43/front
    put(box,dark,x+c,mid+h*.02,faceZ+.18,w*.86/front-2.6,tall*.86,.9,1,lean)
    if(windows)for(let j=0;j<3;j++){
      const y=foot+h*(.30+.19*j);if(y>top-6||rnd()<.18)continue
      put(box,stone,x+c,y,faceZ-.35-(y-mid)*-lean,w*.86/front-1.9,1.1,1.5,1.05,lean)
    }
  }
  for(let i=0;i<=flank;i++){
    const a=(i/flank-.5)*d*.82
    put(box,stone,faceX-side*.5,mid-h*.03,s+a,2.1,tall,1.7,.90+rnd()*.22,0,0,side*tilt)
    if(i<flank)put(box,dark,faceX+side*.18,mid+h*.02,s+a+d*.41/flank,.9,tall*.86,d*.82/flank-2.6,1,0,0,side*tilt)
  }
  // Beam ends: scaffolding for the people who once plastered these walls each year.
  for(let j=0;j<3;j++){
    const y=foot+h*(.40+.20*j),up=(y-mid)
    for(let i=0;i<front;i++)if(rnd()>.2)put(post,wood,x+(i/front-.5+.5/front)*w*.86+(rnd()-.5),y,faceZ-1.1+up*lean,.26,.26,3.4+rnd(),1)
    for(let i=0;i<flank;i++)if(rnd()>.2)put(post,wood,faceX-side*(1.1-up*tilt),y,s+(i/flank-.5+.5/flank)*d*.82,.26,.26,3.4+rnd(),1,0,Math.PI/2)
  }
}
