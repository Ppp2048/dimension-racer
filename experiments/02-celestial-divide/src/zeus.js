import * as T from 'three'

// A bronze for Last Gate. The rig is sculpted in hundredths of standing
// height. Every rigid section shares one indexed buffer and one light rig.
const V=(...xyz)=>new T.Vector3(...xyz)
const bronze=0x916040, gold=0xffc36c, silver=0xb0b5b7, beard=0x636578
const cloth=0x214162, shade=0x362529, iron=0x374055, fire=0xa5ffff
const {sin,cos,PI}=Math

function sculpt(parent,x,y,z,draw,material){
  const pivot=new T.Group()
  pivot.position.set(x,y,z)
  parent.add(pivot)
  const positions=[],colors=[],triangles=[],open=[]
  function sheet(rows,sides,color,point,wrap=true){
    const index=positions.length/3
    const c=new T.Color(color)
    for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++){
      const a=index+i*sides+j,b=index+i*sides+(j+1)%sides
      if(i<rows&&(wrap||j+1<sides))triangles.push(a,a+sides,b,b,a+sides,b+sides)
      const [u,v,w,k=1,ext=0]=point(i,j/(wrap?sides:sides-1))
      if(ext)open.push([positions.length,u,v,w,ext])
      positions.push(u,v,w)
      colors.push(c.r*k,c.g*k,c.b*k)
    }
  }
  function lathe(color,rows,n=20,distort){
    sheet(rows.length-1,n,color,(i,t)=>{
      const [y,w,d,x=0,z=0,k=1]=rows[i]
      const a=t*2*PI
      const p=[x+w*cos(a),y,z+d*sin(a),k]
      return distort?distort(p,a,i):p
    })
  }
  function oval(color,x,y,z,w,h,d,angle=0,n=12){
    sheet(8,n,color,(i,t)=>{
      const theta=PI*(i*.999/8-.4995)
      const u=w*cos(theta)*cos(t*2*PI),v=h*sin(theta)
      return [x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),z+d*cos(theta)*sin(2*PI*t)]
    })
  }
  // Parallel transport around each lock avoids twists at tight curls.
  function strand(color,path,n=7,flatten=1){
    const points=path.map(([a,b,c])=>V(a,b,c))
    let normal=V(0,0,1)
    const rings=points.map((p,i)=>{
      const tang=points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize()
      if(Math.abs(tang.dot(normal))>.99)normal.set(0,1,0)
      const cross=V().crossVectors(tang,normal).normalize()
      normal=V().crossVectors(cross,tang).normalize()
      return [normal,cross]
    })
    sheet(path.length-1,n,color,(i,t)=>{
      const [a,b,c,r,k=1,ext=0]=path[i], [u,v]=rings[i]
      const p=V(a,b,c).addScaledVector(u,r*flatten*cos(2*PI*t)).addScaledVector(v,r*sin(2*PI*t))
      return [p.x,p.y,p.z,k,ext]
    })
  }
  draw({oval,lathe,strand,sheet})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  if(open.length){
    const fingers=g.attributes.position
    pivot.extend=t=>{
      for(const [i,x,y,z,ext] of open)fingers.setXYZ(i/3,x*(1+t*.41*ext),y+4.26*t*ext,z-2.31*t*ext)
      fingers.needsUpdate=true
    }
  }
  pivot.add(new T.Mesh(g,material))
  return pivot
}

function face({lathe,oval,strand}){
  // Flat temples, deep eye sockets, furrowed brow and a forward jaw.
  lathe(bronze,[[-4,.3,.6,0,2],[-3.2,3,3.2,0,1.5],[-1,4.1,4.7,0,.6],
    [.8,4.4,5,0,.4],[1.7,4.5,4.8],[2.6,4.62,5.5],[4.9,4.62,5.2],[6.4,3.3,3.7],[7,.01,.01]])
  lathe(bronze,[[-.8,.1,.1,0,5.6],[-.4,1.04,.83,0,5.84],[.14,.75,1.04,0,5.97],[2.98,.5,.5,0,5.23]])
  oval(shade,0,-1.68,5.4,1.98,.28,.28)
  oval(beard,0,3,-.96,5.46,6.16,5.54)
  for(const s of [-1,1]){
    oval(bronze,s*4.4,.54,-.23,.8,1.38,.74)
    oval(bronze,s*2.19,.32,4.18,1.61,.7,.83,s*.39)
    oval(shade,s*1.69,1.54,4.91,1.38,.62,.58,s*.21)
    oval(fire,s*1.68,1.55,5.49,1.02,.257,.24,s*.22)
    oval(bronze,s*1.94,2.47,4.83,2.02,.66,.88,s*.19)
    strand(beard,[[s*.2,1.98,5.64,.06],[s*1.3,2.35,5.67,.39],[s*2.8,2.71,5.3,.35],[s*4.03,2.7,4,.05]])
    for(let i=0;i<11;i++){
      const u=i/10,a=s*(.21+4*u),curl=.58*cos(i*7)
      const y=-7.71+4*u*u+curl
      const z=5.24-3*u*u
      strand(i%3?beard:silver,[[a,-.1+.9*u,z-.32,.2],[a*1.16,-1.78,z,.91],
        [a*1.08,-3,z+.61,1],[a*.98+curl,y*.72,z+.87,.86],[a*.93,y,z+1.47,.54],[a*.71-.52,y-.77,z+1.24,.01]])
    }
    strand(silver,[[0,-.88,5.87,.18],[s*.95,-1.03,5.86,.69],[s*2.01,-1.58,5.71,.6],[s*2.75,-2.32,5.45,.42],[s*3.45,-2.63,5.24,.01]])
    // Swept-back curls break the rim into fine glints.
    for(let i=0;i<41;i++){
      const u=i/40, h=5.41-6.71*u+.6*cos(i*1.77), phase=i*4.13+s
      const a=s*4.8*Math.sqrt(u), z=4.74-u*7
      const reach=2.43+sin(phase)+u*2.1
      strand(i%3?beard:silver,[[a*.84,h,z,.23],[a*1.1,h+1.35,z+.51,1.06],
        [a+s*1.83,h+2+.91*sin(phase),z-.61,1.05],
        [a+s*(2.57+.72*cos(phase)),h+.42,z-1.78,.86],
        [a+s*2.45+.7,h-2.87+sin(phase),z-2.68,.71],
        [a+s*reach+2,h-5.31+1.26*cos(phase),z-3.51,.46],
        [a+s*(reach+1)+3.47,h-6.21+2.41*sin(phase),z-5.45,.015]])
    }
    for(let i=0;i<7;i++){
      const u=i/6
      strand(gold,[[s*u*4.93,4.62,5.37-u*u*3.2,.15],[s*(u*4.99+.71),4.96,5.53-u*u*3.3,.53],
        [s*(u*4.87+1.79),5.72+u,5.76-u*u*4.1,.04]],6,.43)
    }
  }
  oval(gold,0,4.48,5.59,.64,1.12,.41)
}

function trunk({oval,lathe,strand,sheet}){
  // Single continuous chest surface. Shape muscle fibres and the sternal
  // notch directly in the front arc to avoid seams around the ribcage.
  const chest=[[-4,8,5],[0,8.21,5.6],[6,7.83,5.62],[10,8.3,6],
    [16,10.6,6.2],[22,12.37,6.91],[25,12.96,6.62],[28,9.9,5.1],
    [30.9,4.15,3.86],[35,3.74,3.72]]
  sheet(72,62,bronze,(i,t)=>{
    const y=i*39/72-4
    const j=chest.findIndex(row=>row[0]>=y)
    const [h,w,d]=chest[Math.max(0,j-1)],[H,W,D]=chest[j]
    const u=(y-h)/(H-h||1)
    const a=2*PI*t,x=cos(a)*(w+u*(W-w)),z=sin(a)*(d+u*(D-d))
    if(z<=0)return [x,y,z]
    const r=Math.abs(x),fibre=(x,y)=>Math.exp(-x*x-y*y)
    const sternum=1-.81*fibre(x/.86,(y-19)/10)
    const pec=1.88*Math.exp(-(((y-21.34-.09*r)/3.89)**4)-((r-5.47)/6.26)**4)
    const collar=.69*fibre((r-4.31)/5.95,(y-26.72-.21*r)/.57)
    let relief=0
    for(let k=0;k<3;k++){
      relief+=.87*fibre((r-2.12)/2.05,(15.22-k*3.41-y)/1.83)
      relief+=.52*fibre((r-7.4+k*.57)/2.13,(y-12.25-k*2.4-.67*(r-7))/.99)
    }
    return [x,y,z+sin(a)**.52*sternum*(pec+collar+relief),.68+.32*sternum]
  })
  for(const s of [-1,1]){
    oval(bronze,s*7.46,28,0,6.51,2.68,3.53,-s*.37)
    strand(bronze,[[s*3.3,34,1.49,.61],[s*2.14,29,3.47,.73],[s*.3,26.32,5.91,.3]])
  }
  // The himation crosses the ribs and rolls over the left shoulder.
  for(let i=0;i<6;i++){
    const u=i/5
    strand(i===0||i===5?gold:cloth,[[-9,4+5*u,.37,.8],[-6,5+5*u,5.22,1.51],[-1,7.14+6*u,6.83,1.53],
      [5,12+7*u,7.64,1.55],[9-2*u,18+5*u,8.16,1.65],[13.1-5*u,26,5.38,1.67],
      [13.8-6*u,29.82,1.42,1.61],[12.43-4*u,29,-4.86,1.41],[9,23,-7,.59]],9,i===0||i===5?.24:.9)
  }
  for(const [r,c] of [[3.58,gold],[3,iron],[2.63,gold],[2,bronze],[1.01,fire]])
    oval(c,11,25.7,7.63+(4-r)*.36,r,r,.71,0,22)
  // Long bias folds, with a split and a woven gold selvage at the hem.
  for(let flap=0;flap<2;flap++)sheet(18,44,flap?iron:cloth,(i,t)=>{
    const u=i/18
    const a=3.4*t+.41*u+flap*.36
    const fold=sin(26*t+u*1.67)+.62*sin(53*t-u*.6)
    return [10+6*cos(a)+u*(35+flap*5+6*sin(t*5)),27-26*u-18*t-14*sin(u*PI)+2*fold*u*u+3*flap,
      -3.3+2*cos(a)-18*u+fold*(1+u*2),.89+fold*.24]
  },false)
}

function robes({lathe,oval}){
  const pleat=([x,y,z],a,i)=>{
    const u=i/4,r=1+(.072+.01*i)*sin(19*a+u*1.55)
    return [r*x,y+(1-u)*(3.41*sin(a+.74)+1.72*sin(3*a-.28)),r*z+7*(1-u)*cos(a),.87+.23*sin(19*a+u*1.55)]
  }
  lathe(cloth,[[-17,24,16.5],[-15,23,15],[-11,20.5,13.1],[-6,17.2,11.43],[2,10.83,6.4]],100,pleat)
  lathe(gold,[[-17.22,24.2,16.51],[-16.53,24.1,16.41]],100,(p,a)=>pleat(p,a,0))
  lathe(iron,[[-1,13.53,8.76],[3.83,9.03,6.53]],34)
  for(const y of [-1,3.73])lathe(gold,[[y,12.92-y*.83,8.51-y*.46],[y+.43,12.92-y*.83,8.51-y*.46]],36)
  for(let i=-5;i<=5;i++)oval(gold,11.76*sin(i*.258),1.56,8.11*cos(i*.258),.52,1.61,.52,-.5)
  oval(gold,0,1.42,8.11,2.86,2.91,.71)
  oval(iron,0,1.42,8.64,2.2,2.33,.47)
  oval(gold,0,1.42,8.92,1.38,1.41,.47)
}

function lighting(){
  return new T.ShaderMaterial({
    uniforms:{charge:{value:0},gust:{value:0},palm:{value:V()}},side:T.DoubleSide,vertexColors:true,
    vertexShader:`
      uniform float gust;
      varying vec3 n,p,tint,grain;
      void main(){
        vec3 cloth=position;
        float trailing=smoothstep(17.,43.,position.x)*smoothstep(4.,12.,-position.z);
        float wave=gust*9.-position.x*.31+position.y*.11;
        cloth.y+=trailing*(4.*sin(wave)+sin(2.71*wave));
        cloth.z+=trailing*3.*cos(wave*.72);
        vec4 v=modelViewMatrix*vec4(cloth,1.);
        n=normalMatrix*normal;
        p=v.xyz;
        tint=color;
        grain=position;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      uniform float charge;
      uniform vec3 palm;
      varying vec3 n,p,tint,grain;
      void main(){
        vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
        vec3 V=-normalize(p);
        vec3 lamp=(viewMatrix*vec4(palm,1.)).xyz-p;
        vec3 L=normalize(lamp);
        float edge=pow(max(0.,1.-dot(N,V)),3.);
        float fleck=fract(sin(dot(floor(grain*18.),vec3(31.117,11.329,7.83)))*437.81);
        float noise=(fleck-.5)*.115;
        vec3 key=normalize(vec3(.89,.51,.21));
        vec3 rim=normalize(vec3(-.77,.58,-.47));
        float spec=pow(max(0.,dot(N,normalize(V+key))),21.);
        float back=max(0.,dot(N,rim));
        vec3 ice=vec3(.18,.56,1.35);
        vec3 c=tint*(vec3(.074,.089,.17)+vec3(1.41,1.19,.93)*max(0.,dot(N,key))+.41*back);
        c+=spec*vec3(.37,.27,.19)+edge*vec3(.15,.21,.27)+ice*pow(back,3.)*(.63+edge);
        c+=ice*(.085+1.29*charge)*(edge+.29+max(0.,dot(N,L)))/(1.+.00111*dot(lamp,lamp));
        if(tint.g>.97)c=vec3(2.,5.,9.);
        gl_FragColor=vec4(c*(1.+noise),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

export async function createZeus(){
  const root=new T.Group(),material=lighting()
  root.name='Zeus • The Thunderer'
  const part=(base,f,x=0,y=0,z=0)=>sculpt(base,x,y,z,f,material)
  const figure=new T.Group()
  figure.scale.setScalar(.01)
  root.add(figure)
  const torso=part(figure,trunk,0,48,0)
  const cranium=part(torso,face,0,42,1.43)
  part(figure,robes,0,48,0)
  const arms=[]
  for(const s of [-1,1]){
    // The rear foot is turned out and anchored while the front knee
    // bends above its ankle. Independent pivots keep both feet planted.
    const knee=V(s*16,s<0?24:22,s*12),ankle=V(s*25,3,s*13)
    const leg=part(figure,({lathe,oval})=>{
      lathe(bronze,[[0,5.3,5.6],[8,5.93,6.3],[15,5.31,5.33],[21,3.42,4.05],[25,3.62,3.37]])
      oval(bronze,0,23.9,0,3.63,4,4.2)
    })
    align(leg,V(s*5.41,46,0),knee,24)
    const shin=part(figure,({lathe})=>{
      lathe(bronze,[[0,3.2,3.4],[6,4.1,4.67],[10,3.88,4.2],[17,2.2,2.5],[22,1.92,2.14]])
      lathe(iron,[[9,4.67,5.11],[17,2.91,3.04],[21,2.38,2.68]])
      for(const [y,w] of [[9,4.62],[19,2.9]])lathe(gold,[[y,w,w+.26],[y+.91,w,w+.24]])
    })
    align(shin,knee,ankle,22)
    const foot=part(figure,({oval})=>{
      oval(bronze,0,2.61,1.47,2.33,2.48,4.49)
      oval(iron,0,1.01,3.86,2.81,1.03,7.1)
      oval(gold,0,1.81,6,2.81,1.33,1.61)
    },ankle.x,0,ankle.z)
    foot.rotation.y=s*.89
    const arm=part(torso,({oval,lathe})=>{
      oval(bronze,0,0,0,4.63,5.13,4.76,0,16)
      lathe(bronze,[[0,3.4,3.61],[5,3.8,3.86],[8,3.33,3.55],[13,2.76,2.8],[16,2.65,2.7]])
      oval(bronze,0,8.76,1,3.32,5.77,3.11)
      for(let j=0;j<2;j++)lathe(gold,[[4+j,3.99,4.1],[4.51+j,4,4.11]])
    })
    const forearm=part(torso,({oval,lathe})=>{
      oval(bronze,0,.21,0,2.86,3.11,2.96)
      lathe(bronze,[[0,2.78,2.61],[4,3.54,3.67],[7,3.01,3.11],[13,1.79,2.06],[15,1.87,2.13]])
      lathe(iron,[[6,3.43,3.63],[14,2.19,2.27]])
      for(const [y,w] of [[6,3.7],[7,3.46],[12,2.67],[13,2.54]])lathe(gold,[[y,w,w+.17],[y+.63,w,w+.16]])
    })
    const fist=part(torso,({oval,strand})=>{
      oval(bronze,0,0,0,2.53,2.93,1.79)
      strand(bronze,[[-s*1.32,-1.91,0,.91],[-s*2.63,.4,1,.86],[-s*1.24,2.41,1.68,.53]])
      for(let j=0;j<4;j++){
        const x=s*(j-1.5)*1.17
        strand(bronze,[[x,.71,0,.78],[x,2.79,0,.69],[x*1.28,s>0?4.81:3.12,1.44,.63,1,s>0?0:.29],
          [x*1.28,s>0?6.11-.38*Math.abs(1-j):1.45,s>0?2.23:2.73,.49,1,s>0?0:1]])
      }
    })
    arms.push({arm,forearm,fist})
  }
  const hand=new T.Object3D()
  hand.position.set(0,1,1.65)
  arms[0].fist.add(hand)
  function align(bone,start,end,length){
    const dir=end.clone().sub(start)
    bone.position.copy(start)
    bone.scale.y=dir.length()/length
    bone.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
  }
  // Clavicle, elbow and wrist targets are expressed in the twisting
  // ribcage frame. Sphere interpolation preserves the length of each limb.
  function pose(windup=0,release=0){
    const pull=windup*(1-release)
    const lunge=release*release
    const yaw=-.39*pull+.48*release
    torso.rotation.set(-.14*pull+.38*release,yaw,-.061*pull+.14*release,'YXZ')
    cranium.rotation.set(.31+.12*pull-.29*release,-yaw,-.074)
    function swing(start,ready,raised,cast,end,length){
      const a=V(0,1,0)
      const target=dir=>new T.Quaternion().setFromUnitVectors(a,V(...dir).normalize())
      const q=target(ready).slerp(target(raised),windup)
      q.slerp(target(cast),Math.min(1,release/.61))
      if(release>.61)q.slerp(target(end),(release-.61)/.39)
      return a.applyQuaternion(q).multiplyScalar(length).add(start)
    }
    const shoulder=V(-12,25.5,0)
    const elbow=swing(shoulder,[-14,-7,3],[-13,8,-4],[-9,8,10],[1,-3,15],16)
    const wrist=swing(elbow,[-5,12,9],[-6,13,-6],[1,6,13],[9,-8,11],15)
    const far=V(12,25.5,0)
    const reach=swing(far,[13,-7,4],[12,2,12],[14,-4,3],[8,-12,-6],16)
    const brace=swing(reach,[11,-8,6],[10,-2,10],[10,-9,3],[10,-8,-6],15)
    for(const [i,a,b,c] of [[0,shoulder,elbow,wrist],[1,far,reach,brace]]){
      const {arm,forearm,fist}=arms[i]
      align(arm,a,b,16)
      align(forearm,b,c,15)
      fist.position.copy(c)
      fist.rotation.set(i?1.03:.83*release,i?.51:0,i?-1.79:.23-2.59*lunge)
    }
    arms[0].fist.extend(T.MathUtils.smoothstep(release,.53,.74))
    material.uniforms.charge.value=pull
    material.uniforms.gust.value=windup+release*.61
    hand.getWorldPosition(material.uniforms.palm.value)
  }
  pose()
  return {root,hand,pose}
}
