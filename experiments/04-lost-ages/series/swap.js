// Retire only the previous GLB's private buffers. Scene probes and shared
// sprite geometry belong to the renderer and must survive a change.
export function retire(root){
  root.removeFromParent()
  const owned=new Set()
  root.traverse(object=>{
    if(object.geometry&&!object.isSprite)owned.add(object.geometry)
    for(const material of [object.material].flat()){
      if(!material)continue
      owned.add(material)
      for(const [name,value] of Object.entries(material))
        if(value?.isTexture&&name!=='envMap')owned.add(value)
    }
  })
  for(const item of owned)item.dispose()
}

export function selected(id){
  document.body.dataset.vehicle=id
  const url=new URL(location.href)
  url.searchParams.set('vehicle',id)
  url.searchParams.delete('car')
  try{history.replaceState(history.state,'',url)}catch{}
  try{localStorage.setItem('sp-selection',id)}catch{}
}
