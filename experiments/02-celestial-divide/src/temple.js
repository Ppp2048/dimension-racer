// Celestial Divide · The observatory at the edge of time.
// Metres, facing +Z. Each district is assembled as one surface per material.
// Clone the finished group so instances share their geometry and textures.
import * as T from 'three'
import {dressStone,mineralScan} from './stonework.js'
import { asset } from './assets.js'

const {sin,cos,PI,abs,hypot}=Math
const TAU=2*PI
const STONE=0, BRASS=1, CLIFF=2, GROVE=3
const white=[1,1,1], gold=[1,.92,.74], shade=[.49,.48,.51], dark=[.12,.11,.13]
const tint=(v,m)=>[v[0]*m,v[1]*m,v[2]*m]
const ringPoint=(x,y,z,r,a)=>[x+r*sin(a),y,z+r*cos(a)]

export async function materials(){
  const loader=new T.TextureLoader()
  const [map,normalMap,rock,ridge,leaves]=await Promise.all(
    ['ivory','ivory-n','cliff','cliff-n','grove'].map(async name=>{
      const tex=await loader.loadAsync(asset('temple-'+name+'.webp'))
      if(!name.endsWith('-n')) tex.colorSpace=T.SRGBColorSpace
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=4
      return tex
    })
  )
  const stone=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.58,.58),roughness:.6,vertexColors:true})
  const metal=new T.MeshStandardMaterial({color:0xf3bf66,roughness:.33,metalness:.72,vertexColors:true})
  const cliff=new T.MeshStandardMaterial({map:rock,normalMap:ridge,normalScale:new T.Vector2(.43,.43),roughness:.92,vertexColors:true})
  const trees=new T.MeshLambertMaterial({map:leaves,alphaTest:.39,vertexColors:true})
  const scan=await mineralScan()
  dressStone(stone,scan,'sanctuary')
  dressStone(metal,scan,'sanctuary')
  metal.color.set(0xe8b16a)
  return [stone,metal,cliff,trees]
}

function district(name,mats,seed){
  const data=mats.map(()=>({p:[],c:[],uv:[]}))
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  // Planar texture projection selects the principal face axis. An explicit UV
  // rectangle overrides this on the foliage atlas.
  function tri(a,b,c,col=white,m=STONE,uv){
    const d=data[m]
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    const ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
    const nx=abs(dy*ez-dz*ey),ny=abs(dz*ex-dx*ez),nz=abs(dx*ey-dy*ex)
    if(nx+ny+nz<1e-9)return
    const u=nx>nz && nx>ny?2:0, v=ny>nz && ny>nx?2:1
    const k=m===CLIFF?.043:.19
    d.p.push(...a,...b,...c)
    d.c.push(...col,...col,...col)
    if(uv)d.uv.push(...uv)
    else d.uv.push(a[u]*k,a[v]*k,b[u]*k,b[v]*k,c[u]*k,c[v]*k)
  }
  function quad(a,b,c,d,col=white,m=STONE){
    tri(a,b,c,col,m)
    tri(a,c,d,col,m)
  }
  function slab(bot,top,col=white,m=STONE){
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      quad(bot[i],bot[j],top[j],top[i],col,m)
    }
    quad(...top,col,m)
    quad(bot[3],bot[2],bot[1],bot[0],tint(col,.68),m)
  }
  function rect(x,y,z,w,d){
    const a=w*.5,b=d*.5
    return [[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]]
  }
  function block(x,y,z,w,h,d,col=white,m=STONE){
    slab(rect(x,y,z,w,d),rect(x,y+h,z,w,d),col,m)
  }
  // A raking moulding follows a sloped front elevation.
  function beam(x,y,x1,y1,z,w,d,col=white,m=STONE){
    const k=w*.5/hypot(x1-x,y1-y)
    const dx=-(y1-y)*k,dy=(x1-x)*k
    const strip=a=>[[x+a*dx,y+a*dy,z+d/2],[x1+a*dx,y1+a*dy,z+d/2],
      [x1+a*dx,y1+a*dy,z-d/2],[x+a*dx,y+a*dy,z-d/2]]
    slab(strip(-1),strip(1),col,m)
  }
  function lathe(x,y,z,profile,n,col=white,m=STONE){
    let prev
    for(const [h,r,brightness=1] of profile){
      const ring=Array.from({length:n},(_,i)=>ringPoint(x,y+h,z,r,i*TAU/n))
      if(prev) for(let i=0;i<n;i++){
        const j=(i+1)%n
        quad(prev[i],prev[j],ring[j],ring[i],tint(col,brightness),m)
      }
      prev=ring
    }
  }
  function column(x,y,z,h,r,detail=false,light=1){
    const col=tint(white,light),segments=detail?16:10
    block(x,y,z,2.65*r,.26*r,2.65*r,tint(col,.86))
    const body=detail?[[.2,1.27],[.33,1.32],[.5,1.18],[.55,1,.6],[.67,1.14],[.84,1.04]]:[[.23,1.26],[.63,1]]
    lathe(x,y,z,body.map(([a,b,v])=>[a*r,b*r,v]),segments,col)
    const a=y+(detail?.81:.61)*r,b=y+h-1.77*r
    const count=detail?40:12
    for(let j=0;j<count;j++){
      const p=(i,H,R)=>ringPoint(x,H,z,r*R*(i%2&&detail?.95:1),TAU*i/count)
      const colour=tint(col,j%2 && detail?.83:.95)
      if(detail){
        const low=a+(b-a)*.27
        quad(p(j,a,1.04),p(j+1,a,1.04),p(j+1,low,1.005),p(j,low,1.005),colour)
        quad(p(j,low,1.005),p(j+1,low,1.005),p(j+1,b,.843),p(j,b,.843),colour)
      }else quad(p(j,a,1),p(j+1,a,1),p(j+1,b,.84),p(j,b,.84),colour)
    }
    // Bell, two alternating tiers of folded acanthus and four corner volutes.
    const cap=detail?[[0,.86],[.11,.99],[.21,.89,.68],[.95,1.04,.69],[1.36,1.26],[1.52,1.34]]:
      [[0,.86],[.33,.98,.7],[1.46,1.34]]
    lathe(x,b,z,cap.map(([a,b,v])=>[a*r,b*r,v]),segments,col)
    if(detail){
      for(let row=0;row<2;row++) for(let i=0;i<8;i++){
        const az=TAU*(i+row*.5)/8
        const leaf=(da,dy,rad)=>ringPoint(x,b+r*(dy+.41*row),z,r*(rad+.13*row),az+da)
        const foot=leaf(0,.1,.91), ridge=leaf(0,.64,1.17), tip=leaf(0,.74,1.47)
        for(const sign of [-1,1]){
          const side=leaf(sign*.31,.61,1.03)
          if(sign>0){tri(foot,side,ridge,col);tri(ridge,side,tip,col)}
          else {tri(foot,ridge,side,col);tri(ridge,tip,side,col)}
        }
      }
      for(const sign of [-1,1])for(const side of [-1,1]){
        const cx=x+side*1.12*r,cy=b+1.18*r,cz=z+sign*1.15*r
        for(let j=0;j<8;j++){
          const p=i=>[cx+r*.34*cos(i*PI/4),cy+sign*r*.34*sin(i*PI/4),cz]
          tri([cx,cy,cz+sign*.14*r],p(j),p(j+1),col)
          const q=i=>[p(i)[0],p(i)[1],cz-sign*.58*r]
          quad(p(j),q(j),q(j+1),p(j+1),col)
        }
      }
    }
    block(x,y+h-.31*r,z,r*3.03,.31*r,r*3.03,col)
  }

  function entrance(x,y,z,w,h){
    block(x,y,z,w,h,.16,dark)
    for(const s of [-1,1]){
      block(x+s*w*.51,y,z+.1,.18,h,.21,gold,BRASS)
      block(x+s*w*.24,y,z+.12,w*.375,h*.87,.1,[.31,.22,.17])
    }
    block(x,y+h-.12,z+.18,w*1.16,.29,.36)
    block(x,y,z+.19,.065,h,.055,gold,BRASS)
  }
  function pediment(x,y,z,w,d,h,large){
    const end=w*.53,depth=d*.5,mid=y+h
    for(const sign of [-1,1]){
      const zz=z+depth*sign
      tri([x-end*sign,y,zz],[x+end*sign,y,zz],[x,mid,zz],tint(white,.78))
      const facing=zz+.085*sign
      beam(x-end,y,x,mid,facing,.34,.41)
      beam(x,mid,x+end,y,facing,.34,.41)
      if(!large)continue
      beam(x-end+.25,y,x,mid-.17,facing+sign*.065,.086,.36,gold,BRASS)
      beam(x,mid-.17,x+end-.25,y,facing+sign*.065,.086,.36,gold,BRASS)
      // Gilded solar disk and sheaves in relief on each tympanum.
      const cy=y+h*.39
      for(let i=0;i<28;i++){
        const a=i*TAU/28
        const p=(t,r)=>[x+cos(t)*r,cy+sin(t)*r*sign,facing]
        tri([x,cy,facing+sign*.31],p(a,.65),p(a+TAU/28,.65),gold,BRASS)
        tri(p(a,.67),p(a,.99),p(a+.16,.67),white)
      }
      for(const s of [-1,1])for(let i=0;i<14;i++){
        const ax=x+(1.05+i*.59)*s,ay=y+.19+(1-i/14)*.79
        beam(ax,ay,ax+s*.54,ay+.78-i*.047,facing,.23,.16)
        beam(ax,ay,ax+s*.58,ay-.5+i*.03,facing,.19,.14)
      }
      for(const side of [-1,0,1]){
        const px=x+side*end,py=side?y:mid
        block(px,py,zz,.54,.25,.49)
        lathe(px,py+.23,zz,[[0,.21],[.22,.32],[.47,.16],[.92,0]],8,gold,BRASS)
      }
    }
    for(const side of [-1,1]){
      const x1=x+end*side
      quad([x,mid,z+side*depth],[x1,y,z+side*depth],[x1,y,z-side*depth],[x,mid,z-side*depth],[.67,.55,.46])
      for(let j=1;j<(large?25:9);j++){
        const zz=z-depth+j*d/(large?25:9)
        beam(x,mid,x1,y,zz,.094,.105,[.82,.74,.65])
      }
    }
    block(x,mid-.03,z,.22,.2,d+.2,gold,BRASS)
  }

  function hall(x,y,z,w,d,h,large=false){
    const n=large?8:4,rows=large?6:3,r=w/(large?35:19),depth=d-2*r
    const px=i=>x+(i/(n-1)-.5)*(w-2.66*r)
    const cap=y+h
    block(x,y,z,w*.73,h,depth*.67,[.21,.19,.21])
    entrance(x,y,z+depth*.336,w*.2,h*.79)
    for(let j=0;j<rows;j++){
      for(let i=0;i<n;i++){
        if(j&&j<rows-1&&i&&i<n-1)continue
        column(px(i),y,z+depth*(.5-j/(rows-1)),h,r,large&&j===0,1)
      }
    }
    if(large) for(let i=0;i<n;i++)column(px(i),y,z+depth*.32,h,r,false,.65)
    // Recessed frieze, stepped fasciae, dentils and projecting cornice.
    for(const [dy,span,dr,col,m] of [
      [0,.42,0,white],[.42,.12,.21,white],[.54,.39,.01,tint(white,.65)],
      [.93,.13,.24,gold,BRASS],[1.06,.23,.27,shade],[1.29,.18,.49,white],[1.47,.12,.64,white]
    ]) block(x,cap+dy*r,z,w+dr*r*2,span*r,d+r*dr*2,col,m)
    for(const s of [-1,1]){
      for(let i=0;i<n*5;i++)block(x+w*((i+.5)/(n*5)-.5),cap+1.06*r,z+s*(d*.5+.34*r),.38*r,.25*r,.25*r)
      for(let j=0;j<rows*5;j++)block(x+s*(w*.5+.34*r),cap+1.06*r,z+d*((j+.5)/(rows*5)-.5),.25*r,.25*r,.38*r)
    }
    pediment(x,cap+1.59*r,z,w,d+r*.88,w*.126,large)
  }

  function rotunda(x,y,z,r,base,h,n){
    const foot=y+base, cap=foot+h
    lathe(x,y,z,[[0,r*1.04],[base-.59,r*.99],[base-.5,r*1.06],[base-.24,r*1.075,.78],[base,r*1.11],[base,0]],32)
    lathe(x,foot,z,[[0,r*.71],[h,r*.71]],24,[.23,.22,.22])
    for(let i=0;i<n;i++){
      const [X,,Z]=ringPoint(x,foot,z,.94*r,i*TAU/n)
      column(X,foot,Z,h,r*.065)
    }
    lathe(x,cap,z,[[0,0],[0,r*1.04,.46],[.38,r*1.075],[.55,r*1.03,.66],[.76,r*1.099],[.97,r*1.11],[1.04,r]],40)
    const dome=[]
    for(let i=0;i<=12;i++){
      const a=i*PI/24
      dome.push([1.03+sin(a)*r*.88,r*cos(a)])
    }
    lathe(x,cap,z,dome,40,[.98,.95,.89])
    for(let j=0;j<16;j++){
      const p=(i,w)=>ringPoint(x,cap+1.03+(r+.025)*.88*sin(i*PI/20),z,(r+.025)*cos(i*PI/20),j*TAU/16+w)
      for(let i=0;i<10;i++)quad(p(i,-.009),p(i,.009),p(i+1,.009),p(i+1,-.009),gold,BRASS)
    }
    const finial=cap+1+.88*r
    lathe(x,finial,z,[[0,.69],[.25,.68],[.55,.32],[.85,.5],[1.25,.27],[2.21,0]],12,gold,BRASS)
  }

  function terrace(x,z,w,d,h,steps,width,run){
    block(x,-.7,z,w,h+.7,d,tint(white,.86))
    for(const dy of [0,.26,.66])block(x,h-.86+dy,z,w+.44+dy,.24,d+.44+dy)
    for(let i=0;i<steps;i++){
      const t=(i+1)/steps
      const Z=z+d*.5+(1-t+.5/steps)*run
      block(x,-.5,Z,width+.94*(1-t),.5+t*h,run/steps+.018,tint(white,i%2?.78:.74))
      block(x,t*h-.043,Z+.015,width+.94*(1-t),.05,run/steps+.063)
    }
    for(const s of [-1,1]){
      const X=x+s*width*.55
      const p=z+d*.5, back=rect(X,.03,p+run*.5,width*.108,run)
      slab(back,back.map(([x,,z],j)=>[x,j<2?.54:h+.56,z]))
      for(let i=0;i<=2;i++){
        const Y=h*i*.5,Z=p+run*(1-i*.5)
        block(X,Y,Z,1.4,1.1,1.4)
        block(X,Y+1.1,Z,1.55,.19,1.55)
        lathe(X,Y+1.28,Z,[[0,.28],[.39,.43],[.74,.28],[1.03,0]],8,gold,BRASS)
      }
      for(let i=0;i<6;i++){
        const zz=z+d*(i/5-.5)
        block(x+s*w*.5,-.3,zz,.41,h-.49,1.11,tint(white,.9))
      }
    }
  }
  function aqueduct(){
    const start=27, count=6, step=12, width=5.4
    const axis=-7.6, radius=4.96, deck=axis+radius+1.25
    for(let i=0;i<=count;i++){
      const x=start+i*step
      const bot=-43-6*cos(i*1.4)
      slab(rect(x,bot,0,3.72,7.4),rect(x,axis,0,step-2*radius,width),[.74,.7,.69])
      for(const dy of [0,.55,1.5]){
        block(x,bot+dy,0,4.53-dy*.4,.55,8.36-dy*.4)
      }
      lathe(x,bot,0,[[-9,0],[-4,.78],[-2,1.81],[0,2.12]],8,[.91,.86,.8])
      lathe(x,bot,0,[[-4.7,.58],[-4,.94],[-3.7,.8]],8,gold,BRASS)
      for(const s of [-1,1]){
        const z=s*(width/2+.02)
        slab(rect(x,bot,s*3.71,1,.55),rect(x,axis-.37,z,.84,.41),[.93,.9,.85])
      }
      for(const [dy,w,h] of [[-.74,2.54,.34],[-.4,2.76,.37],[-.03,2.9,.18]])
        block(x,axis+dy,0,w,h,width+.58)
      for(const s of [-1,1]){
        block(x,deck+.84,s*2.5,.81,1.72,.82)
        block(x,deck+2.56,s*2.5,1,.17,.96)
        lathe(x,deck+2.73,s*2.5,[[0,.18],[.48,.31],[1,0]],8,gold,BRASS)
      }
      if(i===count)break
      const mid=x+6
      for(let j=0;j<16;j++){
        const p=(k,r,z)=>[mid-r*cos(k*PI/16),axis+r*sin(k*PI/16),z]
        const z=width*.5
        quad(p(j,radius,z),p(j,radius,-z),p(j+1,radius,-z),p(j+1,radius,z),[.54,.5,.5])
        for(const side of [-1,1]){
          const k=side===1?j:j+1,k1=k+side
          const a=p(k,radius,z*side),b=p(k1,radius,z*side)
          quad(a,b,[b[0],deck,b[2]],[a[0],deck,a[2]],tint(white,.83))
          const wedge=tint(white,j%2?.91:1.08)
          for(const [r,w,d,col,m] of [[radius,.53,.08,wedge,STONE],[radius+.53,.15,.14,gold,BRASS],[radius+.68,.17,.14,white,STONE]]){
            const q=(k,dr)=>p(k,r+dr,(z+d)*side)
            quad(q(k,0),q(k1,0),q(k1,w),q(k,w),col,m)
          }
        }
      }
      for(const s of [-1,1]){
        for(const xx of [x,x+step]){
          const inner=xx===x?xx+step/2-radius:xx-(step/2-radius)
          block((xx+inner)/2,axis,s*(width*.5-.2),abs(xx-inner),deck-axis,.4,tint(white,.82))
        }
        block(mid,deck-.5,s*2.76,.8,.64,.29)
        block(mid,deck+1.16,s*2.52,step,.27,.47)
        block(mid,deck+2.12,s*2.52,step,.21,.47)
        for(let j=0;j<18;j++)block(x+(j+.5)*step/18,deck+1.4,s*2.52,.19,.72,.19)
      }
      block(mid,deck,0,step,.53,width+.22)
      block(mid,deck+.53,0,step,.22,width+.19,gold,BRASS)
      block(mid,deck+.75,0,step,.48,width+.65)
    }
  }

  // Jagged inclined fracture planes. Each buttress shares its silhouette across
  // multiple strata, breaking into smaller shards near the bottom.
  function rock(x,y,z,r,depth,rz,profile,n,grass=false){
    const offset=random()*TAU,bend=(random()-.5)*.95*r
    const tooth=Array.from({length:n},()=>.81+random()*.37)
    let last
    for(const [height,factor,shade] of profile){
      const points=[]
      for(let i=0;i<n;i++){
        const a=i*TAU/n+offset
        const s=factor*tooth[i]*(.87+.22*random())
        const Y=y+height*depth
        const elevation=Y+(random()-.5)*Math.min(depth*.093,r*.13)
        points.push([x+sin(a)*r*s+bend*height,grass?Math.min(elevation,-.06):elevation,z+cos(a)*rz*s])
      }
      if(last) for(let i=0;i<n;i++){
        const j=(i+1)%n
        const c=grass&&height===0?[.64,.86,.34]:[1,1,1.15]
        quad(last[i],last[j],points[j],points[i],tint(c,shade*(.78+.43*random())),CLIFF)
      }
      last=points
    }
  }
  function crag(x,r,depth){
    const profile=[[-1,0,.35],[-.82,.4,.64],[-.62,.56,.67],[-.47,.78,.88],[-.38,.7,.61],[-.11,.97,.94],[-.027,1,1],[-.006,.93,1],[0,0,1.1]]
    rock(x,-.15,0,r*.91,depth,r*.79,profile,38,true)
    for(let i=0;i<37;i++){
      const a=i*TAU/37
      const w=.11+.16*random()
      const d=depth*(.17+.28*random())
      const rr=r*(.97-w)
      rock(x+rr*sin(a),random()*1.4-.73,rr*.86*cos(a),r*w,d,r*w*.88,profile,8,true)
      if(i%2===0)rock(x+rr*.72*sin(a),-d*.62,rr*.59*cos(a),r*w,d*.91,r*w,profile,6)
    }
    for(let i=0;i<26;i++){
      const a=random()*TAU,dist=r*(.9+random()*.34),w=r*(.009+random()**3*.071)
      rock(x+sin(a)*dist,-depth*(.3+random()*.58),cos(a)*dist,w,w*1.83,w*.87,profile,5)
    }
  }

  function leaves(x,y,z,w,h,type){
    const [u,v,du,dv]=[[0,0,.5,1],[.5,.5,.5,.5],[.5,0,.5,.5]][type]
    const a0=random()*PI,t=1.09+random()*.37
    const colour=[t,t*(.94+random()*.11),t*1.13]
    for(let i=0;i<3;i++){
      const a=a0+PI*i/3,dx=cos(a)*w*.5,dz=sin(a)*w*.5
      const a1=[x-dx,y,z-dz],a2=[x+dx,y,z+dz]
      const a3=[x+dx,y+h,z+dz],a4=[x-dx,y+h,z-dz]
      tri(a1,a2,a3,colour,GROVE,[u,v,u+du,v,u+du,v+dv])
      tri(a1,a3,a4,colour,GROVE,[u,v,u+du,v+dv,u,v+dv])
      tri(a1,a3,a2,colour,GROVE,[u,v,u+du,v+dv,u+du,v])
      tri(a1,a4,a3,colour,GROVE,[u,v,u,v+dv,u+du,v+dv])
    }
  }
  function tree(x,z,h,pine=false){
    block(x,-.86,z,h*.036,h*(pine?.71:.38),h*.039,[.24,.17,.12],CLIFF)
    if(pine){
      for(let j=0;j<7;j++){
        const a=j*TAU/7
        const [X,,Z]=ringPoint(x,0,z,j===0?0:h*.28,a)
        const Y=(j===0?.72:.5+.16*random())*h
        slab(rect(x,.39*h,z,.35,.35),rect(X,Y+.11*h,Z,.19,.19),[.3,.24,.19],CLIFF)
        leaves(X,Y,Z,h*(.45+random()*.24),.43*h,1)
      }
    }else {
      const w=h*(.18+.086*random())
      leaves(x,h*.07,z,w,h,0)
      for(let j=0;j<6;j++){
        const [X,Y,Z]=ringPoint(x,h*(.22+j*.065),z,w*.21,j*2.39)
        leaves(X,Y,Z,w*.68,h*.39,0)
      }
    }
    leaves(x,-.85,z,h*.45,h*.37,2)
  }
  function garden(x,r,n){
    for(let i=0;i<n;i++){
      const a=random()*TAU
      const dist=r*(.73+.18*random())
      if(abs(sin(a))<.32&&cos(a)>0)continue
      const X=x+dist*sin(a),Z=.83*dist*cos(a)
      if(abs(Z)<3.4)continue
      if(i%7===0&&abs(X-x)<r*.8&&Z<.4*r)tree(X,Z,(.14+.11*random())*r,i%3===0)
      leaves(X,-1.02,Z,2.7+random()*5.5,1.9+random()*2.6,2)
    }
  }

  if(name==='Aqueduct')aqueduct()
  if(name==='Sanctuary'){
    crag(0,37,60)
    terrace(0,0,27.6,24,7.6,31,11.4,13.8)
    hall(0,7.6,0,24,19,11.4,true)
    rotunda(0,0,-16.7,7.4,18.5,6.7,20)
    for(const s of [-1,1]){
      terrace(s*19.8,-3,11,13,2.3,12,5.1,5.1)
      hall(s*19.8,2.3,-3,9.8,11,6.35)
      tree(s*9.5,18,10)
      tree(s*12.8,15.6,14.7)
      tree(s*17.9,14.6,7.6,true)
      tree(s*25.9,-9,12)
    }
    garden(0,37,138)
  }
  if(name==='Satellite'){
    crag(120,28,49)
    terrace(120,-4,23,21,5.6,24,9.8,11)
    rotunda(120,5.6,-5,8.75,1,11,20)
    for(const s of [-1,1]){
      tree(120+s*10,9,13)
      tree(120+s*14,7,9.1,true)
      tree(120+s*17,-8,12)
      terrace(120+s*14.9,-2.8,7.4,8,1.6,8,3.6,4)
      hall(120+s*14.9,1.6,-2.8,6.4,7.2,5.2)
    }
    garden(120,28,91)
  }

  const group=new T.Group()
  group.name=name
  data.forEach(({p,c,uv},index)=>{
    if(!p.length)return
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geom.computeVertexNormals()
    const mesh=new T.Mesh(geom,mats[index])
    if(index===GROVE){
      // Crossed foliage cards share upward normals to avoid stripe shadows.
      const n=geom.attributes.normal
      for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0)
    }
    mesh.name=name+' '+['marble','brass','cliffs','grove'][index]
    mesh.receiveShadow=true
    group.add(mesh)
  })
  return group
}

export function buildTemple(mats,seed=19721){
  const kit=new T.Group()
  kit.name='The Observatory'
  kit.add(district('Sanctuary',mats,seed),district('Aqueduct',mats,seed),district('Satellite',mats,seed+1))
  return kit
}

export async function loadTemple(seed=19721){
  // Occlusion is specific to the rock and tree distribution of the art seed.
  if(seed!==19721)return buildTemple(await materials(),seed)
  const [mats,ao]=await Promise.all([
    materials(),
    fetch(asset('temple-ao.bin')).then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b))
  ])
  const kit=buildTemple(mats,seed)
  let at=0
  kit.traverse(mesh=>{
    if(!mesh.isMesh||mesh.material===mats[GROVE])return
    const c=mesh.geometry.attributes.color.array
    for(let i=0;i<c.length;i+=3){
      const v=ao[at++]/255
      c[i]*=v
      c[i+1]*=.94*v+.06
      c[i+2]*=.84*v+.16
    }
  })
  if(at!==ao.length)throw new Error('Temple bake is stale. Run node art/temple-occlusion.mjs')
  return kit
}
