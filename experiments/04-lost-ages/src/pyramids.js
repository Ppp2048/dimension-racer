import * as T from 'three'

// The scan is fairly dark and has mouldings at its edges. Sample only its
// dressed faces, and keep the mineral grain separate from the cut joints.
const cuts=[
  [1,209,186,391],[199,213,356,389],[370,210,579,391],
  [593,211,761,391],[778,205,1016,391],[52,526,198,702],
  [212,525,484,704],[501,525,675,704],[702,523,928,698],
  [92,721,257,826],[274,721,531,828],[546,721,807,825]
]
function limestone(map,normalMap,rock){
  const material=new T.MeshStandardMaterial({
    map,normalMap,normalScale:new T.Vector2(.78,.78),
    roughness:.93,vertexColors:true,color:0xe5c398
  })
  material.onBeforeCompile=shader=>{
    shader.uniforms.erosion={value:rock}
    shader.vertexShader='varying vec2 vFace;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vFace=vec2(position.x+position.z,position.y);
    `)
    shader.fragmentShader='uniform sampler2D erosion; varying vec2 vFace;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 bed=texture2D(map,vMapUv).rgb;
      float seams=texture2D(erosion,vFace*.117+vMapUv*.31).g;
      float stains=texture2D(erosion,vFace*vec2(.037,.018)).g;
      float pits=texture2D(erosion,vFace*.62).g;
      diffuseColor.rgb*=2.*(.52+bed*1.74)*(.17+seams*1.13+stains*.81+pits*.43);
    `)
  }
  return material
}

// Each course joins the next on the same square. The faces lean back,
// with a broken lip and a darker joint at each end of every stone.
export function courses(variant,close){
  let seed=8853+variant
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const positions=[],colors=[],uv=[],indices=[]
  const apex=[1.15,2.6,4.3][variant]
  const slope=[1.34,1.28,1.31][variant]
  const layers=[]
  let radius=75
  while(radius>apex){
    const step=Math.min(radius-apex,.54+random()*.35+.1*radius/75)
    layers.push({radius,step,y:(75-radius)*slope,h:step*slope,tone:.92+random()*.15})
    radius-=step
    if(radius-apex<.17)break
  }

  // The dune field can expose as much as ten metres of foundation.
  for(let i=1;i<=12;i++){
    layers.push({radius:75+i*.06,step:.06,y:-i*1.21,h:1.21,tone:.9+random()*.12})
  }
  for(let side=0;side<4;side++){
    const a=[1,0,-1,0][side],b=[0,1,0,-1][side]
    // Parameterise each face along its base, with +Z as the first normal.
    function vertex(x,y,z,u,v,tint){
      positions.push(a*x+b*z,y,a*z-b*x)
      uv.push(Math.round(u*65535),Math.round((1-v)*65535))
      // Reserve headroom above white for the pale cap and chipped lips.
      const level=Math.min(255,Math.round(tint*127.5))
      colors.push(level,level,level)
    }
    for(const {radius:r,step,y,h,tone} of layers){
      const finish=y+h
      const last=r-step<=radius+.01
      let x=-r
      while(x<r){
        const length=close?1.38+random()*1.87:4.1+random()*4.2
        const end=x+length+.78>=r?r:x+length
        const mid=(x+end)*.5
        // A ragged island of pale casing survives just below one summit.
        const casing=variant===0&&r<16+2.2*Math.sin(mid*.49+side)+random()*2.7
        const split=mid-9*Math.sin(side+variant)-.65*Math.sin(y*.53)-.25*y
        const scar=Math.max(0,1-Math.abs(split)*.42)*Math.max(0,1-Math.abs(y-43)*.05)
        const spall=random()**5
        const wash=.08*Math.sin(y*.34+mid*.11)+.06*Math.sin(mid*.67+Math.sin(.52*y))
        const toneHere=tone*(1+wash-.22*scar)*(casing?1.45:.9+random()*.24-.12*spall)
        const cut=cuts[Math.floor(random()*cuts.length)]
        const columns=close?4:2
        for(let j=0;j<columns;j++){
          const joint=close&&(j===0||j===3)
          const t=close?[0,.021+random()*.04,.94+random()*.04,1][j]:j
          const along=(x+(end-x)*t)/r
          // Distant facets share an edge, but still vary along a course.
          const edge=Math.abs(Math.abs(along)-1)<.0001
          const grain=Math.sin((edge?0:along*r)*2.9+y*5.13)
          const depth=joint?.27:!close?.17+.11*grain:.015+random()*.14+.13*spall
          const worn=joint?.51:!close?.38-.09*grain:depth+.13+random()*.15+scar*.16
          const foot=r-step*depth
          const lip=r-step*(casing&&!joint&&close?.96:Math.min(.79,worn))
          const chip=joint?.19:!close?.1+.08*grain:casing?.014:random()*.105+spall*.12
          const shade=toneHere*(joint?.48:close?1:.93+.12*grain)
          const u=(cut[0]+(cut[2]-cut[0])*t)/1024
          const v1=cut[3]/1024,v2=cut[1]/1024
          const k=positions.length/3
          vertex(along*foot,y,foot,u,v1,shade*(casing?.84:.63))
          vertex(along*lip,finish-chip*h,lip,u,v2,shade)
          // Duplicate the edge so the vertical and sky-facing planes
          // carry independent normals and the lip catches raking light.
          vertex(along*lip,finish-chip*h,lip,u,v2,shade*1.06)
          vertex(along*(r-step),finish,r-step,u,v1,shade*.68)
          if(j){
            indices.push(k-4,k,k+1,k-4,k+1,k-3,k-2,k+2,k+3,k-2,k+3,k-1)
          }
        }
        x=end
      }
      // Close the joints underneath the stone. The outermost groove is
      // recessed slightly, so a flat ledge must reach under the next bed.
      const k=positions.length/3,d=r-step
      const back=last?0:Math.max(0,d-.38)
      vertex(-d,finish,d,0,0,.6)
      vertex(d,finish,d,1,0,.6)
      vertex(-back,finish,back,0,.13,.48)
      vertex(back,finish,back,1,.13,.48)
      indices.push(k,k+1,k+2)
      if(!last)indices.push(k+2,k+1,k+3)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  geometry.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const normals=Int8Array.from(geometry.attributes.normal.array,n=>Math.round(n*127))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true))

  return geometry
}

export function pyramids(scene,objects,block,joints,rock,masonry){
  const material=limestone(block,joints,rock)
  const shapes=masonry.map(pair=>pair.map(({index,position,normal,color,uv})=>{
    const g=new T.BufferGeometry()
    g.setIndex(new T.BufferAttribute(index,1))
    g.setAttribute('position',new T.BufferAttribute(position,3))
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    g.setAttribute('color',new T.BufferAttribute(color,3,true))
    g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
    g.computeBoundingSphere()
    return g
  }))
  const monuments=objects.filter(o=>o.type==='Pyramid').map((o,i)=>{
    const shape=shapes[i%shapes.length]
    const mesh=new T.Mesh(shape[0],material)
    mesh.name='Pyramid'
    mesh.position.set(o.x,0,-o.s)
    mesh.rotation.y=i*Math.PI*.5
    mesh.scale.setScalar(o.scale)
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    return {mesh,shape,o}
  })
  return function update(x,s){
    for(const {mesh,shape,o} of monuments){
      const distance=Math.hypot(x-o.x,s-o.s)-o.halfX
      mesh.visible=distance<1260
      const near=distance<(mesh.geometry===shape[1]?315:280)
      mesh.geometry=shape[near?1:0]
    }
  }
}
