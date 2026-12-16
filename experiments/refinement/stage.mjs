import fs from 'node:fs'
import path from 'node:path'
const id=process.argv[2],d=id+'/v2/',wild=id==='living-wilds',lost=id==='lost-ages',glitch=id==='glitched-reality'
const src=wild?id+'/':lost?'../lost-ages/':'../environments/'+id+'/'
const read=p=>fs.readFileSync(p,'utf8')
const write=(p,s)=>fs.writeFileSync(d+p,s)
for(const p of wild?['exports/layout.json']:lost?['routes.json','atmosphere.js']:glitch?['routes.json','views.json','light.js','Eventide.png','Gneiss.png']:['layout.json'])fs.copyFileSync(src+p,d+path.basename(p))
const check=read(src+'check.mjs')
const base=read('living-wilds/check.mjs')
write('check.mjs',base.slice(0,base.indexOf('scene.updateMatrixWorld')).replace("./exports/'+(process.argv[2]||'Wilds-web.glb')","'+(process.argv[2]||'Web.glb')").replace('doc.images.length','doc.images?.length')+check.slice(check.indexOf('scene.updateMatrixWorld')).replace('./exports/layout.json','./layout.json'))
if(lost)write('atmosphere.js',read(src+'atmosphere.js')
 .replace('const target =', "const legacy=location.search.includes('Before')||location.search.includes('fullAO')\n const target =")
 .replace('samples:2','samples:legacy?2:0')
 .replace('screen.add(new T.Mesh', "if(!legacy)pass.fragmentShader=pass.fragmentShader.replace('i<=18','i<=8').replace('float(i)/18.', 'float(i)/8.').replace('occ*.205','occ*.46125')\n screen.add(new T.Mesh"))
if(glitch)write('light.js',read(src+'light.js').replace("if(kind==='Prism') m.side=T.DoubleSide","if(kind==='Prism'){m.side=T.DoubleSide;m.transmission=0;m.forceSinglePass=true} // Custom shader already refracts the panorama."))
write('index.html',read(src+'index.html').replace(/scaffold|pilot/ig,'R2'))
let code=read(src+'preview.js').replace(/import \{ ?(?:MeshoptDecoder|KTX2Loader) ?\}.*\n/g,'').replace(/^const ktx=.*/m,'').replace(/new GLTFLoader\(\).*?\.loadAsync\(.*?\.glb'\)/,'load('+ (lost||glitch?'r':'renderer')+')').replace('./exports/layout.json','./layout.json').replace('./textures/ahornsteig','../textures/ahornsteig')
if(wild)code=code.replace('requestAnimationFrame(animate)\n}catch','start(asset,scene,renderer,()=>camera,draw)\n}catch').replace('o.castShadow=!/river','o.castShadow=!/Bloom|White_veil|river')
else if(lost)code=code.replace('bar.firstChild.click()', 'bar.firstChild.click();start(gltf,scene,r,()=>cam,render)')
else if(glitch)code=code.slice(0,code.indexOf(' if(!draft){'))+' start(model,scene,r,()=>cam,render,phase)\n'+code.slice(code.lastIndexOf('}catch'))
else code=code.replace('menu.firstChild.click()', 'menu.firstChild.click();start(asset,scene,renderer,()=>camera,draw)')
if(lost)code=code.replace('function spray(shader){','const fallTime={value:0}\nfunction spray(shader){\n shader.uniforms.fallTime=fallTime;shader.fragmentShader="uniform float fallTime;\\n"+shader.fragmentShader').replace('p.y*.009','p.y*.009+fallTime*.125').replace('()=>cam,render)','()=>cam,render,versionFlow())').replace('versionFlow()',"(location.search.includes('Before')?null:fallTime)")
write('preview.js',"import {load,start} from '../../runtime.js'\n"+code)
