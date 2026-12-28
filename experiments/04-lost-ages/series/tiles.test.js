import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {copies,neighbours,sparse,thin,tile} from './tiles.js'
const area=(g,index,flat)=>{let up=0,sum=0;const p=g.attributes.position,[a,b,c]=[0,0,0].map(()=>new T.Vector3());for(let i=0;i<index.length;i+=3){a.fromBufferAttribute(p,index[i]);b.fromBufferAttribute(p,index[i+1]).sub(a);c.fromBufferAttribute(p,index[i+2]).sub(a);const n=b.cross(c);sum+=n.length()/2;if(n.y<-1e-9)up++}return [sum,up]}
test('a coarser grid covers exactly the same ground, faces up, and keeps every point of its rim',()=>{
  for(const n of [2,4]){const g=new T.PlaneGeometry(240,200,120,100).rotateX(-Math.PI/2),list=sparse(120,100,n),[sum,down]=area(g,list)
    assert.ok(Math.abs(sum-48000)<1e-3,''+sum);assert.equal(down,0);assert.ok(list.length<72000/(n===2?3:9),''+list.length)
    const used=new Set(list);for(let x=0;x<=120;x++){assert.ok(used.has(x));assert.ok(used.has(100*121+x))}for(let y=0;y<=100;y++){assert.ok(used.has(y*121));assert.ok(used.has(y*121+120))}
    // Every inner edge is shared by two triangles, so there are no gaps.
    const edges=new Map();for(let i=0;i<list.length;i+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){const u=list[i+a],v=list[i+b],k=Math.min(u,v)+'-'+Math.max(u,v);edges.set(k,(edges.get(k)||0)+1)}
    assert.equal([...edges.values()].filter(c=>c===1).length,440)}
})
test('tiles hold every triangle once and leave the parent empty',()=>{const g=new T.PlaneGeometry(100,100,40,40).rotateX(-Math.PI/2),m=tile(new T.Mesh(g,new T.MeshBasicMaterial()),30);let n=0;for(const c of m.children)n+=c.geometry.index.count;assert.equal(n,g.index.count);assert.equal(g.drawRange.count,0);assert.ok(m.children.length>=9)})
test('a tile that is moving is never culled',()=>{let away=false;const m=tile(new T.Mesh(new T.PlaneGeometry(10,10,4,4).rotateX(-Math.PI/2)),5,{loose:()=>away}),t=m.children[0];assert.equal(t.frustumCulled,true);away=true;assert.equal(t.frustumCulled,false);away=false;t.frustumCulled=false;assert.equal(t.frustumCulled,false)})
test('neighbours keeps every row',()=>{const rows=Array.from({length:70},(_,i)=>({x:Math.sin(i*9),z:Math.cos(i*9)})),g=neighbours(rows,p=>p,16);assert.equal(new Set(g.flat()).size,70);assert.equal(g.length,5)})
test('thinning keeps the outline',()=>{const g=new T.SphereGeometry(10,128,96),t=thin(g,1);assert.ok(t.index.count<g.index.count*.4,''+t.index.count);const [a]=area(g,g.index.array),[b]=area(t,t.index.array);assert.ok(Math.abs(a-b)<a*.06,a+' '+b)})
test('copies carry their own data',()=>{const m=copies(new T.BoxGeometry(),new T.MeshBasicMaterial(),2,{margin:5});m.setMatrixAt(0,new T.Matrix4());m.setMatrixAt(1,new T.Matrix4().setPosition(10,0,0));assert.ok(m.enclose().boundingSphere.radius>9)})
