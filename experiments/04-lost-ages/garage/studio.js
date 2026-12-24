import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

export function studio(scene,renderer){
  const wall=new T.MeshStandardMaterial({color:0x504c49,roughness:.8})
  const black=new T.MeshStandardMaterial({color:0x17191d,roughness:.46})
  const metal=new T.MeshStandardMaterial({color:0x878580,metalness:.72,roughness:.27})
  const oak=new T.MeshStandardMaterial({color:0x885131,roughness:.5})
  const panel=new T.MeshBasicMaterial({color:new T.Color(3.5,3.8,4.1)})
  const amber=new T.MeshBasicMaterial({color:new T.Color(5,2.8,.82)})
  function block(m,x,y,z,w,h,d){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),m)
    o.position.set(x,y,z)
    scene.add(o)
    return o
  }
  const floor=new T.MeshStandardMaterial({color:0x191a1e,roughness:.59,metalness:.08})
  block(floor,0,-.08,0,32,.14,32)
  block(black,0,5.16,0,32,.25,32)
  for(const side of [-1,1]){
    block(wall,0,2.5,9*side,24,5,.24)
    block(black,10*side,2.5,0,.18,5,18)
    for(let i=-16;i<=16;i++){
      block(oak,10*side-side*.14,2.48,i*.22,.15,4.96,.136)
    }
    for(let i=-7;i<=7;i++){
      block(black,i*1.5,2.5,side*8.85,.035,5,.035)
      block(black,i*1.5,-.007,0,.009,.005,18)
      block(black,0,-.007,i*1.5,20,.005,.009)
    }
    block(amber,0,.18,8.78*side,20,.038,.04)
    block(black,0,.08,8.78*side,20,.14,.06)
    for(const k of [-1,1]){
      block(black,k*6,2.5,side*8.45,2.7,5,.68)
      block(metal,k*6,2.25,side*8.1,2.2,4.5,.04)
      for(let i=0;i<26;i++)block(black,k*6,4.45-i*.168,side*8.07,2.21,.025,.05)
      block(panel,k*4.62,2.5,side*8.26,.065,4.9,.1)
      block(amber,side*9.7,2.5,k*3.7,.1,5,.05)
    }
    for(let i=-3;i<=3;i++){
      block(panel,side*9.75,3.2,i*.9,.13,2.5,.84)
    }
    block(panel,side*2.8,4.97,0,.82,.07,12)
    block(panel,0,4.96,side*4,4.76,.09,.15)
    const key=new T.DirectionalLight(side<0?0xffe3bf:0xe1f1ff,2.1)
    key.position.set(side*5,7,side*3)
    scene.add(key)
  }
  scene.add(new T.HemisphereLight(0xfff8ed,0xab8772,1.1))
  const probe=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType})
  const cube=new T.CubeCamera(.1,35,probe)
  cube.position.set(0,1,0)
  cube.update(renderer,scene)
  const pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromCubemap(probe.texture).texture
  scene.environmentIntensity=1.58
  pmrem.dispose();probe.dispose()
  const turntable=new Reflector(new T.CircleGeometry(4.35,144),{textureWidth:768,textureHeight:512,color:0x55545a,clipBias:.002})
  turntable.rotateX(-Math.PI/2)
  turntable.position.y=-.003
  scene.add(turntable)
  for(const [radius,width,m] of [[4.35,.14,metal],[4.42,.02,amber],[4.47,.018,black]]){
    const ring=new T.Mesh(new T.RingGeometry(radius,radius+width,144),m)
    ring.rotateX(-Math.PI/2);scene.add(ring)
  }
  const c=document.createElement('canvas')
  c.width=c.height=128
  const ctx=c.getContext('2d')
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#000');g.addColorStop(.68,'#000b');g.addColorStop(1,'#0000')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
  shadow.rotateX(-Math.PI/2);shadow.position.y=.001
  scene.add(shadow)
  return shadow
}
