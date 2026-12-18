// Alter only the prepared browser experiment. The shared renderer is read-only.
export function forestPass(patch){
 patch('jungle.mjs',
   ["import {grow}", "import {canopyCasters} from '../canopy.mjs'\nimport {grow}"],
   ['g.grove=await grow(scene,g.u,r)',`g.grove=await grow(scene,g.u,r)
      g.canopy=canopyCasters(g.nature,g.u)
      scene.add(g.canopy.mesh)`],
   ['window.studioReady=true',`window.studioReady=true
         window.meter=at=>visibility(g,at)
         window.animateStudy=t=>{clock=t}`],
   ["import {entry}", "import {visibility} from '../light-meter.mjs'\nimport {entry}"],
   ['delete window.scenic;', 'delete window.scenic;delete window.meter;delete window.animateStudy;'])
 patch('env/sun-cache.js',
    ['const reset=force||shift>26',`const wild=d>=90&&d<3090
    const reset=force||this.wild!==wild||shift>(wild?47:26)`],
    ['if(!reset&&!this.pending&&shift<=19.65)',`this.wild=wild
    if(!reset&&!this.pending&&shift<=(wild?39:19.65))`],
    ['const width=this.resolution||sizeForLight(scale),height=width*5/8',
     'const width=2048,height=width'])
 patch('env/renderer.js',
   ['const center=roadPoint(plan.anchor+28,0,3.8)',`const radius=plan.wild?144:55
      c.left=-radius;c.right=radius;c.top=plan.wild?radius:33;c.bottom=-c.top
      c.far=plan.wild?610:238;c.updateProjectionMatrix()
      const center=roadPoint(plan.anchor+(plan.wild?62:28),0,3.8)
      if(plan.wild)this.canopy.sync(plan.anchor)`],
   ['addScaledVector(dir,116)','addScaledVector(dir,plan.wild?305:116)'],
   ['this.visible(plan.anchor,77,162)','this.visible(plan.anchor,plan.wild?145:77,plan.wild?278:162)'],
   ['this.r.autoClear=true\n    u.clock.value=now',`if(plan.wild){
      c.layers.set(11)
      this.scene.overrideMaterial=null
      this.r.render(this.canopy.mesh,c)
    }
    this.r.autoClear=true
    u.clock.value=now`],
   ['this.nature.selectPass(3)',`this.nature.selectPass(3)
    // The regular tree draw list changes with distance. Retain rocks only.
    if(plan.wild)for(let i=0;i<this.nature.sets.length;i++){
      if(i<5||i>8)this.nature.sets[i].visible=false
    }`])
 patch('env/light.js',
   ['uniform float shadePixel,','uniform float stationForest; uniform float shadePixel,'],
   ['this.u.odometerWild=this.u.odometer;', 'this.u.stationForest=this.u.odometer;this.u.odometerWild=this.u.odometer;'],
   ['float haze=1.-exp(-dist*thick);',`float haze=1.-exp(-dist*thick);
    if(stationForest>=90.&&stationForest<3090.){
      float canopy=forest*(1.-rainCloud);
      float veil=smoothstep(74.,345.,dist);
      haze+=(1.-haze)*canopy*veil*.77;
    }`],
   ['if(g>.50||s.z<0.||s.z>=1.)return 1.;',`bool jungle=stationForest>=90.&&stationForest<3090.;
    float farSun=jungle?1.-.69*forest:1.;
    if(g>.50||s.z<0.||s.z>=1.)return farSun;
    // The outer band is already in the distance mist. Never transition
    // straight to full sun under a closed forest.
    if(jungle){
      vec2 tap=vec2(.43,.27)*shadePixel;
      float shade=texture(atlas,s+vec3(tap,0.));
      if(passId<.5)shade=.5*(shade+texture(atlas,s-vec3(tap,0.)));
      return mix(shade,farSun,smoothstep(.418,.5,g));
    }`])
 patch('jungle.mjs',
   ["import {grow}", "import {forestLife} from '../forest-life.mjs'\nimport {grow}"],
   ['r.render(g.grove.effects,scout)',`r.render(g.grove.effects,scout)
       // Allocate both atlas targets before driving. Layer 11 needs a real
       // depth draw since the normal warm-up only compiles driving layers.
       scout.layers.set(11)
       g.canopy.sync(125)
       for(const target of g.sunCache.maps){
         target.setSize(2048,2048)
         r.setRenderTarget(target)
         r.render(g.canopy.mesh,scout)
       }`],
   ['scene.add(g.canopy.mesh)','g.nature.mat.uniforms.wildTrunk={value:g.grove.maps.bark};scene.add(g.canopy.mesh)\n      g.life=forestLife(scene,g.u,g.nature)'],
   ['studio?.712:b.mirrorScale','studio?.712:Math.min(.28,b.mirrorScale)'],
   ['size:[g.mainTarget','resolve:[g.optics?.current.width,g.optics?.current.height],output:[r.domElement.width,r.domElement.height],size:[g.mainTarget'])
 patch('env/renderer.js',
   ['this.soil.update(this.landscape,d)','this.life.update(d);this.soil.update(this.landscape,d)'],
   ['if(this.canvas.width!==outW||this.canvas.height!==outH)this.r.setSize(outW,outH,false)',`// The film pass evaluates the final colour and sharpening at display
    // resolution. Geometry and temporal history keep independent budgets.
    const presentation=reconstruct?Math.min(devicePixelRatio,Math.sqrt(2100000/(this.width*this.height))):0
    const finalW=presentation?Math.round(this.width*presentation):outW
    const finalH=presentation?Math.round(this.height*presentation):outH
    if(this.canvas.width!==finalW||this.canvas.height!==finalH)this.r.setSize(finalW,finalH,false)`],
   ['const {paint:size,atlas}=effectPlan(view,scale,adaptive)',`const {paint,atlas}=effectPlan(view,scale,adaptive)
    const size=mirrorScale>.6?paint:Math.min(160,paint)`],
   ['this.optics.resize(w,h,density,outW,outH)','this.optics.resize(w,h,exportPixels||this.mirrorScale>.6?density:Math.min(.68,density),outW,outH)'],
   ['const skip=this.scale<.932&&!reframe&&!orbit&&time>0','const skip=!reframe&&!orbit&&!still&&time>0'],
   ['const moving=this.adaptive&&skip&&this.scale<.842&&this.interleave!==false','const moving=skip&&this.interleave!==false'],
   ['const rows=this.adaptive&&this.reflectionCrop','const rows=this.reflectionCrop'],
   ['this.mergeStrips!==false&&this.adaptive&&!around','this.mergeStrips!==false&&!around'])
 patch('env/vegetation.js',
   ['uniform sampler2D bark;', 'uniform sampler2D bark,wildTrunk;'],
   ['c*=relief*(1.-root*damp*.16)',`if(odometerWild>=90.&&odometerWild<3090.){
       vec3 ridges=texture2D(wildTrunk,wood*vec2(2.,2.68)+.049*(fine.rg-.5)).rgb;
       c*=.73+min(vec3(.91),ridges*3.7);
       float bed=.33*tex.b+.24*fine.a+.28*root+.17*n.y+.13*tex.a+.08*sin(P.y*.77+P.x*1.42);
       vec3 moss=mix(vec3(.043,.11,.018),vec3(.34,.47,.058),fine.b);
       c=mix(c*vec3(1.12,1.05,.94),moss,smoothstep(.42,.68,bed)*.88);
    }
    c*=relief*(1.-root*damp*.16)`],
   ['float crownLuma=dot(col,vec3(.24,.68,.08));',`if(vMode.x>1.5){
        float patchHue=sin(.21*P.x+.19*P.z+.31*P.y);
        col*=mix(vec3(.87,1.22,1.02),vec3(1.29,1.36,.72),.5+.5*patchHue);
      }
      float crownLuma=dot(col,vec3(.24,.68,.08));`])
 // Keep the far canopy, continuous road and normal lens. Reflections only
 // require the silhouette of foliage outside the car's immediate vicinity.
 patch('env/renderer.js',
   ['this.force||Math.abs(this.probeMark-d)>10','this.force||Math.abs(this.probeMark-d)>24'],
   ['const schedule=reflectionSchedule(this.frame,skip,moving,!!request,',`const cheap=moving&&d>=90&&d<3090
    const schedule=cheap?
      Number(Math.abs(this.mirrorMark-d)>6.5||Math.abs(s.yaw-this.mirrorYaw)>.062||this.frame-this.roadFrame>=5&&!request)|
      (Number(Math.abs(this.probeMark-d)>6.3||Math.abs(this.probeMark-d)>.7&&this.frame-this.paintFrame>=3&&!request&&this.frame-this.roadFrame<4)<<1)
      :reflectionSchedule(this.frame,skip,moving,!!request,`],
   ['this.grove?.select(1);this.nature.selectPass(1)',`this.grove?.select(1);this.nature.selectPass(1)
    if(d>=90&&d<3090&&this.mirrorScale<.6){
      c.layers.disable(4)
      for(const i of [5,6,7,8])this.nature.sets[i].visible=false
    }else c.layers.enable(4)`],
   ['this.grove?.select(2);this.nature.selectPass(2)',`this.grove?.select(2);this.nature.selectPass(2)
    if(d>=90&&d<3090&&this.mirrorScale<.6){
      for(const i of [5,6,7,8,14])this.nature.sets[i].visible=false
    }`])
 patch('env/optics.js',
   ['if(contrast>.056&&(airQuality>.72||contrast>.125))','if(contrast>.056&&airQuality>.72)'],
   ['if(pixels>1.3){',`if(pixels>1.3&&airQuality<.69){
      vec2 d=flow*.32*min(1.,.027/max(.00001,length(flow)));
      vec4 a=texture2D(accumulated,uv-d);
      vec4 b=texture2D(accumulated,uv+d);
      vec2 w=1.-smoothstep(vec2(.02),vec2(.059),abs(vec2(a.a,b.a)-sm.a));
      c=mix(c,(c+a.rgb*w.x+b.rgb*w.y)/(1.+w.x+w.y),smoothstep(1.3,5.,pixels));
    }else if(pixels>1.3){`])
 patch('env/light.js',
   ['vec2 t=vec2(shadePixel,shadePixel*1.6);','vec2 t=vec2(shadePixel);'])
 patch('env/landscape.js',
   ['if(kind===\'soil\')return Math.abs(step)<=1', "if(kind==='soil')return Math.abs(step)<=2"],
   ["add('soil',1);add('soil',-1)","add('soil',1);add('soil',-1);add('soil',2)"])
}
