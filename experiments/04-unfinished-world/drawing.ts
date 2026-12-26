import * as T from 'three'
import {random} from '../strada-adoption/playable/pass/route.ts'
type P=[number,number]

// Original pressure-varied pen drawings. One shared atlas, no web fonts or reference images.
export function ink(){
 const page=document.createElement('canvas')
 page.width=page.height=2048
 const g=page.getContext('2d')!,rand=random(91),tau=Math.PI*2
 g.lineCap='round';g.lineJoin='round'
 g.strokeStyle=g.fillStyle='#241f1b'
 function line(points:P[],weight=2.6){
   for(let pass=0;pass<3;pass++){
     g.globalAlpha=pass?.31:.91
     g.lineWidth=weight*(pass?.42:1)*(.6+rand()*.68)
     g.beginPath()
     let [x,y]=points[0]
     g.moveTo(x,y)
     for(const [a,b] of points.slice(1)){
       const n=Math.ceil(Math.hypot(a-x,b-y)/13)
       for(let i=1;i<=n;i++)g.lineTo(x+(a-x)*i/n+(rand()-.5)*(pass?6:1.7),y+(b-y)*i/n+(rand()-.5)*(pass?6:1.7))
       x=a;y=b
     }
     g.stroke()
   }
   g.globalAlpha=1
 }
 function circle(x:number,y:number,r:number,w=2.5){
   line(Array.from({length:45},(_,i)=>[x+r*Math.cos(i*tau/44),y+r*Math.sin(i*tau/44)] as P),w)
 }
 function hatch(x:number,y:number,w:number,h:number){
   for(let i=0;i<h;i+=4+rand()*4)line([[x-4,y+i+1],[x+w+rand()*5,y+i-w*.51]],1.2)
 }
 function frame(i:number){
   g.resetTransform();g.translate((i%4)*512,Math.floor(i/4)*512)
 }
 for(let k=0;k<4;k++){
   frame(k)
   const roof=k===0?183:240,l=k===0?181:73,r=512-l
   line([[l,469],[l,roof],[r,roof],[r,469],[l-25,469]],4)
   line([[r,roof],[r+47,roof-24],[r+47,430],[r,469]])
   hatch(r,roof+8,46,432-roof)
   line([[l+5,492],[l+5,80],[l+5,316]],.9)
   line([[43,roof],[469,roof]],1.1)
   line([[l-14,roof],[256,38+k*19],[r+16,roof],[l-14,roof]],4)
   line([[256,38+k*19],[306,35+k*19],[r+58,roof-21],[r+16,roof]])
   line([[256,14],[256,roof+24]],1.15)
   for(let i=0;i<24;i++)line([[256+i*(r-l)*.022,43+k*19+i*5],[306+i*(r-l)*.022,40+k*19+i*4]],.96)
   if(!k){
     circle(256,248,57,5);circle(256,248,47)
     line([[241,222],[256,248],[286,239]],5)
     for(let j=0;j<12;j++)line([[256+41*Math.sin(j*tau/12),248+41*Math.cos(j*tau/12)],[256+34*Math.sin(j*tau/12),248+34*Math.cos(j*tau/12)]])
   }else circle(256,193,31,4)
   for(let y=323;y<452;y+=82)for(let x=l+14;x<r-32;x+=61){
     line([[x,y+47],[x,y],[x+14,y-17],[x+34,y],[x+34,y+47],[x-5,y+47]],3.4)
     hatch(x+2,y+14,28,34)
   }
   for(let j=0;j<13;j++)line([[l-70*rand(),469+rand()*17],[r+71*rand(),465+rand()*12]],1)
 }
 frame(4)
 line([[48,383],[472,108],[309,422],[213,312],[48,383]],5)
 line([[213,312],[472,108],[227,338],[207,419],[213,312]])
 line([[207,419],[266,383]])
 hatch(225,327,40,29)
 frame(5)
 circle(256,256,130,4);circle(251,257,138)
 for(let i=0;i<40;i++){
   const a=i*tau/40,r=i%2?228:179
   line([[256+152*Math.cos(a),256+152*Math.sin(a)],[256+r*Math.cos(a),256+r*Math.sin(a)]],i%2?3:1.5)
 }
 line([[196,243],[218,238],[237,244]]);line([[280,244],[297,238],[315,244]])
 line([[251,226],[237,282],[264,276],[251,269]]);line([[217,298],[246,309],[265,309],[284,301]])
 frame(6)
 for(let i=0;i<3;i++){
   const x=100+i*126,y=220+Math.sin(8*i)*82
   line([[x-68,y-27],[x-23,y-19],[x,y],[x+24,y-22],[x+58,y-38]],5)
 }
 frame(7)
 line([[26,270],[69,261],[98,204],[154,197],[188,209],[222,153],[292,137],[363,172],[377,217],[421,199],[455,230],[462,253],[499,261],[26,270]],4)
 hatch(91,276,244,26)
 for(let k=8;k<12;k++){
   frame(k)
   for(let i=0;i<270;i++){
     const a=rand()*tau,r=rand()**2*201,w=rand()**4*(1-r/204)**3*82+rand()*6
     const x=256+r*Math.cos(a),y=256+r*Math.sin(a)
     g.globalAlpha=.25+rand()*.75
     g.beginPath();g.arc(x,y,w,0,tau);g.fill()
     if(i%13===0)line([[x,y],[256,256]],rand()*4)
   }
   g.globalAlpha=1
 }
 for(let k=12;k<16;k++){
   frame(k)
   const pts:P[]=[[12,449]]
   for(let i=1;i<9;i++){
     const x=i*53,y=rand()*145+(i%2?99:195)
     pts.push([x,y])
     for(let j=0;j<22;j++)line([[x+j*2,y+j*5],[x+2+j*2+rand()*49,y+j*5+rand()*100]],1)
   }
   line([...pts,[499,439]],4)
 }
 const map=new T.CanvasTexture(page)
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,alphaTest:.14,side:T.DoubleSide})
 material.onBeforeCompile=s=>{
   s.vertexShader='attribute vec2 tile; varying float drawn;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vMapUv=(vMapUv*.98+.01+tile)*.25;
    drawn=clamp((166.+mvPosition.z)*.018,0.,1.)-uv.y;`)
   s.fragmentShader='varying float drawn;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    if(drawn<0.)discard;`)
 }
 return material
}
