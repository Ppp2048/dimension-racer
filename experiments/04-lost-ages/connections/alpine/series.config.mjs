// Optional garage build. Leave the survey, simulation and stock build untouched.
import {stack} from './series/brand.js'
import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
import {ownProcess} from './series/own-process.mjs'
const edits={
  'main.js':["    const input=this.input.read()\n","    const input=alpinePedals(this.input.read(),s)\n","import {clamp","import {alpinePedals} from '../series/pedals.js'\nimport {clamp","    this.applyPrefs()\n    this.state.reset()", "    if(params.has('metric'))this.prefs.imperial=params.get('metric')!=='1'\n    this.applyPrefs()\n    await (await import('./series.js')).equip(game,params.get('vehicle')||'porsche')\n    this.state.reset()"],
  'renderer.js':["    this.car.updateMatrixWorld()","    this.seriesSpeed=s.vel; this.seriesPose?.(s)\n    this.car.updateMatrixWorld()",
    "    cam.updateProjectionMatrix();cam.updateMatrixWorld()\n    this.u.eyePos.value.copy(cam.position)\n    this.car.visible","    this.director??=cinema(shots.alpine)\n    this.director.apply(cam,{s:d,car:this.car.position,forward:new T.Vector3(Math.sin(a),0,-Math.cos(a)),ready:!orbit&&!glance&&!driving&&this.camIndex<2&&Math.abs(vel)>3})\n    cam.updateProjectionMatrix();cam.updateMatrixWorld()\n    this.u.eyePos.value.copy(cam.position)\n    this.car.visible",
    "import * as T from 'three'\n","import * as T from 'three'\nimport {cinema} from '../series/cinema.js'\nimport {shots} from '../series/shots.js'\n"],
  'crossing-frame.js':["set('vehicle','strada-v1')","set('vehicle',car.series?.index?car.series.key:'strada-v1')"],
  'third-tunnel.js':["...departure(app),model:0","...departure(app),model:app.game.car.series?.index??0"]
}
// The road began as the MIT-licensed Strada project. LICENSE keeps that credit;
// everything a player reads carries this game's own name.
const mark='<div class="brand" style="width:min(30vw,50vh)">'+stack({ink:'currentColor',road:'#ffbf42'})+'</div>'
const names={
  'icons.js':[[/export const brand='[^\n]*/,'export const brand='+JSON.stringify(mark)]],
  'menu.js':[[/Passo Sera/g,'Alpine Pass'],[/\['Brake \/ Reverse',\['S','↓'\]\]/,"['Brake',['S','↓']],['Reverse',['X']]"],[/\['Paddles down \/ up',\['Z','X'\]\]/,"['Manual gearbox down / up',['Z','X']]"],[/Hold the brake at a stop to reverse\. /,'Hold Reverse to back up. ']],
  'duo.js':[[/online version of Strada/,'online version of Drift Delirium'],[/Strada · Private drive/,'Drift Delirium · Private drive']],
  'main.js':[[/'Strada - '/,"'Drift Delirium - '"]],
  'third-tunnel.js':[[/Continuing on Passo Sera/,'Continuing on Alpine Pass']]
}
const rename={name:'dimension-sp-name',enforce:'pre',transform(code,id){
  const edits=Object.entries(names).find(([name])=>id.split('?')[0].endsWith('/src/'+name))?.[1]
  if(!edits)return
  for(const [from,to] of edits){
    if(code.search(from)<0)throw Error('Check the renamed text in '+id)
    code=code.replace(from,()=>to)
  }
  return code
}}
export default defineConfig({
  base:'./',
  plugins:[ownProcess(),rename,{name:'tour-menu',enforce:'pre',
  transformIndexHtml(html){
    return html
  },
  transform(code,id){
    if(!id.endsWith('/src/menu.js'))return
    const anchor="if(this.page==='lobby')this.app.duo.bind()"
    if(!code.includes(anchor)||!code.includes('  key(code){'))throw Error('Review pause integration')
    return "import {fleet} from '../series/roster.js';import {menuKey,tourPanel} from '../series/pause.js'\n"+code.replace('  key(code){','  key(code){\n    if(menuKey(code))return').replace('const meta=car.name+', 'const meta=(fleet[document.body.dataset.vehicle]||car.name)+').replace(anchor,anchor+`
      tourPanel(this.root,1,this.page==='pause',this.root.querySelector('[data-action="garage"]')&&(async id=>{
        await (await import('./series.js')).equip(this.app.game,id)
        this.app.game.force=true
        this.app.invalidate()
        this.build()
      }))
    `).replace("if(name==='garage')this.go(name,s.carId)","if(name==='garage'&&this.page==='pause')this.root.querySelector('.sp-feature')?.click();else if(name==='garage')this.go(name,s.carId)")
  }
}, routeAudio(true),seriesTyres('alpine'),{name:'optional-series',enforce:'pre',transform(code,id){
    const edit=Object.entries(edits).find(([name])=>id.endsWith('/src/'+name))
    if(!edit)return
    for(let i=0;i<edit[1].length;i+=2)if(code.split(edit[1][i]).length!==2)throw Error('Check optional vehicle integration in '+id)
    if(id.endsWith('/src/crossing-frame.js'))code=code.replace('signature=[car.data.id','signature=[car.series?.key,car.data.id')
    for(let i=0;i<edit[1].length;i+=2)code=code.replace(edit[1][i],()=>edit[1][i+1])
    return code
  }}]
})
