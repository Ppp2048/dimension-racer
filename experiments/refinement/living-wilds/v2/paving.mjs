// Derive one reusable tile from Open Painter's pigment and roughness and the CC0 rock microstructure.
// All inputs remain separate. Both Blender and the web build consume the same derived maps.
import {PNG} from 'pngjs'
import jpeg from 'jpeg-js'
import {readFileSync,writeFileSync} from 'node:fs'
const file=n=>new URL((n.startsWith('cliff_side/')?'../textures/':'./')+n,import.meta.url)
const png=n=>PNG.sync.read(readFileSync(file(n))).data
const stone=jpeg.decode(readFileSync(file('cliff_side/cliff_side_diffuse_1k.jpg'))).data
const base=png('granite_BASE_COLOR.png'),rough=png('granite_ROUGHNESS.png')
const grain=png('cliff_side/cliff_side_roughness_1k.png')
const size=1024
const shade=new PNG({width:size,height:size}),microsurface=new PNG({width:size,height:size})
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const a=4*(j*size+i),b=4*((j>>1)*512+(i>>1))
 const albedo=(stone[a]+2*stone[a+1]+stone[a+2])*.25
 const patina=Math.max(.25,Math.min(1.41,.16+albedo/127+(base[b]-164)/105))
 for(let k=0;k<3;k++){
  shade.data[a+k]=Math.min(255,Math.round(patina*base[b+k]*1.09))
  microsurface.data[a+k]=Math.round(.55*rough[b]+.45*grain[a])
 }
 shade.data[a+3]=microsurface.data[a+3]=255
}
writeFileSync(file('Paver_BASE_COLOR.png'),PNG.sync.write(shade))
writeFileSync(file('Paver_ROUGHNESS.png'),PNG.sync.write(microsurface))
