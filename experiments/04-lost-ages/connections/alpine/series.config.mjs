// Optional garage build. Leave the survey, simulation and stock build untouched.
import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
const edits={
  'main.js':["    this.applyPrefs()\n    this.state.reset()", "    this.applyPrefs()\n    if(params.has('vehicle'))await (await import('./series.js')).equip(game,params.get('vehicle'))\n    this.state.reset()"],
  'renderer.js':["    this.car.updateMatrixWorld()","    this.seriesSpeed=s.vel; this.seriesPose?.(s)\n    this.car.updateMatrixWorld()"],
  'crossing-frame.js':["set('vehicle','strada-v1')","set('vehicle',car.series?.key||'strada-v1')"],
  'third-tunnel.js':["...departure(app),model:0","...departure(app),model:app.game.car.series?.index??0"]
}
export default defineConfig({
  base:'./',
  plugins:[{name:'tour-menu',enforce:'pre',
  transformIndexHtml(html){
    return html.replace(/<div class="brand">.*?<\/div>/,'<div class="brand" style="width:auto;font:italic 900 min(6vw,10vh)/1 system-ui;letter-spacing:-.055em">DIMENSION <b style="color:#ffbf42">&nbsp;SP</b></div>').replace('class="routeName">Passo Sera','class="routeName">01 / Alpine Pass')
  },
  transform(code,id){
    if(!id.endsWith('/src/menu.js'))return
    const anchor="if(this.page==='lobby')this.app.duo.bind()"
    if(!code.includes(anchor))throw Error('Review pause integration')
    return "import {fleet} from '../series/roster.js';import {tourPanel} from '../series/pause.js'\n"+code.replace('const meta=car.name+', 'const meta=(fleet[document.body.dataset.vehicle]||car.name)+').replace(anchor,anchor+`
      tourPanel(this.root,1,this.page==='pause'&&!!this.root.querySelector('[data-action="garage"]'),async id=>{
        await (await import('./series.js')).equip(this.app.game,id)
        this.app.game.force=true
        this.app.invalidate()
        this.build()
      })
    `).replace("if(name==='garage')this.go(name,s.carId)","if(name==='garage'&&this.page==='pause')this.root.querySelector('.sp-feature')?.click();else if(name==='garage')this.go(name,s.carId)")
  }
}, routeAudio(true),seriesTyres('alpine'),{name:'optional-series',enforce:'pre',transform(code,id){
    const edit=Object.entries(edits).find(([name])=>id.endsWith('/src/'+name))
    if(!edit)return
    const [before,after]=edit[1]
    if(code.split(before).length!==2)throw Error('Check optional vehicle integration in '+id)
    if(id.endsWith('/src/crossing-frame.js'))code=code.replace('signature=[car.data.id','signature=[car.series?.key,car.data.id')
    return code.replace(before,after)
  }}]
})
