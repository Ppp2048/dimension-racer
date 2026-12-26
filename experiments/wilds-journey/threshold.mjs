import * as T from 'three'
import {random,roadPoint,heading,bank,grade} from './work/env/route.js'

// No solid threshold. Energy hugs the underside of the irregular roots, with
// a second local field that travels with the car through the last few metres.
export function opening(scene,u,exit){
 const root=new T.Group(),wake=new T.Group(),rng=random(73)
 root.position.copy(roadPoint(exit))
 root.rotation.y=-heading(exit)
 const effects=new T.Group()
 scene.add(effects);effects.add(root,wake)
 const pulse={value:0},charge={value:0}
 const age={value:-1},uniforms={clock:u.clock,pulse,charge,age}
 // Main view only. A wavefront expanding out of the driver's vanishing point
 // follows the actual seam, independent of speed and the end of input lock.
 let crossed=null
 const flash=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;
    void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 v;uniform float age,pulse,clock;
    void main(){
      float t=max(0.,age),exitMix=step(0.,age);
      vec2 p=(v-vec2(0.,.07))*vec2(1.46,1.);
      float r=length(p),a=atan(p.y,p.x);
      float warp=.061*sin(6.*a-t*9.)+.052*sin(11.*a+r*8.+clock*6.);
      float radius=r+warp*smoothstep(.05,.5,r);
      float front=radius-.23-3.6*t;
      float wave=exp(-abs(front)*5.)*.61+exp(-abs(front+.09)*29.)*.46;
      float spokes=pow(max(0.,cos(157.*a+sin(41.*a)*8.+warp)),18.);
      float flow=.5+.5*sin(26.*a-6.*r+sin(a*11.+clock*7.));
      float tail=pow(max(0.,cos(9.*r-34.*clock+43.*a)),4.);
      float stream=smoothstep(.28,1.55,r)*(.13+.31*flow+spokes*(.3+tail));
      float power=mix(pulse,1.-smoothstep(.03,.89,t),exitMix);
      vec3 col=mix(vec3(.08,.96,.49),vec3(.085,.46,1.),exitMix);
      vec3 light=stream*col+exitMix*(wave*mix(col,vec3(.74,.94,1.),.46)+vec3(.12,.28,.51)*exp(-t*7.));
      gl_FragColor=vec4(light,power*.61);
    }`
 }))
 flash.frustumCulled=false;flash.layers.set(9);flash.renderOrder=2000;flash.visible=false
 effects.add(flash)
 function sheet(w,h,travel){
   const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,forceSinglePass:true,
    vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float clock,charge,pulse,age;
     void main(){
      vec2 p=(v-.5)*vec2(${w.toFixed(1)},${h.toFixed(1)});
      float t=clock*1.47;
      float a=atan(p.y,p.x);
      float d=length(p*vec2(.147,.128))+.048*sin(a*3.+.8)+.019*cos(a*9.-t);
      float q=sin(a*6.+3.*d-t)*.035+.04*sin(a*4.+3.*t);
      float noise=.5+.5*sin(a*17.-t+sin(16.*d+1.7*t));
      float light=exp(-abs(d-.937-q)*12.)*.38+exp(-abs(d-.92-q)*89.)*.87;
      light+=exp(-abs(d-.84+q*.64)*40.)*.47*noise;
      light+=exp(-abs(d-.94)*5.)*.21;
      for(int i=0;i<3;i++){
        float k=float(i),phi=a+k*2.094-t*.76;
        float spiral=.88+.16*sin(phi*2.+d*4.+.9*sin(phi*5.+t))+.045*cos(9.*phi-t*3.);
        float gap=abs(d-spiral);
        light+=(.54+.46*cos(phi*5.+t))*(.23*exp(-gap*19.)+.56*exp(-gap*146.));
      }
      float flow=0.;
      for(int i=0;i<4;i++){
        float k=float(i),x=p.x*.92-t*(1.+.14*k)+k*1.1;
        float trail=abs(p.y+.19-.27*sin(x)-.15*cos(x*2.1+k)-.19*cos(p.x*.9+k));
        float fade=.58+.42*sin(p.x*1.83+k*2.-t*3.);
        flow+=fade*(exp(-trail*6.)*.18+exp(-trail*57.)*.52);
      }
      vec3 color=mix(vec3(.054,1.,.49),vec3(.51,1.,.86),noise);
      color=mix(color,vec3(.17,.58,1.),step(0.,age));
      float mask=smoothstep(.0,.19,v.y)*smoothstep(.0,.18,1.-v.y)*smoothstep(.5,.42,abs(v.x-.5));
      ${travel?'light=flow*pulse*1.73;':'light=(light+flow*smoothstep(4.,9.,abs(p.x))*.59)*charge*(1.+pulse);'}
      gl_FragColor=vec4(color,light*mask);
     }`.replace('smoothstep(.5,.42,abs(v.x-.5))','(1.-smoothstep(.42,.5,abs(v.x-.5)))')})
   const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
   m.layers.set(4)
   return m
 }
 const curtain=sheet(29,19,false)
 curtain.position.set(0,.56,1.52)
 root.add(curtain)
 for(const s of [-1,1]){
   const arc=sheet(8,3,true)
   arc.rotation.y=s*1.47
   arc.position.set(1.6*s,.62,0)
   wake.add(arc)
 }
 const geometry=new T.BufferGeometry(),dots=[]
 for(let i=0;i<750;i++)dots.push(rng(),rng(),rng())
 geometry.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const pollen=new T.Points(geometry,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`uniform float clock,charge;varying float glow;
    void main(){
      float t=fract(position.z+clock*.192);
      float a=position.x*3.14159+.44*sin(t*5.+position.y*3.)+clock*.68;
      float r=4.6+position.y*3.9+sin(clock+a*3.);
      vec3 p=vec3(cos(a)*r,abs(sin(a))*r+.13,(1.-t)*16.);
      vec4 q=modelViewMatrix*vec4(p,1.);
      glow=sin(t*3.14)*charge;
      gl_PointSize=clamp(98./max(.25,-q.z),1.,13.);
      gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:`varying float glow;
    void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(1.,.86,.29,exp(-dot(q,q)*20.)*glow);}`}))
 pollen.layers.set(4);pollen.frustumCulled=false;root.add(pollen)
 function update(d,progress,car){
   if(d<exit||d>exit+90)crossed=null
   if(d>=exit&&d<exit+35&&progress>0&&crossed===null)crossed=u.clock.value
   age.value=crossed===null?-1:(u.clock.value-crossed+2048)%2048
   flash.visible=age.value>=0?age.value<.9:progress>0
   pulse.value=Math.sin(progress*Math.PI)**2
   charge.value=T.MathUtils.smoothstep(d,exit-100,exit-19)
   root.visible=d>exit-110&&d<exit+31
   wake.visible=progress>0
   if(wake.visible){wake.position.copy(car.position);wake.quaternion.copy(car.quaternion)}
 }
 return {effects,update}
}

// Each rib follows the surveyed tangent and crown. Only underside and deck edge
// below the tyre surface. Adjacent vaults share a pier at the springing line.
export function vaults(add){
 for(let i=0;i<12;i++){
   const d=530+i*20
   add('vault',d,0,-.06,1,0,[1.3,1.42,1.05])
   for(const s of [-1,1])add('ivy',d,4.62*s,-.17,[2.5,1.52,1],Math.PI/2)
 }
}
export function viaduct(){
 const g=new T.BufferGeometry(),points=[],uv=[],indices=[]
 for(let i=0;i<30;i++){
   const z=i*20/30-10
   const bottom=z=>-1.6-8.8*(1-Math.sqrt(Math.max(0,1-(z/8.84)**2)))
   const next=z+20/30,k=points.length/3
   for(const x of [-4.5,4.5])for(const t of [z,next]){
     points.push(x,0,t,x,bottom(t),t)
     uv.push(t*.26,0,t*.26,bottom(t)*.26)
   }
   for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2]])indices.push(k+a,k+b,k+c,k+a,k+c,k+d)
 }
 for(const z of [-10,10]){
   const k=points.length/3
   for(const x of [-4.5,4.5])for(const t of [-1.4,1.4]){
     points.push(x,-5,z+t,x,-78,z+t);uv.push((x+t)*.24,0,(x+t)*.24,18)
   }
   for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3]])indices.push(k+a,k+b,k+c,k+a,k+c,k+d)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function bankPose(pose,d){
 pose.rotation.set(Math.atan(grade(d)),-heading(d),Math.atan(bank(d)),'YXZ')
}
