import {Box3,Sphere} from 'three'

// What the wet marble and the paint reflect is small, soft and faint. Leave
// out the scenery that never shows there, and swap the far mountains for a
// coarse cut of the same rock. The view through the windscreen is untouched.
const buried=/^(Keel|KeelFar|Podium|CausewayFar|(Sanctuary|Satellite) cliffs|Aqueduct (marble|brass)|Speed trap|Boost strip)$/
// The bodywork stands between these parts and the road behind it.
const inside=/^(Cockpit|Caliper|WheelF|WheelR(?!.*(Tyre|Tread)))/
// Under the shell, or smaller than a shadow's soft edge.
const shaded=/^(Cockpit|Caliper|Wheel.*(Carbon|Steel|Rim edge|rotor|Inlay|Chrome|Trim|Dark))/
const markers=/^(Hidden board|Drift zone|Speed trap|Boost strip)$/
let far=[],pause=0
// None of the three driving views can see past the rims or into the wheel
// well. Photographs and the garage still show every part of the car.
const unseen=/^(Caliper|Wheel.*(rotor|Carbon|Steel)$|Cockpit_Steering|Cockpit.*(legends|Tachometer|information|Knurled))/
const trimmed=new WeakMap()
export function trim(root,driving){
  let parts=trimmed.get(root)
  if(!parts){
    parts=[]
    root.traverse(o=>{if(o.isMesh&&o.visible&&unseen.test(o.name))parts.push(o)})
    trimmed.set(root,parts)
  }
  for(const o of parts)o.visible=!driving
}
/** Skip roadside markers while they are no wider than a pixel or two. */
export function distance(scene,eye){
  if(pause--<=0){
    far=[];pause=240
    scene.traverse(o=>{if(markers.test(o.name)){
      const at=new Box3().setFromObject(o).getBoundingSphere(new Sphere())
      far.push({at,items:[]})
      o.traverse(m=>{if(m.isMesh)far.at(-1).items.push([m,m.userData.mask??=m.layers.mask])})
    }})
  }
  for(const {at,items} of far){
    const mask=at.center.distanceTo(eye)-at.radius<620
    for(const [m,on] of items)m.layers.mask=mask?on:0
  }
}
let hidden=[],coarse=[],fine=[],age=0

function survey(scene){
  hidden=[];coarse=[];fine=[]
  const walk=(o,gone)=>{
    gone||=o.userData.unreflected||buried.test(o.name)||o.isMesh&&inside.test(o.name)
    if(o.isMesh){
      if(o.castShadow&&shaded.test(o.name))o.castShadow=false
      if(o.userData.reflectedOnly)coarse.push(o)
      else if(o.userData.reflectedAs)fine.push(o)
      else if(gone)hidden.push(o)
    }
    for(const child of o.children)walk(child,gone)
  }
  walk(scene,false)
}

/** Draw a reflection. The road mirror also drops what lies out of its sight. */
export function reflecting(scene,road,draw){
  // Cars and cliffs keep arriving while the world loads.
  if(age--<=0){survey(scene);age=90}
  const away=road?[...fine,...hidden]:fine,masks=away.map(o=>o.layers.mask)
  for(const o of away)o.layers.mask=0
  for(const o of coarse)o.layers.mask=1
  try{draw()}
  finally{
    away.forEach((o,i)=>o.layers.mask=masks[i])
    for(const o of coarse)o.layers.mask=0
  }
}
