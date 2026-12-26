import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Non-colour architectural atlas, following the source Metres, Cell and Shelter setup.
// Packed UVs are Y-flipped for glTF. Only the unsignposted material cells ship.
export function structure(mat:T.MeshStandardMaterial,map:T.Texture,bore:boolean){
  const size=bore?'0.2421875':'0.24479167'
  mat.defines={...mat.defines,USE_UV:1,USE_UV2:1,USE_UV3:1}
  mat.customProgramCacheKey=()=>size
  mat.onBeforeCompile=s=>{
    s.uniforms.stamp={value:map}
    s.vertexShader='varying vec4 cell; varying vec2 finishParams;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      cell=vec4(uv.x,1.-uv.y,uv2.x,1.-uv2.y);
      finishParams=vec2(uv3.x,1.-uv3.y);`)
    s.fragmentShader='uniform sampler2D stamp;varying vec4 cell;varying vec2 finishParams;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 lookup=cell.zw+fract(cell.xy)*${size};
      vec3 tile=texture2D(stamp,vec2(lookup.x,1.-lookup.y)).rgb;
      if(cell.z>=0.)diffuseColor.rgb*=.25+1.5*tile.r;
      if(finishParams.y<0.)totalEmissiveRadiance+=diffuseColor.rgb*2.3;
    `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(finishParams.y+.08*(tile.b-.5),.25,1.);')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=finishParams.x;')
  }
}

export function signBoards(root:T.Group){
  const original=root.children.slice()
  root.updateMatrixWorld()
  for(const name of ['left','right','town']){
    const town=name==='town'
    const parts:T.BufferGeometry[]=[]
    for(const m of original){
      if(!(m instanceof T.Mesh))continue
      const i=Number(m.name.slice(7))
      if(i<34&&(i>=17)!==town)continue
      const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
      g.applyMatrix4(m.matrixWorld)
      const pos=g.attributes.position
      const uv=new T.BufferAttribute(new Float32Array(pos.count*2),2)
      for(let j=0;j<pos.count;j++){
        const face=i===0||i===17
        uv.setXY(j,face?.5+pos.getX(j)/(town?2.807:.646):.01,face?.5+(pos.getY(j)-1.62)/(town?.846:.794):.01)
      }
      for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k)
      g.setAttribute('uv',uv);parts.push(g)
    }
    const c=document.createElement('canvas');c.width=town?768:256;c.height=256
    const p=c.getContext('2d')!
    p.fillStyle='#aaa89b';p.fillRect(0,0,c.width,256)
    p.fillStyle=town?'#154c4a':'#ffd55a';p.fillRect(8,8,c.width-16,240)
    if(town){
      p.textAlign='center';p.fillStyle='white';p.font='bold 84px Arial'
      p.fillText('VALDORA',384,120);p.font='bold 38px Arial';p.fillText('PASSO   •   01',384,194)
    }else{
      if(name==='left'){p.translate(256,0);p.scale(-1,1)}
      p.strokeStyle='#18242c';p.lineWidth=63;p.beginPath();p.moveTo(54,24);p.lineTo(179,128);p.lineTo(54,232);p.stroke()
    }
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
    const obj=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}))
    parts.forEach(p=>p.dispose());obj.name=name;root.add(obj)
  }
  for(const o of original)if(o instanceof T.Mesh){o.geometry.dispose();o.material.dispose();o.removeFromParent()}
}
