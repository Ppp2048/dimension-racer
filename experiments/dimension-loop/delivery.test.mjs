import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {engines,donors} from './engines.mjs'
import {modelFile} from './policy.mjs'
import {loadModel} from './models.mjs'
import {chapters,labels,validCar} from './chapters.mjs'

const base='http://127.0.0.1:'+(process.env.TOUR_PORT||5270)
const root=resolve(import.meta.dirname,'..')
const index=JSON.parse(readFileSync(resolve(import.meta.dirname,'.packed/index.json'),'utf8'))

test('engine bank matches the selected source and served WAV bytes',async()=>{
 const {supplied}=await import('../wilds-journey/dist/engines.mjs')
 const dir=resolve(import.meta.dirname,'fleet/local-audio')
 const active=resolve(dir,'active.json')
 const expected=existsSync(active)&&process.env.TOUR_SHARED_AUDIO!=='1'?JSON.parse(readFileSync(active,'utf8')):{}
 assert.deepEqual(supplied,expected)
 const credits=await (await fetch(base+'/wilds/motors/ENGINE-CREDITS.txt')).text()
 assert.equal(credits.includes('Local engine recordings'),!!expected.nocturne)
 for(const [id,{tracks}] of Object.entries(expected)){
   assert.ok(engines.slice(2).includes(id))
   assert.equal(tracks.length,id==='nocturne'?3:2)
   for(const file of tracks){
     const wav=readFileSync(resolve(dir,file))
     const response=await fetch(base+'/wilds/motors/audio/'+file)
     assert.equal(response.status,200)
     assert.deepEqual(Buffer.from(await response.arrayBuffer()),wav)
     assert.equal(wav.readUInt32LE(24),24000)
     assert.equal(wav.readUInt16LE(22),1)
     const samples=new Int16Array(wav.buffer,wav.byteOffset+44,(wav.length-44)/2)
     const rms=Math.sqrt(samples.reduce((a,x)=>a+x*x,0)/samples.length)/32768
     assert.ok(rms>.06&&rms<.19,file+' level')
     let delta=0
     for(let i=1;i<samples.length;i++)delta=Math.max(delta,Math.abs(samples[i]-samples[i-1]))
     assert.ok(Math.abs(samples[0]-samples.at(-1))<=delta,file+' loop join')
   }
 }
})

test('new fleet rigs are packed for both Tour drivers',()=>{
 const folder=resolve(import.meta.dirname,'fleet/3c683b8')
 const fleet=readdirSync(folder).filter(f=>f.endsWith('.glb'))
 assert.equal(engines.length,labels.length)
 assert.deepEqual(engines.slice(2).sort(),Object.keys(donors).sort())
 assert.deepEqual(fleet.sort(),engines.slice(2).map(id=>id+'.glb').sort())
 assert.equal(fleet.length+2,labels.length)
 assert.equal(new Set(labels).size,labels.length)
 for(const i of [-1,1.5,NaN,labels.length,'3'])assert.equal(validCar(i),false)
 for(const filename of fleet){
   const stem=filename.slice(0,-4)
   const body=readFileSync(resolve(folder,filename))
   const doc=JSON.parse(body.toString('utf8',20,20+body.readUInt32LE(12)))
   const nodes=new Map(doc.nodes.map(n=>[n.name,n]))
   for(const name of ['Chassis','Cockpit'])assert.ok(nodes.get(name)?.children?.length,filename+' '+name)
   assert.ok(nodes.get('Cockpit').children.length>=14,filename+' updated cabin')
   for(const layer of [0,1]){
     const wav=stem+'-'+layer+'.wav'
     const raw=readFileSync(resolve(folder,'audio',wav))
     assert.equal(raw.toString('ascii',0,4),'RIFF')
     assert.deepEqual(readFileSync(resolve(root,'wilds-journey/dist/motors/audio',wav)),raw)
   }
   for(const id of ['FL','FR','RL','RR']){
     const hub=nodes.get('Wheel'+id)
     assert.ok(hub.translation[1]>.2&&hub.translation[1]<.6,filename)
     assert.deepEqual(nodes.get('Caliper'+id).translation,hub.translation)
   }
   for(const key of ['Head','Tail','Glass'])assert.ok(doc.materials.some(m=>m.name===key),filename)
   const builds=['wilds-journey','04-unfinished-world'].map(project=>{
     const key=Object.keys(index).find(p=>p.startsWith(project+'/dist/assets/'+stem+'-')&&p.endsWith('.glb'))
     assert.ok(key,project+' '+stem)
     assert.equal(index[key].source,body.length)
     return index[key].name
   })
   assert.equal(builds[0],builds[1])
 }
})

test('every Tour model type goes through the delivery policy',()=>{
  for(const name of ['pyramid.glb','assets/Sphinx.GLB','models/car.bin','asset/models/terrain.bin','models\\tree.bin'])
    assert.ok(modelFile(name),name)
  for(const name of ['textures/sky.webp','lighting/bake.bin','models/README.md','sky.frag'])
    assert.ok(!modelFile(name),name)
})

test('the browser-facing server delivers the verified GLBs and exact model bytes',async()=>{
  const unique=new Set()
  for(const dir of ['wilds-journey/dist','04-unfinished-world/dist','02-celestial-divide/public',
      '03-glitched-reality/public','04-lost-ages/public']){
    for(const file of readdirSync(resolve(root,dir),{recursive:true})){
      const path=dir+'/'+file.replaceAll('\\','/')
      if(dir.endsWith('/public')&&file==='car.glb'){
        assert.ok(!index[path],path)
        continue
      }
      if(modelFile(path))assert.ok(index[path],path)
    }
  }
  for(const [file,row] of Object.entries(index)){
    const [project,,...parts]=file.split('/')
    const chapter=chapters.find(([,folder])=>folder===project)[0]
    const url=base+'/'+chapter+'/'+parts.join('/')
    if(file.endsWith('.bin')){
      const res=await loadModel(url)
      assert.ok(Buffer.from(await res.arrayBuffer()).equals(readFileSync(resolve(root,file))),file)
      continue
    }
    const response=await fetch(url)
    assert.equal(response.status,200,url)
    const data=Buffer.from(await response.arrayBuffer())
    const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
    assert.ok(gltf.extensionsUsed.includes('EXT_meshopt_compression'),file)
    assert.ok(data.equals(readFileSync(resolve(import.meta.dirname,'.packed',row.name))),file)
    assert.ok(row.bytes<=row.source,file)
    const contents={'reactor.glb':['Field','Yoke','Plasma','Cell','Stream'],'silk.glb':['Silk','Deck','Horizon'],
      'vault.glb':['Vault','Cutting','Daylight'],'pit.glb':['Rubber','Alloy','Vermilion'],'conduit.glb':['Graphite','Bronze','Plates','Discharge','IonBore','Deck','Horizon'],'current.glb':['Current']}
    const partsRequired=contents[parts.at(-1)]
    if(partsRequired){
      for(const name of partsRequired)assert.ok(gltf.nodes.some(n=>n.name===name),file+' is missing '+name)
    }
    if(file.includes('/Festival-v1-')){
      for(const name of ['Crown','Scutes','Macaque','Maple','Ginkgo'])
        assert.ok(gltf.nodes.some(n=>n.name===name))
    }
    if(file.endsWith('/sun-gallery.glb')){
      assert.ok(gltf.nodes.some(n=>n.name==='SunGallery'))
      assert.ok('_SECTION' in gltf.meshes[0].primitives[0].attributes)
      const actual=await fetch(base+'/ages/sun-gallery.glb')
      assert.ok(Buffer.from(await actual.arrayBuffer()).equals(data))
    }
    if(file.includes('SunVault-v1-')){
      for(const name of ['Ivory','Gilding','Indigo','Aether'])assert.ok(gltf.nodes.some(n=>n.name==='Vault_'+name))
      assert.equal(gltf.meshes.length,4)
    }
    if(file.endsWith('/pit.glb'))assert.ok(!gltf.nodes.some(n=>n.name==='Monitor'))
    if(file.endsWith('/observatory.glb')){
      for(const name of ['Meridian','Astrolabe'])assert.ok(gltf.nodes.some(n=>n.name===name),name)
      for(const name of ['Ashlar','Lapis','Porcelain','Electrum','Starlight'])
        assert.ok(gltf.materials.some(m=>m.name===name),name)
      const etag=response.headers.get('etag')
      assert.equal(etag,'"'+row.name+'"')
      assert.equal((await fetch(url,{headers:{'If-None-Match':etag}})).status,304)
    }
    unique.add(row.name)
  }
  assert.ok(Object.keys(index).some(path=>path.includes('/Festival-v1-')))
  assert.ok(index['wilds-journey/dist/pit.glb'])
  assert.ok(unique.size>=22)
  assert.ok(!Object.keys(index).some(p=>/\/car(-[\w-]+)?\.glb$/.test(p)))
  assert.ok(index['wilds-journey/dist/sun-gallery.glb'])
  assert.ok(index['wilds-journey/dist/reactor.glb'])
  for(const kit of ['current','silk','conduit','vault'])assert.ok(index['wilds-journey/dist/'+kit+'.glb'])
  assert.equal(index['04-unfinished-world/dist/vault.glb'].name,index['wilds-journey/dist/vault.glb'].name)
  assert.ok(!Object.keys(index).some(path=>path.includes('/Lunation-')))
  assert.ok(index['wilds-journey/dist/observatory.glb'])
  const html=await (await fetch(base+'/valdora/')).text()
  const main=html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1]
  for(const id of ['valdora','celestial','glitched','ages','wilds']){
    const response=await fetch(base+'/'+id+'/'+main,{method:'HEAD'})
    assert.equal(response.url,base+'/wilds/'+main)
    assert.equal(response.status,200)
  }
})
