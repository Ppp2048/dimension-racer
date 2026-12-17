// Select the environment stages of upstream Renderer, preserving their relative order.
export function renderer(s){
 const part=(a,b)=>{
   const start=s.indexOf(a),end=b?s.indexOf(b,start+1):s.length
   if(start<0||end<0)throw Error('Missing renderer section '+a)
   return s.slice(start,end)
 }
 const modules='bosco surface-images lamp-field light nature crinale onda fidelity reflection-band signage surface landscape road road-bands weather villages sun-cache optics reconstruct tunnels cascata osservatorio sprigs ivy falesia pietra argine soil-view sottobosco bridges basin route'
 const imports=s.split('\n').filter(l=>l.startsWith('import ')&&(l.includes("'three'")||modules.split(' ').some(k=>l.includes("'./"+k+".js'")))).join('\n')
 return imports+`
import {chunkId} from './chart.js'
const V=T.Vector3
`+part('function target(','  constructor(canvas,report)')+`
  constructor(renderer,camera,scene){
    this.canvas=renderer.domElement
    this.r=renderer
    this.r.info.autoReset=false
    this.scene=scene
    this.scene.matrixWorldAutoUpdate=false
    this.camera=camera
    this.look={enabled:false,cut:false}
    this.lens=null
    this.keys=new Set()
`+part('    this.camera.layers.enable(1)','    this.barriers=')+
 part('    this.scale=1','    this.look=')+
 part('    this.view=profiles','    this.garage=')+`
  }
`+part('  async prepare(','    const [maps,data')+`
    const [maps,habitat,loam,windTable]=await Promise.all([
      fetchMaps([...surfaceFiles,'botany.webp'],notify,images),habitatData(),boscoData(),ondaData()])
    maps.bosco={value:loam}
    maps.onda={value:windTable}
`+part('    maps.signs=', '    this.trails=')+`
    this.precipitation=new Rainfall(this.scene,this.u)
    this.u.crashLight={value:new T.Vector4(0,0,0,0)}
    const plate=document.createElement('canvas')
    plate.width=512;plate.height=144
    const ctx=plate.getContext('2d')
    ctx.fillStyle='#173740';ctx.fillRect(0,0,512,144)
    ctx.strokeStyle='#f6e3bc';ctx.lineWidth=5;ctx.strokeRect(8,8,496,128)
    ctx.fillStyle='#fff4de';ctx.textAlign='center';ctx.font='bold 69px Arial'
    ctx.fillText('VALDORA',256,96)
    this.u.districtPlate={value:new T.CanvasTexture(plate)}
    const [villages,bridges,basin,tunnels,ivy,sprigs,cascade,observatory,understory,relief,strata,bankBeds,crinale]=await Promise.all([
      loadVillages(this.u,this.r,images),loadBridges(this.u,images),loadBasin(this.u),loadTunnels(this.u,images),
      loadIvy(this.u),loadSprigs(this.u,habitat),loadCascata(this.u),loadObservatory(this.u),loadSottobosco(this.u),
      falesiaData(),pietraData(),argineData(),loadCrinale(this.u)])
    Object.assign(this,{villages,bridges,basin,tunnels,ivy,sprigs,cascade,observatory,understory,crinale})
    basin.crossings=bridges.root
    this.scene.add(...[villages,bridges,basin,tunnels,ivy,sprigs,cascade,observatory,understory,crinale].map(o=>o.root))
`+part('    this.materials=surfaceMaterials','    this.riva=')+
 '    this.scene.add(this.nature.root)\n'+part('    this.shadowCamera=', '    this.data[0]')+
 part('    this.setupPost()', '  model(id)')+
 part('  setFidelity(', '  updateCar(')
 .replace('this.chunks.delete(k);','this.keys.delete(chunkId(k));this.chunks.delete(k);')
 .replace('this.chunks.set(i,g)','g.name=chunkId(i);this.keys.add(g.name);this.chunks.set(i,g)')+
 part('  shadow(plan)', '  refine(s,').replace('this.cockpit.root.visible','this.camIndex===4')+`
  draw(s,time,orbit=false,still=false){
    this.r.info.reset()
    const {d,yaw}=s
    this.stream(d)
    this.rig.update(d,time)
    this.cascade.update(d,this.nature.density)
    this.observatory.update(d,time)
    this.villages.update(d)
    const u=this.u,a=heading(d)+yaw
    u.eyePos.value.copy(this.camera.position)
    u.playerPos.value.copy(this.car.position)
    u.playerDir.value.set(Math.sin(a),0,-Math.cos(a))
    u.brakePower.value=s.brake
    u.lampsOn.value=Math.max(u.under.value,s.lamps,u.dusk.value*.62,u.rainCloud.value*.895)
    u.forest.value=blend(d,forests,76)
    collectLamps(u.lampOutput.value,this.car,[])
    this.precipitation.update(s,this.camera,this.mainTarget.height)
`+part('    this.scene.updateMatrixWorld()\n    const around','    if(this.cockpit.root.visible){')
 .replace('this.cockpit.root.visible','this.camIndex===4')
 .replace(/    this.riva.update.+\n/,'')+
 part('    this.nature.selectPass(0)\n    this.optics.expose','    const restore=beginCoachView')+
 part('    const combined=this.mergeStrips').replace('      restore?.()','').replace('      if(cover)cover.visible=false','')
}
