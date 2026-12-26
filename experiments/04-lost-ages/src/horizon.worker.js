import {courses} from './pyramids.js'
import {height,END} from './desert.js'

// Keep the 818k height evaluations and multi-sample shadow bake off the
// driving thread. The transferable grid is shared by all tile borders.
const width=481,rows=END/2+201
const heights=new Float32Array(width*rows)
for(let z=0;z<rows;z++)for(let u=0;u<width;u++)
  heights[z*width+u]=height(u*2-480,z*2-200)
const slopes=[]
for(let j=4;j<=152;j+=Math.max(2,Math.round(j*.17)))
  slopes.push([Math.round(j*170/245),j,2*j*81/245])
const grid=new Float32Array(4*width*rows)
for(let z=0;z<rows;z++)for(let u=0;u<width;u++){
    const n=z*width+u,y=heights[n]
    grid[n*4]=y
    const dx=heights[n+(u>0?-1:0)]-heights[n+(u<width-1?1:0)]
    const dz=heights[n+(z<rows-1?width:0)]-heights[n-(z>0?width:0)]
    const len=Math.hypot(dx,4,dz)
    grid[n*4+1]=dx/len
    grid[n*4+2]=dz/len
    let horizon=0
    for(const [a,b,rise] of slopes){
      if(a>u||z+b>=rows)break
      horizon=Math.max(horizon,(heights[n-a+b*width]-y-rise)/(3+.075*b))
    }
    const f=Math.min(1,horizon)
    grid[n*4+3]=f*f*(3-2*f)
}

// Ship the six masonry variants as typed arrays. Rehydrate only the small
// BufferGeometry wrappers on the renderer's thread.
const buffers=[grid.buffer]
function bake(i,near){
  const g=courses(i,near)
  const result={index:g.index.array}
  for(const [name,attribute] of Object.entries(g.attributes))result[name]=attribute.array
  for(const array of Object.values(result))buffers.push(array.buffer)
  return result
}
const masonry=[0,1,2].map(i=>[bake(i,false),bake(i,true)])
self.postMessage({grid,width,masonry},buffers)
