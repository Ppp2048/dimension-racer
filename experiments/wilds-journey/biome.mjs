// Generation hooks are applied to the isolated rainforest worker and view only.
import fs from 'node:fs'
import {forestPass} from './forest-pass.mjs'
import {surfacePass} from './surface-pass.mjs'
export function biome(patch){
 const trail=fs.readFileSync('trail.glsl','utf8')
 patch('env/scatter.js',
  ['if(inCourt(d,l))return','if(!hero&&inCourt(d,l))return'],
  ['if(d<3090&&((Math.abs','if(!hero&&d<3090&&((Math.abs'],
  ['if(d<3090){','if(d<3155){'],
  ['for(const [d,l,t,a] of emergents())',`for(const d of [93,196,277,466,824,1060,1176,1326,1554,1946,2250,2544,2669,2888,2988,3090,3100,3118,3136]){
      if(d>=start&&d<end)for(const sign of [-1,1])tree(d,sign*11.3,0,25.8,sign*1.63,false,true)
    }
    for(const [d,l,t,a] of emergents())`])
 patch('env/road.js',
  ['for(let i=start;i<end;i+=2)fixtures(b,sig,i)','for(let i=start;i<end;i+=2)if(i>=3090&&ranges(i,towns))fixtures(b,sig,i)'],
  ['const seam=span&&nearestJoint(span,d)===d','const seam=false'],
  ['const p=groundPoint(d,l)',`const p=groundPoint(d,l)
  if(Math.abs(l)<5.57&&!ranges(d,bridges,24)&&d>95&&d<3090){
    const edge=roadPoint(d,l,-.00117*l*l).y
    const rise=.012+.076*noise(d*.4,l)+.052*noise(d*1.36,l*.81)
    p.y=mix(edge+rise*(Math.abs(l)>4.4?1.:.25),p.y,smooth(4.6,5.57,Math.abs(l)))
  }`])
 patch('env/surface.js',
  ['col*=ambientLight(n,P)+keyLight*(nl+.163)*sh;',`// The lake bank catches full afternoon light. Limit the chalky
    // grass highlights and use the existing soil variation on its slope.
    float bankLight=smoothstep(460.,533.,coord.y)*(1.-smoothstep(772.,840.,coord.y));
    if(odometer>=90.&&odometer<3090.){
      col=mix(col,vec3(.074,.098,.044)*(.63+large.g),.67*bankLight);
      sh*=1.-.32*bankLight;
    }
    col*=ambientLight(n,P)+keyLight*(nl+.163)*sh;`],
  ['uniform sampler2D chip,weather,mirrorMap;', 'uniform sampler2D chip,weather,mirrorMap,humus,slabMap;'],
  [/    vec3 pavement=.*[\s\S]*?pavement\+=vec3[^;]*;/,
    original=>original+'\\n    if(d<3090.||odometerWild<3090.)pavement=vec3(.283,.193,.111)+(chipTex.b-.5)*.19;'.replace('\\n','\n')],
  // Keep the reviewed Valdora asphalt, paint and occlusion source verbatim.
  [/  vec3 base=mix\(vec3\(\.321,[\s\S]*?  float ao;/,original=>`
  vec3 base;
  vec2 bevel=vec2(0.);
  float lines,occlusion;
  bool town=d>=3090.&&odometerWild>=3090.;
  if(town){
    ${original.replace('float ao;','').replace('vec3 base=','base=').replace('float lines=','lines=').replace('float occlusion=','occlusion=')}
  }else{
    ${trail.replace('float lines=','lines=').replace('vec3 base=','base=').replace('float occlusion=','occlusion=').replace('vec2 bevel=','bevel=')}
  }
  float ao;`],
  ['uniform float damp,rain;', 'uniform float damp,rain,odometerWild;'],
  ['vec2 bump=(rock.rg','vec2 bump=.33*bevel+(rock.rg'],
  ['reflectivity*=valid','reflectivity*=(town?1.:.67)*valid'],
  ['c*=ao;',`c*=ao;
  vec3 charge=odometerWild<3090.?vec3(.028,.43,.24):vec3(.12,.46,.96);
  c+=charge*exp(-abs(d-3090.)*.12)*smoothstep(2970.,3070.,odometerWild)*(.15+puddle+fres*.3);`])
 patch('env/light.js',
  ['vec4 hit=lagoVP',`if(odometerWild<3090.){
    water=mix(water,vec3(.059,.146,.111),.48);
    if(odometerWild<372.||odometerWild>922.)return mix(water,sky,.1+.68*r);
  }
  vec4 hit=lagoVP`],
  ['vec2 uv=spot+distortion','if(odometerWild<3090.)distortion*=vec2(.31,.63);\n  vec2 uv=spot+distortion'],
  ['const az=-.536','const az=d<90?2.19:d<3090?3.89:-.536'],
  ['const h=mix(.206+.23*(1.-smooth(3000,3090,d)),.062,a)',
   'const h=mix(d<90?.601:d<3090?.91:.206,d>=90&&d<3090?.225:.062,a)'],
  ['.00082+forest*.00197','.00082+forest*.00129'],
  ['if(angle<.423)c=mountain(d,u,angle+eyePos.y*.000065,sky);',
   `if(angle<.423){
     c=mountain(d,u,angle+eyePos.y*.000065,sky);
     if(odometerWild<3090.){
       // Three forested shores with broken crowns and fog in the ravines.
       vec3 fine=textureLod(fields,vec2(u*42.,angle*8.),1.+passId).rgb;
       vec3 folds=textureLod(fields,vec2(u*7.,angle*.69),1.4+passId).rgb;
       c=sky;
       for(int i=0;i<3;i++){
         float k=float(i);
         float z=u*6.283185;
         float crest=.201-.066*k+.052*sin((7.+k)*z+3.*k)+.036*sin((18.+k)*z+k);
         crest+=.016*sin(47.*z+k*2.)+.009*sin(134.*z+k)+.038*(fine[i]-.5)+.108*(folds[i]-.5);
         float haze=clamp(.52-.186*k+.12*folds[i]+.08*exp(-abs(angle)*25.),.04,.88);
         vec3 crown=vec3(.063,.138,.058)*(.29+folds[i]*fine[i]*2.96);
         c=mix(c,mix(crown,mist,haze),1.-smoothstep(crest-.002,crest+.003,angle));
       }
     }
   }`],
  ['uniform sampler2D luce,tramonto','uniform float odometerWild;\\nuniform sampler2D luce,tramonto'.replace('\\n','\n')],
  ['this.style=','this.u.odometerWild=this.u.odometer;this.style='],
  ['u.under.value=tunnelShade(d)',`if(d<90){
      u.bounce.value.multiply(new T.Vector3(1.36,1.29,1.36))
      u.mist.value.set(.756,.826,.854)
      u.keyLight.value.multiply(new T.Vector3(1.13,1.18,1.27))
    }else if(d<3090){
      // Preserve the rain front and the sky preset. Vary the ratio between
      // warm directional light and cool diffuse skylight in clear weather.
      const clear=1-cover, sun=u.keyLight.value, sky=u.bounce.value
      sky.x*=1.21;sky.y*=1.23;sky.z*=1.39
      u.mist.value.x+=.035*clear
      sun.x*=1.21+.73*clear;sun.y*=1.23+.63*clear;sun.z*=1.27+.49*clear
    }
    u.under.value=tunnelShade(d)`])
 for(const file of ['sottobosco','sprigs','ivy']){
   const name=file==='ivy'?'colour':'c'
   patch('env/'+file+'.js',['gl_FragColor=vec4(aerial('+name+',P)',`
     vec3 leafTone=${name};
     float verdure=smoothstep(.004,.086,leafTone.g-.5*(leafTone.r+leafTone.b));
     float toneDot=dot(leafTone,vec3(.26,.63,.11));
     vec3 natural=mix(leafTone,vec3(toneDot),.32)*vec3(1.09,.94,.98);
     gl_FragColor=vec4(aerial(mix(leafTone,natural,verdure),P)`])
 }
 // Roll off bright canopy highlights in linear light before bloom. Leave
 // the distant Earth treeline and rock shaders untouched.
 patch('env/vegetation.js',['gl_FragColor=vec4(aerial(col,P),1.);',`
    if(odometerWild>=90.&&odometerWild<3090.){
      float crownLuma=dot(col,vec3(.24,.68,.08));
      col*=mix(vec3(1.),vec3(.69,.76,.83),smoothstep(.13,.73,crownLuma));
    }
    gl_FragColor=vec4(aerial(col,P),1.);`],
    ['uniform sampler2D botany,treeline;', 'uniform float odometerWild; uniform sampler2D botany,treeline;'])
 patch('env/optics.js',['weatherRain:u.rainCloud','stationWild:u.odometer,weatherRain:u.rainCloud'])
 patch('env/air.js',
  ['uniform float clipNear,clipFar,weatherRain,framePhase;', 'uniform float clipNear,clipFar,weatherRain,framePhase,stationWild;'],
  ['float falloff=(.22+band*.78);',`float falloff=(.22+band*.78);
    if(stationWild>=90.&&stationWild<3090.){
      // Existing shadow samples end at the first solid surface. Favour
      // glancing rays in humid forest, tapering before the rear cut-off.
      float side=smoothstep(-.67,.24,facing);
      falloff=mix(.22,.64,side)+band*.49;
      falloff*=1.-.43*weatherRain;
    }`])
 patch('env/renderer.js',
  ['dir.y=mix(.537,.354,u.dusk.value)','if(u.odometer.value<90||u.odometer.value>=3090)dir.y=mix(.537,.354,u.dusk.value)'],
  ['if(g.visible&&panel)',"if(works||panel)for(const part of g.children)if(part.name==='hard'||part.name==='sign')part.visible=d>=3090\n      if(g.visible&&panel)"],
  ['loadBridges(this.u,images)','{root:new T.Group()}'],
  ['this.bridges.update(d,this.view,around)','this.villages.root.visible=d>=3090'],
  ['this.villages.update(d)','this.villages.update(d);this.villages.root.visible=d>=3090'],
  ['this.basin.update(this.r,this.camera,this.force||this.prevView!==this.camIndex,!!orbit,this.view)',`this.basin.root.visible=d>=3090
    if(d>=372&&d<=922)this.grove.reflect(this.camera,this.basin,d,this.force||!!orbit)
    if(d>=3090)this.basin.update(this.r,this.camera,this.force||this.prevView!==this.camIndex,!!orbit,this.view)`],
  ['this.nature.selectPass(1)','this.grove?.select(1);this.nature.selectPass(1)'],
  ['this.nature.selectPass(2)','this.grove?.select(2);this.nature.selectPass(2)'],
  ['this.nature.selectPass(0)','this.grove?.select(0);this.nature.selectPass(0)'],
  // Keep playerPos at the survey point even in scenic mode. It anchors the foliage LOD.
  ['this.crinale.update(d,this.view,around)','this.crinale.root.visible=d>=3090;if(d>=3090)this.crinale.update(d,this.view,around)'],
  ['this.materials=surfaceMaterials(this.u)',`this.u.humus={value:null};this.u.slabMap={value:null}
    this.materials=surfaceMaterials(this.u)`])
 patch('env/route.js',
  ['[[392,437],[1435,1525],[1735,1878],[3040,3100]]','[[91,105],[184,326],[392,437],[1090,1210],[1435,1525],[1735,1878],[2510,2630],[2976,3130]]'])
 patch('main.ts',
  ["import {wild,advance,bindRegion,stats}", "import {entry,resetEntry} from '../entry'\nimport {wild,advance,bindRegion,stats}"],
  ['bindRegion(session.f.road);','resetEntry();bindRegion(session.f.road);'],
  ['session.tick(input);advance(d);',`if(wild)entry.step(d,input,applied=>session.tick(applied))
    else session.tick(input)
    advance(d);`],
  ['if(input.recover)snap=true','if(input.recover&&(!wild||!wasLocked&&!entry.locked))snap=true'],
  ['if(wild)entry.step(d,input','const wasLocked=entry.locked\n    if(wild)entry.step(d,input'],
  ['const live=controls.read(command)',`if(test&&wild&&entry.locked)window.dispatchEvent(new CustomEvent('entrySample',{detail:session.d.tick}))
  const live=controls.read(command)`],
  ["if(source.value!=='live')return","if(source.value!=='live'||entry.locked)return"],
  ['probe:()=>({region:stats()', 'probe:()=>({entry:entry.status,region:stats()'])
 // No town is resident in the initial stream. Warm both fixture shaders
 // explicitly, just as the original pipeline does for the stream material.
 patch('env/warmup.js',['if(g.materials?.stream)main.push(new T.Mesh(g.sky.geometry,g.materials.stream))',
   "for(const key of ['stream','hard','sign'])if(g.materials?.[key])main.push(new T.Mesh(g.sky.geometry,g.materials[key]))"])
 patch('jungle.mjs',
  ["import {grow}","import {entry} from '../entry.ts'\nimport {corridor} from './env/road.js'\nimport {grow}"],
  ["shader.uniforms.valdoraCube=g.u.probe","shader.uniforms.valdoraCube=g.u.probe;shader.uniforms.travel=g.u.odometer"],
  ["uniform samplerCube valdoraCube;","uniform samplerCube valdoraCube; uniform float travel;"],
  ['gl_FragColor.a=.04;',`float wave=exp(-abs(travel-3090.)*.074);
           vec3 glow=travel<3090.?vec3(.046,.94,.48):vec3(.14,.63,1.);
           gl_FragColor.rgb+=glow*wave*(.08+.63*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));
           gl_FragColor.a=.04;`],
  ['await warmDevice(g,()=>{})',`g.villages.update(3090)
    await warmDevice(g,()=>{})
    // Linking shaders alone leaves geometry upload and first draw to the
    // crossing frame. Prime the three destination groups offscreen at boot.
    const scout=camera.clone(),back=r.getRenderTarget()
    scout.position.copy(roadPoint(3090,0,3))
    scout.lookAt(roadPoint(3190,0,4))
    scout.updateProjectionMatrix()
    scout.updateMatrixWorld()
    const block=corridor(3200,g.materials)
    const groups=[g.basin.root,g.crinale.root,g.villages.root,block]
    try{
       // The basin target uses a different colour space. Compile its actual
       // island variants before streaming reaches the first open water.
       const lake=scout.clone()
       lake.position.copy(roadPoint(544,0,3))
       lake.lookAt(-126,-38,-782)
       g.rig.update(544,0)
       g.grove.update(544)
       g.grove.reflect(lake,g.basin,544,true)
       g.rig.update(3090,0)
       g.grove.update(3090,.45,scout)
       g.crinale.update(3090,g.view,false)
       g.basin.update(r,scout,true,false,g.view)
       r.setRenderTarget(g.mainTarget)
       r.setScissor(0,0,4,4)
       r.setScissorTest(true)
       for(const group of groups)r.render(group,scout)
       r.render(g.grove.effects,scout)
    }finally{
       r.setScissorTest(false)
       r.setRenderTarget(back)
       for(const group of groups)group.visible=false
       for(const node of block.children)if(node.userData.own)node.geometry.dispose()
       g.grove.update(0)
       g.rig.update(0,0)
    }`],
  ['if(studio)g.nature.density=1',`if(studio){
       g.nature.density=1
       const road=g.materials.road
       road.fragmentShader=road.fragmentShader.replace(/vec3 artificial=localLight\\(P,playerPos[^;]*;/,
          'vec3 artificial=vec3(0.);ao=1.;')
    }`],
  ['    visit(g)','    g.villages?.dispose()\n    visit(g)'],
  ['g.grove.update(s.d)','g.grove.update(s.d,entry.progress,car,g.look.enabled||studio)'],
  ['if(!present)return',`if(!present)return
   const baseFov=camera.fov
   if(entry.locked){camera.fov+=(entry.progress<.35?9.5:-3.8)*Math.sin(Math.PI*(entry.progress<.35?entry.progress/.35:(entry.progress-.35)/.65))**2;camera.updateProjectionMatrix()}`],
  ['if(studio){\n     window.studioReady','if(entry.locked){camera.fov=baseFov;camera.updateProjectionMatrix()}\n   if(studio){\n     window.studioReady'])
 forestPass(patch)
 surfacePass(patch)
}
