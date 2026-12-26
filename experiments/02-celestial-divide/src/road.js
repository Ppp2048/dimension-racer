import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { LENGTH, HALF_WIDTH, frame } from './route.js'
import { buildBalustrade } from './balustrade.js'

function pavement(textures, mirror, enabled, scan, tour) {
  const material = new T.MeshStandardMaterial({
    map: textures.road,
    normalMap: textures['road-n'],
    normalScale: new T.Vector2().setScalar(tour?.18:.71),
    aoMap: textures['road-orm'],
    roughnessMap: textures['road-orm'],
    metalnessMap: textures['road-orm'],
    metalness: 1,
    envMapIntensity: .58
  })
  material.onBeforeCompile = shader => {
    if(tour){
      shader.defines.DIVIDE=1
      // Keep PCF taps fixed as the camera moves over bright polished stone.
      const stable=T.ShaderChunk.shadowmap_pars_fragment.replaceAll('interleavedGradientNoise( gl_FragCoord.xy ) * PI2','0.73')
      shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',stable)
    }
    const u = mirror.material.uniforms
    shader.uniforms.stoneColor={value:scan.map}
    shader.uniforms.stoneRelief={value:scan.normalMap}
    shader.uniforms.stoneWear={value:scan.roughnessMap}
    shader.fragmentShader = 'uniform sampler2D stoneColor, stoneRelief, stoneWear;\n'+shader.fragmentShader
      .replace('#include <map_fragment>', `
        #include <map_fragment>
        vec2 paving=vMapUv*vec2(2.57,3.09);
        vec3 detail=texture2D(stoneColor,paving).rgb;
        vec2 wear=texture2D(stoneWear,paving).rg;
        float gold=texture2D(metalnessMap,vMapUv).b;
        float bank=abs(vMapUv.x-.5)*12.;
        float edge=smoothstep(4.7,6.,bank);
        float track=abs(abs(bank-2.1)-.85);
        float tyres=(1.-smoothstep(.06,.40,track))*(.08+.05*sin(vMapUv.y*2.41));
        float patina=clamp(detail.g*2.84,.13,1.31)*wear.x;
        #ifdef DIVIDE
          // Stagger adjacent courses so the grain does not repeat every twelve metres.
          vec2 course=vec2(vMapUv.y*.42+vMapUv.x*.43,vMapUv.x*1.9-vMapUv.y*.21);
          vec3 grain=texture2D(stoneColor,course).rgb;
          float vein=smoothstep(.09,.44,abs(grain.r-detail.g));
          patina=mix(.61,patina,.55)*(.92+.15*grain.g);
          diffuseColor.rgb*=mix(vec3(.92,.96,1.04),vec3(1.16,1.01,.82),vein*(1.-gold));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.21,1.10,.82),gold*.72);
          // Ambient occlusion along the rail and the paired pedestals.
          float side=1.-smoothstep(0.,1.22,6.-bank);
          float col=mix(exp(-abs(fract(vMapUv.y*1.5)-.5)*9.),.22,smoothstep(.04,.33,fwidth(vMapUv.y)));
          patina*=1.-side*(.29+.21*col);
          tyres*=.23;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.43,.56),.095*(1.-gold));
        #endif
        diffuseColor.rgb*=mix(vec3(.97,.99,1.04)*patina*(.94-.36*edge-tyres),vec3(1.),gold);
      `).replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.043+(.2*(wear.y-.55)+.07*edge-tyres*.45)*(1.-gold),.24,.85);
        #ifdef DIVIDE
          roughnessFactor=max(roughnessFactor,.40-.09*gold+.15*smoothstep(12.,65.,length(vViewPosition)));
        #endif
      `).replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec2 micro=texture2D(stoneRelief,paving).rg*2.-1.;
        #ifdef DIVIDE
          micro*=.23*(1.-smoothstep(8.,32.,length(vViewPosition)));
        #endif
        normal=normalize(normal+tbn*vec3(micro*.5*(1.-gold),0.));
      `)
    shader.uniforms.reflectionMatrix = u.textureMatrix
    shader.uniforms.pavement = u.tDiffuse
    shader.uniforms.reflectivityScale = enabled
    shader.vertexShader = 'uniform mat4 reflectionMatrix; varying vec4 refUV;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\nrefUV = reflectionMatrix * vec4(position,1.);')
    shader.fragmentShader = 'uniform sampler2D pavement; uniform float reflectivityScale; varying vec4 refUV;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
        vec2 uvRoad = refUV.xy / refUV.w;
        vec2 jitter = texture2D(normalMap,vNormalMapUv).xy - .5;
        uvRoad += jitter * vec2(.071,.21) * roughnessFactor;
        float polish = 1. - smoothstep(.22,.61,roughnessFactor);
        float fresnel = pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
        float nearFade = 1. - smoothstep(12.,52.,length(vViewPosition));
        // Fade the moving plane into the environment lighting over the crest.
        float light = (.11+.41*fresnel+.12*metalnessFactor)*nearFade*polish;
        #ifdef DIVIDE
          // Limit the grazing reflection to retain the vein and joint detail.
          outgoingLight-=reflectedLight.directSpecular*.78+reflectedLight.indirectSpecular*.46;
          float width=max(.006,fwidth(bank));
          float filament=1.-smoothstep(.028,.037+width,abs(bank-5.35));
          float channel=exp(-abs(bank-5.35)*6.);
          float flow=sin(vMapUv.y*.84+vMapUv.x*2.);
          vec3 crystal=mix(vec3(.17,.82,1.),vec3(.78,.43,1.),.5+.5*flow);
          outgoingLight+=crystal*(.41*channel+filament*1.85*.047/(.047+width));
          outgoingLight+=vec3(.055,.04,.13)*fresnel*(1.-gold);
        #else
          outgoingLight = mix(outgoingLight,texture2D(pavement,uvRoad).rgb,light*reflectivityScale);
        #endif
        #include <opaque_fragment>`)
  }
  return material
}

// Profiles share the exact course samples used by the steering model. Paired
// vertices let the hard edges of each moulding retain their own normals.
function extrusion(scene, material, profiles, deck = false) {
  const positions = [], colors = [], uvs = [], indices = []
  const first = -36, last = LENGTH+120
  const spacing = deck ? 1 : 2
  const stride = profiles.length*2
  for (let s = first; s <= last; s+=spacing) {
    const p = frame(s)
    const cos = Math.cos(p.h), sin = Math.sin(p.h)
    for (const [a,b,light=1] of profiles) {
      const i = positions.length/3
      for (const [w,y] of [a,b]) {
        positions.push(p.x+w*cos, p.y+y, p.z+w*sin)
        colors.push(light, light, light)
        // Keep the rail in the clear marble portion of the texture.
        if (deck) uvs.push(w/12+.5, s/12+.5)
        else uvs.push(.68+.066*((Math.abs(w)-6)+y*.27),.64+.045*(1-Math.cos(s*1.76)))
      }
      if (s !== first) indices.push(i-stride, i+1-stride, i, i+1-stride, i+1, i)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  if (!deck) geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo,material)
  mesh.receiveShadow = true
  mesh.castShadow = !deck
  scene.add(mesh)
  return s => {
    const start = Math.max(first, Math.floor(s/spacing)*spacing-36)
    const end = Math.min(last, Math.ceil(s/spacing)*spacing+500)
    geo.setDrawRange((start-first)*stride*3/spacing,(end-start)*stride*3/spacing)
  }
}

export function layRoad(scene, textures, world, scan, tour=false) {
  const deck = new T.Group()
  scene.add(deck)
  const mirror = new Reflector(new T.PlaneGeometry(1,1), {
    textureWidth: 768, textureHeight: 448, multisample: 0, clipBias: 0.0001
  })
  const reflect = {value:1}
  const inverse = new T.Matrix4()
  const marble = pavement(textures, mirror, reflect, scan, tour)
  const edges = new T.MeshStandardMaterial({
    map: textures.road, vertexColors:true, roughness:.48, envMapIntensity:.52
  })
  const gold = new T.MeshStandardMaterial({
    color:0xe9b968, metalness:.78, roughness:tour?.49:.32, vertexColors:true
  })

  const stone = [], gilt = []
  for (const side of [-1,1]) {
    function course(target, path, shade=1) {
      for (let i=1; i<path.length; i++) {
        const a = path[i-1], b = path[i]
        // The profile runs clockwise from the roadway over the top.
        if (side > 0) target.push([a,b,shade])
        else target.push([[-b[0],b[1]],[-a[0],a[1]],shade])
      }
    }
    course(stone,[[6,0],[6.17,0],[6.17,.09],[6.20,.115],[6.21,.167],[6.25,.18],[6.63,.18],[6.71,0]])
    course(stone,[[6.71,0],[6.93,-.02],[6.93,-.28],[6.78,-.37],[6.78,-1.26],[6.66,-1.36],[6.66,-1.65]],.82)
    if(!tour)course(gilt,[[6.163,.038],[6.163,.068]])
    course(gilt,[[6.79,-1.18],[6.79,-1.045]])
    course(stone,[[6.61,.91],[6.27,.91],[6.26,.96],[6.22,.98],[6.22,1.07],[6.25,1.09],[6.63,1.09],[6.66,1.07],[6.66,.98],[6.61,.91]])
    if(!tour)course(gilt,[[6.215,1.004],[6.215,1.025]])
  }
  const update = [
    extrusion(deck,marble,[[[-HALF_WIDTH,0],[HALF_WIDTH,0]]],true),
    extrusion(scene,edges,stone),
    extrusion(scene,gold,gilt),
    buildBalustrade(scene,textures.road,tour)
  ]
  for (const refresh of update) refresh(0)

  return (renderer,camera,point,enable) => {
    for (const refresh of update) refresh(point.s ?? 0)
    reflect.value = enable ? 1 : 0
    if (!enable) return
    mirror.position.set(point.x,point.y,point.z)
    mirror.rotation.set(point.pitch-Math.PI/2,-point.h,0,'YXZ')
    mirror.updateMatrixWorld()
    camera.updateMatrixWorld()
    deck.visible = false
    mirror.onBeforeRender(renderer,world,camera)
    // Reflector expects mirror-local input. Our curved strip is baked in
    // world space, so cancel the plane's pose before sampling the target.
    inverse.copy(mirror.matrixWorld).invert()
    mirror.material.uniforms.textureMatrix.value.multiply(inverse)
    deck.visible = true
  }
}
