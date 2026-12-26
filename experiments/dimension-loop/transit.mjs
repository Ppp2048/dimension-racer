// Host-owned optics. The clock and the vanishing point survive the change of
// child renderer, even when a destination misses its preload window.
const themes={
 valdora:['#15103c','#664bd7','#fffded',[183,213,259,312,350,38,83,158]],
 celestial:['#070a29','#2f3899','#caffff',[189,209,232,265,298]],
 glitched:['#050519','#38194b','#ffe9bb',[26,34,310,279,193]],
 paper:['#402047','#ad6028','#fffbda',[30,42,49,203]],
 wilds:['#012933','#0e674e','#faffdb',[74,154,176,96,49]]
}
const ease=x=>x*x*(3-2*x)
export function passage(canvas,activate){
 let world,amount=0,frame=0,phase='idle',since=0,from=0
 // Bake two independently rotating sheets once. Only their transforms and
 // the cover opacity change during the drive, including a long preload.
 function bake(id,reduce){
   world=id
   const [edge,mid,core]=themes[id]
   canvas.style.background='radial-gradient(circle farthest-corner at 50% 43.4%, '+core+' 5%, '+mid+' 32%, '+edge+')'
   canvas.replaceChildren()
   for(let layer=0;layer<2;layer++){
     const sheet=document.createElement('canvas')
     sheet.width=sheet.height=layer?1024:1536
     const r=sheet.width/2
     const ctx=sheet.getContext('2d')
     ctx.setTransform(r,0,0,r,r,r)
     ctx.globalCompositeOperation='lighter'
     draw(ctx,r,layer)
     // Taper the filaments at the vanishing point instead of drawing a hard disc.
     ctx.setTransform(r,0,0,r,r,r)
     const feather=ctx.createRadialGradient(0,0,.028,0,0,.175)
     feather.addColorStop(0,'transparent');feather.addColorStop(1,'black')
     ctx.globalCompositeOperation='destination-in';ctx.globalAlpha=1
     ctx.fillStyle=feather;ctx.fillRect(-1,-1,2,2)
     canvas.append(sheet)
     const sign=(id==='glitched'?-1:1)*(layer?-1:1)
     const duration=(layer?17800:23300)*(id==='glitched'?.61:1)*(reduce?8:1)
     const move=sheet.animate([0,1,2,3,4].map(i=>({
       transform:'rotate('+sign*i*90+'deg) scale('+(i%2===0||reduce?1:1.12)+')'
     })),{duration,iterations:Infinity})
     move.pause()
   }
 }
 function draw(ctx,r,layer){
   const tones=themes[world][3],horizon=world==='glitched',t=layer?2.42:.35
   const count=world==='valdora'?12:horizon?6:8
   ctx.rotate(t*(horizon?-.51:.27))
   // Build one pair of mirrored facets, then repeat it around the optical axis.
   for(let k=layer;k<8;k+=2){
     const hue=tones[k%tones.length],p=new Path2D()
     const shift=(k/8+t*.48)%1
     for(let i=0;i<count;i++){
       const axis=i*Math.PI*2/count
       for(const sign of [-1,1]){
         for(let j=0;j<=23;j++){
           const z=j/23,d=.032+z*z*1.1
           const flutter=.07*Math.sin(z*9-2*t+k*.27)
           const bend=horizon?z*3.1:z*.43+.08*Math.cos(t-5*z)
           const angle=axis+bend+sign*((k+.4)*.032+flutter)
           const x=d*Math.cos(angle),y=d*Math.sin(angle)
           if(!j)p.moveTo(x,y)
           else p.lineTo(x,y)
         }
       }
     }
     ctx.strokeStyle='hsl('+hue+' 98% 61%)'
     ctx.lineWidth=.013;ctx.globalAlpha=.06;ctx.stroke(p)
     ctx.lineWidth=(k%3===0?1.55:.84)/r;ctx.globalAlpha=.51;ctx.stroke(p)
     ctx.setLineDash([.046,1.5]);ctx.lineDashOffset=-shift*1.54
     ctx.globalAlpha=.85;ctx.lineWidth=2/r;ctx.stroke(p);ctx.setLineDash([])
   }
 }
 function tick(now){
   frame=0
   let transfer=false
   if(phase==='close'){
     const x=Math.min(1,Math.max(0,now-since)/(from>.65?155:360))
     amount=from+(1-from)*ease(x)
     if(x===1){phase='hold';transfer=true}
   }else if(phase==='open'){
     const x=Math.min(1,Math.max(0,now-since)/(world==='valdora'?1050:730))
     amount=1-ease(x)
     if(x===1)phase='idle'
   }
   canvas.style.opacity=String(amount)
   canvas.dataset.phase=phase
   if(phase==='close'||phase==='open')frame=requestAnimationFrame(tick)
   if(phase==='idle'&&!amount)for(const move of canvas.getAnimations({subtree:true}))move.pause()
   // The outgoing framebuffer stays in place through the last translucent sample.
   if(transfer)requestAnimationFrame(activate)
 }
 function start(id,reduce){
   if(id!==world)bake(id,reduce)
   for(const move of canvas.getAnimations({subtree:true}))if(move.playState==='paused')move.play()
   if(!frame)frame=requestAnimationFrame(tick)
 }
 return {
   approach(id,reduce,value){
     if(phase!=='idle')return
     amount=Math.min(.84,Math.max(0,value))
     start(id,reduce)
   },
   close(id,reduce){
     from=amount;since=performance.now();phase='close'
     canvas.classList.remove('lift')
     canvas.classList.toggle('sunrise',id==='paper')
     start(id,reduce)
   },
   get covered(){return phase==='hold'},
   reveal(){
     if(phase!=='hold')return
     canvas.classList.add('lift')
     since=performance.now();phase='open';frame=requestAnimationFrame(tick)
   }
 }
}
