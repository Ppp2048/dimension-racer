// Optional garage build. Leave the survey, simulation and stock build untouched.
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
  plugins:[seriesTyres('alpine'),{name:'optional-series',enforce:'pre',transform(code,id){
    const edit=Object.entries(edits).find(([name])=>id.endsWith('/src/'+name))
    if(!edit)return
    const [before,after]=edit[1]
    if(code.split(before).length!==2)throw Error('Check optional vehicle integration in '+id)
    return code.replace(before,after)
  }}]
})
