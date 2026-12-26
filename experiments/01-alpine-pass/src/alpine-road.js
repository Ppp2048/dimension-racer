import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { asset } from './assets.js'
import { frame, curvature, APPROACH, HALF_WIDTH, TUNNELS } from './course.js'
import { tunnelLighting, buildTunnels } from './alpine-tunnel.js'

const first = -150
const outside = TUNNELS.map(({start}, i) => [i ? TUNNELS[i-1].end : first, start])

async function loadPavement() {
  const textures = {}
  const loader = new T.TextureLoader()
  const keys = ['pavement','pavement-n','weather','wall','wall-n','vault','vault-n','zinc']
  await Promise.all(keys.map(async key => {
    const map = await loader.loadAsync(asset(`alpine-road-${key}.webp`))
    if (!key.endsWith('-n') && key !== 'weather') map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = key.startsWith('pavement') ? 12 : 6
    textures[key] = map
  }))
  return textures
}

// The pavement and the curved tunnel lining use the same photometric model.
// The two sets of lamps in the mirror line up with the pools on the wet road.
function wetAsphalt(maps, mirror, enabled, clock) {
  const material = new T.MeshStandardMaterial({
    map: maps.pavement, normalMap: maps['pavement-n'],
    normalScale: new T.Vector2(.62,.62), roughness:.73, envMapIntensity:.52
  })
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      reflectionMatrix: mirror.material.uniforms.textureMatrix,
      reflection: mirror.material.uniforms.tDiffuse,
      weather: {value:maps.weather}, enabled, clock
    })
    shader.vertexShader = `
      attribute vec3 course;
      varying vec3 track;
      uniform mat4 reflectionMatrix;
      varying vec4 refUV;
    ` + shader.vertexShader.replace('#include <project_vertex>', `
      #include <project_vertex>
      refUV = reflectionMatrix * vec4(position,1.);
      track = course;
    `)
    shader.fragmentShader = tunnelLighting + `
      varying vec3 track;
      varying vec4 refUV;
      uniform sampler2D weather, reflection;
      uniform float enabled;
      float marking(float x, float w, float feather) {
        return 1. - smoothstep(w-feather,w+feather,x);
      }
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float s = track.z, x = abs(track.x);
      vec2 field = vec2(track.x/10.+.5, s/64.);
      vec3 wear = texture2D(weather,field).rgb;
      vec3 top = texture2D(weather,field * vec2(-.87,1.438) + .18).rgb;
      float closed = enclosed(s);
      float standing = smoothstep(.11,.91,wear.r*.78+top.r*.38-.04);
      float repair = wear.b * smoothstep(.12,.6,top.g);
      float aggregate = dot(sampledDiffuseColor.rgb, vec3(.333));
      float wet = clamp(.73 * standing + .28 * top.r + .11 * repair,0.,1.);
      wet *= 1.-.47*closed;
      vec3 base = diffuseColor.rgb * vec3(.52,.56,.62);
      base *= .42 + 1.11*wear.g + .21*top.g;
      base *= (1.-repair*.67)*(1.-wet*.37);
      // A little grit washes towards the shoulders.
      float side = smoothstep(4.28,4.96,x+.19*wear.g);
      base = mix(base,vec3(.107,.083,.055)*wear.g,.72*side);
      // The chipped paint follows the aggregate and goes dull along the edges.
      float grit = clamp((aggregate-.064)*6.2 + (top.g-.5)*1.62,-.8,1.);
      float feather = max(.003,.63*fwidth(track.x));
      float fleck = clamp(.85 + .64*grit -.8*repair,.01,1.);
      float stripe = marking(abs(x-4.175)+grit*.017,.076,feather);
      float dash = marking(abs(mod(s+5.,8.)-4.)+grit*.043,1.52,max(.024,.5*fwidth(s)));
      float paint = max(stripe,dash*marking(x+grit*.01,.081,feather));
      paint *= fleck;
      diffuseColor.rgb = mix(base,vec3(.62,.614,.562) * (.72+.35*grit),paint);
      diffuseColor.rgb *= 1.-.38*smoothstep(4.43,4.89,x);
    `).replace('#include <roughnessmap_fragment>', `
      float roughnessFactor = clamp(.59+.13*grit-.48*wet-.11*repair+.18*paint,.105,.78);
    `).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      normal = normalize(mix(normal,nonPerturbedNormal,.85*wet+.09*paint));
    `).replace('#include <opaque_fragment>', `
      vec3 pool = tunnelIrradiance(track);
      outgoingLight = mix(outgoingLight,outgoingLight*.095 + diffuseColor.rgb*pool,closed);
      vec2 uvRoad = refUV.xy / refUV.w;
      float fresnel = pow(1.-clamp(dot(normalize(vViewPosition),nonPerturbedNormal),0.,1.),3.);
      float nearFade = 1.-smoothstep(27.,81.,length(vViewPosition));
      // Vertical distortion is stronger on the granular shoulders. The wheel
      // ruts retain patches of still water, especially outside the tunnel.
      vec2 jitter = mapN.xy * vec2(.31,.79) * max(.032,roughnessFactor);
      jitter += (top.rg-.5)*vec2(.004,.012)*roughnessFactor;
      vec3 bounce = texture2D(reflection,uvRoad+jitter).rgb;
      float strength = (.025 + .094*fresnel + wet*wet*(.20+.59*fresnel));
      strength *= (1.-.68*paint)*(1.-.5*side);
      outgoingLight = mix(outgoingLight,min(bounce,vec3(4.5)),enabled*nearFade*strength);
      #include <opaque_fragment>
    `)
  }
  return material
}

// Build one shared section for repeated fittings. Colours are stored in
// linear space so chrome, red glass and black fasteners can share a draw.
function kit(make) {
  const parts = []
  function put(geo, x, y, z, color, rotate=0) {
    if (geo.index) geo = geo.toNonIndexed()
    geo.rotateY(rotate).translate(x,y,z)
    const tint = new T.Color(color)
    const values = new Float32Array(3*geo.attributes.position.count)
    for (let i=0; i<values.length; i+=3) tint.toArray(values,i)
    geo.setAttribute('color',new T.BufferAttribute(values,3))
    parts.push(geo)
  }
  const box = (x,y,z,w,h,d,c) => put(new T.BoxGeometry(w,h,d),x,y,z,c)
  make({box,put})
  return mergeGeometries(parts)
}

// One cross section per metre, measured in the route's horizontal / vertical
// frame. The same path drives the collision edge and lamps, including bends.
function fittings(root) {
  const refresh = []
  function strip(start,end,profile,material,{
    step=1, scale=1, flat=false, cast=false, ground=false, parent=root
  }={}) {
    const n = Math.ceil((end-start)/step)
    const width = profile.length
    const positions=[], course=[], uv=[], indices=[]
    for (let i=0; i<=n; i++) {
      const s = start+(end-start)*i/n
      const p = frame(s)
      const a = Math.cos(p.h), b = Math.sin(p.h)
      let across = 0
      for (let j=0; j<width; j++) {
        const [x,y] = profile[j]
        positions.push(p.x+x*a,p.y+y,p.z+x*b)
        course.push(x,y,s)
        if (j) across += Math.hypot(x-profile[j-1][0],y-profile[j-1][1])
        if (ground) uv.push(.32+x/3.4,s/3.4)
        else uv.push(s/scale,across/scale)
        const k = i*width + j
        if (i && j) indices.push(k-width-1,k-width,k-1, k-width,k,k-1)
      }
    }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setAttribute('course',new T.Float32BufferAttribute(course,3))
    geo.setIndex(indices)
    if (flat) geo = geo.toNonIndexed()
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo,material)
    parent.add(mesh)
    mesh.receiveShadow = true
    mesh.castShadow = cast
    const stride = 6*(width-1)
    refresh.push(s => {
      const a = Math.max(0,Math.floor((s-126-start)/step))
      const b = Math.min(n,Math.ceil((s+470-start)/step))
      mesh.visible = a < b
      if (mesh.visible) geo.setDrawRange(a*stride,(b-a)*stride)
    })
    return mesh
  }
  function cluster(at, x=0, rotation=0) {
    const p = frame(at,x)
    const group = new T.Group()
    group.position.set(p.x,p.y,p.z)
    group.rotation.y = -p.h + rotation
    root.add(group)
    refresh.push(s => { group.visible = at > s-38 && at < s+440 })
    return group
  }
  function instances(geometry,material,placements,{cast=false,reach=226}={}) {
    if (!placements.length) return
    const mesh = new T.InstancedMesh(geometry,material,placements.length)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    mesh.castShadow = cast
    mesh.receiveShadow = true
    root.add(mesh)
    const dummy = new T.Object3D()
    const poses = placements.map(([s,x,y=0,angle=0,slope=false]) => {
      const p = frame(s,x)
      dummy.position.set(p.x,p.y+y,p.z)
      dummy.rotation.set(slope ? p.pitch : 0, -p.h+angle, 0, 'YXZ')
      dummy.updateMatrix()
      return {s,m:dummy.matrix.clone()}
    })
    refresh.push(s => {
      let count = 0
      for (const pose of poses) {
        if (pose.s > s-105 && pose.s < s+reach) mesh.setMatrixAt(count++,pose.m)
      }
      mesh.visible = count > 0
      mesh.count = count
      mesh.instanceMatrix.clearUpdateRanges()
      if (count) {
        mesh.instanceMatrix.addUpdateRange(0,count*16)
        mesh.instanceMatrix.needsUpdate = true
      }
    })
    return mesh
  }
  let last
  function update(s) {
    const cell = Math.floor(s/8)*8
    if (cell === last) return
    for (const fn of refresh) fn(cell)
    last = cell
  }
  return {kit, strip, cluster, instances, update}
}

// Regulatory-style navigation plates are rasterised locally at load time.
// All lettering and graphic symbols use the same blue and reflective white.
function signPlate(draw, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round(512*height/width)
  const c = canvas.getContext('2d')
  c.scale(canvas.width/100,canvas.height/100)
  draw(c)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshStandardMaterial({map,roughness:.42,metalness:.09,
    emissiveMap:map,emissive:0x202020})
  return {material,geometry:new T.PlaneGeometry(width,height)}
}

function tunnelPlate(index) {
  const {start,end} = TUNNELS[index]
  return signPlate(c => {
    c.fillStyle='#e8e7da'
    c.fillRect(0,0,100,100)
    c.fillStyle='#0a3a81'
    c.beginPath()
    c.roundRect(1.5,1.5,97,97,3)
    c.fill()
    c.fillStyle='#f1efe4'
    c.fillRect(10,8,80,48)
    c.fillStyle='#191c22'
    c.beginPath()
    c.moveTo(22,56)
    c.lineTo(22,40)
    c.bezierCurveTo(22,7,78,7,78,40)
    c.lineTo(78,56)
    c.fill()
    c.fillStyle='#f7f5ea'
    c.font='bold 20px Arial,sans-serif'
    c.textAlign='center'
    c.fillText('T'+(index+1),50,77)
    c.font='bold 13px Arial,sans-serif'
    c.fillText((end-start)+' m',50,92)
    c.fillRect(11,80,78,.55)
    for (let i=0; i<6; i++) {
      c.fillStyle='#465763'
      c.fillRect(2.75,13+i*15,1.3,.9)
      c.fillRect(96,13+i*15,1.3,.9)
    }
  },1.12,1.31)
}

function guideSigns({instances,cluster,kit}, paint) {
  const support = kit(({put,box}) => {
    put(new T.CylinderGeometry(.047,.047,2.14,10),0,1.04,0,0x9da2a0)
    box(0,.10,0,.15,.15,.16,0x6b7071)
    box(0,1.645,.063,1,.82,.04,0x3c4144)
    for (const y of [1.38,1.91]) box(0,y,0,.89,.059,.1,0x777d7e)
  })
  const bases=[], directions=[[],[]]
  for (const [from,to] of outside) {
    for (let s=from+80; s<to-25; s+=21) {
      const turn = curvature(s)
      if (Math.abs(turn) < .00365 || Math.abs(s-(to-67))<9) continue
      const side = -Math.sign(turn)
      const x = 4.91*side
      const yaw = -.21*side
      bases.push([s,x,0,yaw])
      directions[turn>0?1:0].push([s-.094,x-.094*side*.21,1.645,yaw])
    }
  }
  instances(support,paint,bases,{cast:true})
  directions.forEach((poses,i) => {
    const plate = signPlate(c => {
      c.fillStyle='#e1dfd2'
      c.fillRect(0,0,100,100)
      c.fillStyle='#141820'
      c.fillRect(1.7,2.1,96.6,95.8)
      c.fillStyle='#eeece1'
      c.beginPath()
      const path=[[12,5],[51,5],[86,50],[51,95],[12,95],[47,50]]
      for (const [x,y] of path) c.lineTo(i?x:100-x,y)
      c.closePath()
      c.fill()
      c.fillStyle='#545452'
      for (const x of [7,93]) {
        c.beginPath()
        c.arc(x,50,.95,0,Math.PI*2)
        c.fill()
      }
    },1,.82)
    instances(plate.geometry,plate.material,poses)
  })

  const gantry = kit(({box,put}) => {
    put(new T.CylinderGeometry(.062,.062,2.97,12),0,1.45,0,0xc5c8cb)
    box(0,.14,0,.175,.22,.175,0x777975)
    box(0,2.29,.089,1.132,1.322,.046,0x40444b)
    for (const y of [1.83,2.71]) box(0,y,0,.97,.062,.13,0x66696b)
  })
  for (let i=0; i<TUNNELS.length; i++) {
    const group = cluster(TUNNELS[i].start-67,4.904,-.13)
    const plate = tunnelPlate(i)
    const sign = new T.Mesh(plate.geometry,plate.material)
    sign.position.set(0,2.29,.116)
    const post = new T.Mesh(gantry,paint)
    post.castShadow = true
    group.add(sign,post)
  }
}

function guideRail(tools,maps) {
  const {strip,kit,instances} = tools
  const steel = new T.MeshStandardMaterial({
    map:maps.zinc, roughness:.49, metalness:.63, envMapIntensity:.86,side:T.DoubleSide
  })
  const paint = new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.44})
  const post = kit(({box,put}) => {
    // A C-section upright, standoff and two carriage bolts per wave.
    box(-.014,.361,0,.07,.882,.092,0x8b9195)
    for (const z of [-.051,.051]) box(-.012,.358,z,.109,.878,.014,0x999b98)
    box(.035,.619,0,.134,.246,.09,0x656966)
    for (const y of [.548,.716]) {
      put(new T.CylinderGeometry(.018,.018,.013,8).rotateZ(Math.PI/2),.153,y,0,0xe1e3df)
      put(new T.CylinderGeometry(.013,.013,.025,6).rotateZ(Math.PI/2),.155,y,0,0x8b8e90)
    }
  })
  const blade = kit(({box,put}) => {
    box(0,.577,0,.115,1.22,.098,0xe2e1d6)
    put(new T.BoxGeometry(.116,.039,.10).rotateZ(-.17),0,1.185,0,0xdadbd1)
    box(0,.985,0,.119,.296,.105,0x111319)
    box(0,.994,.057,.067,.16,.014,0xbf2718)
    box(0,.994,-.057,.067,.16,.014,0xc6c1ac)
    box(0,.09,0,.151,.23,.121,0x737572)
  })
  const tab = kit(({box}) => {
    box(0,0,0,.162,.135,.093,0x343941)
    box(0,0,.052,.127,.084,.018,0xe78626)
    box(0,0,-.052,.127,.084,.018,0xdee2d9)
  })
  const posts=[], blades=[], amber=[]
  const profile = [
    [-4.914,.779],[-4.89,.806],[-4.809,.757],[-4.797,.740],
    [-4.797,.69],[-4.849,.643],[-4.849,.614],[-4.797,.569],
    [-4.797,.517],[-4.809,.502],[-4.89,.455],[-4.914,.478]
  ]
  const curbStone = new T.MeshStandardMaterial({
    map:maps.wall, normalMap:maps['wall-n'], color:0xb9c0c9, roughness:.65, side:T.DoubleSide
  })
  const curb = new T.MeshStandardMaterial({
    map:maps.vault,normalMap:maps['vault-n'],color:0xcacecf,roughness:.55
  })
  curb.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      float d = abs(fract(vMapUv.x*2.)-.5);
      diffuseColor.rgb *= .56+.44*smoothstep(.003,.018,d);
    `)
  }
  // Downturned asphalt edges conceal the narrow datum gap to the mountainside.
  strip(first,APPROACH,[[-5,0],[-5,-.31]],curbStone,{scale:2})
  strip(first,APPROACH,[[5,-.31],[5,0]],curbStone,{scale:2})
  for (const [from,to] of outside) {
    strip(from,to,profile,steel,{scale:1.85,cast:true,flat:true})
    strip(from,to,[[4.788,-.01],[4.788,.134],[4.817,.17],[5.005,.17],[5.005,-.12]],curb,
      {scale:2.68,flat:true,cast:true})
    for (let s=from+.35; s<to; s+=3.2) posts.push([s,-4.949])
    for (let s=from+4; s<to-3; s+=12.8) amber.push([s,-4.873,.855,.14])
    for (let s=from+8; s<to-3; s+=16) {
      if (Math.abs(s-(to-67))<4) continue
      const nearChevron = from+80+21*Math.round((s-from-80)/21)
      if (nearChevron>=from+80 && Math.abs(s-nearChevron)<3 && curvature(nearChevron)<-.00365) continue
      blades.push([s,4.905,0,-.08])
    }
    // The guard ends in a downward bend at each portal.
    for (const [s,direction] of [[from,1],[to,-1]]) {
      const g = tools.cluster(s,-4.86)
      const toe = new T.Mesh(new T.BoxGeometry(.158,.85,.51),steel)
      toe.position.set(0,.36,.02 * direction)
      toe.rotation.x = direction*.5
      toe.castShadow = true
      g.add(toe)
    }
  }
  instances(post,paint,posts,{cast:true})
  instances(blade,paint,blades,{cast:true})
  instances(tab,paint,amber)
  guideSigns(tools,paint)
}

export async function alpineRoad(scene) {
  const maps = await loadPavement()
  const root = new T.Group(), deck = new T.Group()
  root.name = 'Alpine approach'
  root.add(deck)
  scene.add(root)
  const mirror = new Reflector(new T.PlaneGeometry(1,1), {
    textureWidth:896,textureHeight:512,multisample:0,clipBias:.0001
  })
  const enabled = {value:1}, clock = {value:0}, inverse = new T.Matrix4()
  const tools = fittings(root)
  const asphalt = wetAsphalt(maps,mirror,enabled,clock)
  tools.strip(first,APPROACH,[[-HALF_WIDTH,0],[HALF_WIDTH,0]],asphalt,{ground:true,parent:deck})
  guideRail(tools,maps)
  buildTunnels(tools,maps,clock)
  tools.update(0)

  return (renderer,camera,point,enable) => {
    const s = point.s ?? 0
    root.visible = s < APPROACH+35
    if (!root.visible) return
    tools.update(s)
    clock.value = performance.now()*.001
    enabled.value = enable ? 1 : 0
    if (!enable) return
    mirror.position.set(point.x,point.y,point.z)
    mirror.rotation.set(point.pitch-Math.PI/2,-point.h,0,'YXZ')
    mirror.updateMatrixWorld()
    camera.updateMatrixWorld()
    deck.visible = false
    try {
      mirror.onBeforeRender(renderer,scene,camera)
      inverse.copy(mirror.matrixWorld).invert()
      mirror.material.uniforms.textureMatrix.value.multiply(inverse)
    } finally {
      deck.visible = true
    }
  }
}
