import * as T from 'three'

// One depth pass for contact shading, sunlit canyon dust and lens falloff.
export function atmosphere(renderer, camera) {
 const legacy=location.search.includes('Before')||location.search.includes('fullAO')
 const target = new T.WebGLRenderTarget(1,1,{
  depthTexture:new T.DepthTexture(1,1),type:T.HalfFloatType,samples:legacy?2:0
 })
 const screen=new T.Scene(), lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const pass=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,
  uniforms:{
   beauty:{value:target.texture},depth:{value:target.depthTexture},
   inv:{value:camera.projectionMatrixInverse},world:{value:camera.matrixWorld},
   overview:{value:0}
  },
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 st;
   uniform sampler2D beauty,depth;
   uniform mat4 inv,world;
   uniform float overview;
   vec3 positionAt(vec2 uv){
    vec4 v=inv*vec4(uv*2.-1.,texture2D(depth,uv).r*2.-1.,1.);
    return v.xyz/v.w;
   }
   void main(){
    vec3 color=texture2D(beauty,st).rgb;
    vec3 p=positionAt(st);
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    vec3 wp=(world*vec4(p,1.)).xyz;
    float d=-p.z;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    if(d<360.){
     float occ=0.;
     float a=6.283*noise;
     vec2 r=vec2(cos(a),sin(a));
     for(int i=1;i<=18;i++){
      r=mat2(-.737,-.676,.676,-.737)*r;
      float s=float(i)/18.;
      vec3 v=positionAt(st+r*vec2(inv[1][1]/inv[0][0],1.)*min(.052,3.7/d)*s*s)-p;
      float len=max(.0001,length(v));
      occ+=max(0.,dot(n,v)/len-.095)*smoothstep(.0,.06,len)*(1.-smoothstep(.25,6.,len));
     }
     color*=exp(-occ*.205*(1.-smoothstep(110.,350.,d)));
     float dust=(1.-smoothstep(-64.,3.,wp.y))*smoothstep(8.,60.,d);
     color=mix(color,vec3(.92,.63,.36),.79*dust);
    }
    color=pow(max(color,vec3(0.)),vec3(1.09))*1.08;
    color*=1.-.32*dot(st-.5,st-.5);
    color=mix(color, color/(.84+color*.35),.62);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(noise-.5)*.016;
   }`
 })
 if(!legacy)pass.fragmentShader=pass.fragmentShader.replace('i<=18','i<=8').replace('float(i)/18.', 'float(i)/8.').replace('occ*.205','occ*.46125')
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),pass))
 return (scene)=>{
  target.setSize(renderer.domElement.width,renderer.domElement.height)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  const {calls,triangles}=renderer.info.render
  renderer.setRenderTarget(null)
  renderer.render(screen,lens)
  return {calls:calls+1,triangles:triangles+2}
 }
}
