// Static local-space sections. Survey the decoded vertices once per world.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {current} from '../03-glitched-reality/src/threads.js'

function part(name,g){
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({name}))
  mesh.name=name
  return mesh
}
export function streamKit(){
  return part('Current',current())
}
// Normalized longitudinal UVs keep the same shader phase on both sides.
// The lane bed shares the survey with the arch. No extra colliders.
function sleeve(kit,electric){
  const start=electric?-56:-168,length=electric?224:336
  const g=new T.PlaneGeometry(1,1,48,length/2)
  const deck=new T.PlaneGeometry(1,1,10,length/2)
  for(const mesh of [g,deck]){
    const {position,uv}=mesh.attributes
    for(let i=0;i<position.count;i++){
      const u=uv.getX(i),s=start+length*uv.getY(i)
      const r=electric?7.42:5.13+1.3*T.MathUtils.smoothstep(s,-45,48)
      const a=Math.PI*T.MathUtils.clamp((u-.125)/.75,0,1)
      const skirt=Math.max(0,.125-Math.min(u,1-u))*25
      const flare=T.MathUtils.smoothstep(s,64,166)
      if(mesh===g)position.setXYZ(i,(r+flare*1.4)*Math.cos(a),2.56+(5.54+flare*3)*Math.sin(a)-skirt,-s)
      else position.setXYZ(i,(r+.1)*(2*u-1),.044,-s)
    }
  }
  kit.add(part(electric?'IonBore':'Silk',g),part('Deck',deck))
  // The first two celestial meridians are present in both surveys. Their
  // arches and little illuminated brackets give the opening real parallax.
  if(!electric){
    const bays=[]
    function accent(g,tint){
      const c=new T.Color(tint),rgb=[]
      for(let i=0;i<g.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      bays.push(g.index?g.toNonIndexed():g)
    }
    for(const z of [27,58]){
      for(const [y,r,thick,colour] of [[2.32,5.48,.13,0x525b89],[2.32,5.32,.043,0xfcd288],[2.32,5.23,.023,0xd4edff]]){
        accent(new T.TorusGeometry(r,thick,6,42,Math.PI).translate(0,y,-z),colour)
      }
      for(let j=0;j<17;j++){
        const a=Math.PI*j/16
        accent(new T.BoxGeometry(j%4===0?.44:.2,.082,.32).translate(5.34,0,0).rotateZ(a).translate(0,2.32,-z),0xffdead)
      }
      for(const side of [-1,1]){
        const x=side*5.49
        accent(new T.CylinderGeometry(.17,.27,2.46,10).translate(x,1.13,-z),0xbacbec)
        for(const y of [.18,1.95,2.29])accent(new T.CylinderGeometry(.34,.36,.16,10).translate(x,y,-z),0xe4bb78)
        accent(new T.OctahedronGeometry(.44).scale(.54,1.4,.54).translate(x,2.91,-z),0xe0f6ff)
      }
    }
    kit.add(part('Meridians',mergeGeometries(bays)))
  }
  // Only the far, undriven end of the outgoing mesh needs a light baffle.
  kit.add(part('Horizon',new T.PlaneGeometry(22,18).translate(0,6.3,0)))
}
export function silkKit(){
  const kit=new T.Group()
  sleeve(kit,false)
  return kit
}
export function arcKit(){
  const group=new T.Group(),frame=[],gold=[],conductor=[]
  // Split bronze vanes and stacked porcelain insulators on each collector.
  for(let i=0;i<18;i++){
    const a=i*Math.PI/18
    frame.push(new T.TorusGeometry(7.8,.37,8,6,.157).rotateZ(a))
    gold.push(new T.TorusGeometry(7.8,.076,6,6,.154).rotateZ(a).translate(0,0,.37))
    conductor.push(new T.TorusGeometry(7.19,.066,6,6,.157).rotateZ(a))
    if(i%3===0)gold.push(new T.BoxGeometry(1.1,.23,1.21).translate(7.86,0,0).rotateZ(a))
  }
  for(const side of [-1,1]){
    const x=side*7.78
    for(let i=0;i<6;i++){
      frame.push(new T.BoxGeometry(2.5-.18*i,.48,3.8-.33*i).translate(x,-2.14+i*.51,0))
      conductor.push(new T.BoxGeometry(2.44-.18*i,.072,3.77-.33*i).translate(x,-1.92+i*.51,0))
    }
    for(let i=0;i<8;i++){
      gold.push(new T.CylinderGeometry(.43,.64,.28,12).translate(x+side*1.37,-.67+i*.48,0))
      conductor.push(new T.CylinderGeometry(.34,.34,.21,12).translate(x+side*1.37,-.44+i*.48,0))
    }
    gold.push(new T.SphereGeometry(.64,16,10).translate(x+side*1.37,3.12,0))
  }
  sleeve(group,true)
  group.add(part('Graphite',mergeGeometries(frame)),part('Bronze',mergeGeometries(gold)),
    part('Plates',mergeGeometries(conductor)),part('Discharge',new T.PlaneGeometry(26,17).translate(0,4,0)))
  return group
}

// One repeated ten metre bay, aligned with the tyre contact surface at y=0.
export function masonryKit(){
  const parts=[]
  function stone(x,y,z,w,h,d,tint,angle=0){
    const g=new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z)
    colourise(g,tint)
  }
  function colourise(g,tint){
    const c=new T.Color(tint),rgb=[]
    for(let i=0;i<g.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    parts.push(g)
  }
  for(const side of [-1,1]){
    stone(side*6.75,2.1,-5,1.7,6,10,0x906044)
    stone(side*5.94,.21,-5,.87,.56,10,0x685749)
    stone(side*5.87,.51,-5,.83,.086,10,0xe1ad61)
    stone(side*5.93,1.73,-.55,.83,3.6,1.06,0xa07754)
    for(const h of [.74,2.97,3.25])stone(side*5.87,h,-.55,1,.16,1.31,0xbb945e)
    stone(side*5.49,1.84,-.55,.18,1.73,.45,0x433737)
    stone(side*5.38,1.84,-.55,.08,1.4,.15,0xffed96)
    // Alternating bronze archivolts, inlaid panels and split light cages.
    for(const h of [1.03,2.65,3.66]){
      stone(side*5.852,h,-5.55,.13,.13,8.74,0xd3a262)
      stone(side*5.826,h-.10,-5.55,.14,.042,8.74,0x463d34)
    }
    for(const z of [-1.45,-5.55,-9.61]){
      stone(side*5.8,1.85,z,.23,1.51,.17,0x473934)
      stone(side*5.67,1.85,z,.06,1.54,.068,0xeab564)
    }
    for(const y of [1.05,1.31,2.36,2.62])stone(side*5.37,y,-.55,.12,.045,.32,0xce925c)
    stone(side*4.98,.047,-5,.14,.016,10,0xd7b06c)
  }
  for(let i=0;i<24;i++){
    const a=(i+.5)*Math.PI/24,x=Math.cos(a),y=Math.sin(a)
    stone(6.38*x,3.15+6.38*y,-5,1,1.01,10,0x795649,a)
    stone(5.9*x,3.15+5.9*y,-.54,.8,.78,1.08,i%2?0xaa835d:0xc6986b,a)
    if(i%3===1)stone(5.84*x,3.15+5.84*y,-5.54,.11,.16,8.9,0xc18c48,a)
    stone(5.58*x,3.15+5.58*y,-.062,.17,.75,.086,0x433930,a)
    stone(5.57*x,3.15+5.57*y,-.54,.18,.755,.14,0xd5a55b,a)
  }
  for(let i=0;i<10;i++)for(let j=0;j<6;j++)stone((j-2.5)*1.9,-.112,-i-.5,1.9,.3,1,0x967966)
  const kit=new T.Group()
  kit.add(part('Vault',mergeGeometries(parts)))
  parts.length=0
  // Folded retaining walls carry the road into the hillside. A shallow
  // dressed face covers the vault ends without reducing the opening.
  for(let side of [-1,1]){
    for(let j=0;j<10;j++){
      const h=13.2-j*.97+.48*Math.sin(j*4+side)
      const x=side*(9.05+j*3.85)
      stone(x,h*.5-1,-10-j*.37,3.89,h+2,18,0xaa7b55)
      stone(x,h-.16,-10-j*.37,4.04,.39,18.34,0xe8bf84)
      for(let k=0;k<h-1;k+=1.65)stone(x,k,-.94-j*.37,3.81,1.59,.42,0xb38961)
    }
    for(let i=0;i<6;i++){
      const x=side*(8.74+.39*i),h=8.6-i*1.22
      stone(x,h*.5-1,.64+i*2.49,3.1,h+2,2.58,0x926849)
      stone(x,h,.64+i*2.49,3.37,.26,2.7,0xd9af76)
      stone(x,h-.31,.64+i*2.49,3.26,.12,2.67,0x674735)
    }
  }
  stone(0,11.54,-7,15.37,3.08,15,0xba8a61)
  for(const y of [10.31,12.55,13.19])stone(0,y,-7,16.16,.3,15.64,0xe1b782)
  for(let i=0;i<36;i++){
    const a=(i+.5)*Math.PI/36
    const r=6.82
    stone(r*Math.cos(a),3.14+r*Math.sin(a),.31,2.38,.66,.78,i%2?0x9d734d:0xbd9169,a)
  }
  // Layered cardstock campaniles. Keep the opening and collision envelope
  // of the previous retaining wall. All trim is outside the driving ribbon.
  const ink=0x493126,umber=0x704229,stock=0xca925a,gilt=0xf1c580,pulp=0xe7b476
  function dial(x,y,z,r){
    const round=(rad,depth,colour,front)=>{
      const g=new T.CylinderGeometry(rad,rad,depth,56).rotateX(Math.PI/2).translate(x,y,z+front)
      colourise(g,colour)
    }
    round(r*1.11,.42,ink,0)
    round(r*1.071,.4,gilt,.13)
    round(r*.983,.33,umber,.24)
    round(r*.943,.22,0xf4d698,.34)
    round(r*.676,.1,ink,.415)
    round(r*.65,.09,pulp,.43)
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30
      const d=i%5===0?.79:.88
      stone(x+Math.sin(a)*r*d,y+Math.cos(a)*r*d,z+.467,
        r*(i%5===0?.048:.018),r*(i%5===0?.228:.067),.034,ink,-a)
    }
    for(const [a,h] of [[-1.07,.61],[.91,.78]]){
      stone(x+Math.sin(a)*r*h*.4,y+Math.cos(a)*r*h*.4,z+.514,.064*r,h*r,.061,ink,-a)
    }
    round(r*.113,.15,ink,.54);round(r*.062,.13,gilt,.59)
  }
  stone(0,16.55,-3.7,10.64,7.72,8.3,umber)
  stone(0,16.72,.53,9.54,7.41,.32,stock)
  for(const side of [-1,1]){
    for(let tier=0;tier<3;tier++)stone(side*(5.6+tier*.83),15.3-tier*.43,-2,1.01,5.4-tier,5.44,pulp)
    for(const row of [0,1]){
      const x=side*(9.67+row*9.72),h=row?12.7:19.8,w=row?4.96:5.8
      const z=row?-1.39:1.92
      stone(x,h*.5-.2,z-3.18,w,h+.4,6.43,0x926143)
      stone(x,h*.5,z+.06,w*.82,h,.26,stock)
      for(const j of [-1,1]){
        stone(x+j*.39*w,h*.5,z+.25,.31,h,.75,gilt)
        stone(x+j*.334*w,h*.5,z+.29,.14,h,.28,umber)
      }
      for(let i=-1;i<2;i++){
        const a=x+i*w*.206
        stone(a,h*.69,z+.24,w*.152,h*.268,.18,ink)
        stone(a,h*.682,z+.36,w*.11,h*.236,.16,umber)
        for(let j=0;j<4;j++)stone(a,h*(.793-.062*j),z+.46,w*.122,.116,.09,pulp)
        for(const j of [-1,1])stone(a+j*w*.043,h*.838,z+.253,w*.118,w*.118,.21,ink,Math.PI/4)
      }
      for(const level of [.11,.51,.89,.96,1]){
        stone(x,h*level,z-2.7,w+.5,.29,7.08,gilt)
        stone(x,h*level-.245,z-2.7,w+.21,.21,6.99,ink)
      }
      for(let i=0;i<5;i++)stone(x,h+.39+i*.59,z-2.67,w*(1-.15*i),.66,w*(1-.15*i),i%2?umber:stock)
      stone(x,h+4,z-2.67,.22,3.4,.22,ink)
      stone(x,h+5.19,z-2.67,.66,.66,.63,gilt,.785)
    }
    for(let j=0;j<3;j++)stone(side*(3.93+.37*j),16.46,.67,.21,7.06,.39,gilt)
    for(let k=0;k<6;k++){
      const x=side*(7.71+.62*k),z=1.61+k*2.52,h=7.46-k*.89
      stone(x,h*.5,z,1.06,h,1.01,umber)
      stone(x,h*.5,z+.53,.42,h,.16,stock)
      stone(x,h,z,1.55,.36,1.52,gilt)
    }
  }
  for(let i=0;i<6;i++)stone(0,20.4+i*.44,-3.55,11.92-i*1.45,.45,9.4-i*.92,i%2?stock:pulp)
  dial(0,16.56,1.1,3.17)
  // The vellum archivolt carries a brass escapement and a terraced crown.
  // All cutwork projects toward the approach, clear of the racing corridor.
  const rim=(x,y,z,r,t,c)=>{
    colourise(new T.TorusGeometry(r,t,6,64).translate(x,y,z),c)
  }
  for(const [radius,wire] of [[3.58,.104],[3.91,.055],[4.22,.094]])
    rim(0,16.56,1.38,radius,wire,gilt)
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24
    stone(3.92*Math.cos(a),16.56+3.92*Math.sin(a),1.28,.56,i%4?.086:.24,.27,i%4?pulp:gilt,a)
  }
  for(let i=0;i<29;i++){
    const a=(i+.5)*Math.PI/29
    stone(7.38*Math.cos(a),3.14+7.38*Math.sin(a),.93,1.07,.72,.63,ink,a)
    stone(7.42*Math.cos(a),3.14+7.42*Math.sin(a),1.24,.89,.57,.12,i%2?pulp:stock,a)
    stone(7.52*Math.cos(a),3.14+7.52*Math.sin(a),1.36,.38,.38,.22,gilt,a+.7854)
  }
  for(const side of [-1,1]){
    const x=9.67*side
    for(const dx of [-1.73,1.73]){
      const u=x+dx
      for(let i=0;i<6;i++)stone(u-.26+i*.105,6.08,2.57,.082,8.58,.42,i%2?stock:pulp)
      for(const y of [1.86,2.58,10.14,10.44,18.08])stone(u,y,2.58,.95,.21,.85,gilt)
    }
    dial(x,6.57,2.46,1.25)
    for(const level of [0,1,2]){
      const h=23.2+level*1.16
      stone(x,h,-.73,2.05-.47*level,1.24,2.05-.47*level,umber)
      stone(x,h+.56,-.73,2.22-.47*level,.21,2.22-.47*level,gilt)
    }
    const spire=new T.ConeGeometry(.81,5.46,8).translate(x,28.84,-.73)
    colourise(spire,gilt)
    for(let j=0;j<3;j++){
      const cx=side*(13.68+j*1.51)
      stone(cx,7.75,.29,1.44,7.67,1.35,umber)
      for(let k=0;k<4;k++)stone(cx,6.36+k*1.17,1.04,1.21,.89,.28,ink)
      for(const dx of [-.65,.65])stone(cx+dx,7.8,1.19,.15,7.55,.28,gilt)
    }
  }
  for(let j=0;j<7;j++){
    const w=6.82-j*.84
    stone(0,23.01+j*.57,-3.19,w,.63,w,j%2?umber:pulp)
    stone(0,23.24+j*.57,-3.19,w+.2,.084,w+.2,gilt)
  }
  stone(0,28.76,-3.19,.21,4.24,.21,ink)
  stone(0,30.97,-3.19,1.06,1.06,.69,gilt,.7854)
  kit.add(part('Daylight',new T.PlaneGeometry(13.2,11,12,1).translate(0,4.8,-93)))
  // Single reusable stepped lantern pier for the approach.
  kit.add(part('Cutting',mergeGeometries(parts)))
  parts.length=0
  for(const side of [-1,1]){
    const x=side*7.01
    stone(x,2.31,0,1.61,5.5,1.49,umber)
    for(const j of [-1,1])stone(x+j*.57,2.46,.8,.14,4.84,.14,pulp)
    stone(x,2.75,.75,.68,3.65,.21,ink)
    for(const h of [3,3.55,4.1])stone(x,h,.897,.36,.36,.16,gilt,.79)
    for(const h of [.14,.45,4.96,5.29])stone(x,h,0,2.05,.2,1.84,pulp)
    stone(x,5.94,0,1.02,1.13,1.02,0xffef9a)
    for(const j of [-1,1])for(const k of [-1,1])stone(x+j*.48,5.94,k*.48,.114,1.24,.114,ink)
    for(let i=0;i<4;i++)stone(x,6.59+i*.19,0,1.69-.37*i,.2,1.69-.37*i,i%2?gilt:umber)
  }
  kit.add(part('Lanterns',mergeGeometries(parts)))
  return kit
}
