import {profile} from './dynamics.js'
import {Box3,Matrix4,Vector3} from 'three'

// Contacts are in chassis metres, with the nose towards -Z. Deform from
// the intact mesh so repeated impacts cannot collapse the passenger cell.
export function crushRig(root,model){
  const {mass,track,wheelbase}=profile(model)
  const stiffness=model==='fastback'?.83:model==='hybrid'?1.2:1
  const shell=root.getObjectByName('Chassis')
  let panels=[],last,marks=[],bounds
  const v=new Vector3()
  function prepare(){
    bounds=new Box3()
    shell.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.geometry.attributes.position)return
      const matrix=new Matrix4()
      for(let n=mesh;n!==shell;n=n.parent){
        n.updateMatrix()
        matrix.premultiply(n.matrix)
      }
      const intact=mesh.geometry
      if(!intact.boundingBox)intact.computeBoundingBox()
      bounds.union(intact.boundingBox.clone().applyMatrix4(matrix))
      const damaged=intact.clone()
      mesh.geometry=damaged
      panels.push({mesh,matrix,inverse:matrix.clone().invert(),intact,damaged})
    })
  }
  function repair(){
    for(const p of panels){
      p.mesh.geometry=p.intact
      p.damaged.dispose()
    }
    panels=[];marks=[];last=undefined
  }
  function contact(event){
    if(!shell||!event||event===last)return
    last=event
    const {deltaV,point}=event
    if(!(deltaV>2.5)||!Number.isFinite(deltaV)||!point?.every(Number.isFinite)||point.length!==3)return
    if(!panels.length)prepare()
    const [px,py,pz]=point
    const side=Math.abs(px)>.65&&Math.abs(pz)<1.75
    const sx=Math.sign(px),sz=Math.sign(pz)||-1
    const x=side?(sx>0?bounds.max.x:bounds.min.x):Math.max(-.82,Math.min(.82,px))
    const z=side?pz:sz>0?bounds.max.z:bounds.min.z
    // Approximate elastic threshold and plastic collapse, in joules.
    const energy=.5*mass*(deltaV-2.5)**2
    const depth=1-Math.exp(-((energy/(180000*stiffness))**.75))
    const height=Math.max(.18,Math.min(.94,py))
    // Limit work and retain the strongest deformation in each region.
    const zone=side?'s'+sx+Math.round(pz):'e'+sz+Math.round(x)
    const previous=marks.find(m=>m.zone===zone)
    if(previous){
      const added=depth*(1-previous.depth)
      previous.height+=(height-previous.height)*added/(previous.depth+added)
      previous.depth+=added
    }
    else marks.push({zone,side,x,z,sx,sz,depth,height})
    for(const {matrix,inverse,intact,damaged} of panels){
      const src=intact.attributes.position,dst=damaged.attributes.position
      for(let i=0;i<src.count;i++){
        v.fromBufferAttribute(src,i).applyMatrix4(matrix)
        const {x,y,z}=v
        let dx=0,dz=0,lift=0
        for(const m of marks){
          const across=m.side?z-m.z:x-m.x
          const inside=m.side?x-m.x:z-m.z
          const vertical=y-m.height
          const reach=m.side?track*.32:wheelbase*.43
          const f=1-(across/(.48+.82*m.depth))**2-(inside/reach)**2-(vertical/(.47+.42*m.depth))**2
          if(f<=0)continue
          const a=m.depth*f*f
          // Crumple along the inward normal, bend the hood up and
          // spread the outer panel laterally. Retain the sill and roof.
          const fold=Math.sin(26*Math.abs(inside)+across*3.4)
          const shear=across*a*.22
          if(m.side){
            dx-=m.sx*(.25+.035*fold)*a
            dz+=shear
          }else{
            dz-=m.sz*.56*a
            dx+=shear
          }
          lift+=a*(.078*fold+.03*Math.cos(across*17)+.13*Math.tanh(vertical*9))
        }
        v.set(x+Math.max(-.26,Math.min(.26,dx)),y+Math.max(-Math.max(0,y-.08),Math.min(.2,lift)),z+Math.max(-.55,Math.min(.55,dz))).applyMatrix4(inverse)
        dst.setXYZ(i,v.x,v.y,v.z)
      }
      dst.needsUpdate=true
      damaged.computeVertexNormals()
      damaged.computeBoundingBox()
      damaged.computeBoundingSphere()
    }
  }
  let host,previousHits=0
  function sync(state){
    if(host!==state||state.hits<previousHits)repair()
    host=state;previousHits=state.hits
    contact(state.strikePoint)
  }
  return {contact,repair,sync}
}
