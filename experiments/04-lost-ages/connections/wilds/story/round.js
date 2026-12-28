import {LinearMipmapLinearFilter} from 'three'
import {air,airStory} from '../series/air.js'

// Light in the round for chapter six: what the sunlit leaves and stones send
// back into the shade, and what keeps the light from under the cars and roots.
// It joins the forest's own last pass. Free drive never uses this file.
export function round(renderer,scene,camera,target){
  target.texture.generateMipmaps=true;target.texture.minFilter=LinearMipmapLinearFilter
  const light=air(renderer,scene,camera,target,{contact:.92,beams:0,lamps:.10,crisp:0,haze:0,shade:[.10,.135,.13],bounce:.42,head:0,rich:true,touch:.4})
  // The forest's own pass already owns one of these names.
  const {airPixel,...rest}=light.uniforms
  return {render:light.render,uniforms:{...rest,roundPixel:airPixel}}
}
export const roundHead=airStory.replaceAll('airPixel','roundPixel')
export const roundGrade=`
    // Open the shade a little, then bend the whole range like film.
    c=pow(max(c,vec3(0.)),vec3(.84))*1.05;
    float y2=lum(c);
    // Young green is what makes a drawn forest. Let it settle into olive and moss.
    float young=smoothstep(.02,.20,c.g-max(c.r*.96,c.b));
    c=mix(c,y2*vec3(1.02,1.05,.60),young*.42);
    float lime=smoothstep(.16,.42,min(c.r,c.g)-c.b)*smoothstep(-.03,.03,c.g-c.r);
    c=mix(c,y2*vec3(.94,1.,.70)*.86,lime*.62);
    c*=mix(vec3(.88,1.,1.06),vec3(1.09,1.,.86),smoothstep(.10,.66,y2));
    c=mix(c,c*c*(3.-2.*min(c,vec3(1.))),.40);`
