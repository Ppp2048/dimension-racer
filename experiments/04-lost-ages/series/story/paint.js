// Paint for the cars that belong to somebody. Only the shell is painted; the splitter, arches,
// skirts, vents, mirrors, wing and diffuser keep the car's own bare carbon.
const shell=/^(Doors|Hood|Hood006|Rear_Top_part|Rear_bumper|Top|Plane012)_/
/** Tara's Zonda: a green so deep it is black until the light finds it, on gold wheels. */
export function emerald(root){
  root.traverse(o=>{
    if(!o.isMesh||Array.isArray(o.material))return
    const m=o.material
    if((m.name==='Pearl'||m.name==='Clear carbon')&&shell.test(o.name)){
      const p=o.material=m.clone();p.name='Pearl';p.map=p.normalMap=p.roughnessMap=p.metalnessMap=null
      p.color.setHex(0x08704a);p.roughness=.30;p.metalness=.62;p.envMapIntensity=2.1
      if('clearcoat' in p){p.clearcoat=1;p.clearcoatRoughness=.03;if('clearcoatNormalMap' in p)p.clearcoatNormalMap=null}
      if('sheen' in p){p.sheen=0}
    }
  })
  for(const id of ['FL','FR','RL','RR'])root.getObjectByName('Wheel'+id)?.traverse(o=>{
    if(!o.isMesh||!/^(Satin graphite|Forged)$/.test(o.material.name))return
    const g=o.material=o.material.clone();g.map=null;g.color.setHex(0xa8741f);g.metalness=.95;g.roughness=.27;g.envMapIntensity=2
  })
  return root
}
