import * as T from 'three'
import {HALF_WIDTH,frame} from '../route.js'

// The Fracture: four hundred metres of causeway that turn out to rest on nothing.
// Before it breaks, every slab lies exactly where the road was. Once it has, slabs
// far ahead hang loose, swing home just before your wheels arrive, and drop behind you.
export const GAP={from:2912,to:3304}
const slab=14,seam=.34,COUNT=(GAP.to-GAP.from)/slab
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// The same slabs every time: a drift sideways, up, and three turns for each.
const noise=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return (x-Math.floor(x))*2-1}
const state={open:0,time:0,fell:new Float32Array(COUNT)}
const rest=new T.Matrix4(),pieces=Array.from({length:COUNT},(_,i)=>{
  const s=GAP.from+slab*(i+.5),p=frame(s)
  return {i,s,p,home:new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z),at:new T.Matrix4(),way:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-p.h),gone:false}
})
/** open runs 0 to 1 as the road lets go. */
export function part(open){state.open=open;if(!open)state.fell.fill(0)}
/** Is anything here moving, so the posts have to be placed again? */
export const loose=s=>state.open>0&&s>GAP.from-520&&s<GAP.to+90
const index=s=>Math.floor((s-GAP.from)/slab)
/** Where a post at s has been carried to. null: it has not moved. false: it has fallen out of sight. */
export function seat(s){
  if(!state.open||s<GAP.from||s>=GAP.to)return null
  const q=pieces[index(s)];return q.gone?false:q.at
}
const offset=new T.Vector3(),turn=new T.Quaternion(),tilt=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),spot=new T.Vector3(),back=new T.Quaternion()
export function advance(s,dt){
  state.time+=dt
  for(const q of pieces){
    const ahead=q.s-s,i=q.i
    // Home by the time the front wheels are two car lengths away.
    const away=state.open*smooth(25,88,ahead)
    // Behind you it holds for a breath, then goes.
    if(state.open>.5&&ahead<-13)state.fell[i]+=dt
    else if(ahead>0)state.fell[i]=0
    const fall=Math.max(0,state.fell[i]-.10-.16*(noise(i,9)+1)),sway=Math.sin(state.time*(.7+.2*noise(i,4))+i*2.1)
    // The last moment of the swing overshoots a little and settles, as stone does.
    const knock=state.open*Math.exp(-(((ahead-27)/7)**2))*.10*(i%2?1:-1)
    offset.set((noise(i,1)*4+(i%2?6:-6))*away,(noise(i,2)*6-5+sway*.7)*away-Math.min(170,4.9*fall*fall*1.35)-Math.abs(knock)*.5,noise(i,3)*3.2*away)
    e.set((noise(i,5)*.30+sway*.03)*away+noise(i,5)*fall*.36,(noise(i,6)*.24)*away+noise(i,6)*fall*.12,(noise(i,7)*.38+(i%2?-.16:.16))*away+knock*.16+noise(i,7)*fall*.5)
    tilt.setFromEuler(e);turn.copy(q.way).multiply(tilt).multiply(back.copy(q.way).invert())
    offset.applyQuaternion(q.way).add(q.p)
    q.at.compose(offset,turn,one).multiply(q.home)
    q.gone=fall>5.4
  }
}
/** The metre where slab i lies, for sounds and dust as it lands. */
export const landing=s=>{const i=index(s+27);return i>=0&&i<COUNT?i:-1}

/** Build them. The deck goes with the deck, because the road never reflects itself. */
export function slabs(deck,scene,textures,{marble,edges,gold},{stone,gilt,cap,trim}){
  const under=new T.MeshStandardMaterial({map:textures.schist,normalMap:textures['schist-n'],normalScale:new T.Vector2(.9,.9),roughness:.92,color:0xefe6da,envMapIntensity:.8})
  // A little of the cloud light below, or the undersides would be plain black.
  under.emissive.set(0x9a93a8);under.emissiveMap=textures.schist;under.emissiveIntensity=.5;under.side=T.DoubleSide
  const groups=pieces.map(q=>{
    const a=q.s-slab/2+seam/2,b=q.s+slab/2-seam/2,top=new T.Group(),body=new T.Group()
    top.matrixAutoUpdate=body.matrixAutoUpdate=false
    // Broken ends: the edge wanders, never by more than the seam hides.
    const run=(profiles,road)=>{
      const P=[],U=[],K=[],I=[],n=profiles.length*2,rows=road?14:7
      for(let j=0;j<=rows;j++){
        const s=a+(b-a)*j/rows,p=frame(s),c=Math.cos(p.h),z=Math.sin(p.h)
        for(const [u,v,light=1] of profiles){
          const i=P.length/3
          for(const [w,y] of [u,v]){
            P.push(p.x+w*c,p.y+y,p.z+w*z);K.push(light,light,light)
            if(road)U.push(w/12+.5,s/12+.5);else U.push(.68+.066*((Math.abs(w)-6)+y*.27),.64+.045*(1-Math.cos(s*1.76)))
          }
          if(j)I.push(i-n,i+1-n,i,i+1-n,i+1,i)
        }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
      if(!road)g.setAttribute('color',new T.Float32BufferAttribute(K,3))
      g.setIndex(I);g.computeVertexNormals();return g
    }
    const add=(to,g,m,shadow)=>{const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=shadow;to.add(mesh)}
    add(top,run([[[-HALF_WIDTH,0],[HALF_WIDTH,0]]],true),marble,false)
    add(body,run([...stone,...cap]),edges,true);add(body,run([...gilt,...trim]),gold,false)
    add(body,keel(q.i,a,b),under,true)
    deck.add(top);scene.add(body);body.name='Keel'
    return [top,body]
  })
  return s=>{
    const near=s>GAP.from-520&&s<GAP.to+160
    groups.forEach(([top,body],i)=>{
      const q=pieces[i]
      top.visible=body.visible=near&&!q.gone
      if(!near)return
      const m=state.open?q.at:rest
      top.matrix.copy(m);body.matrix.copy(m);top.matrixWorldNeedsUpdate=body.matrixWorldNeedsUpdate=true
    })
  }
}

// What a slab was torn from: sheer broken ends, and rock that hangs below it like a root.
function keel(i,a,b){
  const nx=26,nz=18,P=[],U=[],I=[],side=[]
  const deep=2.6+1.9*(noise(i,11)+1)
  const at=(u,v)=>{ // u across, v along, both 0 to 1
    const s=a+(b-a)*v,w=(u*2-1)*6.68,p=frame(s),edge=Math.min(1,Math.min(u,1-u)*5)*Math.min(1,Math.min(v,1-v)*4.2)
    // Broken in steps, the way stone parts, with a few long teeth hanging down.
    const step=x=>Math.floor(x)+Math.min(1,(x-Math.floor(x))*4)
    const rough=(step(3*Math.sin(u*9+i*3)*Math.sin(v*7+i*5)+3)/3-1)*.95+Math.sin(u*41+i)*Math.sin(v*37+i)*.34+Math.sin(u*83+i*2)*Math.sin(v*71)*.16
    const y=-1.62-edge**.62*(deep*(.72+.28*Math.sin(u*Math.PI)*Math.sin(v*Math.PI))+rough*1.15)
    return [p.x+w*Math.cos(p.h),p.y+y,p.z+w*Math.sin(p.h),w/9,s/9]
  }
  for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
    const [X,Y,Z,u,v]=at(x/nx,z/nz),k=P.length/3;P.push(X,Y,Z);U.push(u,v+Y*.11)
    if(x&&z){const q=k-nx-2;I.push(q,k,q+1,q,k-1,k)}
  }
  // The two end faces, from the paving down to the rock.
  for(const v of [0,1])for(let x=0;x<=nx;x++){
    const [X,Y,Z,u]=at(x/nx,v),p=frame(a+(b-a)*v),k=P.length/3,chip=(noise(i*31+x,v+3)+1)*.09
    const f=v?-chip:chip,c=Math.sin(p.h),d=-Math.cos(p.h)
    P.push(X+c*f,p.y-.012,Z+d*f,X,Y,Z);U.push(u,0,u,(Y-p.y)/9)
    if(x)v?I.push(k-2,k-1,k,k,k-1,k+1):I.push(k-2,k,k-1,k,k+1,k-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
  return g
}
