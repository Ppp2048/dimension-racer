import * as T from 'three'
import {watchfires} from './watchfires.js'
import {weatheredBox,erodedShadow} from './erosion.js'
import {torches,torchAt} from './passage.js'
import {height,river,temples,bridges,objects,END} from './desert.js'
import {STORY} from './story/on.js'
import {cornice,dressed,papyrus} from './story/light.js'

// Draw repeated masonry in local batches so the shadow and colour passes
// can discard whole courtyards. Dimensions below are in world metres.
export function valley(scene,stone,bronze,noise){
  let seed=7397
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const batches=new Map(),tmp=new T.Object3D()
  const box=new T.BoxGeometry()
  const taper=new T.BoxGeometry()
  const p=taper.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setXYZ(i,p.getX(i)*.82,.5,p.getZ(i)*.77)
  taper.computeVertexNormals()
  const shaft=new T.LatheGeometry([[1.12,0],[1.12,.08],[.91,.095],[.87,.13],[.87,.16],
    [.94,.19],[.84,.25],[.77,.74],[.8,.76],[.8,.79],[.75,.8],[.88,.85],[1.32,.94],
    [1.32,.965],[1,.973],[1,1],[0,1]].map(a=>new T.Vector2(...a)),18)
  const debris=new T.DodecahedronGeometry(1,0),stems=STORY&&papyrus(),flare=STORY&&cornice()
  // The chapter's builders draw their own numbers, so everything else stays where it was.
  let other=4217
  const kit={box,stone,rnd:()=>(other=other*16807%2147483647)/2147483647,flare}
  const gilt=new T.CylinderGeometry(1,1,1,32).rotateX(Math.PI/2)
  const dark=new T.MeshStandardMaterial({color:0x37231b,roughness:1})
  const trunk=new T.CylinderGeometry(.65,1,1,8)
  const bark=new T.MeshStandardMaterial({color:0x533721})
  const leaves=new T.MeshStandardMaterial({color:0x766d2f,side:T.DoubleSide})
  // Feathered fronds, modelled as paired leaflets tapering off a bowed spine.
  const xyz=[]
  for(let i=0;i<24;i++){
    const t=i/24
    for(const side of [-1,1]){
      const y=t=>2.4*t-3*t*t
      xyz.push(0,y(t),t,side*.19*Math.sin(t*2.9),y(t)-.25,t+.19,0,y(t+.066),t+.066)
    }
  }
  const frond=new T.BufferGeometry()
  frond.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  frond.computeVertexNormals()
  const worn={x:weatheredBox('x'),y:weatheredBox('y'),z:weatheredBox('z'),taper:weatheredBox('y',true)}
  const eroded=new Set(Object.values(worn)),shade=erodedShadow()
  function instance(g,m,x,y,s,w,h,d,tint=1,ax=0,ay=0,az=0){
    // Only pieces big enough to see from the road earn the extra points.
    if(m===stone){
      if(g===taper&&h>4)g=worn.taper
      else if(g===box&&Math.max(w,h,d)>6&&Math.min(w,h,d)>.9)g=worn[w>=h&&w>=d?'x':h>=d?'y':'z']
    }
    const id=[g.id,m.id,Math.floor(s/550)].join('/')
    if(!batches.has(id))batches.set(id,{g,m,rows:[]})
    tmp.position.set(x,y,-s)
    tmp.scale.set(w,h,d)
    tmp.rotation.set(ax,ay,az,'YXZ')
    tmp.updateMatrix()
    batches.get(id).rows.push([tmp.matrix.clone(),new T.Color().setScalar(tint)])
  }
  Object.assign(kit,{dark,wood:bark})
  const slab=(x,y,s,w,h,d,t=1)=>instance(box,stone,x,y,s,w,h,d,t)
  for(const {type,x,s,halfX:w,halfS:l,top} of temples){
    const base=height(x,s)
    if(type==='Column'){
      const broken=rnd()<.35
      const h=broken?3+rnd()*6:top+1
      instance(stems&&!broken?stems:shaft,stone,x,base-2,s,1.77,h,1.77,.86+rnd()*.32)
      if(stems&&!broken){
        slab(x,base+h-1.55,s,4.1,.9,4.1,.95)
        slab(x,base+h-.55,s,4.5,1.5,5.4,.82)
      }else if(!broken){
        slab(x,base+h-1.6,s,4.6,1,4.6)
        slab(x,base+h-.17,s,4.2,2,5,.79)
      }
      continue
    }
    const pier=type==='Pier'
    const H=top+17
    instance(taper,stone,x,top-H*.5,s,w*2,H,l*2,.85+rnd()*.2)
    for(const [dy,out,h,c] of [[-1.85,.84,.38,.52],[-.9,.87,1.4,1.1],[0,.91,.4,.82]])
      slab(x,top+dy,s,2*w*out,h,2*l*out,c)
    if(pier)continue
    if(STORY&&w>24&&top>30)dressed(instance,kit,x,s,w*2,H,l*2,top-H,Math.sign(x),{ruin:.35,windows:false})
    // Battered piers frame a deep light well. The giant shields above
    // the old settlements have recessed ventilation slots high out of the sand.
    const z=s-l*.81
    const span=w*.74
    const depth=top>.01?Math.min(13,top*.19):2
    const slit=top*.73
    instance(box,dark,x,slit,s-l*.865,span*1.91,depth,.41,1,.23*l/H)
    const count=w>35?19:7
    for(let j=0;j<=count;j++){
      const a=x+span*(2*j/count-1)
      instance(box,stone,a,slit,z,Math.max(.73,span*.51/count),depth+2,3,.97,.23*l/H)
    }
    for(const k of [-1,1]){
      instance(box,stone,x+k*w*.795,top-H*.5,s-l*.91,1.25,H-3,1.41,.82,.23*l/H,0,k*.18*w/H)
      const a=x+k*w*.56
      if(w>24){
        instance(taper,stone,a,top*.3,s-l*.86,w*.46,top*1.37,l*1.45,.76)
        slab(a,top*.72,s-l*1.49,w*.32,.51,1,.68)
        for(let i=0;i<5;i++)
          instance(box,stone,a+w*.033*(i-2),top*.31,s-l*1.57,.85,top*.85,1,.74,.22*l/H)
      }
    }
    if(top>48){
      // A horizontal blade roofs the ventilation court. Hard shade and
      // small amber service openings give the surrounding walls scale.
      slab(x,top*.85,s-l*.92,w*1.74,1.8,6.1,.56)
      slab(x,top*.86+1,s-l*.92,w*1.78,.29,6.8,.95)
      for(let j=-5;j<=5;j++)instance(box,bronze,x+j*w*.108,slit-depth*.29,s-l*.917,.56,.44,1)
      const t=w*.18
      instance(taper,stone,x,top+3,s,t,9,9,.76)
      slab(x,top+6.1,s-4,t*.55,.74,.62,.13)
    }else{
      instance(gilt,bronze,x,top-5.7,s-l*(STORY?1.09:.97),2.6,2.6,.68)
      if(STORY){instance(gilt,stone,x,top-5.7,s-l*1.06,3.05,3.05,.8,1.1);for(const k of [1.7,.8])instance(gilt,k>1?dark:bronze,x,top-5.7,s-l*1.09-.36-.1*(2-k),k,k,.12,.8)}
    }
  }
  for(const [s,gap,y] of bridges){
    const width=2*(gap+130)
    if(s===342){
      slab(0,y+7,s,84,15,23,.75)
      slab(0,y-.03,s,86,1.8,26,.41)
      slab(0,y+11,s,88,.53,26,.51)
      instance(box,dark,0,y+8,s-11.55,46,2.6,.16)
      for(let i=-12;i<=12;i++)slab(i*1.83,y+8,s-11.74,.51,2.8,1.4,.7)
      for(const sign of [-1,1]){
        slab(sign*87,y+2,s,105,4,9,.74)
        slab(sign*87,y+4,s,105,1.26,12)
        for(let j=0;j<15;j++)
          slab(sign*(21+j*.52),y-j*.63,s,.58,2.86,21,.75)
      }
      continue
    }
    if(s===2620){
      // Broken end of the old causeway. Offset counterweights and pieces
      // of the deck survive, with a clear view up the final approach.
      for(const side of [-1,1]){
        const a=side*(gap+68)
        slab(a,y+.24,s,122,2.2,8,.8)
        slab(a,y+1.47,s,123,.57,8.4)
        for(let j=0;j<6;j++)slab(side*(gap+j*1.4),y+1.05-j*.39,s,2.4,.59,7)
      }
      continue
    }
    slab(0,y+.75,s,width,1.64,7.5,.69)
    slab(0,y+1.78,s,width+.9,.52,8.1,1.1)
    for(const side of [-1,1]){
      slab(0,y+2.75,s+side*3.4,width,1.45,.56)
      slab(0,y+3.55,s+side*3.4,width,.27,.76,.74)
      for(let x=-gap-122;x<=gap+122;x+=6)slab(x,y+3.22,s+side*3.4,.93,2.35,1.05)
    }
    for(let i=-1;i<2;i+=2)for(let j=0;j<=5;j++)
      for(let k=0;k<4;k++)slab(i*(gap+12+j*22),y-.76*k,s,8+(4-k)*1.5,.9,7)
  }
  // Sunken galleries under the ramparts. Their spacing stays human scale
  // even where the load-bearing walls widen to support an entire district.
  const light=new T.MeshBasicMaterial({color:new T.Color(4.6,1.37,.21)})
  const plaster=new T.MeshStandardMaterial({color:0x8e4b24,emissive:0x8c3610,roughness:.95})
  function gallery(x,y,s,w){
    slab(x,y-1.77,s,w+1.3,.67,3.9,.68)
    slab(x,y+1.8,s,w+1.8,.77,4.6,.94)
    instance(box,dark,x,y,s,w,3,.74,.53)
    const n=Math.max(3,Math.floor(w/3.6))
    for(let i=0;i<=n;i++){
      const a=x+w*(i/n-.5)
      slab(a,y,s-.83,.72,3.17,2.3,1.47)
      if(i<n&&Math.sin(i*31.17+s)>-.12){
        const at=a+w/(2*n)
        instance(box,plaster,at,y,s-.48,w/n-.6,2.8,.26,.63+.27*Math.sin(i))
        instance(box,light,at,y+.27,s-.69,.48+.32*Math.cos(i),.83,.23,.74+.21*Math.cos(i))
        instance(box,dark,at,y+.1,s-.85,.11,2.66,.22)
      }
    }
  }
  for(const {x,s,halfX:w,halfS:l,top:h,type} of temples){
    if(type!=='Tower'||h<39)continue
    const z=s-l*.94
    const side=Math.sign(x)
    gallery(x,h*.46,z,1.58*w)
    if(h>60)gallery(x,h*.23,z-.83,w*.86)
    const offset=x+.21*w*side
    const rise=8+Math.abs(Math.sin(x*.027+s))*.22*h
    instance(taper,stone,offset,h+rise*.5,s,w*.99,rise,l*1.34,.85)
    slab(offset,h+rise-.25,s,w*.86,.8,l*1.17,.47)
    for(const dir of [-1,1]){
      const a=x+dir*w*.88
      // Each buttress ends in its own dressed coping.
      for(let i=0;i<4;i++){
        const top=h*(.84-i*.168)
        instance(taper,stone,a-i*dir*.57,top*.46,z-.58*i,2.77+i*.48,top*1.11,3.6,.78+i*.077)
        slab(a-i*dir*.57,top,z-.58*i,2.72+i*.44,.59,3.35,1.32)
      }
    }
    for(let i=-2;i<=2;i++){
      const a=offset+i*w*.146
      instance(box,dark,a,h+rise*.66,s-l*.61,.64,rise*.44,.91,.93)
    }
    // Tall, paired wind scoops break the flat roof profile.
    const stack=offset+side*w*.23
    for(let i=0;i<2;i++){
      const t=rise*(.91-.27*i)
      instance(taper,stone,stack-i*side*2.94,h+rise+t*.42,s,2.26,t,4,.89)
    }
  }
  // Braced, human-sized service entrances are cut into the lower levels.
  // Low steps connect the thresholds to the shifting sand.
  for(const {x,s,halfS:l,top,type} of temples){
    if(type!=='Tower')continue
    const z=s-l,y=height(x,z)
    if(top-y<10)continue
    instance(box,dark,x,y+2.8,z,4.44,6.4,.44)
    instance(box,plaster,x,y+2.1,z-.31,2.56,4.42,.2)
    for(const sign of [-1,1]){
      slab(x+sign*2.55,y+2.41,z-.44,1.15,7.6,1.92,.78)
      slab(x+sign*2.58,y+6.4,z-.5,1.37,1,2.15,.54)
      instance(box,bronze,x+sign*1.65,y+2.86,z-.44,.22,5.72,.43)
      for(let j=0;j<4;j++){
        const a=x+sign*(4.2+j*.98)
        slab(a,y+2.45,z-.3,.46,9.55-.61*j,1.43,.73+j*.04)
      }
    }
    for(let i=-2;i<=2;i++)instance(box,dark,x+i*.55,y+2.15,z-.49,.13,4.49,.24)
    for(let j=0;j<3;j++)slab(x,y+6.73+j*.49,z-.71,6.43+j*.72,.59,2.73+j*.58,.68+j*.28)
    slab(x,y+.45,z-.64,5.02,.63,2.3)
    slab(x,y+.14,z-1,6.7,.4,2)
  }
  // Stone foundations hold up the colossi where the sand falls away.
  // Match the rotation, width and depth of each existing collision box.
  for(const {type,x,s,halfX:w,halfS:l,rot} of objects){
    if(type!=='Sphinx'&&type!=='Pharaoh')continue
    const y=height(x,s)-(type==='Sphinx'?2.1:1.35)
    instance(box,stone,x,y-25,s,w*1.73,50,l*1.91,.77,0,rot)
    if(type==='Sphinx'){
      const ca=Math.cos(rot),sa=Math.sin(rot)
      for(const sign of [-1,1]){
        const a=w*.91*sign
        for(let j=-3;j<=3;j++){
          const b=l*j*.27
          instance(box,stone,x+a*ca+b*sa,y-13,s+a*sa-b*ca,w*.16,24,l*.16,.64+.07*Math.sin(j),0,rot)
        }
      }
      for(let i=0;i<3;i++){
        instance(box,stone,x,y-6-i*5,s,w*1.97,.51,l*1.95,.98,0,rot)
        instance(box,stone,x,y-6.49-i*5,s,w*1.94,.45,l*1.93,.46,0,rot)
      }
    }
    for(let i=0;i<3;i++){
      instance(box,stone,x,y-.36-i*.68,s,w*(2-.04*i),.76,l*(2-.02*i),i===1?.53:1.25,0,rot)
    }
  }
  const sites=[]
  const bowl=new T.LatheGeometry([[0,-1],[.37,-1],[.33,-.78],[.86,-.55],[1,-.22],
    [1,-.16],[.87,-.16],[.7,-.44],[0,-.58]].map(a=>new T.Vector2(...a)),16)
  for(const [at,gap] of [[342,21],[1972,25],[2620,18],[END,9.4]]){
    for(const side of [-1,1]){
      const x=side*(gap+3.76),s=at-(at===END?21.96:at===342?12.2:9.55)
      const y=at===END?12.28:height(x,s)+6.45
      sites.push({x,y,s})
      slab(x,y-2.02,s+1.45,1.34,2,4.45,.68)
      slab(x,y-1.16,s+.87,2.37,.53,3.63)
      if(at===END){
        instance(taper,stone,x,y-4.77,s,2.87,7.34,2.77)
        slab(x,y-2.94,s,2.68,.43,2.76,.66)
      }
      instance(bowl,bronze,x,y,s,1.2,1.25,1.2)
      instance(trunk,light,x,y-.21,s,.96,.16,.96)
    }
  }
  // Smaller torches light the first part of the tunnel behind the mouth.
  for(const [i,s] of torches.entries())for(const side of [-1,1]){
    const x=torchAt(side),y=11.62
    instance(bowl,bronze,x,y,s,.42,.5,.42)
    instance(taper,bronze,x+side*.2,y-.55,s,.2,.8,.2)
    instance(trunk,light,x,y-.08,s,.33,.07,.33)
    sites.push({x,y,s,size:.42,power:.17-.02*i})
  }
  const burn=watchfires(scene,sites,noise)
  // Raised bronze ribs of the floodgate, with a patinated solar relief.
  for(let j=0;j<5;j++){
    const r=5.8-j*.93
    instance(gilt,j%2?dark:bronze,0,36.3,329.86-.24*j,r,r,.55,j===4?1:.59)
  }
  for(let i=-5;i<=5;i++){
    if(!i)continue
    const a=Math.sign(i)*(5+Math.abs(i)*2.67)
    slab(a,31.3,330.1,1.59,4.5,1.66,.79)
    instance(box,bronze,a,31.3,329.2,.31,4.1,.35,.65)
  }
  // Outlying watch keeps step up into a single, wind-sheltered citadel.
  // They stay outside the playable basin, where distant scale reads best.
  for(const [x,s,h] of [[-315,475,171],[312,1355,208],[-342,1910,152],[327,2260,189],[-314,3127,236]]){
    const side=Math.sign(x)
    for(let j=0;j<6;j++){
      const rise=h*(1-.083*j)
      const dx=x+side*(j%2)*54,at=s+j*28
      instance(taper,stone,dx,rise*.5,at,76,rise,52,.68+j*.047)
      slab(dx,rise,at,66,2.4,43,.42)
      if(STORY)dressed(instance,kit,dx,at,76,rise,52,0,side,{ruin:.3})
      if(j%2===0){
        const peak=rise*(.07+.19*Math.abs(Math.cos(j*47+at)))
        instance(taper,stone,dx,rise+peak*.43,at,43,peak,34,.79)
        for(let i=-1;i<=1;i++){
          const ht=peak*(.33+.11*Math.sin(at+i))
          slab(dx+i*9,rise+peak*.92+ht*.39,at,6,ht,14,.58)
        }
      }
      if(j<3)gallery(dx,rise*.62,at-24,54)
      for(let i=0;i<13;i++)slab(dx-22+i*3.6,rise-12,at-21,1.5,11,1.2,.1)
    }
  }
  // The tombs back onto a low, stratified escarpment. Different courses
  // break away at different heights, with talus at the foot of each bluff.
  for(const side of [-1,1])for(let i=0;i<72;i++){
    const s=i*51-210
    const x=side*(399+44*Math.sin(.01*s)+rnd()*31)
    const h=66+68*Math.sin(.007*s+side)**4+33*rnd()
    for(let j=0;j<13;j++){
      const a=x+side*(j-6)*3
      instance(debris,stone,a,h*j/14,s+rnd()*8,58-j*1.7,28,42+rnd()*22,.59+rnd()*.38,0,rnd()*.25,side*.05)
    }
  }
  // Rock skirts, spoil heaps and partially buried, broken lintels.
  for(const o of objects){
    if(o.type==='Pier'||o.type==='Column')continue
    for(let j=0;j<(o.type==='Pyramid'?95:19);j++){
      const a=rnd()*6.28
      const x=o.x+Math.sign(Math.cos(a))*Math.min(1,Math.abs(Math.cos(a)*1.45))*(o.halfX+rnd()*4)
      const s=o.s+Math.sign(Math.sin(a))*Math.min(1,Math.abs(Math.sin(a)*1.45))*(o.halfS+rnd()*4)
      if(Math.abs(x)<12)continue
      const r=.08+rnd()**3*(o.type==='Pyramid'?2.9:.88)
      instance(debris,stone,x,height(x,s)-r*.13,s,1.5*r,r*.73,r,.88+rnd()*.51,rnd(),rnd()*6,rnd())
    }
  }
  // Wind has covered the lower lintels of the colossi, leaving their tops
  // visible in the sand. Step the stone around the pharaoh's raised chin.
  for(let j=0;j<7;j++){
    slab(0,j*1.18,END,85-j*1.04,1.19,41-j*.93,.87+j*.038)
  }
  // The final climb follows the actual wheel height. Approach buried steps
  // from either side and the terrain blends back into a sand bank.
  slab(0,1.84,END,86,12.42,35,.68)
  for(let i=0;i<43;i++){
    const s=END-82+i*2
    const h=height(0,s),pitch=Math.atan((height(0,s+1)-height(0,s-1))/2)
    // In the story the desert has begun to take the first of it back, a stone here and a stone there.
    const under=j=>STORY?Math.max(0,.30-.021*i+.13*Math.sin(j*2.7+i*1.9)+.07*Math.sin(j*5.1-i*.8)):0
    for(let j=-2;j<=2;j++)instance(box,stone,j*3.2,h-.215-under(j),s,3.19,.5,2.01/Math.cos(pitch),.93+rnd()*.2,pitch)
    for(const sign of [-1,1])instance(box,bronze,sign*7.6,h+.03-under(sign*2.4)*1.1,s,.22,.09,2.05/Math.cos(pitch),1,pitch)
  }
  // The oasis is deliberately the only patch of living green.
  for(let i=0;i<90;i++){
    const s=1740+rnd()*430,r=river(s)
    const x=r.x+(i%2?1:-1)*(r.width+6+rnd()*14)
    if(Math.abs(x)<22||Math.abs(s-1972)<12)continue
    const h=6+7*rnd(),tilt=(rnd()-.5)*.38,y=height(x,s)
    instance(trunk,bark,x,y+h*.48,s,.34,h+1,.34,1,0,0,tilt)
    for(let k=0;k<13;k++)instance(frond,leaves,x-h*.5*Math.sin(tilt),y+h*.96,s,4,2.3,4.1,.46+rnd()*.72,rnd()-.7,k*2.4)
  }
  // Wind indicators double as route gates. Copper cap and a dark woven
  // edge keep each flag visible from both the bright and shaded sides.
  const cloth=new T.PlaneGeometry(3.55,1.34,26,8).translate(1.78,0,0)
  const dye=new T.MeshStandardMaterial({color:0xc06a2c,emissive:0x2c1003,side:T.DoubleSide,roughness:1})
  const breeze={value:0}
  dye.onBeforeCompile=shader=>{
    shader.uniforms.fabric={value:noise}
    shader.uniforms.breeze=breeze
    shader.vertexShader='uniform float breeze;varying vec2 weave;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      // The cloth is shaded by its folds, not by the flat sheet it came from.
      float r=position.x*3.1-breeze*4.6+instanceMatrix[3].z;
      float tilt=uv.x*(.53*3.1*cos(r)+.12*6.5*cos(2.1*r+uv.y))+(.53*sin(r)+.12*sin(2.1*r+uv.y))/3.55;
      vec3 objectNormal=normalize(vec3(-tilt*.8,.25*sin(r*.5),1.));
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      weave=uv;
      float t=position.x*3.1-breeze*4.6+instanceMatrix[3].z;
      transformed.z+=uv.x*(.53*sin(t)+.12*sin(2.1*t+uv.y));
      transformed.y+=uv.x*(.14*sin(t-.82)-.43+.11*cos(t*3.+uv.y));
      transformed.x-=uv.x*abs(uv.y-.5)*1.12;
    `)
    shader.fragmentShader='uniform sampler2D fabric;varying vec2 weave;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      float lint=texture2D(fabric,weave*vec2(1.4,.58)).g;
      float frayed=texture2D(fabric,vec2(weave.y*2.3,weave.x*.4)).g;
      float bleached=texture2D(fabric,weave*vec2(.31,.22)+.4).g;
      vec2 thread=weave*vec2(420.,160.);
      float close=1.-smoothstep(.2,.9,max(fwidth(thread.x),fwidth(thread.y)));
      diffuseColor.rgb*=.50+.74*lint+.16*close*sin(thread.x)*sin(thread.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.36,.23),.55*smoothstep(.3,.7,bleached)*weave.x);
      if(weave.x>.76+frayed*.42)discard;
      if(weave.x>.45&&lint>.70+.3*(1.-weave.x))discard;
      if(weave.y<.063||weave.y>.948||abs(weave.x-.27)<.013){
        diffuseColor.rgb*=.42;
        totalEmissiveRadiance*=.5;
      }
    `)
  }
  let mark=0
  const poles=new T.MeshStandardMaterial({color:0x76533a,roughness:.61})
  for(let s=68;s<END-26;s+=s>2720?58:86){
    if(Math.abs(s-882)<33||bridges.some(([at])=>Math.abs(s-at)<15))continue
    mark++
    const gap=s>END-100?8.7:12.8+Math.sin(mark*2.47)*1.8
    for(const side of [-1,1]){
      const x=side*gap,y=height(x,s)
      instance(trunk,poles,x,y+2.16,s,.092,5.84,.092)
      instance(trunk,bronze,x,y+5.17,s,.18,.46,.18)
      instance(cloth,dye,x,y+4.19,s,.82,1,1)
    }
  }
  for(const {g,m,rows} of batches.values()){
    const mesh=new T.InstancedMesh(g,m,rows.length)
    rows.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint)})
    mesh.castShadow=m!==dye
    if(eroded.has(g))mesh.customDepthMaterial=shade
    mesh.receiveShadow=true
    scene.add(mesh)
  }
  const clock={value:0}
  const water=new T.MeshStandardMaterial({roughness:.19,metalness:.26,color:0x29616a})
  water.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{clock,waves:{value:noise}})
    shader.vertexShader='varying vec2 channel;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchannel=position.xz;')
    shader.fragmentShader='varying vec2 channel;uniform float clock;uniform sampler2D waves;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      vec2 wave=texture2D(waves,channel*vec2(.039,.29)+clock*.041).rg-.5;
      normal=normalize(normal+vec3(wave.x,0.,wave.y)*.17);`)
  }
  if(STORY)water.onBeforeCompile=shader=>{
    // Shallow and brown at the edge, deep further out, and a mirror for the evening the lower you look across it.
    Object.assign(shader.uniforms,{clock,waves:{value:noise}})
    shader.vertexShader='varying vec3 lake;varying float bank;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlake=position;bank=1.-abs(uv.x*2.-1.);')
    shader.fragmentShader='varying vec3 lake;varying float bank;uniform float clock;uniform sampler2D waves;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 a=lake.xz,g=(texture2D(waves,a*vec2(.031,.012)+clock*vec2(.011,.006)).rg-.5)*.10+(texture2D(waves,a.yx*vec2(.12,.055)-clock*vec2(.021,.013)).rg-.5)*.055+(texture2D(waves,a*vec2(.41,.23)+clock*.05).rg-.5)*.030;
      vec3 look=normalize(lake-cameraPosition);float away=length(lake-cameraPosition);g*=1./(1.+away*.006);
      vec3 n=normalize(vec3(g.x,1.,g.y)),up=reflect(look,n);up.y=abs(up.y);
      vec3 sunAt=vec3(-.5501,.2621,-.7929);float face=pow(1.-clamp(dot(-look,n),0.,1.),5.)*.94+.06,near=max(dot(up,sunAt),0.);
      vec3 sky=mix(vec3(.62,.345,.150),vec3(.115,.098,.100),smoothstep(.02,.55,up.y))*(.72+.56*texture2D(waves,up.xz/(up.y+.35)*.11+clock*.001).g)+vec3(1.,.55,.20)*pow(near,14.)*.75;
      vec3 deep=mix(vec3(.150,.088,.042),vec3(.026,.036,.031),smoothstep(.02,.42,bank));
      float shade=.45+.55*clamp(dot(reflectedLight.directDiffuse,vec3(6.)),0.,1.);
      outgoingLight=mix(deep*shade,sky*(.6+.4*shade),face)+vec3(2.6,1.5,.62)*pow(near,900.)*shade;
      // Foam and silt where it meets the sand.
      float rim=smoothstep(.055,.0,bank+.05*(texture2D(waves,a*.21+clock*.01).g-.5));
      outgoingLight=mix(outgoingLight,vec3(.235,.135,.066)*shade,rim*.85);
      #include <opaque_fragment>`)
  }
  const bed=new T.PlaneGeometry(1,1,1,315).rotateX(-Math.PI*.5)
  const v=bed.attributes.position
  for(let i=0;i<v.count;i++){
    const s=1650+Math.floor(i/2)*2,r=river(s)
    v.setXYZ(i,r.x+(i%2?-1:1)*r.width,0,-s)
  }
  const nile=new T.Mesh(bed,water)
  nile.receiveShadow=true
  scene.add(nile)
  return (s,time)=>{
    clock.value=breeze.value=time
    burn(s,time)
  }
}
