import {STEEL_START} from './finale.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { frame, LENGTH, STORY } from './route.js'
import { GAP, loose, seat } from './story/fracture.js'

const sides = [-1, 1]
const center = 6.44

// A module is baked once, with contact darkening at the mouldings. The UVs
// sample one unadorned slab of the marble atlas so no gold crosses the stone.
function assemble(build) {
  const pieces = []
  function put(geo, x, y, z, light = 1, angle = 0) {
    if (geo.index) geo = geo.toNonIndexed()
    geo.rotateY(angle)
    geo.translate(x, y, z)
    const { uv } = geo.attributes
    const colors = new Float32Array(3 * uv.count)
    colors.fill(light)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, .635 + .101 * uv.getX(i), .635 + .101 * uv.getY(i))
    }
    pieces.push(geo)
  }
  const box = (width, depth, bottom, top, light, x = 0, z = 0) =>
    put(new T.BoxGeometry(width, top - bottom, depth), x, (top + bottom) / 2, z, light)
  const lathe = (profile, n = 12, light) =>
    put(new T.LatheGeometry(profile.map(([r,h]) => new T.Vector2(r,h)), n), 0, 0, 0, light)
  build({ put, box, lathe })
  return mergeGeometries(pieces)
}

function baluster(detailed) {
  return assemble(({box, lathe}) => {
    if (!detailed) {
      lathe([[.12,.16],[.126,.42],[.064,.69],[.104,.97]], 5, .9)
      return
    }
    box(.295, .295, .165, .228, .82)
    lathe([
      [.135,.225],[.135,.24],[.093,.261],[.078,.28],
      [.114,.318],[.128,.384],[.12,.415],
      [.095,.48],[.073,.546],[.06,.686],[.066,.753],
      [.078,.775],[.071,.797],[.099,.83],[.106,.874],[.122,.88]
    ], 9, .97)
    box(.262, .262, .876, .928, .74)
  })
}

function newel({box}) {
  box(.817, .817, -.1, .13, .87)
  box(.778, .778, .13, .176)
  box(.714, .714, .176, .21, .7)
  box(.648, .648, .21, 1.093, .82)
  // Raised marble moulding around a recessed field on all four faces.
  for (const side of sides) {
    for (const end of sides) {
      box(.043, .052, .21, 1.093, 1, side*.342, end*.293)
      box(.052, .043, .21, 1.093, 1, end*.293, side*.342)
    }
    for (const y of [.21, 1.029]) {
      box(.043, .534, y, y+.064, 1, side*.342)
      box(.534, .043, y, y+.064, 1, 0, side*.342)
    }
  }
  box(.71, .71, 1.093, 1.13, .67)
  box(.776, .776, 1.13, 1.164, .86)
  box(.828, .828, 1.164, 1.20, .68)
  box(.86, .86, 1.2, 1.28, 1.06)
}

function gilding({box, put}) {
  box(.802,.802,.133,.15)
  box(.827,.827,1.167,1.19)
  for (const side of sides) {
    for (const end of sides) {
      box(.022,.013,.29,1.011, .9, .326*side, .24*end)
      box(.013,.022,.29,1.011, .9, .24*end, .326*side)
    }
    for (const y of [.29, .998]) {
      box(.022,.48,y,y+.013,1,.326*side)
      box(.48,.022,y,y+.013,1,0,.326*side)
    }
    put(new T.OctahedronGeometry(.09).scale(.25,1.9,1), .326*side,.648,0)
    put(new T.OctahedronGeometry(.09).scale(1,1.9,.25),0,.648,.326*side)
  }
}

// Four gilded points suspend the octagonal shard slightly above its foot.
function cradle({box, put, lathe}) {
  box(.62, .62, 1.28, 1.315, .82)
  box(.54, .54, 1.315, 1.352)
  lathe([[.255,1.35],[.268,1.4],[.21,1.446],[0,1.446]], 8)
  lathe([[.194,1.833],[.272,1.884],[.267,1.93],[.226,1.958]], 8)
  for (const side of sides) {
    put(new T.OctahedronGeometry(.102).scale(1,3,1.1),side*.259,1.92,0)
    put(new T.OctahedronGeometry(.102).scale(1.1,3,1),0,1.92,side*.259)
  }
}

function jewel() {
  // Stagger the cuts so adjacent facets catch light at different angles.
  const cut = new T.LatheGeometry([
    [0,1.52],[.21,1.877],[.19,2.089],[.135,2.457],[0,2.699]
  ].map(([r,y]) => new T.Vector2(r,y)), 8)
  const point = new T.Vector3()
  const pos = cut.attributes.position
  for (let i = 0; i < pos.count; i++) {
    point.fromBufferAttribute(pos,i)
    const a = point.y > 2.1 ? .46 : point.y > 1.92 ? .19 : -.16
    const {x,z} = point
    pos.setXYZ(i,x*Math.cos(a)-z*Math.sin(a),point.y,z*Math.cos(a)+x*Math.sin(a))
  }
  const gem = cut.toNonIndexed()
  gem.computeVertexNormals()
  const barycentric = new Float32Array(gem.attributes.position.count*3)
  for (let i=0; i<barycentric.length; i+=9) {
    barycentric[i] = barycentric[i+4] = barycentric[i+8] = 1
  }
  gem.setAttribute('barycentric',new T.BufferAttribute(barycentric,3))
  return gem
}

function opal() {
  return new T.ShaderMaterial({
    fog: true,
    uniforms: T.UniformsUtils.clone(T.UniformsLib.fog),
    vertexShader: `
      #include <fog_pars_vertex>
      attribute vec3 barycentric;
      varying vec3 facet, eye, localPos, borders;
      void main(){
        borders = barycentric;
        localPos = position;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position,1.);
        eye = -mvPosition.xyz;
        facet = normalMatrix * mat3(instanceMatrix) * normal;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec3 facet, eye, localPos, borders;
      void main(){
        vec3 v = normalize(eye), n = normalize(facet);
        vec3 ray = reflect(-v, n);
        float shine = pow(max(0.,dot(ray,normalize(vec3(-.6,.46,.56)))),15.);
        float edge = min(min(borders.x,borders.y),borders.z);
        float seam = 1. - smoothstep(.0,.018,edge);
        float rim = pow(1.-clamp(dot(n,v),0.,1.),2.);
        float inclusion = sin(dot(localPos,vec3(122.,32.,81.)) + sin(39.*localPos.y));
        float glow = .5+.4*sin(4.*ray.y+6.*ray.x+2.*ray.z)+.09*inclusion;
        vec3 col = mix(vec3(.09,.28,.64),vec3(.48,.91,1.3),glow);
        col += vec3(.6,.9,1.) * (shine*2. + rim*.8 + seam*.68 + .9*abs(localPos.y-2.1));
        gl_FragColor = vec4(col,1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
}

function arcade({put}) {
  // One barrel vault per 24 metres. Abutments overlap the spandrels to
  // accommodate changes in bearing and gradient along the crossing.
  const face = new T.Shape()
  face.moveTo(-13.2, -.65)
  face.lineTo(13.2, -.65)
  face.lineTo(13.2, -13)
  face.lineTo(10.2, -13)
  face.absarc(0, -13, 10.2, 0, Math.PI)
  face.lineTo(-13.2, -13)
  face.closePath()
  const arch = new T.ExtrudeGeometry(face, {depth: 12.85, bevelEnabled: false, curveSegments: 12})
  const uv = arch.attributes.uv
  for (let i=0; i<uv.count; i++) uv.setXY(i, uv.getX(i)/32+.5, uv.getY(i)/16+1)
  put(arch, -6.425, 0, 0, .87, Math.PI/2)
  for (const side of sides) {
    put(new T.RingGeometry(10,10.64,28,1,0,Math.PI), side*6.48,-13,0,1.14,side*Math.PI/2)
  }
}

function pier({box}) {
  for (const side of sides) {
    box(2.36,3.24,-135,-13,.82,side*5.05)
    box(2.93,4,-14.24,-13,1,side*5.05)
    box(3.06,4.24,-13,-12.76,.91,side*5.05)
    box(3.18,4.33,-12.76,-12.43,1,side*5.05)
    box(.53,1.02,-134,-14.24,.96,side*6.17)
  }
}

// Bake transforms once. Only upload a sliding slice of the route when the
// camera crosses an 8 m cell, avoiding hundreds of hidden draw calls.
export function buildBalustrade(scene, marble) {
  const stone = new T.MeshStandardMaterial({
    map:marble, color:0xfffcf8, roughness:.55, vertexColors:true, envMapIntensity:.53
  })
  const gold = new T.MeshStandardMaterial({
    map:marble, color:0xffc477, metalness:.79, roughness:.295, vertexColors:true,
    envMapIntensity:.84
  })
  const ice = opal()
  const transforms = []
  const dummy = new T.Object3D(), shaken = new T.Matrix4()
  function place(list, s, offset, slope = false) {
    const p = frame(s, offset)
    dummy.position.set(p.x,p.y,p.z)
    dummy.rotation.set(slope ? p.pitch : 0,-p.h,0,'YXZ')
    dummy.updateMatrix()
    list.push({s, matrix:dummy.matrix.clone()})
  }
  const posts=[], lights=[], vases=[], vaults=[], feet=[]
  for (let s = -36; s <= LENGTH+96; s += 6) {
    const held = !STORY || s < GAP.from-12 || s > GAP.to+12
    if (held && s%24 === 0) place(feet,s,0)
    if (held && Math.abs(s%24) === 12) place(vaults,s,0,true)
    for (const side of sides) {
      place(posts,s,side*center)
      if (s%12 === 0) place(lights,s,side*center)
    }
    for (let i = 1; i <= 13; i++) {
      for (const side of sides) place(vases,s+.2+i*.4,side*center)
    }
  }
  function instances(geometry, material, placements, from, to, shadows = false) {
    const mesh = new T.InstancedMesh(geometry,material,placements.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.castShadow = shadows
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    scene.add(mesh)
    transforms.push((s,tour) => {
      let count = 0
      for (const placement of placements) {
        if (placement.s < s+from) continue
        if (placement.s >= s+to) break
        if(tour&&placement.s>=STEEL_START&&placements!==vaults&&placements!==feet)break
        const at = STORY ? seat(placement.s) : null
        if (at === false) continue
        mesh.setMatrixAt(count++, at ? shaken.multiplyMatrices(at,placement.matrix) : placement.matrix)
      }
      mesh.count = count
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0, count*16)
      mesh.instanceMatrix.needsUpdate = true
    })
  }
  instances(baluster(true),stone,vases,-16,32,true)
  instances(baluster(false),stone,vases,32,176)
  instances(assemble(newel),stone,posts,-16,84,true)
  instances(assemble(({box}) => box(.71,.71,-.08,1.28)),stone,posts,84,224)
  instances(assemble(gilding),gold,posts,-24,86)
  instances(assemble(cradle),gold,lights,-24,212,true)
  instances(jewel(),ice,lights,-24,280)
  instances(assemble(arcade),stone,vaults,-72,560)
  instances(assemble(pier),stone,feet,-72,560)
  let previous,wasTour
  return (s,tour) => {
    const cell = Math.floor(s/8)*8
    if (cell === previous&&tour===wasTour&&!(STORY&&loose(s))) return
    wasTour=tour
    for (const refresh of transforms) refresh(cell,tour)
    previous = cell
  }
}
