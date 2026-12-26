import {terrainHeight,roadPoint,creekWidth,creekExtent,noise,blend,forests,bridges} from './work/env/route.js'

// Bake once while the receiving world is covered. A 3 m survey stays
// inexpensive on phones and shares the renderer's banks and creek masks.
let baked
const same=(a,b)=>a.length===b.length&&[0,a.length>>1,a.length-1].every(i=>a[i].x===b[i].x&&a[i].z===b[i].z)
export function relief(points){
  if(baked&&same(baked.points,points))return baked.draw
  const work=paint(points)
  let step
  do step=work.next();while(!step.done)
  return step.value
}
// The same picture, a few milliseconds at a time. Used behind Lost Ages.
export async function reliefCalmly(points,pause){
  const work=paint(points)
  for(;;){
    const begin=performance.now()
    let step
    do step=work.next();while(!step.done&&performance.now()-begin<4)
    if(step.done){baked={points,draw:step.value};return}
    await pause()
  }
}
function* paint(points){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const p of points){
    x0=Math.min(x0,p.x);z0=Math.min(z0,p.z)
    x1=Math.max(x1,p.x);z1=Math.max(z1,p.z)
  }
  x0-=260;z0-=260
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil((x1+260-x0)/3);canvas.height=Math.ceil((z1+260-z0)/3)
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#183b44';ctx.fillRect(0,0,canvas.width,canvas.height)
  const palette=Array.from({length:128},(_,i)=>'rgb('+Math.round(i*.79)+' '+(i+23)+' '+(i+10)+')')
  for(let n=246;n>=0;n-=3)for(const sign of n?[-1,1]:[1]){
    yield
    const l=n*sign
    for(let s=0;s<points.length;s+=3){
      const p=roadPoint(s,l),h=terrainHeight(s,l)
      const wet=h<0||(l>5&&l<creekWidth(s)&&creekExtent(s)>.12)||blend(s,bridges,12)>.5&&n<42
      const v=34+.27*h-10*blend(s,forests,18)+noise(s*.12,l*.13)*15+(terrainHeight(s,l+3)-h)*4
      ctx.globalAlpha=Math.max(0,Math.min(1,(246-n)/161,s/90,(points.length-s)/90))
      ctx.fillStyle=wet?'#346375':palette[Math.max(0,Math.min(127,Math.round(v)))]
      ctx.fillRect(Math.floor((p.x-x0)/3)-1,Math.floor((p.z-z0)/3)-1,3,3)
    }
  }
  return c=>{c.globalAlpha=.82;c.drawImage(canvas,x0,z0,canvas.width*3,canvas.height*3);c.globalAlpha=1}
}
