// Regenerate after changing the geometry in src/temple.js.
// Integrate sky visibility for every vertex by orthographically rasterizing
// the opaque meshes from 48 directions on the upper hemisphere.
import { writeFileSync } from 'node:fs'
import * as T from 'three'
import { buildTemple } from '../src/temple.js'

const districts=buildTemple(Array.from({length:4},()=>new T.MeshBasicMaterial()))
const size=1152
const depth=new Float32Array(size*size)

function depthTriangle(p,i){
  const x=p[i],y=p[i+1],z=p[i+2]
  const ax=p[i+3]-x,ay=p[i+4]-y,az=p[i+5]-z
  const bx=p[i+6]-x,by=p[i+7]-y,bz=p[i+8]-z
  const cross=ax*by-ay*bx
  if(Math.abs(cross)<.001)return
  const xm=Math.ceil(x+Math.min(0,ax,bx)),xM=Math.floor(x+Math.max(0,ax,bx))
  const ym=Math.ceil(y+Math.min(0,ay,by)),yM=Math.floor(y+Math.max(0,ay,by))
  for(let v=ym;v<=yM;v++)for(let u=xm;u<=xM;u++){
    const a=((u-x)*by-(v-y)*bx)/cross
    const b=((v-y)*ax-(u-x)*ay)/cross
    if(a<0||b<0||a+b>1)continue
    const k=v*size+u
    depth[k]=Math.max(depth[k],z+a*az+b*bz)
  }
}

function bake(group){
  const chunks=group.children.filter(m=>!m.name.endsWith('grove'))
  const coords=chunks.flatMap(m=>Array.from(m.geometry.attributes.position.array))
  const normals=chunks.flatMap(m=>Array.from(m.geometry.attributes.normal.array))
  const len=coords.length
  const bounds=new T.Box3().setFromObject(group)
  const centre=bounds.getCenter(new T.Vector3())
  const scale=(size-6)/bounds.getSize(new T.Vector3()).length()
  const p=new Float32Array(len)
  const total=new Float32Array(len/3)
  const occluded=new Float32Array(len/3)
  const samples=48
  for(let s=0;s<samples;s++){
    const y=(s+.5)/samples,r=Math.sqrt(1-y*y)
    const dir=new T.Vector3(r*Math.sin(s*2.4),y,r*Math.cos(s*2.4))
    const right=new T.Vector3().crossVectors(dir,new T.Vector3(0,1,0)).normalize()
    const up=new T.Vector3().crossVectors(right,dir)
    const v=new T.Vector3()
    for(let i=0;i<len;i+=3){
      v.fromArray(coords,i).sub(centre)
      p[i]=v.dot(right)*scale+size/2
      p[i+1]=v.dot(up)*scale+size/2
      p[i+2]=v.dot(dir)*scale
    }
    depth.fill(-Infinity)
    for(let i=0;i<len;i+=9)depthTriangle(p,i)
    for(let i=0;i<len;i+=3){
      v.fromArray(normals,i)
      const w=Math.max(.04,v.dot(dir))
      const u=Math.round(p[i]+v.dot(right))
      const t=Math.round(p[i+1]+v.dot(up))
      const dz=(depth[t*size+u]-p[i+2]-1.17)/scale
      total[i/3]+=w
      if(dz>0)occluded[i/3]+=w*(.56+.44*Math.exp(-dz/7))
    }
  }
  return Buffer.from(occluded.map((v,i)=>255*Math.max(.27,1-1.08*v/total[i])))
}
const output=Buffer.concat(districts.children.map(bake))
writeFileSync('public/temple-ao.bin',output)
console.log(output.length,'vertices baked')
