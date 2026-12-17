import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {ranges} from '../src/ranges.js'
import {spillway} from '../src/falls.js'
import {cloudbank} from '../src/cloudbank.js'
import {wards,hasFalls} from '../src/asgard.js'
import {frame,LENGTH} from '../src/route.js'

test('independently culled ridge sections meet with continuous positions and lighting on both banks',()=>{
  const scene=new T.Group()
  const texture=new T.Texture()
  ranges(scene,{map:texture})
  const edges=new Map()
  for(const mesh of scene.children){
    assert.equal(mesh.material.uniforms.rock.value,texture)
    const {position:p,normal:n}=mesh.geometry.attributes
    let first=0
    while(p.getZ(first)===p.getZ(0))first++
    const side=Math.sign(p.getX(0))
    const last=edges.get(side)
    for(let i=0;i<p.count;i++){
      assert.ok(n.getY(i)>0)
      if(last&&i<first){
        const j=last.p.count-first+i
        for(const [a,b] of [[last.p,p],[last.n,n]]){
          assert.deepEqual(new T.Vector3().fromBufferAttribute(a,j),new T.Vector3().fromBufferAttribute(b,i))
        }
      }
    }
    edges.set(side,{p,n})
  }
  assert.equal(edges.size,2)
})

test('every outlet stays on the spillway lip while falling streams and mist share one clock',()=>{
  const kit=spillway()
  const falls=wards.filter(hasFalls).map(()=>kit.create())
  assert.equal(falls.length,4)
  kit.update(12.35)
  for(const group of falls){
    const [water,mist]=group.children
    assert.equal(water.geometry,falls[0].children[0].geometry)
    assert.equal(water.material.uniforms.clock.value,12.35)
    assert.equal(mist.material.uniforms.clock,water.material.uniforms.clock)
    const {position:p,uv}=water.geometry.attributes
    for(let i=0;i<p.count;i++){
      if(uv.getY(i)===0){
        assert.ok(Math.abs(p.getZ(i)-24.04)<.001)
        assert.ok(Math.abs(p.getY(i)-.09)<.001)
      }else{
        assert.ok(p.getZ(i)>24.04&&p.getY(i)<.09)
      }
    }
  }
})

test('the upper limit of the low fog remains below the entire carriageway',()=>{
  const scene=new T.Group()
  const wind=cloudbank(scene)
  const [fog]=scene.children
  wind(3)
  assert.equal(fog.material.uniforms.clock.value,3)
  for(let s=0;s<=LENGTH;s++)assert.ok(frame(s).y>fog.position.y)
})
