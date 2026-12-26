// Same surveyed ribbon on both sides of the crossing. Analytic strip widths
// keep narrow strands from flashing at distance or at reduced resolution.
export const prism=`
  varying vec2 coord;
  uniform float clock,gain,floorLayer;
  void main(){
    float z=coord.y, a=coord.x, t=clock*.32;
    float wall=1.-floorLayer;
    float u=a+wall*(.024*sin(.029*z+t)+.011*sin(.052*z-1.6*t+7.*a));
    float bend=.6*sin(11.*u+z*.018-t)+.25*sin(15.*u+.05*z+.6*t);
    vec3 hue=.55+.45*cos(6.283*(u*1.19+vec3(.19,.82,.47)+.055*bend));
    hue=mix(hue,vec3(.71,.85,1.),.19);
    float facet=abs(fract(6.*u+.17*t)-.5);
    float strand=45.*u+1.43*t+.013*z+1.1*facet*sin(.065*z-t);
    float aa=max(.001,fwidth(strand));
    float thread=(1.-smoothstep(.012,.052+aa,abs(fract(strand)-.5)))*.064/(.064+aa);
    float lane=u*9.+.24*bend;
    float veil=pow(.5+.5*cos(6.283*lane),2.);
    float wire=abs(fract(lane*2.+.12*sin(u*16.+t))-.5);
    float w=max(fwidth(lane)*1.7,.001);
    float silk=(1.-smoothstep(.005,.023+w,wire))*.034/(.034+w);
    float dust=.5+.5*sin(z*.082-t*2.+21.*u);
    float intensity=.105+.22*veil+.91*thread+.72*silk+.085*dust;
    intensity*=mix(1.,.28+smoothstep(.26,.48,abs(a-.5)),floorLayer);
    float envelope=smoothstep(-160.,-67.,z)*(1.-smoothstep(16.,108.,z));
    float core=exp(-abs(z)*.049);
    vec3 c=hue*intensity+vec3(.76,.79,1.)*(.44*core+.35*silk+.38*thread);
    gl_FragColor=vec4(c*envelope*gain*.8,1.);
  }`
