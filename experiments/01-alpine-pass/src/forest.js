// The lower lake road. Each species is grown once and shared by all its stands.
// Dense geometry is kept beside the camera. The same planting coordinates
// provide silhouettes for the mountainside further along the road.
import * as T from 'three'
import { asset } from './assets.js'
import { APPROACH, TUNNELS, frame } from './course.js'

const {sin,cos,PI,pow,sqrt,min,max,abs} = Math
const TAU=2*PI
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=vec(0,1,0)
const out=(angle)=>vec(cos(angle),0,sin(angle))
const drag=(a,b)=>a.clone().sub(b).normalize()
const scaled=(c,k)=>c.map(x=>x*k)
const lerp=(a,b,t)=>a.clone().lerp(b,t)
const offset=(p,axis,d)=>p.clone().addScaledVector(axis,d)
const randomFrom=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

// Atlas u/v ranges. The twig junction and the foot of the trunk are the pivots.
const branchBox=[
  [.002,.558,.497,.914,.711],
  [.504,.505,.996,.996,.698]
]
const crowns=[
  [.008,.234, .49], [.238,.486,.479], [.499,.746,.275], [.76,.997,.49]
]
const names=['Spruce','Silver fir','Scots pine','Silver birch']

class MeshData {
  positions=[]
  normals=[]
  texels=[]
  colors=[]
  flex=[]
  triangles=[]

  point(p,n,u,v,c,wind=0) {
    this.positions.push(p.x,p.y,p.z)
    this.normals.push(n.x,n.y,n.z)
    this.texels.push(u,v)
    this.colors.push(...c)
    this.flex.push(wind)
    return this.flex.length-1
  }

  quad(a,b,c,d) {
    this.triangles.push(a,b,c,a,c,d)
  }

  finish() {
    const g=new T.BufferGeometry()
    for(const [name,data,dim] of [
      ['position',this.positions,3],['normal',this.normals,3],['uv',this.texels,2],
      ['color',this.colors,3],['flex',this.flex,1]
    ]) g.setAttribute(name,new T.Float32BufferAttribute(data,dim))
    g.setIndex(this.triangles)
    return g
  }
}

// Trunk or limb with a taper, shaded root and slight angular fluting.
// The connected rings follow the centreline through each fork.
function wood(g,line,radii,sides,birch=false,baseShade=1){
  const start=g.flex.length
  let path=0
  const axis=drag(line.at(-1),line[0])
  const guide=abs(axis.y)>.91?vec(1,0,0):up
  for(let j=0;j<line.length;j++){
    const p=line[j],next=line[j+1]??p,prev=line[j-1]??p
    const tangent=drag(next,prev)
    const u=vec().crossVectors(guide,tangent).normalize()
    const v=vec().crossVectors(tangent,u)
    path+=p.distanceTo(prev)
    const gain=baseShade*(j===0?.58:j===1?.8:1)
    for(let k=0;k<=sides;k++){
      const a=TAU*k/sides
      const n=vec().addScaledVector(u,cos(a)).addScaledVector(v,sin(a))
      const r=radii[j]*(1+.066*cos(5*a+j*.38))
      const i=g.point(offset(p,n,r),n,(birch?.51:.01)+.48*k/sides,path*.265,[gain,gain,gain])
      if(k&&j)g.quad(i-sides-2,i-sides-1,i,i-1)
    }
  }
  return start
}

// A twig cutout is folded into two planes. The normal follows the crown
// volume, so even a spray seen edge-on catches the same patch of sunlight.
function bough(g,origin,end,angle,span,roll,birch,colour,flex){
  const [u0,v0,u1,v1,pivot]=branchBox[+birch]
  const dir=drag(end,origin)
  const across=out(angle+PI/2)
  const vertical=vec().crossVectors(across,dir).normalize()
  const plane=vec().addScaledVector(vertical,cos(roll)).addScaledVector(across,sin(roll))
  const mid=offset(lerp(origin,end,.51),vertical,span*.095)
  const normal=out(angle).multiplyScalar(.78).addScaledVector(up,.63)
  const points=[origin,mid,end]
  const rows=[]
  for(let i=0;i<3;i++){
    const k=i*.5
    const row=[]
    for(const v of [v0,v1]){
      const height=span*((v-v0)/(v1-v0)-pivot)
      const n=normal.clone().addScaledVector(across,roll*.46).normalize()
      const intensity=(.63+.46*k)*(v===v0?.76:1)
      row.push(g.point(offset(points[i],plane,height),n,u0+(u1-u0)*k,v,scaled(colour,intensity),k*flex))
    }
    rows.push(row)
    if(i) g.quad(rows[i-1][0],row[0],row[1],rows[i-1][1])
  }
}

function growTree(species){
  const random=randomFrom(30071+species*937)
  const bark=new MeshData(),leaves=new MeshData()
  const birch=species===3, scots=species===2
  // Nominal height 16 m. Variants keep a stable footprint below the canopy.
  const H=16
  const r=[.265,.31,.36,.184][species]
  const bend=[.18,.32,1.08,.67][species]
  const stem=t=>vec(bend*(.63*sin(t*4.2)+t*.83),H*t,bend*(.4*sin(t*6)-t*.48))
  const trunk=[-.128,-.004,.021,.088,.21,.33,.42,.54,.63,.76,.85,.94,1]
  wood(bark,trunk.map(stem),trunk.map(t=>r*(t<0?1.59:t<.03?1.12:pow(1-t,.78)+.033)),10,birch)
  const first=[.105,.27,.365,.24][species]
  const total=[89,86,37,32][species]
  const green=[[.48,.535,.55],[.49,.61,.72],[.61,.62,.47],[.53,.54,.47]][species]
  for(let i=0;i<total;i++){
    const a=i*2.399963+random()*.68
    const ray=out(a)
    const t=(i+random()*.65)/total
    const root=first+(.986-first)*t
    const p=stem(root)
    if(birch||scots){
      // Lighter open crowns. Forks rise first and then droop at the tips.
      const spray=pow(1-t,.54)*(.69+.42*random())
      const l=(birch?2.8:3.28)*spray+.18
      const rise=(1.4+2.25*random())*min(1,(1-root)*4.2)
      const elbow=offset(offset(p,ray,l*.45),up,rise*.63)
      const tip=offset(offset(p,ray,l),up,rise)
      const R=r*(.13+.25*spray)
      wood(bark,[p,elbow,tip],[R,R*.51,.013],5,birch,.77)
      for(let j=0;j<6;j++){
        const along=(j+.43)/6,side=j%2===0?1:-1
        const theta=a+side*(.33+random()*.92)
        const start=along<.5?lerp(p,elbow,along*2):lerp(elbow,tip,along*2-1)
        const w=(.83+1.19*random())*(.28+.94*spray)
        const dst=offset(offset(start,out(theta),w),up,w*(random()*.52-.09))
        const shade=(.66+along*.26+random()*.19)*(.83+.32*t)
        bough(leaves,start,dst,theta,w*(birch?.95:.79),random()*1.28-.64,birch,scaled(green,shade),.028)
      }
    }else{
      const l=3.48*pow(1-t,.64)*(.7+.36*random())+.1
      const y=l*(.13+.37*t-.28*random())
      const tip=offset(offset(p,ray,l),up,y)
      // The larger boughs have a visible woody spine and two side sprays.
      if(l>1.7)wood(bark,[p,lerp(p,tip,.67)],[r*.152*l/3,.013],4,false,.84)
      const shade=(.73+.49*t)*(.77+.33*random())
      bough(leaves,p,tip,a,l*.68,.16+random()*.47,false,scaled(green,shade),.02)
      for(const sign of [-1,1]){
        const start=lerp(p,tip,.24+random()*.21)
        const theta=a+sign*(.47+random()*.29)
        const end=offset(offset(start,out(theta),l*.61),up,y*.48+l*.04)
        bough(leaves,start,end,theta,l*.45,sign*(.68+.55*random()),false,scaled(green,shade*.92),.022)
      }
    }
  }
  // A few desiccated stubs below the skirt of living branches.
  for(let i=0;i<8;i++){
    const p=stem(first*(.31+.64*random()))
    const q=offset(offset(p,out(i*2.39),.26+random()*.48),up,random()*.44-.12)
    wood(bark,[p,q],[.035,.009],4,birch,.84)
  }
  return [bark.finish(),leaves.finish()]
}

function silhouette(species){
  const [u0,u1,pivot]=crowns[species]
  const geometry=new MeshData()
  const width=species===3?8.2:7.9
  // Offset pine appears only once at a crossing to avoid a second trunk.
  const count=species===2?2:3
  for(let j=0;j<count;j++){
    const angle=PI*j/count
    const ray=out(angle)
    const base=geometry.flex.length
    for(let k=0;k<=2;k++){
      const u=k*.5
      const q=offset(vec(),ray,(u-pivot)*width)
      const n=offset(up,ray,(u-.5)*1.5).normalize()
      geometry.point(offset(q,up,-1.16),n,u0+u*(u1-u0),.003,[.59,.57,.56])
      geometry.point(offset(q,up,16.48),n,u0+u*(u1-u0),.996,[.96,.98,.99],.009)
      if(k)geometry.quad(base+2*k-2,base+2*k,base+2*k+1,base+2*k-1)
    }
  }
  return geometry.finish()
}

// Mixed ridge grasses and bilberry shrubs. The wider cards flank each other
// off centre rather than meeting in the familiar X at their bases.
function herbs(species){
  const g=new MeshData(),random=randomFrom(76381+species)
  const bush=species===4,clump=species===5
  const col=clump||species%2?.5:0
  const row=bush||clump||species>1?0:.5
  const count=bush?10:clump?3:4
  for(let i=0;i<count;i++){
    const angle=i*2.4+random()*.56,ray=out(angle)
    const position=offset(vec(),ray,(bush?.23:.15)*random())
    const w=bush?.6+random()*.52:.63+random()*.45
    const h=bush?.59+random()*.57:.86+random()*.28
    const gain=(.61+random()*.49)*(bush?.69:.93)
    const n=offset(up,ray,.56).normalize()
    const right=out(angle+PI*.5)
    const low=offset(position,up,bush?-.19:-.155)
    const high=offset(offset(position,up,h),ray,.12)
    const pts=[
      offset(low,right,-w*.5),offset(low,right,w*.5),
      offset(high,right,w*.5),offset(high,right,-w*.5)
    ]
    const ids=pts.map((pt,j)=>{
      const l=gain*(j<2?.33:1.18)
      return g.point(pt,n,col+(j===0||j===3?.003:.497),row+(j<2?.006:.494),[l,l,l],j<2?0:.04)
    })
    g.quad(...ids)
  }
  return g.finish()
}

// Local grass volume close to the tyre line. Individual blades curve into
// light with a dark basal sheath, one green face and a paler drying tip.
function blades(){
  const g=new MeshData(),random=randomFrom(124716)
  for(let i=0;i<28;i++){
    const angle=random()*TAU
    const reach=random(), dir=out(angle)
    const root=offset(vec(0,-.048,0),dir,reach*.11)
    const len=(1.5-reach)*(.13+.31*random())
    const end=offset(offset(root,up,len),dir,reach*.24)
    const mid=offset(lerp(root,end,.55),up,len*.123)
    const across=out(angle+1.58)
    const width=.004+random()*.009
    const leaf=scaled(random()<.17?[.43,.307,.109]:[.143,.214,.042],.63+random()*.66)
    const n=offset(up,dir,.56).normalize()
    const a=g.point(offset(root,across,-width),n,0,0,scaled(leaf,.25))
    const b=g.point(offset(root,across,width),n,1,0,scaled(leaf,.25))
    const c=g.point(offset(mid,across,width*.63),n,1,.5,leaf,.004)
    const d=g.point(offset(mid,across,-width*.63),n,0,.5,leaf,.004)
    const e=g.point(end,n,.5,1,scaled(leaf,1.45),.017)
    g.quad(a,b,c,d)
    g.triangles.push(d,c,e)
  }
  return g.finish()
}

// One sliding, sorted list per prototype keeps the entire approach off the GPU
// except for the visible length. Updating the matrices also covers restarts.
function population(scene,label,shape,material,sites,from,to,shadow=false){
  const sorted=sites.slice().sort((a,b)=>a.s-b.s)
  const matrices=new Float32Array(sorted.length*16)
  const colors=new Float32Array(sorted.length*3)
  const dummy=new T.Object3D()
  const lower=s=>{
    let a=0,b=sorted.length
    while(a<b){
      const mid=(a+b)>>>1
      if(sorted[mid].s<s)a=mid+1
      else b=mid
    }
    return a
  }
  let capacity=0
  sorted.forEach(({s,p,w,h,a,tone},i)=>{
    dummy.position.copy(p)
    dummy.scale.set(w,h,w)
    dummy.rotation.y=a
    dummy.updateMatrix()
    dummy.matrix.toArray(matrices,i*16)
    colors.set(tone,i*3)
    capacity=max(capacity,i-lower(s-(to-from))+1)
  })
  const mesh=new T.InstancedMesh(shape,material,capacity)
  mesh.name=label
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  mesh.castShadow=shadow
  mesh.receiveShadow=shadow
  mesh.frustumCulled=false
  scene.add(mesh)
  let last=-1
  return s=>{
    const begin=lower(s+from),end=lower(s+to),n=end-begin
    if(last===begin&&mesh.count===n)return
    last=begin
    mesh.visible=n>0
    mesh.count=n
    if(!n)return
    for(const [attribute,source,stride] of [[mesh.instanceMatrix,matrices,16],[mesh.instanceColor,colors,3]]){
      attribute.array.set(source.subarray(begin*stride,end*stride))
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(0,n*stride)
      attribute.needsUpdate=true
    }
  }
}

function scatter(height){
  const rand=randomFrom(315789)
  const trees=names.map(()=>[]),ridge=names.map(()=>[]),understory=Array.from({length:7},()=>[])
  function site(s,x,w,h,brightness=1) {
    const {x:X,z:Z}=frame(s,x)
    const y=height(s,x)
    const b=brightness*(.79+rand()*.38)
    const tone=[b*(.89+.21*rand()),b,b*(.84+.28*rand())]
    return {s,p:vec(X,y,Z),w,h,a:rand()*TAU,tone}
  }
  const walk=(step,fn,margin=0)=>{
    for(let s=-68;s<APPROACH;s+=step*(.64+.72*rand())){
      if(!TUNNELS.some(t=>s>t.start-margin&&s<t.end+margin))fn(s,(s>510&&s<850)||(s>1650&&s<1940))
    }
  }
  // Stands near the lake leave extended openings between asymmetric groups.
  // Ground clearance is stricter for the broad crowns of birches and pines.
  const plant=(s,x,h,type,sites)=>{
    const r=[3.88,3.88,6.85,5.9][type]
    const w=min((abs(x)-5.32)/r,(.83+rand()*.33)*h/16)
    if(w<.18)return
    const sample=site(s,x,w,h/16)
    if(sample.p.y>-17.8)sites[type].push(sample)
  }
  for(const side of [-1,1]){
    const gap=(s,dense,lateral=0)=>{
      if(side>0 || dense)return false
      const v=s+lateral
      return !((v>51&&v<64)||(v>116&&v<127)||(v>224&&v<240)||
        (v>278&&v<330)||(v>450&&v<890)||(v>1085&&v<1118)||
        (v>1193&&v<1201)||(v>1304&&v<1325)||(v>1438&&v<1510)||
        (v>1630&&v<1960)||(v>2120&&v<2150)||(v>2330&&v<2345)||(v>2638&&v<2710))
    }
    walk(4.2,(s,dense)=>{
      if(gap(s,dense))return
      const type=rand()<.22?3:rand()<.58?0:1
      plant(s,side*(8.1+rand()*3.25),9+9.2*rand(),type,trees)
    },4)
    walk(4.8,(s,dense)=>{
      if(gap(s,dense,5.4))return
      const type=rand()<.21?2:rand()<.23?3:rand()<.53?0:1
      plant(s,side*(12+rand()*4.2),12+12*rand(),type,trees)
    },4)
    walk(2.9,(s,dense)=>{
      if(gap(s,dense)||rand()<.42)return
      plant(s,side*(6.9+rand()*1.6),2.9+4.8*rand(),rand()<.85?0:3,trees)
    },3)
    for(let row=0;row<9;row++)walk(4.7+row*.44,(s,dense)=>{
      if(gap(s,dense,7*row))return
      const x=side*(17+6.7*row+6*rand())
      const type=rand()<.16?2:rand()<.17?3:rand()<.58?0:1
      plant(s,x,13+rand()*14,type,ridge)
    },-8)
    // Ground cover, from compact weeds to the 2 m bilberry belt.
    walk(.82,(s,dense)=>{
      const x=side*(5.97+rand()*1.95)
      const h=(.47+rand()*.95)*(side<0&&!dense?.61:1.14)
      const w=min(h*(1.08+rand()*.77),abs(x)-5.27)
      understory[4].push(site(s,x,w,h,.85))
    },1.4)
    walk(1.03,(s,dense)=>{
      const x=side*(8+rand()*5.5)
      const h=(.73+rand()*1.5)*(side<0&&!dense?.5:1.09)
      understory[4].push(site(s,x,h*1.33,h,.8))
    },1.4)
    walk(.295,(s,dense)=>{
      const d=rand()
      const x=side*(5.38+1.22*d)
      const h=(.24+.21*d+.25*rand())*(1+.16*sin(.62*s))
      const w=min(abs(x)-5.06,.55+rand()*.42)
      const flowers=sin(s*.36)+cos(s*.61+side*11)>.88
      const type=rand()<.33?5:flowers&&rand()<.6?(s%14<6?3:2):rand()<.51?0:1
      understory[type].push(site(s,x,w,type===1?h*.55:h,dense?.72:.87))
    },.44)
    walk(.14,s=>{
      const x=side*(5.22+rand()*.78)
      const h=(.46+.48*rand())*(1+.16*cos(.68*s))
      understory[6].push(site(s,x,min(.91,(abs(x)-5.04)/.4),h))
    },.35)
  }
  return {trees,ridge,understory}
}

async function maps(clock){
  const loader=new T.TextureLoader()
  const [bark,tree,plant,fescue]=await Promise.all(
    ['bark.webp','trees.png','plants.png','meadow.webp'].map(async file=>{
      const m=await loader.loadAsync(asset('forest-'+file))
      m.colorSpace=T.SRGBColorSpace
      m.anisotropy=2
      return m
    })
  )
  bark.wrapT=T.RepeatWrapping
  function foliage(map,alphaTest){
    const mat=new T.MeshLambertMaterial({map,alphaTest,vertexColors:true,side:T.DoubleSide})
    mat.onBeforeCompile=shader=>{
      shader.uniforms.windTime=clock
      shader.vertexShader='uniform float windTime; attribute float flex;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 place = instanceMatrix[3].xz;
        float gust = .66 * sin(dot(place,vec2(.31,.16))+windTime*1.76);
        gust += .34 * sin(dot(place,vec2(.14,.56))+windTime*3.7 + position.y);
        transformed.xz += vec2(gust,gust*.38)*flex;`)
      // These normals describe the volume of a crown, not the card plane.
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal*=faceDirection;')
    }
    return mat
  }
  return {
    wood:new T.MeshLambertMaterial({map:bark,vertexColors:true}),
    branch:foliage(plant,.46),
    tree:foliage(tree,.45),
    grass:foliage(fescue,.38),
    blades:foliage(null,0)
  }
}

export async function forest(scene,height){
  const clock={value:0}
  const material=maps(clock)
  const {trees,ridge,understory}=scatter(height)
  const m=await material
  const refresh=[]
  function populate(...args){refresh.push(population(scene,...args))}
  names.forEach((species,i)=>{
    const [bark,crown]=growTree(i)
    const far=silhouette(i)
    populate(species+' limbs',bark,m.wood,trees[i],-34,134,true)
    populate(species+' canopy',crown,m.branch,trees[i],-34,134,true)
    populate(species+' distant',far,m.tree,trees[i],134,448)
    populate(species+' ridge',far,m.tree,ridge[i],-49,448)
  })
  understory.forEach((plants,i)=>{
    const shape=i===6?blades():herbs(i)
    const mat=i===6?m.blades:i>=4?m.branch:m.grass
    const label=['Fescue','Seed heads','Daisies','Lupines','Bilberry','Meadow','Grass'][i]
    populate(label,shape,mat,plants,-20,i===6?39:i===4?126:73,i!==6)
  })
  let lastCell
  const update=(s,time=0)=>{
    clock.value=time
    const cell=Math.floor(s/5)*5
    if(cell===lastCell)return
    lastCell=cell
    for(const fn of refresh)fn(cell)
  }
  update(0)
  return update
}
