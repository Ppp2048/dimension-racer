import * as T from 'three'
import { asset } from './assets.js'

const { cos, sin, PI } = Math
const tau = 2 * PI

// Geometry is batched per material and moving assembly. All distances are
// in units of clear radius. +Z is the front and local +Y points upwards.
function assembly(parent, name) {
  const group = new T.Group()
  group.name = name
  parent.add(group)
  const batches = new Map()
  function grid(material, columns, rows, point, reverse = false) {
    if (!batches.has(material)) batches.set(material, { pos: [], uv: [], faces: [] })
    const { pos, uv, faces } = batches.get(material)
    const start = pos.length / 3
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= columns; i++) {
        const [x, y, z, u, v] = point(i / columns, j / rows, i, j)
        pos.push(x, y, z)
        uv.push(u, v)
        if (i === columns || j === rows) continue
        const a = start + j * (columns + 1) + i
        const b = a + columns + 1
        if (reverse) faces.push(a, b, a + 1, b, b + 1, a + 1)
        else faces.push(a, a + 1, b, b, a + 1, b + 1)
      }
    }
  }
  function finish() {
    for (const [material, {pos, uv, faces}] of batches) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setIndex(faces)
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, material)
      mesh.name = name + ' · ' + material.name
      mesh.receiveShadow = !material.transparent
      group.add(mesh)
    }
  }
  return {grid, finish}
}

async function surfaces() {
  const loader = new T.TextureLoader()
  const files = ['gold', 'gold-n', 'ivory', 'ivory-n', 'rune', 'rune-n', 'opal', 'height']
  const maps = {}
  await Promise.all(files.map(async name => {
    const map = await loader.loadAsync(asset('portal-' + name + (name === 'height' ? '.png' : '.webp')))
    if (!name.endsWith('-n') && name !== 'height') map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 8
    maps[name] = map
  }))
  const canvas = document.createElement('canvas')
  const { width, height } = maps.height.image
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(maps.height.image, 0, 0)
  const data = ctx.getImageData(0, 0, width, height).data
  const depth = (u, v) => data[(Math.round(u * (width - 1)) + Math.round(v * (height - 1)) * width) * 4] / 255
  maps.height.dispose()
  function surface(name, kind, tone, metalness, roughness, strength) {
    return new T.MeshStandardMaterial({
      name, color:tone, map:maps[kind], normalMap:maps[kind+'-n'],
      normalScale: new T.Vector2(strength, strength), metalness, roughness,
      side:T.DoubleSide, envMapIntensity:1.06,
    })
  }
  const gold = surface('Gilded brass','gold',0xddcfbd,.72,.37,.56)
  const rune = surface('Interlaced gold','rune',0xc2aea1,.64,.42,1.1)
  const recess = surface('Oxidized bronze','gold',0x705245,.59,.5,.72)
  const accent = surface('Burnished lip','gold',0xf2e4d9,.69,.29,.29)
  const ivory = surface('Carrara relief','ivory',0xe1deda,.19,.47,1.1)
  const lip = new T.MeshStandardMaterial({
    name:'Alabaster',color:0xd2c8bc,metalness:.18,roughness:.4,side:T.DoubleSide,
    normalMap:maps['gold-n'],normalScale:new T.Vector2(.38,.38),
  })
  // A gentle reflected wash from the portal keeps the engraving legible
  // when the main light is behind the arch.
  for (const [mat, strength] of [[gold,.17],[rune,.28],[ivory,.13],[accent,.22]]) {
    mat.emissiveMap = mat.map
    mat.emissive.set(0xfff2d8)
    mat.emissiveIntensity = strength
  }
  const seam = new T.MeshBasicMaterial({ name:'Inner light',color:0xffedc7,side:T.DoubleSide })
  const glass = new T.MeshStandardMaterial({
    name:'Cut crystal',map:maps.opal,color:0xcadfff,emissive:0x728efb,emissiveMap:maps.opal,
    metalness:.43,roughness:.17,envMapIntensity:2.5,side:T.DoubleSide,
  })
  return { gold, rune, recess, accent, ivory, lip, seam, glass, depth, opal:maps.opal }
}

// Revolve a radial moulding. Split sharp creases into separate profiles.
function arc(part, material, profile, repeats, begin=0, end=tau, segments=192, transform=null) {
  part.grid(material, segments, profile.length-1, (u,v,i,j) => {
    const [r,z] = profile[j]
    const a = begin + (end - begin) * u
    const p = [r*cos(a), r*sin(a), z]
    return [...(transform ? transform(...p) : p), -u * repeats, v]
  }, true)
}

function frame(part, m) {
  const inset = r => 1 + (r-1)*.855
  const band = (mat, p, n=12) => arc(part, mat, p.map(([r,z])=>[inset(r),z]), n)
  band(m.recess,[[1.276,.042],[1.279,.025],[1.279,-.047],[1.269,-.066],[1.008,-.066],[1.004,-.056],[1.004,.051]])
  band(m.rune,[[1.002,-.038],[1.002,.038]],26)
  band(m.seam,[[1,.024],[1,.063],[1.016,.067]])
  band(m.glass,[[1,-.031],[1,.017]],23)
  band(m.accent,[[1,-.042],[1,-.039],[1.004,-.035]])
  band(m.seam,[[1,.017],[1,.024]])
  band(m.accent,[[1.015,.065],[1.021,.069],[1.025,.066],[1.027,.063]])
  band(m.recess,[[1.027,.063],[1.029,.054],[1.092,.054],[1.095,.075]])
  band(m.rune,[[1.03,.059],[1.088,.059]],22)
  band(m.accent,[[1.086,.072],[1.093,.082],[1.103,.083],[1.109,.075]])
  band(m.lip,[[1.109,.075],[1.114,.091],[1.127,.092],[1.132,.084]])
  band(m.recess,[[1.132,.084],[1.135,.078],[1.247,.078],[1.251,.082]])
  // Shallow carved scrolls: the fine chisel pattern remains mapped at close range.
  for (let k=0; k<8; k++) {
    part.grid(m.ivory,128,24,(u,v) => {
      const a = (k+u)*tau/8
      const r = inset(1.133 + .116*v)
      return [r*cos(a),r*sin(a),.080 + .0082*m.depth(u,1-v),u,v]
    },true)
  }
  band(m.lip,[[1.247,.08],[1.252,.091],[1.266,.091],[1.271,.078]])
  band(m.gold,[[1.27,.074],[1.274,.08],[1.281,.079],[1.286,.069],[1.286,.041],[1.276,.032]])
  band(m.rune,[[1.281,.022],[1.281,-.039]],29)
  band(m.accent,[[1.277,-.041],[1.285,-.045],[1.285,-.054],[1.271,-.068]])
  band(m.rune,[[1.022,-.067],[1.265,-.067]],14)
}

// Convert local tangential, radial and depth coordinates to world positions.
function polar(a, radius=0) {
  const x=cos(a), y=sin(a)
  return (u,v,z) => [(radius+v)*x-u*y,(radius+v)*y+u*x,z]
}

function crownPlate(part, m, at, cardinal) {
  const edge = cardinal
    ? [[0,-.151],[.021,-.112],[.05,-.074],[.093,-.038],[.143,-.012],[.222,.022],[.103,.053],[.047,.081],[0,.12]]
    : [[0,-.141],[.039,-.052],[.084,.009],[.068,.063],[0,.135]]
  const contour = [...edge,...edge.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
  function shell(material, levels, rim=false) {
    part.grid(material,contour.length-1,levels.length-1,(u,v,i,j)=>{
      const [k,z] = levels[j]
      const [x,y] = contour[i]
      const uv = rim ? [u*4,v] : [x*k*2.8+.5,y*k*11+.5]
      return [...at(x*k,y*k,z),...uv]
    })
  }
  shell(m.recess,[[1,.038],[1,.09],[.974,.1]],true)
  shell(m.rune,[[1.004,.046],[1.004,.083]],true)
  shell(m.gold,[[.974,.1],[.961,.11],[.84,.116],[.81,.11]])
  shell(m.recess,[[.81,.11],[.802,.106],[0,.106]])
  shell(m.rune,[[.786,.108],[.72,.115],[0,.117]])
  shell(m.accent,[[.972,.104],[.965,.115],[.945,.117],[.92,.113]])
  shell(m.accent,[[.815,.11],[.809,.118],[.793,.118],[.779,.109]])
  if (!cardinal) return
  // Cast scrolls emerge from the left and right shoulders.
  for (const sx of [-1,1]) {
    for (const sy of [-1,1]) {
      const line = t => {
        const f= t*PI*2.13, r=.043*(1-.91*t)
        return [sx*(.09+cos(f)*r),.016+sy*(.018+sin(f)*r*.36)]
      }
      part.grid(m.accent,5,19,(u,v) => {
        const [x,y]=line(v), [x1,y1]=line(v+.001)
        const a=Math.atan2(y1-y,x1-x)
        const r=.004*(1-.63*v)
        return [...at(x+r*sin(a)*cos(u*tau),y-r*cos(a)*cos(u*tau),.117+r*sin(u*tau)),u,v]
      })
    }
  }
}

function socket(part,m,at,w,h,z) {
  const levels=[[1.4,-.044],[1.35,-.026],[1.29,-.011],[1.22,-.009],[1.15,.001],[1.09,.005],[1,.002],[.94,-.006]]
  part.grid(m.accent,20,levels.length-1,(u,v,i,j)=>{
    const [s,d]=levels[j]
    return [...at(s*w*cos(u*tau),s*h*sin(u*tau),z+d),u*2,v]
  })
}

// The outer arc blocks have their own back faces and end caps. A thin shadow gap
// separates the bronze moulding from the engraved inlay.
function floatingBlocks(part, m) {
  for (let k=0; k<8; k++) {
    const centre = k*PI/4, a=centre-.232, b=centre+.232
    const strip=(material, profile, count=2)=>arc(part,material,profile,count,a,b,29)
    const profile=[[1.333,-.033],[1.333,.043],[1.342,.054],[1.41,.054],[1.417,.044],[1.417,-.033],[1.405,-.044],[1.343,-.044],[1.333,-.033]]
    strip(m.lip,profile)
    strip(m.gold,[[1.341,.054],[1.345,.059],[1.348,.06],[1.351,.055]])
    strip(m.rune,[[1.351,.055],[1.398,.055]],3)
    strip(m.gold,[[1.398,.055],[1.4,.06],[1.404,.06],[1.408,.054]])
    strip(m.gold,[[1.332,.043],[1.33,.039],[1.33,-.032],[1.333,-.033]])
    strip(m.rune,[[1.329,-.023],[1.329,.029]],3)
    strip(m.accent,[[1.417,.031],[1.423,.028],[1.423,.018],[1.416,.009]])
    for (const end of [a,b]) {
      const p=polar(end)
      part.grid(m.gold,profile.length-1,1,(u,v,i)=>{
        const [r,z]=profile[i]
        return [...p(0,r*v+1.375*(1-v),z*v),u,v]
      })
    }
  }
}

function satellite(part,m,a,centre,w,h,tilt) {
  // A hollow annulus seen obliquely, with rolled edges and a running fret.
  const at=polar(a,centre)
  function local(x,y,z) {
    return at(x,y*sin(tilt)+z*cos(tilt),y*cos(tilt)-z*sin(tilt))
  }
  const roll=(mat,p)=>arc(part,mat,p,4,0,tau,34,local)
  roll(m.gold,[[w*.85,-h],[w*.85,h],[w*.93,h],[w,h*.76],[w,-h*.76],[w*.93,-h],[w*.85,-h]])
  roll(m.rune,[[w*1.01,h*.64],[w*1.01,-h*.64]])
  roll(m.accent,[[w*.96,h],[w*1.02,h*.93],[w*1.02,h*.71]])
  roll(m.accent,[[w*.96,-h],[w*1.02,-h*.93],[w*1.02,-h*.71]])
}

function crystalMaterial(opal, warm) {
  return new T.ShaderMaterial({
    name:warm?'Heliodor':'Moonstone',
    uniforms:{ opal:{value:opal}, warm:{value:warm?1:0} },
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 eye;
      varying vec2 st;
      void main(){
        st=uv;
        vec4 view=modelViewMatrix*vec4(position,1.);
        eye=-view.xyz;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform sampler2D opal;
      uniform float warm;
      varying vec3 eye;
      varying vec2 st;
      void main(){
        vec3 v=normalize(eye);
        vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
        vec3 r=reflect(-v,n);
        float f=pow(1.-max(0.,dot(v,n)),2.);
        vec3 grain=texture2D(opal,st*vec2(.058,.53)+r.xy*.127+v.xy*.25).rgb;
        vec3 base=mix(vec3(.15,.28,.78),vec3(1.06,.46,.073),warm);
        vec3 point=mix(vec3(.76,1.35,2.1),vec3(2.1,1.6,.65),warm);
        float spark=pow(max(0.,dot(r,normalize(vec3(.29,.62,.74)))),18.);
        float edge=1.-smoothstep(.0,.048,min(fract(st.x),1.-fract(st.x)));
        float shine=max(.04,.38+.67*r.y+.41*r.x+1.02*grain.g);
        vec3 col=base*(shine*.65+grain.r)+grain*.29+point*(.55*f+.16*edge+1.32*spark);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

function gems(part,m,at,w,h,z,warm,spire=false) {
  const sides=spire?6:10
  const levels=spire
    ? [[0,-1],[.86,-.32],[1,.15],[0,1]]
    : [[1,0],[.88,.43],[.49,.86],[0,.94]]
  part.grid(warm?m.amber:m.blue,sides,levels.length-1,(u,v,i,j)=>{
    const [s,t]=levels[j], a=u*tau+(j%2)*.24
    const p=spire ? at(cos(a)*w*s,h*t,z+sin(a)*s*w) : at(cos(a)*w*s,sin(a)*h*s,z+w*t)
    return [...p,i,v]
  })
  const glowRadius = spire ? h*1.62 : w*2.5
  part.grid(warm?m.sun:m.moon,1,1,(u,v)=>[
    ...at((u-.5)*glowRadius*2,(v-.5)*glowRadius*2,z+w+.003),u,v
  ])
}

function radiance(color) {
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d'), shade=ctx.createRadialGradient(64,64,0,64,64,64)
  const stops=[[0,.61],[.18,.24],[.42,.11],[.74,.023],[1,0]]
  stops.forEach(([at,alpha])=>{
    shade.addColorStop(at,'rgba(255,255,255,'+alpha+')')
  })
  ctx.fillStyle=shade
  ctx.fillRect(0,0,128,128)
  return new T.MeshBasicMaterial({
    name:'Crystal glow',color,map:new T.CanvasTexture(c),side:T.DoubleSide,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  })
}

/** A one-unit clear aperture in XY. Scale the returned group uniformly.
 * Crown, Outer and Satellites can turn independently around their local Z axes. */
export async function loadPortal() {
  const root = new T.Group()
  root.name='Celestial Divide'
  const crown=assembly(root,'Crown')
  const outer=assembly(root,'Outer')
  const satellites=assembly(root,'Satellites')
  const m=await surfaces()
  m.blue=crystalMaterial(m.opal,false)
  m.amber=crystalMaterial(m.opal,true)
  m.sun=radiance(0xffba42)
  m.moon=radiance(0x80caff)
  frame(crown,m)
  floatingBlocks(outer,m)
  for(let i=0; i<8; i++) {
    const a=i*PI/4, cardinal=i%2===0
    crownPlate(crown,m,polar(a,1.154),cardinal)
    const at=polar(a,1.167)
    const w=cardinal ? .054 : .043
    socket(crown,m,at,w,.060,.139)
    gems(crown,m,at,w,.060,.139,i===2||i===6)
    gems(crown,m,polar(a,1.064),.014,.029,.117,false)
    const mid=a+PI/8
    satellite(satellites,m,mid,1.37,.087,.024,-.095)
    for (const side of [-1,1]) satellite(satellites,m,mid+.107*side,1.37,.041,.014,-.095)
    gems(outer,m,polar(a,1.362),.044,.088,.098,i%4===2,true)
    // Small spine and finial collar on the outer edge.
    satellite(outer,m,a,1.413,.061,.013,.045)
    satellite(outer,m,a,1.431,.045,.009,.04)
  }
  crown.finish()
  outer.finish()
  satellites.finish()
  return root
}
