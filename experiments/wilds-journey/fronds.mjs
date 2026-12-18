import * as T from 'three'
import {random} from './work/env/route.js'
import {common} from './work/env/light.js'

// The same plant centres, stem spacing and size ranges as heirloom.py.
// At distances where individual leaflets fall below a pixel, use arched
// strips and a serrated edge instead of modelling each leaflet and stem.
export function fronds(palm,u){
 const pos=[],uv=[],index=[]
 const rng=random(palm?259:821)
 const count=palm?16:9, steps=palm?7:9
 for(let i=0;i<count;i++){
   const angle=i*2.399,len=1.3+rng()*1.8,height=.61+rng()*1.69
   const start=rng()*4-2,drop=1.4+rng()*3.3,phase=rng()*6.28
   for(let j=0;j<=steps;j++){
     const t=j/steps
     for(const s of [-1,1]){
       if(palm){
         const d=s*(.035+.41*Math.sin(t*3.07))
         pos.push(len*t*Math.cos(angle)+d*Math.sin(angle),height*(Math.sin(t*2.43)-.51*t*t)-.075,
           len*t*Math.sin(angle)-d*Math.cos(angle))
       }else{
         pos.push(start+.21*Math.sin(t*4+phase)+s*.24,-drop*t,.09*Math.cos(t*7+phase))
       }
       uv.push(s,t)
     }
     const a=pos.length/3-2
     if(j)index.push(a-2,a-1,a,a,a-1,a+1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index)
 const vary='varying vec3 P,tint; varying vec2 st; varying float gap;'
 const mat=new T.ShaderMaterial({
   uniforms:u,side:T.DoubleSide,
   vertexShader:vary+`
   uniform vec3 playerPos;
   void main(){
     P=(instanceMatrix*vec4(position,1.)).xyz;
     st=uv;tint=instanceColor;
     gap=distance(playerPos,instanceMatrix[3].xyz);
     gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
   fragmentShader:common+vary+`
   void main(){
     float handoff=smoothstep(19.,30.,gap);
     float noise=foliageRank(gl_FragCoord.xy);
     if(noise>=handoff||noise<smoothstep(57.,80.,gap))discard;
     float rib=abs(st.x);
     float cut=fract(st.y*${palm?'13.':'7.'}-rib*.43);
     if(rib>.069&&(cut<.16||rib>sin(cut*3.14)*.73+.27))discard;
     float vis=staticShadow(P+sun*.074);
     vec3 col=vec3(.077,.136,.026)*tint*(.54+cut*.32+.31*st.y+.32*(1.-rib));
     gl_FragColor=vec4(aerial(col*(bounce*1.43+keyLight*vis*.77),P),1.);
   }`
 })
 return {geo,mat}
}
