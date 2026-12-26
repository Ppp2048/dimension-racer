// Only patch the generated forest renderer. Leave the comparison world alone.
export function surfacePass(patch){
 patch('jungle.mjs',
   ["import {forestLife}", "import {tyreSpray} from '../tyre-spray.mjs'\nimport {forestLife}"],
   ['g.life=forestLife(scene,g.u,g.nature)', 'g.life=forestLife(scene,g.u,g.nature)\n      g.spray=tyreSpray(scene,g.u)'],
   ['if(!present)return',`if(!studio)g.spray.update(station,a,seconds,snap)
   if(!present)return
   if(!studio)g.spray.publish()`],
   ['return {station,edge,grove:', 'return {station,edge,spray:g.spray?.stats,grove:'])
 patch('env/renderer.js',
   ["import * as T from 'three'", "import * as T from 'three'\nimport {coverageMap} from '../../coverage.mjs'"],
   ['this.rig=new LightRig(maps)','maps.fadeRanks=coverageMap();this.rig=new LightRig(maps)'])
 patch('env/light.js',[
   'float hash21(vec2 p){',`uniform sampler2D fadeRanks;
float foliageRank(vec2 pixel){
  // Address at the shading grid, before reconstruction. Use bin centres
  // so neither end of a fade can leave a pinhole in a solid surface.
  ivec2 p=ivec2(pixel);
  int block=(p.x>>6)*73+(p.y>>6)*157;
  block=(block^(block>>3))*37;
  ivec2 cell=(p+ivec2(block,block>>5))&ivec2(63);
  return (texelFetch(fadeRanks,cell,0).r*255.+.5)/256.;
}
float hash21(vec2 p){`])
 patch('env/vegetation.js',
   ['float noise=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+canopySample.x);',
    'float noise=fract(foliageRank(gl_FragCoord.xy)+canopySample.x);'],
   // Keep the opaque trunk intact for more of the transition. Start the
   // replacement before retiring the old crown to avoid holes through it.
   ['float coverage=abs(keep);',`float coverage=abs(keep);
    if(passId<.5&&odometerWild>90.&&odometerWild<3090.){
      coverage=smoothstep(.015,.88,coverage);
      // Keep shared near and middle trunk surfaces solid. Allow the
      // distant tree card to overlap the trunk before it retires.
      if(vMode.x<1.5)coverage= 1.-(1.-coverage)*(1.-coverage);
    }`],
   ['texture2D(treeline,coord,-.673)','texture2D(treeline,coord,-.19)'],
   ['low?-.201:-.619','low?-.11:-.285'])
 // Use the existing neighbourhood taps to attenuate isolated outliers in
 // distant foliage. Keep long edges, near paint and the depth/MV tags intact.
 patch('env/optics.js',
   ['float noise(vec2 p){return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));}',`float noise(vec2 p){
     vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
     q+=dot(q,q.yzx+19.19);
     return fract((q.x+q.y)*q.z);
   }
   vec3 forestFilter(vec3 c,vec3 n,vec3 s,vec3 e,vec3 w,float z){
     float canopy=woods*smoothstep(.983,.996,z);
     vec3 lo=min(min(n,s),min(e,w)),hi=max(max(n,s),max(e,w));
     vec3 clipped=clamp(c,lo-.024,hi+.024);
     float impulse=smoothstep(.023,.145,abs(dot(c-clipped,vec3(.31,.565,.125))));
     vec3 centre=mix(c,clipped,impulse*.68);
     return mix(c,mix(centre,(n+s+e+w)*.25,.17),canopy);
   }`],
   ['vec3 base=C;', 'vec3 base=forestFilter(C,N,S,E,W,z);'],
   ['*(.335+.096*carry+.123*(1.-airQuality)+.81*(1.-displayPixel.y/px.y));',
    '*(.335+.096*carry+.123*(1.-airQuality)+.81*(1.-displayPixel.y/px.y))*(1.-.89*woods*(1.-smoothstep(.12,.31,sm.a)));'],
   ['c+=.0073*(noise(gl_FragCoord.xy)-.5);','c+=.0021*(noise(gl_FragCoord.xy)-.5);'])
 patch('env/reconstruct.js',
   ['vec3 lower=min(C,','C=forestFilter(C,N,S,E,W,z);\n    vec3 lower=min(C,'],
   ['sat(.23+.56*trust+.23*weight)','sat(.23+.56*trust+.23*weight-.37*woods*smoothstep(.983,.996,z))'])
}
