import * as T from 'three'
import {smooth,type Pass} from '../strada-adoption/playable/pass/route'

/*
  The child's best piece of work: a dragon cut out of old boxes, drawn on in
  pencil, pinned together and flown along the street on strings.
  Folded hexagonal boxes make the body, so it holds up from every side.
  Everything that is not paper here is brown board. See "board" in lens.ts.
*/
type P=[number,number]
// Places on the drawn sheet: x, y, width, height as fractions, from the top.
const sheet={scales:[0,0,.5,.5],wing:[.5,0,.5,.5],face:[0,.5,.25,.25],belly:[.25,.5,.25,.25],plain:[0,.75,.25,.25],edge:[.25,.75,.25,.25],eye:[.5,.5,.125,.125],fin:[.5,.625,.25,.25],top:[.75,.5,.25,.25],tooth:[.625,.5,.125,.125],horn:[.75,.75,.25,.25]} as const
type Part=keyof typeof sheet
function drawn(){
  const size=2048,page=document.createElement('canvas');page.width=page.height=size
  const g=page.getContext('2d')!
  let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647
  g.fillStyle='#cbb69a';g.fillRect(0,0,size,size)
  // Pulp: fibres, specks and a few old parcel creases.
  for(let i=0;i<26000;i++){
    g.fillStyle=rand()<.5?'rgba(120,92,60,.16)':'rgba(240,224,198,.18)'
    g.fillRect(rand()*size,rand()*size,1+rand()*9,1+rand()*1.6)
  }
  g.lineCap=g.lineJoin='round'
  function line(points:P[],weight=5,dark=.9){
    for(let pass=0;pass<3;pass++){
      g.strokeStyle='rgba(38,34,34,'+dark*(pass?.42:.9)+')'
      g.lineWidth=weight*(pass?.45:1)*(.75+rand()*.5)
      g.beginPath();let [x,y]=points[0];g.moveTo(x,y)
      for(const [a,b] of points.slice(1)){
        const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/22)),w=pass?4.5:1.6
        for(let i=1;i<=n;i++)g.lineTo(x+(a-x)*i/n+(rand()-.5)*w,y+(b-y)*i/n+(rand()-.5)*w)
        x=a;y=b
      }
      g.stroke()
    }
  }
  const arc=(x:number,y:number,r:number,a:number,b:number,w=5,k=1)=>line(Array.from({length:17},(_,i)=>{const t=a+(b-a)*i/16;return [x+r*Math.cos(t),y+r*k*Math.sin(t)] as P}),w)
  function shade(x:number,y:number,w:number,h:number,gap=9,dark=.4){for(let i=0;i<w+h;i+=gap*(.7+rand()*.6)){
    const x0=x+Math.max(0,i-h),y0=y+Math.min(h,i),x1=x+Math.min(w,i),y1=y+Math.max(0,i-w);line([[x0,y0],[x1,y1]],2.2,dark)}}
  const inside=(id:Part,f:()=>void)=>{const [x,y,w,h]=sheet[id];g.save();g.beginPath();g.rect(x*size,y*size,w*size,h*size);g.clip();g.translate(x*size,y*size);f();g.restore()}
  // Overlapping scales, every third one shaded in, some missed altogether.
  inside('scales',()=>{for(let r=-1;r<13;r++)for(let c=-1;c<13;c++){
    const x=c*86+(r%2?43:0),y=r*82
    if(rand()<.06)continue
    arc(x,y,46,0,Math.PI,6,1.15)
    line([[x,y+16],[x,y+36]],2.6,.6)
    if((c+r*2)%3===0)shade(x-30,y+4,60,34,9,.5)
  }})
  // Wing: long fingers from the shoulder, scalloped skin, patches and stars.
  inside('wing',()=>{
    const root:P=[34,70],tips:P[]=[[1000,60],[985,380],[850,690],[560,905],[210,985]]
    for(const t of tips){line([root,[(root[0]+t[0])/2+14,(root[1]+t[1])/2-26],t],15);line([[root[0]+8,root[1]+14],[(root[0]+t[0])/2+22,(root[1]+t[1])/2-6],t],4,.6)}
    for(let i=0;i<4;i++){const a=tips[i],b=tips[i+1]
      for(const k of [.36,.58,.8]){const p=(q:P)=>[root[0]+(q[0]-root[0])*k,root[1]+(q[1]-root[1])*k] as P,u=p(a),v=p(b),m:P=[(u[0]+v[0])/2-(k*46),(u[1]+v[1])/2-(k*46)];line([u,m,v],4,.6)}
      const c:P=[(a[0]+b[0])*.36+root[0]*.28,(a[1]+b[1])*.36+root[1]*.28];if(i%2)shade(c[0]-80,c[1]-70,150,120,13,.5)
      else line([0,1,2,3,4,5].map(j=>{const t=-Math.PI/2+j*Math.PI*.8;return [c[0]+44*Math.cos(t),c[1]+44*Math.sin(t)] as P}),5)}
  })
  inside('belly',()=>{for(let y=20;y<520;y+=54){line([[0,y],[256,y+16],[512,y]],7);shade(0,y+6,512,14,12,.4)}})
  // The side of the head, nose to the right: small scales that grow towards
  // the cheek, wrinkles along the snout and deep shade under the brow.
  inside('face',()=>{
    for(let r=0;r<8;r++)for(let c=0;c<7;c++){const x=c*62+(r%2?31:0),y=r*62;if(x<300||(r+c)%2)arc(x,y,27,0,Math.PI,3,1.2)}
    for(let i=0;i<8;i++)line([[300+i*26,120+rand()*20],[282+i*26,190],[292+i*26,262]],4,.7)
    shade(130,170,120,70,10,.5);line([[60,476],[200,458],[340,466],[512,446]],9)
  })
  inside('top',()=>{for(let r=0;r<8;r++)for(let c=0;c<7;c++)arc(c*80+(r%2?40:0),r*66,36,0,Math.PI,5);line([[256,0],[250,512]],8)})
  inside('plain',()=>{shade(0,0,512,512,26,.22)})
  inside('fin',()=>{for(let i=0;i<9;i++)line([[256,512],[i*64,0]],6);shade(60,250,390,250,15,.45)})
  // Growth rings on the horns.
  inside('horn',()=>{for(let y=20;y<520;y+=62+rand()*20)line([[0,y+10],[256,y-8],[512,y+10]],6,.7)})
  // Bare bone.
  inside('tooth',()=>{g.fillStyle='#efe8da';g.fillRect(0,0,256,256);for(let i=0;i<5;i++)line([[30+i*50,4],[34+i*50,50+rand()*40]],2,.35)})
  // Corrugation seen from the side.
  inside('edge',()=>{g.fillStyle='#a48b69';g.fillRect(0,0,512,512);for(let x=0;x<512;x+=32)line([[x,40],[x+16,470],[x+32,40]],7,.85);line([[0,20],[512,20]],10);line([[0,492],[512,492]],10)})
  // A hunter's eye: a pale iris with fine rays, and a slit.
  inside('eye',()=>{
    g.fillStyle='#2a2626';g.fillRect(0,0,256,256)
    g.fillStyle='#e9dfcb';g.beginPath();g.ellipse(128,128,104,112,0,0,7);g.fill()
    for(let i=0;i<54;i++){const a=i/54*6.283;line([[128+26*Math.cos(a),128+60*Math.sin(a)],[128+98*Math.cos(a),128+106*Math.sin(a)]],2.4,.6)}
    g.fillStyle='#141214';g.beginPath();g.ellipse(128,128,17,112,0,0,7);g.fill()
  })
  const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
const at=(id:Part,u:number,v:number):P=>{const [x,y,w,h]=sheet[id],k=.012;return [x+w*(k+u*(1-2*k)),1-y-h*(k+v*(1-2*k))]}
/** A folded box: rings of six corners from front to back. z runs to the tail. */
function box(rings:[number,number,number,number?][],caps=true,sides:Part='scales'){
  const pos:number[]=[],uv:number[]=[]
  const corner=(r:[number,number,number,number?],j:number):[number,number,number]=>{const a=Math.PI/6+j*Math.PI/3;return [r[1]*Math.cos(a)/.866,r[2]*Math.sin(a)+(r[3]||0),r[0]]}
  const face=(q:[number,number,number][],t:P[])=>{for(const i of [0,1,2,0,2,3]){pos.push(...q[i]);uv.push(...t[i])}}
  for(let i=1;i<rings.length;i++)for(let j=0;j<6;j++){
    const under=j===3||j===4,id:Part=under?'belly':j===0||j===1?sides==='face'?'top':sides:sides
    // Mirror one flank so the drawing points forwards on both.
    const left=j===2||j===3,u0=left?1:0,u1=left?0:1,v0=(i-1)/(rings.length-1),v1=i/(rings.length-1)
    const map=sides==='face'&&(j===2||j===5)?[at(id,1-v0,left?1:0),at(id,1-v1,left?1:0),at(id,1-v1,left?0:1),at(id,1-v0,left?0:1)]:[at(id,u0,v0),at(id,u0,v1),at(id,u1,v1),at(id,u1,v0)]
    face([corner(rings[i-1],j),corner(rings[i],j),corner(rings[i],j+1),corner(rings[i-1],j+1)],map)
  }
  if(caps)for(const [r,flip] of [[rings[0],0],[rings.at(-1)!,1]] as const)for(let j=0;j<6;j++){
    const a=corner(r,j),b=corner(r,j+1),c:[number,number,number]=[0,r[3]||0,r[0]],q=flip?[c,b,a]:[c,a,b]
    q.forEach((p,k)=>{pos.push(...p);uv.push(...at('plain',k?.5+.4*Math.cos(k):.5,k?.5+.4*Math.sin(k):.5))})
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  return g
}
/** One cut-out of thick board, drawn on both sides, with its ribs at the cut. */
function cut(points:P[],id:Part,thick=.09,rim:Part='edge'){
  const shape=new T.Shape(points.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:false,curveSegments:4})
  g.translate(0,0,-thick/2);g.computeBoundingBox()
  const {min,max}=g.boundingBox!,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv
  for(let i=0;i<p.count;i++){
    const t=Math.abs(n.getZ(i))>.5?at(id,(p.getX(i)-min.x)/(max.x-min.x),1-(p.getY(i)-min.y)/(max.y-min.y)):at(rim,((p.getX(i)+p.getY(i))*1.7%1+1)%1,p.getZ(i)>0?0:1)
    uv.setXY(i,...t)
  }
  return g
}
type Pose={back?:T.Vector3,stir?:number,beat?:number,fold?:number,gape?:number,look?:number,nod?:number,open?:number}
const LINKS=17,GAP=1.34,SIZE=1.62
export function dragon(scene:T.Scene,pass:Pass){
  const map=drawn(),board=new T.MeshStandardMaterial({map,roughness:.95,side:T.DoubleSide,fog:false,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.42})
  board.shadowSide=T.DoubleSide
  const root=new T.Group();root.name='Cardboard dragon';root.visible=false;scene.add(root)
  const piece=(g:T.BufferGeometry,parent:T.Object3D,x=0,y=0,z=0)=>{const m=new T.Mesh(g,board);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m}
  // Fat behind the shoulders, thin at the neck, whip-like at the tail.
  const girth=(i:number)=>{const k=i/(LINKS-1);return .50+.62*Math.exp(-(((k-.33)/.20)**2))-.38*Math.max(0,k-.5)/.5}
  const links=Array.from({length:LINKS},(_,i)=>{
    const o=new T.Group(),a=girth(i),b=girth(Math.min(LINKS-1,i+1));root.add(o)
    piece(box([[-GAP*.56,a*.92,a*1.0],[0,a*1.04,a*1.1],[GAP*.52,b*.86,b*.92]]),o)
    const h=.42+.62*a,fin=piece(cut([[-.52,0],[-.18,h*.62],[.34,h],[.30,h*.42],[.58,0]],'fin'),o,0,a*.98,0);fin.rotation.y=-Math.PI/2
    return o
  })
  // Head: a long skull with a heavy brow, a hooked nose and a hinged jaw.
  const head=new T.Group();root.add(head)
  piece(box([[-3.62,.17,.13,-.13],[-3.42,.33,.25,-.03],[-3.02,.39,.31,.03],[-2.45,.34,.25,-.01],[-1.75,.43,.31,.05],[-1.12,.60,.43,.17],[-.45,.76,.52,.22],[.30,.66,.55,.12],[.95,.52,.54,0]],true,'face'),head)
  const jaw=new T.Group();jaw.position.set(0,-.36,-.05);head.add(jaw)
  piece(box([[-3.18,.13,.07,.05],[-2.75,.27,.13,0],[-1.6,.33,.15,-.03],[-.62,.52,.24,-.02],[.10,.56,.27,.04]],true,'face'),jaw)
  // Teeth of uneven length, with fangs near the tip, along both edges.
  const jagged=(n:number,size:(i:number)=>number):P[]=>[[0,.05],...Array.from({length:n},(_,i)=>[[i/n*2.5+.02,0],[(i+.62)/n*2.5,-size(i)],[(i+.96)/n*2.5,0]] as P[]).flat(),[2.5,.05]]
  const upper=jagged(7,i=>[.20,.27,.24,.32,.28,.62,.42][i]),lower=jagged(7,i=>[.17,.23,.20,.27,.24,.52,.34][i])
  const curve=(rings:[number,number,number,number?][],id:Part)=>box(rings,true,id)
  const eyes:T.Mesh[]=[]
  for(const x of [-1,1]){
    const fangs=piece(cut(upper,'tooth',.09,'tooth'),head,x*.52,-.17,-.95);fangs.rotation.y=Math.PI/2+x*.085
    const under=piece(cut(lower.map(([u,v])=>[u,-v] as P).reverse(),'tooth',.09,'tooth'),jaw,x*.43,.09,-.60);under.rotation.y=Math.PI/2+x*.085
    // Narrow almond eyes, set back under a brow that hangs over them.
    const socket=piece(cut([[-.50,-.02],[-.20,-.20],[.24,-.17],[.52,.12],[.18,.24],[-.24,.17]],'plain',.05),head,x*.665,.33,-1.00);socket.rotation.set(0,x*(Math.PI/2+.20),0);socket.scale.set(x*1.35,1.5,1)
    const eye=eyes[eyes.length]=piece(cut([[-.36,-.05],[-.14,-.145],[.16,-.12],[.38,.08],[.12,.165],[-.17,.11]],'eye',.10),head,x*.69,.33,-1.00);eye.rotation.copy(socket.rotation);eye.scale.set(x*1.3,1.45,1)
    const brow=piece(curve([[-.92,.05,.05,-.20],[-.55,.13,.11,-.08],[0,.20,.16,.05],[.55,.17,.15,.17],[1.10,.03,.03,.34]],'horn'),head,x*.60,.60,-.95);brow.rotation.y=x*.20;brow.position.y=.68
    // Long horns swept back and up, smaller ones below, spikes on the cheek.
    const horn=piece(curve([[-.15,.23,.22,-.05],[.45,.20,.19,.20],[1.10,.16,.15,.46],[1.85,.12,.11,.60],[2.60,.07,.07,.56],[3.25,.012,.012,.40]],'horn'),head,x*.42,.58,.20);horn.rotation.y=x*.27
    const small=piece(curve([[-.10,.14,.13,0],[.50,.11,.10,.06],[1.10,.07,.06,.02],[1.62,.01,.01,-.10]],'horn'),head,x*.60,.20,.45);small.rotation.y=x*.42
    for(let i=0;i<3;i++){const spike=piece(curve([[0,.08-.012*i,.08-.012*i],[.72-.14*i,.008,.008,-.08]],'horn'),head,x*(.62-.02*i),-.10-.13*i,.20-.34*i);spike.rotation.y=x*(.62+.10*i)}
    const nostril=piece(cut([[-.13,-.03],[.02,-.07],[.14,.03],[.0,.06]],'eye',.04),head,x*.27,.16,-3.30);nostril.rotation.set(-.35,x*(Math.PI/2+.42),0)
  }
  // A ridge of short blades from the nose to the crown.
  for(const [z,y,h] of [[-3.05,.32,.22],[-1.2,.56,.24],[-.55,.72,.34],[.15,.66,.42]]){const blade=piece(cut([[-.20,-.05],[.06,h*.55],[.34,h],[.24,-.05]],'fin',.06),head,0,y,z);blade.rotation.y=-Math.PI/2}
  const wings=[-1,1].map(side=>{
    const shoulder=new T.Group();shoulder.position.set(side*.78,.62,0);shoulder.scale.x=side;links[5].add(shoulder)
    // Inner panel and outer panel hinge on a strip of tape.
    const W=9.6,D=5.7,outline:P[]=[[0,-.25],[W*.52,-.12],[W,0],[W*.97,-D*.32],[W*.80,-D*.34],[W*.82,-D*.66],[W*.58,-D*.60],[W*.52,-D*.90],[W*.36,-D*.74],[W*.17,-D],[.0,-D*.42]]
    const whole=cut(outline,'wing',.10),mesh=piece(whole,shoulder);mesh.rotation.x=-Math.PI/2
    return {shoulder,mesh,rest:Float32Array.from(whole.attributes.position.array as Float32Array)}
  })
  const legs=[[4,1],[4,-1],[9,1],[9,-1]].map(([i,side])=>{
    const hip=new T.Group();hip.position.set(side*girth(i)*.95,-.35,0);links[i].add(hip)
    const thigh=piece(cut([[-.42,.35],[.42,.42],[.5,-.5],[.22,-1.25],[-.10,-1.25],[-.36,-.5]],'scales'),hip);thigh.rotation.y=-Math.PI/2
    const foot=piece(cut([[-.16,.14],[.2,.14],[.16,-.72],[.62,-1.0],[.24,-.98],[.36,-1.34],[.02,-1.04],[-.22,-1.36],[-.16,-.98],[-.5,-1.08],[-.14,-.72]],'plain'),hip,0,-1.2,.02);foot.rotation.y=-Math.PI/2
    return {hip,side,i}
  })
  const spade=piece(cut([[0,-.2],[.5,-.9],[2.3,0],[.5,.9],[0,.2]],'fin'),links[LINKS-1],0,0,.4);spade.rotation.y=-Math.PI/2
  const thread=new T.MeshBasicMaterial({color:0x3a3634,fog:false})
  const strings=[0,5,11,LINKS-1].map(()=>{const m=new T.Mesh(new T.CylinderGeometry(.022,.022,70,4),thread);m.frustumCulled=false;root.add(m);return m})

  // It comes down the road face first, sweeps over the car, turns out of
  // sight, overtakes and climbs away over the roofs. Station decides everything, so it
  // keeps its place in the picture at any speed.
  const flights=[{from:1752,to:2064,keys:[[190,34,52],[122,20,27],[62,5,13.5],[10,-7.5,11],[-46,-16,17],[-34,9,17],[12,8.5,12.5],[33,-4,10.5],[52,7,17],[104,24,46]]},
    {from:2872,to:3104,keys:[[104,16,60],[80,9,37],[60,2,27.5],[50,-3,26],[60,1,31],[98,8,60]]}]
  const row=(s:number)=>pass.rows[T.MathUtils.clamp(Math.round(s),0,pass.rows.length-1)]
  function place(s:number,flight:typeof flights[0],out:T.Vector3){
    const {from,to,keys}=flight,f=T.MathUtils.clamp((s-from)/(to-from),0,1)*(keys.length-1),i=Math.min(keys.length-2,Math.floor(f)),t=f-i
    const v=[0,1,2].map(j=>{const a=keys[Math.max(0,i-1)][j],b=keys[i][j],c=keys[i+1][j],d=keys[Math.min(keys.length-1,i+2)][j]
      return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)})
    const q=s+v[0],a=row(Math.floor(q)),b=row(Math.floor(q)+1),k=q-Math.floor(q)
    out.lerpVectors(a.p as T.Vector3,b.p as T.Vector3,k)
    out.x+=v[1]*Math.cos(a.a);out.z+=v[1]*Math.sin(a.a);out.y+=v[2]
    return out
  }
  for(const o of links)o.scale.setScalar(SIZE)
  head.scale.setScalar(SIZE*1.22)
  const points=Array.from({length:LINKS+1},()=>new T.Vector3()),probe=new T.Vector3(),last=new T.Vector3(),dir=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(0,1,0)
  const basis=new T.Matrix4(),q=new T.Quaternion(),top=new T.Vector3()
  const wake:T.Vector3[]=[]
  return {root,head,jaw,eyes,focus:points[3],update(s:number,time:number){
    const flight=flights.find(f=>s>f.from&&s<f.to)
    root.visible=!!flight
    if(!flight)return null
    // Walk back along its own path to lay out the body behind the head.
    place(s,flight,points[0]);last.copy(points[0])
    const link=GAP*SIZE
    let back=s,left=link,n=1
    for(let i=0;i<420&&n<=LINKS;i++){
      back-=.35;place(back,{...flight,from:flight.from},probe)
      if(back<flight.from){probe.addScaledVector(dir.set(-Math.sin(row(s).a),.18,Math.cos(row(s).a)),flight.from-back)}
      let step=probe.distanceTo(last)
      while(step>=left&&n<=LINKS){points[n].lerpVectors(last,probe,left/step);last.copy(points[n]);step-=left;left=link;n++}
      left-=step;last.copy(probe)
    }
    // Which way the road runs here.
    side.set(Math.cos(row(s).a),0,Math.sin(row(s).a))
    return dress(time)
  },
  /** Fly wherever the head is told to go; the body follows in its wake. For the story. */
  chase(to:T.Vector3,time:number,{back,stir=1,beat=1,fold=1,gape,look=1,nod=0,open=1}:Pose={}){
    root.visible=true
    const link=GAP*SIZE
    if(!wake.length||wake[0].distanceTo(to)>30){wake.length=0;for(let i=0;i<110;i++)wake.push(to.clone().addScaledVector(back??dir.set(0,0,1),i*.4))}
    else if(wake[0].distanceTo(to)>.3){const p=wake.length>240?wake.pop()!:new T.Vector3();wake.unshift(p.copy(to))}
    points[0].copy(to);last.copy(to)
    let left=link,n=1
    for(let i=0;i<wake.length&&n<=LINKS;i++){
      let step=wake[i].distanceTo(last)
      while(step>=left&&n<=LINKS){points[n].lerpVectors(last,wake[i],left/step);last.copy(points[n]);step-=left;left=link;n++}
      left-=step;last.copy(wake[i])
    }
    for(;n<=LINKS;n++)points[n].copy(points[n-1]).addScaledVector(dir.subVectors(points[n-1],points[Math.max(0,n-2)]).normalize(),link)
    side.subVectors(points[0],points[4]).cross(up).normalize()
    return dress(time,{stir,beat,fold,gape,look,nod,open})
  },
  forget(){wake.length=0;root.visible=false}}
  function dress(time:number,{stir=1,beat:quick=1,fold=1,gape,look:turn=1,nod=0,open=1}:Pose={}){
    // Paper flutters: a wave runs from the shoulders to the tail.
    points.forEach((p,i)=>{const k=(.12+i/LINKS)*stir;p.y+=.55*k*Math.sin(time*3.1-i*.55)+(i<9?.22*stir*Math.sin(time*6.2):0);p.addScaledVector(side,.95*k*Math.sin(time*2.2-i*.42))})
    const orient=(o:T.Object3D,from:T.Vector3,to:T.Vector3,roll:number)=>{
      dir.subVectors(from,to).normalize();basis.lookAt(top.set(0,0,0),dir.clone(),up);o.quaternion.setFromRotationMatrix(basis)
      o.quaternion.multiply(q.setFromAxisAngle(top.set(0,0,1),roll))
    }
    const bank=.28*stir*Math.sin(time*2.2)
    for(let i=0;i<LINKS;i++){links[i].position.lerpVectors(points[i],points[i+1],.5);orient(links[i],points[i],points[i+1],bank*(1-i/LINKS))}
    head.position.copy(points[0]);orient(head,points[0],points[1],bank*.5)
    // It looks round at the driver when it is in front.
    const look=.40
    head.quaternion.multiply(q.setFromEuler(new T.Euler(-.40*turn+nod+.08*stir*Math.sin(time*3.1),turn*look*1.35*Math.sin(time*.75+.4),.12*stir*Math.sin(time*1.7))))
    head.translateZ(-.72*SIZE)
    const roar=Math.max(0,Math.sin(time*1.25))**3
    jaw.rotation.x=gape===undefined?.13+.46*roar:.02+.62*gape
    for(const e of eyes)e.scale.y=1.45*open
    const beat=time*6.2*quick
    for(const {shoulder,mesh,rest} of wings){
      const hand=Math.sign(shoulder.scale.x);shoulder.rotation.z=hand*(.20+.52*stir*Math.sin(beat)+.95*(1-fold));shoulder.scale.set(hand*(.45+.55*fold),1,1);shoulder.rotation.y=hand*-.10
      // Board bends late at the tips, like the real thing.
      const p=mesh.geometry.attributes.position as T.BufferAttribute,bend=.052*Math.sin(beat-1.05)-.010
      for(let i=0;i<p.count;i++){const x=rest[i*3];p.setZ(i,rest[i*3+2]+bend*x*x*.62)}
      p.needsUpdate=true
    }
    for(const {hip,side,i} of legs)hip.rotation.set(.75+.22*Math.sin(beat*.5+i+side),0,side*.18)
    ;[0,5,11,LINKS-1].forEach((i,j)=>{strings[j].position.copy(points[i]);strings[j].position.y+=35+.8;strings[j].rotation.z=.02*Math.sin(time*2+i)})
    return points[3]
  }
}
