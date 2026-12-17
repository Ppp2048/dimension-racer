import * as T from 'three'
import { TUNNELS } from './course.js'

const spring = 2.15
const radius = 5.6
const sides = [-1,1]
const last = TUNNELS.at(-1)
const station = n => n.toFixed(2)

// The soffit, fittings and ground share an eight metre light grid. Only the
// last tunnel loses power. The irradiance ramps across the ends of each lamp
// bank instead of following the car, which keeps the exit visible on approach.
export const tunnelLighting = `
  uniform float clock;
  float enclosed(float s) {
    return ${TUNNELS.map(({start,end})=>
      `smoothstep(${station(start-2)},${station(start+11)},s)` +
      (end===last.end ? '' :
        `*(1.-smoothstep(${station(end-13)},${station(end+1)},s))`)
    ).join(' + ')};
  }
  float lightGrid(float s) {
    return s - (s<${station(TUNNELS[1].start)} ? ${station(TUNNELS[0].start)}
      : s<${station(last.start)} ? ${station(TUNNELS[1].start)} : ${station(last.start)});
  }
  float feed(float s) {
    if (s < ${station(last.start+175)}) return 1.;
    if (s >= ${station(last.end-65)}) return 0.;
    float slot = floor(lightGrid(s)/8.);
    float low = sin(slot*4.17+clock*6.5);
    float pulse = .5+.5*sin(clock*13.+slot*17.+low);
    return mod(slot,3.) < .5 ? 0. : (.14+.69*pulse)*(1.-smoothstep(0.,60.,s-${station(last.start+175)}));
  }
  vec3 tunnelIrradiance(vec3 p) {
    float q = mod(lightGrid(p.z),8.)-4.;
    float dx = abs(p.x)-2.76;
    float dy = 6.81-p.y;
    float lobe = max(0.,abs(q)-1.4);
    float lamp = feed(p.z-q);
    float spill = mix(lamp,feed(p.z-q+sign(q)*8.),.5*smoothstep(1.,4.,abs(q)));
    spill *= 1.-smoothstep(${station(last.end-69)},${station(last.end-65)},p.z);
    float beam = 1./(1.+.12*dx*dx+.072*dy*dy+.52*lobe*lobe);
    return (.107 + 1.57*beam)*spill*vec3(1.,.73,.47);
  }
`

// The skylight and sunlight are blocked by the vault. Dynamic headlights,
// brake lights and other local sources still shade the road and the walls.
export function blockDaylight(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <lights_fragment_begin>',
    T.ShaderChunk.lights_fragment_begin.replace(
      'getDirectionalLightInfo( directionalLight, directLight );',
      'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= 1.-closed;'
    )
  ).replace('#include <lights_fragment_end>',`
    #include <lights_fragment_end>
    reflectedLight.indirectDiffuse *= 1.-.972*closed;
    reflectedLight.indirectSpecular *= 1.-.996*closed;
  `)
}

function lining(maps, clock) {
  const mat = new T.MeshStandardMaterial({
    map:maps.vault, normalMap:maps['vault-n'], roughness:.78,envMapIntensity:.47
  })
  mat.onBeforeCompile = shader => {
    shader.uniforms.clock = clock
    shader.uniforms.weather = {value:maps.weather}
    shader.vertexShader = `attribute vec3 course; varying vec3 track;\n` +
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        track = course;
      `)
    shader.fragmentShader = tunnelLighting + `
      varying vec3 track;
      uniform sampler2D weather;
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float s = track.z, h = track.y;
      float closed = enclosed(s);
      float joint = 1.-smoothstep(.009,.034,abs(mod(s,8.)-.24));
      float rings = 1.-smoothstep(.003,.014,abs(fract(vMapUv.y*2.)-.5));
      float enamel = 1.-smoothstep(2.4,2.43,h);
      float skirt = 1.-smoothstep(.38,.42,h);
      float ochre = 1.-smoothstep(.067,.08,abs(h-1.99));
      vec3 marks = texture2D(weather,vec2(s/6.,vMapUv.y*.13)).rgb;
      float grime = .59*marks.r + .44*marks.g;
      float dark = .5+.4*(1.-smoothstep(3.2,6.4,h));
      diffuseColor.rgb *= dark*(1.-.43*marks.r);
      diffuseColor.rgb += vec3(.085,.094,.094)*enamel;
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.51,.186,.024),ochre*.81);
      diffuseColor.rgb *= (1.-joint*.59)*(1.-rings*.27)*(1.-.62*skirt);
      diffuseColor.rgb *= .74+.54*grime;
    `).replace('#include <opaque_fragment>',`
      vec3 pool = tunnelIrradiance(track);
      outgoingLight += diffuseColor.rgb*pool;
      #include <opaque_fragment>
    `)
    blockDaylight(shader)
  }
  return mat
}

function strips(clock) {
  const mat = new T.MeshBasicMaterial({side:T.DoubleSide})
  mat.onBeforeCompile = shader => {
    shader.uniforms.clock = clock
    shader.vertexShader = 'attribute vec3 course; varying vec3 track;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n track=course;')
    shader.fragmentShader = tunnelLighting + 'varying vec3 track;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float along = abs(mod(lightGrid(track.z),8.)-4.);
        float lamp = 1.-smoothstep(1.47,1.52,along);
        float center = abs(abs(track.x)-2.76);
        vec3 shell = vec3(.013,.016,.019);
        float tube = (1.-smoothstep(.098,.108,center));
        float outputPower = lamp*tube*feed(track.z);
        outgoingLight = shell + outputPower*vec3(8.8,5.73,2.97);
        #include <opaque_fragment>
      `)
  }
  return mat
}

function profile() {
  const points = [[radius,-.1],[radius,spring]]
  for (let i=1; i<=40; i++) {
    const t = i*Math.PI/40
    points.push([radius*Math.cos(t),spring+radius*Math.sin(t)])
  }
  points.push([-radius,-.1])
  return points
}

function laneSignal() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const c = canvas.getContext('2d')
  c.fillStyle='#141718'
  c.fillRect(0,0,128,128)
  for (let y=13; y<=115; y+=6) {
    for (let x=-51; x<=51; x+=6) {
      const on = (Math.abs(x)<9 && y<92 && y>20) ||
        (Math.abs(Math.abs(x)+y-99)<10 && Math.abs(x)<40)
      c.fillStyle = on ? '#2cf186' : '#232627'
      c.beginPath()
      c.arc(64+x,y,2.53,0,Math.PI*2)
      c.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({map,color:new T.Color(1.7,2.85,2.16)})
}

// The outer masonry, radial stone courses and coping are actual relief.
// Planar mapping keeps an uninterrupted bond across the tunnel entrance.
function extrude(shape, depth, bevel, scale) {
  const geo = new T.ExtrudeGeometry(shape,{
    depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,
    bevelSegments:1,curveSegments:28
  })
  geo.translate(0,0,-depth)
  const {uv,position,normal} = geo.attributes
  for (let i=0; i<uv.count; i++) {
    const u = Math.abs(normal.getX(i))>.74 ? position.getZ(i) : position.getX(i)
    const v = Math.abs(normal.getY(i))>.74 ? position.getZ(i) : position.getY(i)
    uv.setXY(i,u/scale,v/scale)
  }
  return geo
}

function portalKit({kit}, maps) {
  const outer = new T.Shape()
  outer.moveTo(9.8,-2)
  outer.lineTo(9.8,9.25)
  outer.lineTo(-9.8,9.25)
  outer.lineTo(-9.8,-2)
  outer.lineTo(-radius,-2)
  outer.lineTo(-radius,spring)
  outer.absarc(0,spring,radius,Math.PI,0,true)
  outer.lineTo(radius,-2)
  outer.closePath()
  const body = extrude(outer,1.4,0,3.42)
  const stone = new T.MeshStandardMaterial({
    map:maps.wall,normalMap:maps['wall-n'],normalScale:new T.Vector2(.88,.88),
    roughness:.75,envMapIntensity:.54
  })
  const cut = new T.MeshStandardMaterial({
    map:maps.vault,normalMap:maps['vault-n'],vertexColors:true,roughness:.65
  })
  const arch = kit(({put,box}) => {
    for (let i=0; i<31; i++) {
      const a = i*Math.PI/31+.005, b = (i+1)*Math.PI/31-.005
      const keystone = i===15
      const r = radius-.02, R = radius+(keystone?.75:.58)
      const wedge = new T.Shape()
      wedge.moveTo(r*Math.cos(a),spring+r*Math.sin(a))
      wedge.absarc(0,spring,r,a,b)
      wedge.lineTo(R*Math.cos(b),spring+R*Math.sin(b))
      wedge.absarc(0,spring,R,b,a,true)
      wedge.closePath()
      put(extrude(wedge,.35,.018,2.97),0,0,keystone?.294:.227,
        new T.Color().setScalar(.92+.24*Math.sin(i*33.723)))
    }
    for (const sign of sides) {
      for (let k=0; k<4; k++) {
        box(sign*5.88,.247+k*.54,.092,.612,.523,.302,k%2 ? 0xf4efe6 : 0xeae5dc)
      }
      box(sign*5.91,2.10,.11,.81,.19,.43,0xdcd8c9)
      box(sign*5.91,2.21,.16,.87,.07,.45,0xc1b8a9)
      box(sign*8.84,3.92,.073,.91,10.21,.45,0xd8d6cc)
    }
    box(0,8.949,-.52,19.75,.204,1.93,0xc4c1b5)
    box(0,9.149,-.58,19.98,.207,2.17,0xe9e7df)
  })
  const hardware = kit(({box,put}) => {
    for (const sign of sides) {
      box(sign*2.18,5.904,-.48,.802,.79,.202,0x202326)
      box(sign*2.18,6.723,-.48,.047,1.02,.054,0x3f4444)
      box(sign*2.18,6.30,-.48,.857,.042,.312,0x44454a)
      box(sign*5.86,1.014,.265,.422,1.652,.088,0x232223)
      for (let i=0;i<5;i++) {
        const stripe = new T.BoxGeometry(.421,.148,.028)
        const points = stripe.attributes.position
        for (let j=0; j<points.count; j++) {
          points.setY(j,points.getY(j)+points.getX(j)*sign*.57)
        }
        const tint = i%2===0?0xf5ba34:0xedab1e
        const colored = new T.Color(tint)
        stripe.computeVertexNormals()
        // One small trapezoid per hazard marking keeps the stripes visible
        // on the grazing edge of the shoulder.
        put(stripe,sign*5.86,.39+.316*i,.317,colored)
      }
    }
  })
  const signal = laneSignal()
  const marker = new T.PlaneGeometry(.728,.721)
  const metal = new T.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.48})
  return (group,entering) => {
    function mount(geo,material,x=0,y=0,z=0) {
      const part = new T.Mesh(geo,material)
      part.position.set(x,y,z)
      part.castShadow = part.receiveShadow = true
      group.add(part)
    }
    mount(body,stone)
    mount(arch,cut)
    mount(hardware,metal)
    if (entering) for (const sign of sides) mount(marker,signal,sign*2.18,5.905,-.374)
  }
}

export function buildTunnels(tools,maps,clock) {
  const portal=portalKit(tools,maps), wall=lining(maps,clock), lights=strips(clock)
  const coping=new T.MeshStandardMaterial({map:maps.vault,roughness:.82,color:0x999595})
  for(const {start,end} of TUNNELS){
    portal(tools.cluster(start),true)
    if(end!==last.end)portal(tools.cluster(end,0,Math.PI),false)
    tools.strip(start,end,profile(),wall,{scale:4})
    for(const side of sides){
      const x=side*2.76
      tools.strip(start,end,[[x-.15,6.81],[x+.15,6.81]],lights)
      const ledge=[[4.85,0],[4.85,.19],[4.93,.24],[5.61,.24]]
      tools.strip(start,end,side===1?ledge:ledge.map(([x,y])=>[-x,y]).reverse(),coping,{scale:2})
    }
  }
}
