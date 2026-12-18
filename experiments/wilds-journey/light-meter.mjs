// Test only. Query the same shadow shader as the drive on fixed road points.
// The returned bytes are linear visibility, independent of exposure and headlights.
import * as T from 'three'
import {common} from './work/env/light.js'
import {roadPoint} from './work/env/route.js'

export function visibility(g,station){
 const cols=48,rows=16
 const coords=new Float32Array(cols*rows*4)
 for(let i=0;i<cols*rows;i++){
   const x=(i%cols-23.5)*.148
   roadPoint(station+Math.floor(i/cols)*.62,x,.046-.00117*x*x).toArray(coords,i*4)
 }
 const pos=new T.DataTexture(coords,cols,rows,T.RGBAFormat,T.FloatType)
 pos.needsUpdate=true
 const meter=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...g.u,probePoints:{value:pos}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:common+`
      uniform sampler2D probePoints;
      void main(){
        vec3 p=texelFetch(probePoints,ivec2(gl_FragCoord.xy),0).xyz;
        gl_FragColor=vec4(vec3(staticShadow(p+sun*.036)),1.);
      }`
 }))
 meter.frustumCulled=false
 const target=new T.WebGLRenderTarget(cols,rows),r=g.r,old=r.getRenderTarget()
 const bytes=new Uint8Array(cols*rows*4)
 try{
   r.setRenderTarget(target);r.render(meter,g.camera)
   r.readRenderTargetPixels(target,0,0,cols,rows,bytes)
   return Array.from(bytes.filter((_,i)=>i%4===0))
 }finally{
   r.setRenderTarget(old);meter.material.dispose();meter.geometry.dispose()
   pos.dispose();target.dispose()
 }
}
