import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {chartModule} from '../visual-fidelity/survey.mjs'
import {chart} from '../visual-fidelity/world.ts'
import {buildPass} from '../strada-adoption/playable/pass/route.ts'
import {bindJourney,threshold} from './journey.ts'
import {banks} from './catchment.mjs'
import {installRidge,ridgeSurvey} from './ridge.ts'
const base='../visual-fidelity/'
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const put=(f,s)=>fs.writeFileSync('work/'+f,s)
function patch(file,...changes){
 let text=read('work/'+file)
 for(const [a,b] of changes){
    const result=text.replace(a,b)
    if(result===text)throw Error('Check '+file+' '+a)
    text=result
 }
 put(file,text)
}
for(const f of ['earth','env','public/models','public/surface'])fs.mkdirSync('work/'+f,{recursive:true})
for(const {dst,runtime} of Object.values(JSON.parse(read(base+'ledger.json')))){
 const data=fs.readFileSync(base+'kit/'+dst)
 if(createHash('sha256').update(data).digest('hex')!==runtime)throw Error('Missing reviewed asset '+dst)
 put(dst,data)
}
put('env/fit.mjs',read(base+'fit.mjs'))
put('env/bridge-frames.js',read(base+'kit/env/bridge-frames.js'))
put('env/chart.js',chartModule)
fs.cpSync('work/env','work/earth',{recursive:true})
for(const path of ['env/asset.js','earth/asset.js']){
  patch(path,['let pooled',"import {loadModel} from '../../../dimension-loop/models.mjs'\nlet pooled"],
    ['return pooled?pooled(path):fetch(asset(path))','return pooled?pooled(path):loadModel(asset(path))'])
}
fs.cpSync('assets','work/public/grove',{recursive:true})
fs.copyFileSync('../dimension-loop/fleet/ZONDA-CREDITS.txt','work/public/ZONDA-CREDITS.txt')
// Serve the existing engine from the persistent Tour origin.
for(const file of ['dsp.js','power.js','worklet.js'])put('public/'+file,read('../strada-adoption/playable/audio/'+file))
put('public/fullscreen.mjs',read('../dimension-loop/phone/fullscreen.mjs'))
const motors='../dimension-loop/fleet/3c683b8/'
fs.cpSync(motors+'audio','work/public/motors/audio',{recursive:true})
fs.copyFileSync(motors+'ENGINE-CREDITS.txt','work/public/motors/ENGINE-CREDITS.txt')
for(const file of ['engines.mjs','motor.mjs','valdora.webp','grid.mjs','grid.css','chapters.mjs','tour-stats.mjs'])fs.copyFileSync('../dimension-loop/'+file,'work/public/'+file)
put('public/THIRD_PARTY_NOTICES.txt',read(base+'kit/public/THIRD_PARTY_NOTICES.txt')+
 '\nLiving Wilds · Poly Haven CC0. https://polyhaven.com/license\nfern_02, moss_01, tree_stump_01, single_root, root_cluster_01, bark_brown_02, brick_moss_001, forest_ground_06.\n')
const survey=ridgeSurvey(),pass=installRidge(buildPass(),survey),before=chart(pass.road)
patch('env/chart.js',[/export const rows=[\s\S]+/,'export const rows='+JSON.stringify(survey)])
const {portals}=bindJourney(pass.road)
const spans=pass.road.lanes.map((l,i)=>({
 id:l.road.id,start:i?before.edges[i-1].start+(i===1?threshold:0):0,end:i?before.edges[i-1].end:threshold
}))
patch('env/chart.js',[/key=.*\n/,'key='+JSON.stringify(before.key)+',edges='+JSON.stringify(spans)+'\n'])
put('seams.mjs','export const seams='+JSON.stringify(portals.map((p,i)=>({...p,d:spans[i?spans.length-1:1].start}))))
// Reuse the exact previous entry composer in this scratch directory with its own paths.
const prep=read(base+'prepare.mjs'),at=prep.indexOf('// Run the previous phase')
if(at<0)throw Error('Missing entry integration')
put('compose.mjs',`import fs from 'node:fs'
import {edit} from '../../visual-fidelity/patch.mjs'
const text=p=>fs.readFileSync(p,'utf8').replaceAll('\\r','')
`+prep.slice(at).replace("'../human-dimension/","'../../human-dimension/"))
await import('./work/compose.mjs')
patch('main.ts',
 ["import {bindRegion,stats}","import {installRidge} from '../ridge'\nimport {rows as ridgeRows} from './env/chart.js'\nimport {wild,advance,bindRegion,stats}"],
 ["await session.init()","if(wild&&session.alpine)installRidge(session.alpine,ridgeRows);bindRegion(session.f.road);await session.init()"],
 ["bindRegion(road);await scene.load","await scene.load"],
 ["session.tick(input);","session.tick(input);advance(d);"],
 ["sections.pass='Human Dimension · Valdora'",`sections.pass=wild?'Living Wilds':'Human Dimension · Valdora'
if(wild){
 document.title='Living Wilds · Dimension Racer'
 document.querySelector('h1')!.innerHTML='Living Wilds<span>.</span>'
 document.querySelector('.tag')!.textContent='LIVING WILDS   /   06'
 document.querySelector('main .eyebrow')!.textContent='THE FLOODED KINGDOM   /   RAINFOREST PASS'
 document.documentElement.style.setProperty('--lime','#abeca4')
}
const link=document.querySelector<HTMLAnchorElement>('#journey')!
link.href=wild?'./':'?wilds'
link.textContent=wild?'← Start in Valdora':'Explore Living Wilds →'`],
 ["new Option('01","new Option(wild?'06    /    Lost Ages → Living Wilds → Valdora':'01"],
 ["el('route').textContent=sections[session.section]","el('route').textContent=wild?'Lost Ages · The Mouth':sections[session.section]"],
 ["'Drive Valdora   →'","wild?'Drive Living Wilds   →':'Drive Valdora   →'"])
patch('index.html',['<header>','<header><a id="journey"></a>'])
fs.appendFileSync('work/style.css','\n#journey{order:2;color:var(--lime);font-weight:700;font-size:14px;text-decoration:none;padding:9px;border-bottom:1px solid currentColor}#setup h1{font-size:clamp(36px,6vw,90px)}@media(max-width:760px){.tag{display:none}#journey{font-size:12px}}\n')
const view=read(base+'view.mjs')
put('earth.mjs',view.replaceAll('./work/env/','./earth/'))
put('jungle.mjs',"import {grow} from '../grove.mjs'\n"+view.replaceAll('./work/env/','./env/'))
patch('jungle.mjs',
 ['await g.prepare(preset,()=>g.force=true)','await g.prepare(preset,()=>g.force=true)\n    g.grove=await grow(scene,g.u,r)'],
 ['g.rig.update(s.d,clock)','g.rig.update(s.d,clock)\n    g.grove.update(s.d)'],
 ['station,edge,readyMs','station,edge,grove:g.grove?.counts,readyMs'],
 ['window.scenic=(d,style,weather)','window.scenic=(d,style,weather,eye,target,fov=65)'],
 ['camera.fov=65;',`if(eye){
         camera.position.copy(roadPoint(...eye))
         camera.lookAt(roadPoint(...target))
       }
       camera.fov=fov;`])
patch('env/route.js',
 ['[[1210,1380]]','[['+(threshold-170)+','+threshold+']]'],
 ['[[176,428],[3060,3260]]','[[3180,3420]]'],
 ['[[815,1130]]','[[106,306],[815,1130],[2280,2530]]'],
 [/export const forests=.*/,'export const forests=[[80,476],[772,1640],[1880,3030],[3480,3620]]'],
 ['d>778&&d<1166','d>70&&d<2562'],
 ['const village=blend(d,towns,32)','const village=Math.max(blend(d,towns,32),blend(d,[[392,437],[1435,1525],[1735,1878],[3040,3100]],23))'])
put('env/banks.js','export const limits='+JSON.stringify(banks(pass.rows)))
patch('env/route.js',
 ['export function sidePoint',`import {limits} from './banks.js'
function bankWidth(d,l){
 const i=clamp(Math.round(d),0,LENGTH)
 const width=limits[i][l>0?1:0]
 const start=Math.min(32,width*.74)
 if(Math.abs(l)<=start)return l
 const cap=width-start
 return Math.sign(l)*(start+cap*Math.tanh((Math.abs(l)-start)/cap))
}
export function sidePoint`],
 ['target.x+=l-limited',`const a=heading(d),extra=bankWidth(d,l)-limited
  target.x+=Math.cos(a)*extra
  target.z+=Math.sin(a)*extra`],
 ['export function terrainHeight(d,l){',`export function terrainHeight(d,l){
  l=bankWidth(d,l)`])
patch('env/tunnels.js',['const span=spans.find(q=>q.a===a&&q.b===b)','const span=a===1210&&b===1380?spans[0]:null'],
 ['const materials=tunnels.map',`const tablet=await new T.TextureLoader().loadAsync('./grove/stone.webp')
  tablet.wrapS=tablet.wrapT=T.RepeatWrapping
  tablet.colorSpace=T.SRGBColorSpace
  const materials=tunnels.map`],
 ['uniforms:{...u,gallerie','uniforms:{...u,tablet:{value:tablet},gallerie'],
 ['uniform sampler2D gallerie','uniform sampler2D tablet,gallerie'],
 ['vec3 color=paint*irradiance*shelter+emission;',`// Basalt vault with inset lapis/bronze courses. Keep source light pools.
    vec2 tabletUV=vec2(t,(station.x>0.?1.:-1.)*z+station.x*.42)*.28;
    vec3 stone=texture2D(tablet,tabletUV).rgb;
    float band=abs(z-2.32);
    if(band<.48)stone*=band>.377||band<.073?vec3(3.3,1.92,.7):vec3(.24,.74,.96);
    float rib=abs(fract(t*.125)-.5);
    stone*=.81+.23*smoothstep(.043,.056,rib);
    paint=stone*vec3(1.26,1.31,1.18);
    vec3 color=paint*irradiance*shelter+emission*vec3(.93,.61,.22);`])
put('env/trees.js',read('trees.js'))
patch('env/light.js',['const h=mix(.206,.062,a)','const h=mix(.206+.23*(1.-smooth(3000,3090,d)),.062,a)'])
patch('env/falls-site.js',['return l>','return [152,949,2392].some(FALL=>l>'],['+10.1+pad','+10.1+pad)'])
patch('env/cascata.js',['loadCascata(u){','loadCascata(u,FALL=949){'])
patch('env/creek.js',['start>1166||end<780','start>2562||end<70'],[/d-FALL/g,'d-(d<500?152:d>1800?2392:FALL)'])
for(const k of ['road','scatter'])patch('env/'+k+'.js',['start<1166&&end>780','start<2562&&end>70'])
patch('env/scatter.js',
 ['import {signPocket}',"import {inCourt,emergents} from './trees.js'\nimport {signPocket}"],
 ['function tree(d,l,id,h,a,far=false){',`function tree(d,l,id,h,a,far=false,hero=false){
    if(inCourt(d,l))return`],
 ['if(d>142&&l<0','if(!hero&&d>142&&l<0'],
 ['const autumn=id===1','const autumn=d>3090&&id===1'],
 ['for(const [d,l,id,h,a] of firstTrees)',`for(const [d,l,t,a] of emergents())if(d>=start&&d<end)tree(d,l,0,22*t,a,false,true)
  for(const [d,l,id,h,a] of firstTrees)`],
 ['const scale=h/',`if(d<3090){
      if(id>1)id=Math.sin(d*18+l)>.33?1:0
      h*=1.13+.33*(.5+.5*Math.cos(d*.041))
    }
    const scale=h/`],
 ['if(Math.abs(l)<24',`if(d<3090&&((Math.abs(d-408)<13||Math.abs(d-1470)<15||d>=3050)&&Math.abs(l)<16))return
    if(Math.abs(l)<24`])
patch('env/renderer.js',['loadObservatory(this.u)',`Promise.all([loadCascata(this.u,152),loadCascata(this.u,2392)]).then(([a,b])=>{
        a.root.scale.y=1.47;b.root.scale.set(.87,.68,.86)
        return {root:new T.Group().add(a.root,b.root),update:d=>{a.update(d,this.nature.density);b.update(d,this.nature.density)}}
      })`])
import {biome} from './biome.mjs'
biome(patch)
put('env/ridge-site.js',read('ridge-site.js'))
patch('jungle.mjs',
 ["import {grow}", "import {ridgeView} from '../sun-ridge.mjs'\nimport {grow}"],
 ['const baseFov=camera.fov','if(!studio)ridgeView(camera,cameras,station,a.pose.p)\n   const baseFov=camera.fov'])
// Keep the shafts through the canopy but protect detail when looking
// across the exposed terraces into low-angle backlight.
patch('env/air.js',
 ['falloff*=1.-.43*weatherRain;',`falloff*=1.-.43*weatherRain;
      float clearing=smoothstep(2375.,2430.,stationWild)*(1.-smoothstep(2850.,2930.,stationWild));
      falloff*=1.-.76*clearing*smoothstep(9.,52.,len);`])
patch('env/route.js',
 ['import {limits}',"import {shelf,throat} from './ridge-site.js'\nimport {limits}"],
 ['return final\n}', 'return d<2398||d>2900?final:shelf(d,l,final,altitude(d),smooth)\n}'],
 ['const m=ranges(d,tunnels,9)','if(d>2680&&d<2750)return .79*smooth(-3,7,Math.min(d-throat[0],throat[1]-d))\n  const m=ranges(d,tunnels,9)'])
patch('env/scatter.js',
 ['import {inCourt', "import {aperture,transplant} from './ridge-site.js'\nimport {inCourt"],
 ['if(!far){\n      put(id,p,girth',`if(aperture(d,l)){
      const to=transplant(d,l)
      p.copy(ground(d,to,-.79))
      l=to
    }
    if(!far){
      put(id,p,girth`],
 ['const base=ground(d,l,-h*','if(h>1.55&&aperture(d,l))l=s*(37+Math.abs(l))\n    const base=ground(d,l,-h*'])
patch('env/surface.js',
 ['float inside=max(paint.r,max(paint.g,paint.b));',`float inside=max(paint.r,max(paint.g,paint.b));
  float vault=smoothstep(-1.,5.,min(d-2698.,2740.-d));
  inside=max(inside,vault*.88);`])
// Reuse the original low-detail tiers on the integrated tour. Preserve the
// source route and camera, and keep standalone captures reproducible.
for(const file of ['earth.mjs','jungle.mjs']){
  patch(file,
    ["const preset=Number(field('quality')),adapt=!native&&!preset",
     "const preset=Number(field('quality')),adapt=!native&&!preset,portable=q.has('loop')&&!preset\n const laptop={...profiles[1],pixels:2100000,probe:128,shadow:1024,air:.6,forest:495,crown:34,density:.59}"],
    [/g\.setFidelity\(b\.view,native\?1:b.scale,studio\?\.712:.*?,adapt\)/,
     "g.setFidelity(portable?laptop:b.view,native?1:b.scale,portable?.21:studio?.712:"+(file==='earth.mjs'?'b.mirrorScale':'Math.min(.28,b.mirrorScale)')+",adapt)"],
    ["if(name==='reflections')car.visible=false",
     "if(portable||name==='reflections')car.visible=false"],
    ["    budget(plan.initial)",
     `    if(portable&&adapt){
       const area=Math.min(innerWidth*innerHeight*devicePixelRatio**2,2100000)
       plan.maxScale=Math.min(1,Math.sqrt(921600/area))
       plan.floor=Math.min(plan.maxScale,Math.sqrt(410000/area))
       plan.initial=Math.min(plan.maxScale,Math.sqrt(680000/area))
    }
    budget(plan.initial)`],
    ["    await g.prepare(preset,", "    g.laptop=portable;g.reconstruct=!portable\n    await g.prepare(portable?1:preset,"],
    ["if(dt>.157||!dt)return","if(dt>(portable?.8:.157)||!dt)return"])
}
// Space road and paint refreshes apart. At high speed the normal 10 m
// invalidation would turn every paint update into six full scene passes.
patch('earth/renderer.js',
  ["import {Optics} from './optics.js'", "import {Optics} from './optics.js'\nimport {laptopLens} from '../../../dimension-loop/lens.mjs'"],
  ["new SurfaceImages(this.handheld,index,", "new SurfaceImages(this.laptop||this.handheld,index,"],
  ["this.optics=new Optics(this.mainTarget,this.u)", "this.optics=new Optics(this.mainTarget,this.u)\n    if(this.laptop)laptopLens(this.optics)"],
  ["time,reframe,still||!!orbit||time===0", "time,reframe,this.laptop||still||!!orbit||time===0"],
  ["this.force||Math.abs(this.probeMark-d)>10","this.force||Math.abs(this.probeMark-d)>(this.laptop?90:10)"],
  ["const schedule=reflectionSchedule(","const schedule=this.laptop?(this.frame%5===0?1:this.frame%5===2?2:0):reflectionSchedule("],
  ["const request=this.sunCache.begin(",`// Inside the bore, retain the last world-space sun map until the exit comes into view.
    const enclosed=this.laptop&&!around&&u.under.value>.97&&d>1235&&d<1320&&!this.force
    const request=!enclosed&&this.sunCache.begin(`],
  ["if(reframe||(schedule&1)", "if(reframe||!enclosed&&(schedule&1)"],
  ["    this.basin.update(this.r,", "    if(!enclosed)this.basin.update(this.r,"],
  ["    this.visible(d,around?this.view.back:74,this.view.ahead)", "    this.visible(d,around?this.view.back:74,enclosed?Math.min(this.view.ahead,260):this.view.ahead)"],
  ["    this.tunnels.update(d,this.view,around)", "    this.tunnels.update(d,this.view,around,this.laptop)"])
patch('earth/tunnels.js',
  ["update(d,view,around=false)", "update(d,view,around=false,laptop=false)"],
  ["back=around&&view?view.back-15:226","back=around&&view?view.back-15:laptop?36:226"])
// Changing canvas dimensions after a draw drops the presented frame (most
// visible through the far arch). Apply adaptive budgets before the next draw.
patch('jungle.mjs',
 [" function draw(s){"," let pendingScale\n function draw(s){\n    if(pendingScale!==undefined){budget(pendingScale);pendingScale=undefined}"],
 ["if(next!==scale)budget(next)","if(next!==scale)pendingScale=next"])
// Yield between uploads and compilation batches during the linked paper flyby.
patch('env/warmup.js',
 ["import * as T", "import {budget as appBudget} from '../../../dimension-loop/prepare-view.mjs'\nimport * as T"],
 ["const size=5","const size=new URLSearchParams(location.search).get('chapter')==='ages'?3:5"],
 ["const lanes=!overlap?1:", "const lanes=!overlap?1:size===3?2:"],
 ["while(rows.length){","while(rows.length){\n      await appBudget()\n      if(!rows.length)break"],
 ["r.initTexture(texture)","await appBudget()\n      r.initTexture(texture)"])
patch('jungle.mjs',
 ["import {grow}", "import {budget as appBudget} from '../../dimension-loop/prepare-view.mjs'\nimport {grow}"],
 ["g.grove=await grow","await appBudget()\n    g.grove=await grow"],
 ["car,shade,lights){","car,shade,lights,beforeWarm){"],
 ["    tagBody()","    tagBody()\n    beforeWarm?.()"],
 ["await warmDevice(g,()=>{})",`await warmDevice(g,()=>{})
    // Optics draws a bare screen triangle with no stage lighting.
    if(q.get('chapter')==='ages'){
      const back=r.getRenderTarget()
      try{
        r.setRenderTarget(g.optics.localAir)
        await r.compileAsync(g.optics.passes[4],g.optics.camera)
      }finally{r.setRenderTarget(back)}
    }
    await appBudget()`])
patch('scene.ts',
 ['  return {leave(){', '  return {primePassage:(d:Drive)=>alpine?.warmBore?.(d.car),leave(){'])
patch('main.ts',
 ["await scene.load(road,'',session.alpine)", "await scene.load(road,'',session.alpine)\n    if(joined)await scene.primePassage(session.d)"])
// Apply the loop hooks to this generated copy only, leaving the Valdora source intact.
patch('scene.ts',
 ["import {porsche} from '../../presentation-prototype/porsche/visual';","import {seatCamera,tourCar as porsche} from '../../dimension-loop/vehicle';"],
 ["console.warn('Porsche unavailable","if(new URLSearchParams(location.search).has('loop'))throw error;\n      console.warn('Porsche unavailable"])
patch('main.ts',
 ["import {graphics}","import {join} from '../../dimension-loop/passage'\nimport {chapter,fitRoad,scenic,title,end,station,joined} from '../../dimension-loop/roads'\nimport {forwardMotor,motorMuted,motorState,linked,enter,leave,model,warm,awaitingRoad,painted,observe,fail,labels as carNames} from '../../dimension-loop/link'\nimport {inherit} from '../../dimension-loop/jolt'\nimport {graphics}"],
 ["if(wild&&session.alpine)installRidge(session.alpine,ridgeRows);resetEntry();bindRegion(session.f.road);await session.init()",`resetEntry()
    if(joined){installRidge(session.alpine!,ridgeRows);bindRegion(session.f.road)}
    if(scenic)fitRoad(session.alpine!)
    else {
      if(wild&&session.alpine)installRidge(session.alpine,ridgeRows)
      bindRegion(session.f.road)
    }
    await session.init()`],
 ["sound.muted=muted\n  const audio","sound.muted=(linked&&!entered)||muted\n  const audio"],
 ["    assist=session.f.assist;resetClock()","    assist=session.f.assist;resetClock()\n    if(linked&&!entered){\n      const incoming=await enter();entered=true\n      inherit(session.d,controls,incoming,session.run.motor)\n      if(joined&&incoming.archive){session.run.motor.gear=incoming.gear;el('race').style.opacity='0'}\n      select('units').value=incoming.metric?'km/h':'mph';cams.index=incoming.view\n      muted=incoming.muted;sound.muted=muted;sound.apply()\n    }"],
 ["    console.error(e instanceof","    fail();console.error(e instanceof"],
 // End on the first fixed tick at the seam. A slow frame must not drive
 // past the visible end of the Bifrost, tunnel or singularity.
 ["    finish=session.finished||", "    finish=(linked&&!wild&&(scenic?station(d)>=end:d.lane===d.course.lanes.at(-1)&&d.remaining<=20))||session.finished||"],
 ["  if(finish)pause(true)",`  if(linked){
    const at=scenic?station(d):d.distance+13
    if(at>(joined?join+140:110))warm(model,limited)
    if(joined&&el('race').style.opacity&&draw){
      el('race').style.opacity=at>=92?'':String(Math.min(1,Math.max(0,(at-40)/52)))
    }
    if(chapter==='celestial')rumble(sound,false,at>=2942)
    if(chapter==='glitched')rumble(sound,true,arrivedCharged)
    const crossed=wild?d.lane.road.id.startsWith('human/')&&!entry.locked:scenic?at>=end:d.lane===d.course.lanes.at(-1)&&d.remaining<=20
    if(crossed){
      state='finished';sound.pause()
      crossingMenu(wild?'wilds':chapter,muted,!imperial(),assist)
      leave({model,view:cams.index,limited,muted,assist,metric:!imperial()},d.car.speed,session.run.motor.gear)
      return
    }
  }
  if(finish)pause(true)`],
 ["el('route').textContent=wild?", "el('route').textContent=scenic?title[chapter]:wild?"],
 ["d.tick>=maxTicks||","d.tick>=(joined?2:1)*maxTicks||"],
 ["if(elapsed>2){pause();return}","if(elapsed>2){if(!linked||session.d.tick)pause();return}"],
 ["vehicle=await scene.prepare()", "let entered=false;const limited=query.get('limited')==='1'\nvehicle=await scene.prepare()"])
put('main.ts',read('work/main.ts')+"\nif(linked){\n  document.title=title[chapter];sections.pass=title[chapter]\n  observe(()=>!session?.d?{mode:state}:({chain:scenic?station(session.d):undefined,position:session.d.car.pose.p.toArray(),edge:session.d.lane.road.id,s:scenic?station(session.d)-(joined&&session.d.course.dimension!=='lost-ages'?join:0):session.d.distance+13,speed:session.d.car.speed,model,mode:state,rig:scene.rig(),locked:entry.locked,steer:session.d.car.steer,ticks:session.d.tick,contacts:session.d.car.contact,recoveries:session.d.recoveries,camera:scene.inspect(),gpu:scene.gpu,render:stats()}))\n  el('vehicle').textContent=carNames[model];link.hidden=true;source.value='live';section.value='pass';await start('B')\n}\n")
patch('scene.ts',
 ["import * as T","import {pit} from '../../dimension-loop/garage'\nimport * as T"],
 ["rig:()=>","garage:(limited:boolean,start:(seconds:number)=>void,sample:(seconds:number|null)=>void)=>pit(renderer,detailed!,shade,limited,start,sample),rig:()=>"])
patch('main.ts',
 ["snap=false\n  const before=performance.now()", "snap=false\n  if(linked&&draw&&!announced){announced=true;painted()}\n  const before=performance.now()"],
 ["let entered=false","let arrivedCharged=false,announced=false,entered=false;const rumble=storm()"],
 ["import {join}", "import {storm} from '../../dimension-loop/thunder'\nimport {Powertrain as StartSound} from '../../presentation-prototype/audio/signal'\nimport {join}"],
 ["const incoming=await enter()", "el('setup').hidden=true;const incoming=await enter();arrivedCharged=chapter==='glitched'&&incoming.speed>0"],
 ["muted=incoming.muted;sound.muted=muted;sound.apply()",`muted=incoming.muted
      if(query.has('garage')){
        const starter=new StartSound()
        await scene.garage(limited,t=>{
          if(!t){warm(model,limited);sound.resume();sound.muted=muted;sound.apply()}
          const flare=Math.exp(-((t-.53)**2)/.093)
          starter.rpm=t<.24?300+t*1800:900+1150*flare
          starter.throttle=.3*flare;starter.load=.5*flare
          sound.update(session.d,starter,scene.camera,false)
        },t=>{
          // Use the live mix without starting physics, warming a route or
          // changing the driver's settings. Null closes this audition only.
          if(t===null){
            sound.muted=true;sound.apply();motorMuted(muted)
          }else{
            if(t===0){sound.resume();sound.muted=false;sound.apply();motorMuted(false)}
            // Two throttle inputs with a lift between them. Let the RPM
            // decay independently so the listener hears compression on release.
            const rev=(start:number,peak:number,rest:number)=>{
              const x=Math.max(0,Math.min(1,(t-start)/(peak-start),(rest-t)/(rest-peak)))
              return x*x*(3-2*x)
            }
            starter.rpm=917+3400*rev(.6,2,3.18)+5470*rev(2.84,3.53,5.18)
            starter.throttle=.78*rev(.6,1.91,2.04)+rev(2.84,3.45,3.59)
            starter.load=starter.throttle
          }
          sound.update(session.d,starter,scene.camera,false)
        })
        resetClock()
        scene.drive(session.d,0,false,1,true,true)
      }
      sound.muted=muted;sound.apply()
      if(incoming.speed>0){
        // Submit the first moving pose before starting the destination clock.
        scene.drive(session.d,0,false,1,true,true)
        announced=true;painted()
        await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
        last=acc=0;pacer.reset()
      }`])
patch('main.ts',
 ["import {join}","import {pauseMenu,crossingMenu} from '../../dimension-loop/pause'\nimport {join}"],
 ["if(session.d.tick)saved[mode]",`if(linked){
    if(show)pauseMenu({world:wild&&(!joined||session.d.course.dimension==='living-wilds')?'wilds':chapter,
      done,muted,metric:!imperial(),assist,resume,change:key=>{
        if(key==='assist')assist=!assist
        if(key==='sound')command('KeyV')
        if(key==='units')select('units').value=imperial()?'km/h':'mph'
      }})
    return
  }
  if(session.d.tick)saved[mode]`],
 ["muted=incoming.muted","assist=incoming.assist??(query.has('manual')?false:assist)\n      muted=incoming.muted"],
 ["el('badge').textContent=id;el('config').textContent=labels[id]",`if(linked){
      el('badge').hidden=true;el('config').textContent=carNames[model]
      el('metrics').hidden=!query.has('inspect')
      el('hints').textContent='WASD   Drive   ·   C   Camera   ·   R   Recover   ·   Esc   Pause'
    }else{el('badge').textContent=id;el('config').textContent=labels[id]}`])
// Reject overhanging trees beyond the arch when building the final grove.
// Culling only the linked renderer leaves the standalone forest untouched.
patch('earth/nature.js',['const depth=dz*fz+dx*fx\n        if(id===17)',`const depth=dz*fz+dx*fx
        if(this.bifrost&&d>3340&&d+depth>3725&&Math.abs(dx*fz-dz*fx)<19)continue
        if(id===17)`])
patch('earth.mjs',["g.rig.style=field('sky')","g.nature.bifrost=q.has('loop')\n    g.rig.style=field('sky')"])
// Once inside the Bifrost, stop streaming and drawing the hidden Alpine
// landscape, mirrors and trees. Retain the existing car and exposure pass.
patch('earth.mjs',["    try{g.draw(s,clock)}",`    try{
      if(scene.userData.inBifrost&&!cameras.look.enabled){
        const mask=camera.layers.mask
        camera.layers.set(12)
        if(!car.layers.isEnabled(12)){
          car.traverse(o=>o.layers.enable(12))
          for(const o of [shade,key,fill])o.layers.enable(12)
        }
        // The Alpine renderer owns the matrix update normally done in draw().
        for(const o of [car,shade,key,fill])o.updateMatrixWorld(true)
        try{
          g.optics.expose(camera,car,clock,false,true,g.motion,0,g.lens)
          r.setRenderTarget(g.mainTarget)
          r.render(scene,camera)
          g.optics.finish(r)
        }finally{camera.layers.mask=mask}
      }else g.draw(s,clock)
    }`])
patch('earth.mjs',['    tagBody()','    tagBody()\n    car.userData.refit=tagBody'])
patch('scene.ts',['=>pit(renderer,detailed!,shade,limited,start,sample)',`=>pit(renderer,detailed!,shade,limited,start,sample).then(()=>{
      glass.length=0
      detailed!.root.traverse(o=>{if(o instanceof T.Mesh&&o.material.name==='Thermal glazing')glass.push(o)})
    })`])
patch('main.ts',["        resetClock()\n        scene.drive(session.d,0", "        el('vehicle').textContent=carNames[model]\n        resetClock()\n        scene.drive(session.d,0"])
patch('main.ts',["  if(state!=='running'||query.has('studio'))return",`  if(state==='finished'&&awaitingRoad&&!limited&&now-last>65){
    scene.drive(session.d,Math.min(.1,(now-last)/1000),false,1,false,true)
    last=now
  }
  if(state!=='running'||query.has('studio'))return`])
// Avoid reallocating render targets immediately after a frame is submitted.
patch('earth.mjs',[" function draw(s){"," let pendingScale\n function draw(s){\n    if(pendingScale!==undefined){budget(pendingScale);pendingScale=undefined}"],
  ["if(next!==scale)budget(next)","if(next!==scale)pendingScale=next"])
patch('main.ts',["const incoming=await enter();arrivedCharged", `const incoming=await enter(()=>scene.drive(session.d,0,false,1,true,true),async index=>{
        await scene.swap(index)
        el('vehicle').textContent=carNames[model]
        scene.drive(session.d,0,false,1,true,true)
        await scene.presentSwap()
      });arrivedCharged`])
patch('main.ts',["import {storm}", "import {instruments} from '../../dimension-loop/instruments'\nimport {condition} from '../../dimension-loop/damage'\nimport {storm}"],
  ["const rumble=storm()", "const gauges=instruments(),rumble=storm()"],
  ["  scene.drive(d,elapsed,", "  if(linked&&draw)gauges(d,scene.body(),sound)\n  scene.drive(d,elapsed,"],
  ["leave({model,view:cams.index","leave({model,motor:motorState(session.run.motor),damage:condition(d).save(),view:cams.index"],
  ["chain:scenic?", "damage:condition(session.d).save(),chain:scenic?"])
patch('scene.ts',['return {primePassage:', 'return {body:()=>detailed!.root,primePassage:'])
patch('main.ts',
  ["  if(source.value!=='live'||entry.locked)return", "  if(linked&&code==='KeyR'&&source.value==='live')condition(session.d).repair()\n  if(source.value!=='live'||entry.locked)return"],
  ["R   Recover", "R   Recover'+(chapter==='glitched'||chapter==='ages'?'':' & repair')+'"])
patch('scene.ts',["const view=cameras.position(camera,d,seconds,snap)","const view=cameras.position(camera,d,seconds,snap)\n    if(view.interior)seatCamera(camera,a.pose.q)"])
patch('scene.ts',[/o\.material\.name==='Thermal glazing'/g,"['Thermal glazing','Obsidian glass','Glass'].includes(o.material.name)"])
patch('main.ts',
  ['pause(false,false);map.showModal()', 'pause(false,false);motorMuted(true);map.showModal()'],
  ['map.onclose=resume','map.onclose=()=>{motorMuted(muted);resume()}'],
  ['muted=!muted;sound.muted=muted;sound.apply()', 'muted=!muted;sound.muted=muted;sound.apply();motorMuted(muted)'],
  [/new Sound\(\)/g,'new Sound(forwardMotor)'],['mode:state,rig:scene.rig()', 'mode:state,assist,rpm:session.run.motor.rpm,gear:session.run.motor.gear,rig:scene.rig()'])
patch('main.ts',
  ["import {instruments}", "import {moving} from '../../dimension-loop/link'\nimport {speedometer} from '../../dimension-loop/speedometer'\nimport {instruments}"],
  ["const gauges=instruments()", "const speedDial=linked?speedometer():undefined,gauges=instruments()"],
  ["if(linked&&draw)gauges(d,scene.body(),sound)", `if(linked&&draw){
    moving(d.car.speed)
    gauges(d,scene.body(),sound)
    el('speed').querySelector('strong')!.textContent=speedDial!(scene.body(),d.car.speed,!imperial(),session.run.motor.gear)
  }`],
  ["el('speed').querySelector('strong')!.textContent=String", "if(!linked)el('speed').querySelector('strong')!.textContent=String"])
// The Tour keeps the small contact receiver separate from the sun cache.
patch('scene.ts',
 ["import {pit}", "import {roadFinish,roadShade} from '../../dimension-loop/road-shade'\nimport {linked} from '../../dimension-loop/link'\nimport {pit}"],
 ["let track=new T.Scene()", "if(linked)roadShade(shade)\n  let track=new T.Scene()"],
 ["if(pass){alpine=landscape", "if(linked&&detailed)roadFinish(detailed.root)\n    if(pass){alpine=landscape"],
 ["glass.length=0","roadFinish(detailed!.root)\n      glass.length=0"],
 ["shade.rotation.set(-Math.PI/2-slope,a.yaw,0,'YXZ')",`shade.rotation.set(-Math.PI/2-slope,a.yaw,0,'YXZ')
    if(linked){
      const {x,y,z,w}=a.pose.q
      const bank=2*(x*y+z*w)+(a.wheels[0]+a.wheels[2]-a.wheels[1]-a.wheels[3])/3.2
      shade.rotateY(-bank)
    }`])
for(const file of ['earth.mjs','jungle.mjs']){
 patch(file,
   ["export function createView", "import {roadLighting} from '../../dimension-loop/road-lighting.mjs'\nexport function createView"],
   ["const originals=new Map()", "const roadSun=q.has('loop')?roadLighting(g,shade):null\n const originals=new Map()"],
   ["     }\n     m.customProgramCacheKey=()=> 'valdora-flow'","       roadSun?.paint(shader)\n     }\n     m.customProgramCacheKey=()=>roadSun?'tour-lit-flow':'valdora-flow'"],
   ["if(portable||name==='reflections')car.visible=false",`const ground=shade.visible
      if(roadSun&&name==='shadow')shade.visible=car.visible=false
      if(portable||name==='reflections')car.visible=false`],
   ["car.visible=visible","car.visible=visible;shade.visible=ground"],
   ["g.draw(s,clock)", "driveInSun(s)"],
   [" function draw(s){",` function driveInSun(s){
   if(roadSun)roadSun.enabled.value=1
   try{g.draw(s,clock)}finally{if(roadSun)roadSun.enabled.value=0}
 }
 function draw(s){`])
}
// Keep the existing two-phase depth pass, quantisation and blend. Cover
// a forward window including the full movement before the NEXT refresh.
for(const kit of ['earth','env']){
 const alpine=kit==='earth'
 patch(kit+'/renderer.js',
   ["this.sunCache=new SunCache()", "this.sunCache=new SunCache()\n    this.tourSun=new URLSearchParams(location.search).has('loop')"],
   [alpine?'const center=roadPoint(plan.anchor+28,0,3.8)':'const center=roadPoint(plan.anchor+(plan.wild?62:28),0,3.8)',`
      if(this.tourSun){
        c.right=plan.wild?176:154;c.top=c.right;c.left=-c.right;c.bottom=-c.top
        c.far=672;c.updateProjectionMatrix()
      }
      const center=roadPoint(plan.anchor+(this.tourSun?104:plan.wild?62:28),0,3.8)`],
   [alpine?'addScaledVector(dir,116)':'addScaledVector(dir,plan.wild?305:116)','addScaledVector(dir,this.tourSun?336:plan.wild?305:116)'],
   [alpine?'this.visible(plan.anchor,77,162)':'this.visible(plan.anchor,plan.wild?145:77,plan.wild?278:162)',
    'this.visible(plan.anchor,plan.wild?145:77,this.tourSun?318:plan.wild?278:162)'])
 if(alpine){
   patch(kit+'/renderer.js',['this.sunCache.resolution=atlas','this.sunCache.resolution=this.tourSun?Math.max(1536,atlas):atlas;this.sunCache.square=this.tourSun'])
   patch(kit+'/sun-cache.js',['height=width*5/8','height=this.square?width:width*5/8'])
   patch(kit+'/nature.js',['band=range<135?0:2','band=range<135?0:this.bifrost&&range<304?1:2'])
   patch(kit+'/light.js',['vec2(shadePixel,shadePixel*1.6)','vec2(shadePixel,shadePixel*float(textureSize(atlas,0).x)/float(textureSize(atlas,0).y))'])
 }
}


// Pause-menu swaps retain the Jolt body, current route, renderer and clocks.
patch('main.ts',
 ["done,muted,metric:!imperial(),assist,resume,change:key=>{",`done,muted,metric:!imperial(),assist,resume,
      swap:entry.locked?undefined:async index=>{
        await scene.swap(index)
        const d=session.d
        el('vehicle').textContent=el('config').textContent=carNames[model]
        gauges(d,scene.body(),sound)
        el('speed').querySelector('strong')!.textContent=speedDial!(scene.body(),d.car.speed,!imperial(),session.run.motor.gear)
        scene.drive(d,0,false,1,true,true)
        await scene.presentSwap()
      },change:key=>{`],
 ["position:session.d.car.pose.p.toArray(),edge:", "position:session.d.car.pose.p.toArray(),rotation:session.d.car.pose.q.toArray(),edge:"])
patch('scene.ts',
 ["import {seatCamera,tourCar as porsche}", "import {seatCamera,changeRig,tourCar as porsche}"],
 ["import {seatCamera,changeRig", "import {drain} from '../../dimension-loop/prepare-view.mjs'\nimport {seatCamera,changeRig"],
 ["car.root.visible=view.visible&&", "if(linked&&car===detailed)car.root.children[0].visible=view.visible\n    else car.root.visible=view.visible&&"],
 ["garage:(limited:boolean", `presentSwap:()=>drain(renderer),async swap(index:number){
      await changeRig(detailed!,index)
      refit()
    },garage:(limited:boolean`],
 ["start,sample).then(()=>{", "start,sample).then(refit),rig:()=>detailed&&current()===detailed?detailed.telemetry():null};\n  function refit(){"],
 ["}),rig:()=>detailed&&current()===detailed?detailed.telemetry():null};","}"])
patch('earth.mjs',["car.userData.refit=tagBody",`car.userData.refit=()=>{
      originals.clear()
      tagBody()
      if(car.layers.isEnabled(12))car.traverse(o=>o.layers.enable(12))
    }`])
patch('jungle.mjs',["    beforeWarm?.()",`    beforeWarm?.()
    car.userData.refit=()=>{
      originals.clear()
      tagBody()
      beforeWarm?.()
    }`])

// The shared Ages/Wilds scene owns a forest-only receiver. Celestial's mesh
// sits below its collision survey by the same datum as the car and shade.
patch('scene.ts',
 ["import {roadFinish", "import {rubber} from '../../dimension-loop/rubber'\nimport {chapter,datum,joined} from '../../dimension-loop/roads'\nimport {roadFinish"],
 ["let track=new T.Scene()", "let scuffs:ReturnType<typeof rubber>|undefined\n  let track=new T.Scene()"],
 ["if(linked&&detailed)roadFinish(detailed.root)",`if(linked&&detailed)roadFinish(detailed.root)
    if(linked&&chapter!=='glitched'&&(joined||chapter!=='ages'))
      scuffs=rubber(track,chapter==='celestial'?datum:0)`],
 ["return {body:()=>",`return {scuff:(d:Drive)=>scuffs?.step(d,(!joined&&chapter!=='wilds')||d.course.dimension==='living-wilds'),
    marks:()=>scuffs?.inspect(),body:()=>`])
patch('main.ts',
 ["advance(d);acc-=dt", "advance(d);if(linked)scene.scuff(d);acc-=dt"],
 ["rotation:session.d.car.pose.q.toArray(),edge:", "rotation:session.d.car.pose.q.toArray(),scuffs:scene.marks(),edge:"])
// The first car is parked on a lightweight display copy. Its road rig and
// the shadow receiver stay free for the driver's existing warmup sequence.
patch('main.ts',
 ["await scene.load(road,'',session.alpine)",`const parkFirst=linked&&!entered&&chapter==='valdora'&&query.has('garage')
    const loadRoad=()=>scene.load(road,'',session.alpine)
    if(!parkFirst)await loadRoad()`],
 ["scene.drive(session.d,0,session.section==='wet',1,true,true)", "if(!parkFirst)scene.drive(session.d,0,session.section==='wet',1,true,true)"],
 ["if(query.has('garage')){","if(parkFirst){"],
 ["await scene.garage(limited,t=>", "await scene.garage(limited,loadRoad,t=>"])
patch('scene.ts',
 ["import {pit} from", "import {pit,stagePit} from"],
 ["detailed=await porsche();", "if(linked&&chapter==='valdora'&&new URLSearchParams(location.search).has('garage'))stagePit()\n      detailed=await porsche();"],
 ["garage:(limited:boolean,start:", "garage:(limited:boolean,loadRoad:()=>Promise<void>,start:"],
 ["pit(renderer,detailed!,shade,limited,start,sample).then(refit)",`pit(renderer,detailed!,loadRoad,limited,start,sample).then(()=>{
        refit()
        renderer.setPixelRatio(1)
        resize()
      })`])
// Reuse Valdora's mip policy. Release the decode worker at the end of each
// burst. The original loader remains available if bitmap decoding fails.
patch('earth/surface-images.js',
 ["const normal=new T.TextureLoader()",`const normal=new T.TextureLoader()
const garage=new URLSearchParams(location.search).has('garage')&&typeof Worker!=='undefined'
let worker,serial=0
const waits=new Map()
function decode(url,half,maxSide){
  if(!worker){
    worker=new Worker(new URL('../../../dimension-loop/surface-worker.mjs',import.meta.url),{type:'module'})
    worker.onmessage=({data:{id,image}})=>{
      waits.get(id)?.(image)
      waits.delete(id)
      if(!waits.size){worker.terminate();worker=null}
    }
    worker.onerror=()=>{
      for(const resolve of waits.values())resolve()
      waits.clear();worker.terminate();worker=null
    }
  }
  return new Promise(resolve=>{
    waits.set(++serial,resolve)
    worker.postMessage({id:serial,url:new URL(url,location.href).href,half,maxSide})
  })
}`],
 ["if(!bank||!compact.has(file))", "if(!bank||(!garage&&!compact.has(file)))"],
 ["const original=await this.source.loadAsync(path(file))",`if(garage){
      const image=await decode(path(file),small&&compact.has(file),this.maxSide)
      if(image)return {image,flipY:false}
    }
    const original=await this.source.loadAsync(path(file))`])
// Prevent Valdora's hidden renderer from clearing the visible bay canvas
// on resize. The garage restores the driving dimensions before its first draw.
patch('earth/renderer.js',
 ["if(this.canvas.width!==outW||this.canvas.height!==outH)", "if(!document.querySelector('#pit:not(.fired)')&&(this.canvas.width!==outW||this.canvas.height!==outH))"])
patch('earth.mjs',
 ["await g.prepare(portable?1:preset,()=>g.force=true)",`const progress=value=>window.dispatchEvent(new CustomEvent('pit:progress',{detail:value}))
    if(q.has('garage'))g.report=value=>progress(Math.min(.32,value))
    await g.prepare(portable?1:preset,()=>g.force=true)`],
 ["await warmDevice(g,()=>{})","await warmDevice(g,q.has('garage')?value=>progress(.35+.65*value):()=>{})"])
console.log('Journey survey',before.key,portals)
