import * as T from 'three'
import {asset} from './assets.js'

let marble
export function mineralScan(){
  if(!marble){
    marble=new T.TextureLoader().loadAsync(asset('land-marble_01-color.webp')).then(tex=>{
      tex.colorSpace=T.SRGBColorSpace
      tex.wrapS=tex.wrapT=T.RepeatWrapping
      tex.anisotropy=4
      return tex
    })
  }
  return marble
}

// Bind the local light response to the sculpture itself. The same visibility
// bake works at both scales and on the mirrored figure across the road.
export function marbleStatue(material,vein,shrine){
  material.color.set(0xfff1df)
  material.metalness=0
  material.roughness=.78
  material.normalScale.setScalar(.84)
  material.customProgramCacheKey=()=>shrine?'marble-sun':'marble-sentinel'
  material.onBeforeCompile=shader=>{
    shader.uniforms.veinMap={value:vein}
    if(shrine)shader.defines.HAND_SUN=1
    const shared=`varying vec2 visibility;
      varying vec3 marblePoint, toEmber;
    `
    shader.vertexShader=shared+'attribute vec2 exposureBake;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      visibility=exposureBake;
      marblePoint=position;
      toEmber=mat3(modelViewMatrix)*(vec3(.27667,.72633,.36833)-position);
    `)
    shader.fragmentShader=shared+'uniform sampler2D veinMap;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 slab=vec2(marblePoint.x+.61*marblePoint.z,marblePoint.y+.24*marblePoint.z);
        vec3 veins=texture2D(veinMap,slab*2.75).rgb;
        float recess=pow(max(visibility.x,.05),1.52);
        diffuseColor.rgb*=mix(vec3(.09,.115,.17),vec3(1.04),recess);
        diffuseColor.rgb*=clamp(.67+veins*.82,.67,1.35);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 n=normalize(normal);
        vec3 v=normalize(vViewPosition);
        vec3 skyN=inverseTransformDirection(n,viewMatrix);
        float rim=pow(1.-max(dot(n,v),0.),3.);
        float bounce=max(dot(skyN,normalize(vec3(-.84,.37,.52))),0.);
        outgoingLight+=diffuseColor.rgb*vec3(.32,.39,.60)*(bounce+.42*rim);
        #ifdef HAND_SUN
          vec3 L=normalize(toEmber);
          float facing=clamp(.29+.71*dot(n,L),0.,1.);
          vec3 separation=marblePoint-vec3(.27667,.72633,.36833);
          float falloff=1./(.017+dot(separation,separation));
          float polish=pow(max(0.,dot(n,normalize(L+v))),18.);
          outgoingLight+=(diffuseColor.rgb*facing+polish*.12)*visibility.y*vec3(.255,.10,.022)*falloff;
        #endif
        #include <opaque_fragment>`)
  }
}

// A small family of material variants shares the scanned mineral texture.
// The transform undoes Meshoptimizer's quantisation in the vertex shader.
export function dressStone(m,scan,zone,local=new T.Matrix4()){
  const brass=m.metalness>.3
  m.metalness=brass?.76:0
  m.roughness=brass?.35:.67
  m.normalScale.setScalar(brass?.68:.84)
  m.color.setScalar(brass?1.45:1.19)
  m.customProgramCacheKey=()=>'cut-stone-'+zone+'-'+brass
  m.onBeforeCompile=shader=>{
    if(brass)shader.defines.GILT_TRIM=1
    if(zone==='bridge')shader.defines.ARCH_LIGHT=1
    if(zone==='falls')shader.defines.QUAY_LIGHT=1
    shader.uniforms.mineralMap={value:scan}
    shader.uniforms.decodeLocal={value:local}
    shader.vertexShader='varying vec3 site; uniform mat4 decodeLocal;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        site=(decodeLocal*vec4(position,1.)).xyz;
      `)
    shader.fragmentShader='varying vec3 site; uniform sampler2D mineralMap;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 axis=vec2(site.x+.73*site.z,site.y+.27*site.z);
        vec3 mineral=texture2D(mineralMap,axis*.21).rgb;
        float damp=texture2D(mineralMap,axis*vec2(.064,.017)).g;
        float streak=smoothstep(.25,.64,damp+mineral.r*.21);
        #ifdef GILT_TRIM
          diffuseColor.rgb*=mix(vec3(.58,.68,.66),vec3(1.17,1.09,.90),streak);
        #else
          diffuseColor.rgb*=clamp(.62+mineral*.81,.61,1.34)*(.85+.29*streak);
        #endif
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.24*(.5-streak)+.17*(.38-mineral.g),.23,.93);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        float fill=max(dot(wn,normalize(vec3(-.87,.33,.4))),0.);
        float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
        outgoingLight+=diffuseColor.rgb*vec3(.19,.24,.38)*fill;
        #ifdef GILT_TRIM
          float edge=pow(max(dot(wn,normalize(vec3(.64,.68,.34))),0.),6.);
          outgoingLight+=diffuseColor.rgb*vec3(1.,.65,.28)*(.095+.63*edge+.34*rim);
        #endif
        #if defined(ARCH_LIGHT) || defined(QUAY_LIGHT)
          #ifdef ARCH_LIGHT
            vec3 lamp=vec3(clamp(24.*floor(site.x/24.)+12.,-60.,60.),8.59,sign(site.z)*3.82);
            float power=4.2;
          #else
            vec3 lamp=vec3(sign(site.x)*clamp(5.*floor(abs(site.x)/5.+.5),10.,20.),-2.9,24.38);
            float power=2.8;
          #endif
          vec3 delta=lamp-site;
          float light=power/(1.+dot(delta,delta));
          outgoingLight+=(diffuseColor.rgb+.035)*light*vec3(1.,.39,.085);
        #endif
        #include <opaque_fragment>`)
  }
}
