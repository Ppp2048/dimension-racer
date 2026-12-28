// Optional garage build. Leave the survey, simulation and stock build untouched.
import {stack} from './series/brand.js'
import {routeAudio} from './series/route-audio.mjs'
import {seriesTyres} from './series/tyres.mjs'
import {defineConfig} from 'vite'
import {ownProcess} from './series/own-process.mjs'
import {lightEdits,opticsEdits,skyEnd,surfaceEdits,weatherEdits} from './src/story/storm-shaders.mjs'
const edits={
  'main.js':["    const input=this.input.read()\n","    const pedals=alpinePedals(this.input.read(),s),input=this.story?this.story.input(pedals):pedals\n","import {clamp","import {alpinePedals} from '../series/pedals.js'\nimport {clamp","    this.applyPrefs()\n    this.state.reset()", "    if(params.has('metric'))this.prefs.imperial=params.get('metric')!=='1'\n    this.applyPrefs()\n    await (await import('./series.js')).equip(game,params.get('vehicle')||'porsche')\n    if(params.has('story'))this.story=await (await import('./story/chapter.js')).chapter(this)\n    this.state.reset()",
    // Story mode: its own clock, its own events, and no portal out of this road.
    "      this.step+=clamp(seconds,0,.1)","      this.step+=clamp(seconds,0,.1)*(this.story?.rate??1)",
    "      if(this.crossing?.update(previousDistance))return","      if(this.story)this.story.update(clamp(seconds,0,.1))\n      else if(this.crossing?.update(previousDistance))return",
    "    const {state:s,hud,game:g}=this\n    this.audio.cue(type,data)","    const {state:s,hud,game:g}=this\n    if(this.story?.event(type,data))return\n    this.audio.cue(type,data)",
    "this.prefs.camera===4)])","this.prefs.camera===4||!!this.story)])",
    "    this.ready=true\n    this.duo.ready()","    this.ready=true\n    this.duo.ready()\n    this.story?.begin()"],
  'renderer.js':["    this.car.updateMatrixWorld()","    this.seriesSpeed=s.vel; this.seriesPose?.(s)\n    this.car.updateMatrixWorld()",
    "    cam.updateProjectionMatrix();cam.updateMatrixWorld()\n    this.u.eyePos.value.copy(cam.position)\n    this.car.visible","    this.director??=cinema(shots.alpine)\n    this.director.apply(cam,{s:d,car:this.car.position,forward:new T.Vector3(Math.sin(a),0,-Math.cos(a)),ready:!orbit&&!glance&&!driving&&this.camIndex<2&&Math.abs(vel)>3})\n    cam.updateProjectionMatrix();cam.updateMatrixWorld()\n    this.u.eyePos.value.copy(cam.position)\n    this.car.visible",
    "import * as T from 'three'\n","import * as T from 'three'\nimport {cinema} from '../series/cinema.js'\nimport {shots} from '../series/shots.js'\n"],
  // Story mode can switch the world off behind a line across the valley. Zero leaves every pixel as it was.
  'light.js':["    this.style='afternoon'\n    this.weather=0","    this.u.offEdge=U(new T.Vector4(0,0,0,0))\n    this.style='afternoon'\n    this.weather=0",
    "float sat(float x)",`uniform vec4 offEdge;
vec3 switchedOff(vec3 c,vec3 p){
  if(offEdge.w<.5)return c;
  float behind=offEdge.z-dot(p.xz,offEdge.xy);
  // Its shadow runs a long way ahead of it.
  c*=mix(vec3(.60,.62,.70),vec3(1.),smoothstep(0.,1.,-behind/85.));
  // In the last scene the land itself rises, and must stay in sight.
  if(behind<-4.||offEdge.w>1.5)return c;
  // Whatever the front has reached stands in its dust and goes dark; nothing is cut out of the picture.
  return mix(c,vec3(.080,.080,.092),smoothstep(-4.,40.,behind)*.94);
}
float sat(float x)`,
    "  return mix(col,fogTint(ray/max(.001,dist)),haze+falloff*(1.-haze)*.56);","  col=mix(col,fogTint(ray/max(.001,dist)),haze+falloff*(1.-haze)*.56);\n  if(night.x>0.)col=beamAir(col,p);\n  return switchedOff(col,p);",
    "        else c=atmosphere(d);\n        gl_FragColor=vec4(c,1.);","        else c=atmosphere(d);\n        if(offEdge.w>.5){\n          float back=-dot(normalize(d.xz+1e-5),offEdge.xy);\n          float gone=smoothstep(-.35,.75,back)*.86;\n          if(d.y<-.002&&cameraPosition.y>0.){vec2 w=cameraPosition.xz-d.xz*cameraPosition.y/d.y;gone=smoothstep(0.,40.,offEdge.z-dot(w,offEdge.xy));}\n          c=mix(c,mix(vec3(.105,.092,.088),vec3(.050,.050,.060),smoothstep(0.,.6,d.y))*(.75+.5*c.g),gone);\n        }\n        "+skyEnd+"        gl_FragColor=vec4(c,1.);",
    ...lightEdits],
  'surface.js':surfaceEdits,'weather.js':weatherEdits,'optics.js':opticsEdits,
  // The far hills and the fort fade by their own fog, so they are switched off here.
  'basin.js':["    gl_FragColor=vec4(outColor,1.);",`    if(night.x>0.){
      // The haze across the lake keeps its sunset colour whatever the hour. By night a far hill is darker
      // than the sky behind it, and mist lies along the water.
      float gully=.55+.9*dot(c,vec3(.3,.5,.2)),deep=1.-exp(-dist*.00042);
      vec3 far_=mix(c*.15,vec3(.058,.076,.112)*gully,deep);
      far_=mix(far_,vec3(.105,.128,.172),clamp(rising*1.3+.55*exp(-max(0.,P.y)*.021)*deep,0.,.8));
      far_*=1.+night.y*1.1;
      if(edge>0.)far_=mix(far_,atmosphere(dir),edge*.6);
      outColor=mix(outColor,far_,night.x);
    }
    gl_FragColor=vec4(switchedOff(outColor,P),1.);`],
  'crinale.js':["    gl_FragColor=vec4(c,1.);","    gl_FragColor=vec4(switchedOff(c,P),1.);"],
  'forte.js':["    gl_FragColor=vec4(mix(c,fogTint(dir),haze),1.);","    gl_FragColor=vec4(switchedOff(mix(c,fogTint(dir),haze),cameraPosition+dir*dist),1.);"],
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
