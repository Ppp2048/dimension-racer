import { STEEL_START } from './finale.js'
import { guardRail } from './guard-rail.js'
import * as T from 'three'
import {reflecting} from './reflection.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { LENGTH, HALF_WIDTH, STORY, frame } from './route.js'
import { GAP, slabs } from './story/fracture.js'
import { buildBalustrade } from './balustrade.js'

function pavement(textures, mirror, enabled, scan, tour) {
  const material = new T.MeshStandardMaterial({
    map: textures.road,
    normalMap: textures['road-n'],
    normalScale: new T.Vector2(.71,.71),
    aoMap: textures['road-orm'],
    roughnessMap: textures['road-orm'],
    metalnessMap: textures['road-orm'],
    metalness: 1,
    envMapIntensity: .58
  })
  material.onBeforeCompile = shader => {
    const u = mirror.material.uniforms
    shader.uniforms.lastSpan=tour
    shader.uniforms.stoneColor={value:scan.map}
    shader.uniforms.stoneRelief={value:scan.normalMap}
    shader.uniforms.stoneWear={value:scan.roughnessMap}
    shader.fragmentShader = 'uniform float lastSpan; uniform sampler2D stoneColor, stoneRelief, stoneWear;\n'+shader.fragmentShader
      .replace('#include <map_fragment>', `
        #include <map_fragment>
        vec2 paving=vMapUv*vec2(2.57,3.09);
        vec3 detail=texture2D(stoneColor,paving).rgb;
        vec2 wear=texture2D(stoneWear,paving).rg;
        float steel=lastSpan*smoothstep(${STEEL_START-6}.,${STEEL_START+6}.,(vMapUv.y-.5)*12.);
        float gold=texture2D(metalnessMap,vMapUv).b;
        float bank=abs(vMapUv.x-.5)*12.;
        float edge=smoothstep(4.7,6.,bank);
        float track=abs(abs(bank-2.1)-.85);
        float tyres=(1.-smoothstep(.06,.40,track))*(.08+.05*sin(vMapUv.y*2.41));
        float patina=clamp(detail.g*2.84,.13,1.31)*wear.x;
        diffuseColor.rgb*=mix(vec3(.97,.99,1.04)*patina*(.94-.36*edge-tyres),vec3(1.),gold);
        float line=1.-smoothstep(.075,.098,bank);
        float edgeLine=1.-smoothstep(.052,.067,abs(bank-5.45));
        float ribs=detail.g;
        vec3 tarmac=vec3(.052,.068,.078)*(.73+.36*ribs-.4*tyres);
        tarmac+=vec3(.32,.34,.32)*(.62+.39*ribs)*(line+edgeLine);
        diffuseColor.rgb=mix(diffuseColor.rgb,tarmac,steel);
      `).replace('#include <metalnessmap_fragment>', `
        #include <metalnessmap_fragment>
        metalnessFactor=mix(metalnessFactor,.14,steel);
      `).replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.043+(.2*(wear.y-.55)+.07*edge-tyres*.45)*(1.-gold),.24,.85);
        roughnessFactor=mix(roughnessFactor,.265+.08*wear.y,steel);
      `).replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec2 micro=texture2D(stoneRelief,paving).rg*2.-1.;
        normal=normalize(mix(normal+tbn*vec3(micro*.5*(1.-gold),0.),nonPerturbedNormal+tbn*vec3(micro*.074,0.),steel));
      `)
    shader.uniforms.reflectionMatrix = u.textureMatrix
    shader.uniforms.pavement = u.tDiffuse
    shader.uniforms.reflectivityScale = enabled
    shader.vertexShader = 'uniform mat4 reflectionMatrix; varying vec4 refUV;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\nrefUV = reflectionMatrix * modelMatrix * vec4(position,1.);')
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
        // Filter the planar reflection by surface roughness. Smooth veins
        // retain the highlights while diffuse stone catches a soft streak.
        float rain=smoothstep(${STEEL_START+32}.,${STEEL_START+94}.,(vMapUv.y-.5)*12.);
        vec3 wet=textureLod(pavement,uvRoad,rain*(1.1+roughnessFactor*3.65)).rgb;
        light=mix(light,.12+.32*fresnel,steel);
        // The last span lies beneath the storm front. Attenuate the
        // static daytime probe before adding the moving wet reflection.
        outgoingLight/=1.+steel*max(.0,dot(outgoingLight,vec3(.85,1.12,.68)));
        outgoingLight+=steel*vec3(.032,.043,.053)*(.64+.36*wear.x);
        outgoingLight = mix(outgoingLight,wet,light*reflectivityScale);
        float joint=1.-smoothstep(.015,.19,6.-bank);
        float plinth=exp(-abs((vMapUv.y-.5)*12.-${STEEL_START+186}.)*.54)*smoothstep(4.25,6.,bank);
        outgoingLight*=1.-rain*(.36*joint+.47*plinth+.11*edge);
        outgoingLight+=rain*wet*(.028+fresnel*.089)*nearFade*reflectivityScale;
        #include <opaque_fragment>`)
  }
  return material
}

// Profiles share the exact course samples used by the steering model. Paired
// vertices let the hard edges of each moulding retain their own normals.
function extrusion(scene, material, profiles, deck = false, parapet = false) {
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
      // The Fracture is laid as loose slabs instead. Keep the count, so the sliding draw range still fits.
      const open = STORY && s > GAP.from && s <= GAP.to
      if (s !== first) indices.push(...open ? [i,i,i,i,i,i] : [i-stride, i+1-stride, i, i+1-stride, i+1, i])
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
  return (s,tour) => {
    const start = Math.max(first, Math.floor(s/spacing)*spacing-36)
    const end = Math.max(start,Math.min(tour&&parapet?STEEL_START:last, Math.ceil(s/spacing)*spacing+500))
    geo.setDrawRange((start-first)*stride*3/spacing,(end-start)*stride*3/spacing)
  }
}

export function layRoad(scene, textures, world, scan) {
  const deck = new T.Group()
  scene.add(deck)
  const mirror = new Reflector(new T.PlaneGeometry(1,1), {
    textureWidth: 768, textureHeight: 448, multisample: 0, clipBias: 0.0001
  })
  const reflected=mirror.getRenderTarget().texture
  reflected.generateMipmaps=true
  reflected.minFilter=T.LinearMipmapLinearFilter
  // Marble shows the mirror only within 52 metres of the eye, which is the
  // foot of the picture. Draw that much, at the same pixels, and leave out
  // the rest. The wet steel span reflects its whole length, softened by mips.
  const [across,tall] = [768,448], glance = mirror.getRenderTarget()
  const eye = new T.Matrix4(), spot = new T.Vector4()
  let share = 1, drawn = false
  function foot(s) {
    eye.copy(mirror.matrixWorld).invert().premultiply(mirror.material.uniforms.textureMatrix.value)
    let top = 0
    for (let at=s-12; at<=s+72; at+=4) for (const x of [-HALF_WIDTH,0,HALF_WIDTH]) {
      const p = frame(at,x)
      spot.set(p.x,p.y,p.z,1).applyMatrix4(eye)
      if (spot.w > .1) top = Math.max(top,spot.y/spot.w)
    }
    // The paving relief bends a lookup by up to .09 of the height.
    return Math.min(1,(Math.ceil((top+.09)*tall)+2)/tall)
  }
  function crop(renderer,camera,s) {
    share = foot(s)
    if (share >= 1) return
    const e = camera.projectionMatrix.elements
    for (let c=0; c<4; c++) e[c*4+1] = e[c*4+1]/share+e[c*4+3]*(1/share-1)
    glance.viewport.set(0,0,across,Math.round(share*tall))
    renderer.setRenderTarget(glance)
  }
  const reflect = {value:1}
  const inverse = new T.Matrix4()
  const tour={value:0}
  const marble = pavement(textures, mirror, reflect, scan, tour)
  const edges = new T.MeshStandardMaterial({
    map: textures.road, vertexColors:true, roughness:.48, envMapIntensity:.52
  })
  const gold = new T.MeshStandardMaterial({
    color:0xe9b968, metalness:.78, roughness:.32, vertexColors:true
  })

  const stone = [], gilt = [], cap=[], trim=[]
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
    course(gilt,[[6.163,.038],[6.163,.068]])
    course(gilt,[[6.79,-1.18],[6.79,-1.045]])
    course(cap,[[6.61,.91],[6.27,.91],[6.26,.96],[6.22,.98],[6.22,1.07],[6.25,1.09],[6.63,1.09],[6.66,1.07],[6.66,.98],[6.61,.91]])
    course(trim,[[6.215,1.004],[6.215,1.025]])
  }
  const update = [
    extrusion(deck,marble,[[[-HALF_WIDTH,0],[HALF_WIDTH,0]]],true),
    extrusion(scene,edges,stone),
    extrusion(scene,gold,gilt),
    extrusion(scene,edges,cap,false,true),
    extrusion(scene,gold,trim,false,true),
    guardRail(scene),
    buildBalustrade(scene,textures.road)
  ]
  if (STORY) update.push(slabs(deck,scene,textures,{marble,edges,gold},{stone,gilt,cap,trim}))
  for (const refresh of update) refresh(0)

  return (renderer,camera,point,enable,isTour,driving=true) => {
    tour.value=Number(!!isTour)
    for (const refresh of update) refresh(point.s ?? 0,isTour)
    reflect.value = enable ? 1 : 0
    if (!enable) return
    mirror.position.set(point.x,point.y,point.z)
    mirror.rotation.set(point.pitch-Math.PI/2,-point.h,0,'YXZ')
    mirror.updateMatrixWorld()
    camera.updateMatrixWorld()
    deck.visible = false
    const s = point.s ?? 0, whole = !drawn || !driving || s > STEEL_START-90, before = world.onBeforeRender
    glance.viewport.set(0,0,across,tall)
    reflected.generateMipmaps = whole
    if (!whole) world.onBeforeRender = (r,_scene,view) => crop(r,view,s)
    try { reflecting(world,!whole,()=>mirror.onBeforeRender(renderer,world,camera)) }
    finally { world.onBeforeRender = before }
    drawn = true
    // Reflector expects mirror-local input. Our curved strip is baked in
    // world space, so cancel the plane's pose before sampling the target.
    inverse.copy(mirror.matrixWorld).invert()
    mirror.material.uniforms.textureMatrix.value.multiply(inverse)
    deck.visible = true
  }
}
