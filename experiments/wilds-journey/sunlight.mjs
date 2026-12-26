// Local stone BRDF. See SUNLIGHT.md for sources and comparison frames.
// Inputs are linear. keyLight is calibrated as diffuse irradiance / pi.
export const stoneLight=/* glsl */`
uniform float damp;
vec3 sunOnStone(vec3 base,vec3 n,vec3 face,vec3 v,vec3 p,float visible,float mapRough,float moss){
  float exposed=smoothstep(-.38,.86,face.y);
  float water=damp*(.26+.58*exposed)*(1.-moss*.84);
  float rough=clamp(.36+.55*mapRough+.12*moss-.34*water,.28,.96);
  vec3 h=safeNorm(v+sun);
  float nv=max(.075,dot(n,v)), nl=sat(dot(n,sun));
  float nh=sat(dot(n,h)),vh=sat(dot(v,h));
  // Broaden subpixel highlights as projected normal variation grows.
  vec3 dx=dFdx(n),dy=dFdy(n);
  float variance=min(.18,.19*(dot(dx,dx)+dot(dy,dy)));
  float alpha2=min(1.,rough*rough*rough*rough+variance);
  float q=(nh*alpha2-nh)*nh+1.;
  float distribution=alpha2/max(.00003,q*q);
  float geometry=.5/max(.001,
      nl*sqrt(nv*nv*(1.-alpha2)+alpha2)+nv*sqrt(nl*nl*(1.-alpha2)+alpha2));
  float F0=mix(.043,.023,water);
  float fresnel=F0+(1.-F0)*pow(1.-vh,5.);
  float specular=min(1.8,distribution*geometry*fresnel);
  // Face normals stop normal-map detail leaking through backlit walls.
  float direct=visible*smoothstep(-.10,.17,dot(face,sun));
  vec3 body=base*(1.-.23*water);
  vec3 skylight=ambientLight(n,p)*vec3(1.19,1.24,1.29);
  vec3 ground=vec3(.24,.173,.092)*(1.-exposed)*(.45+.55*visible)*(1.-rainCloud);
  // Sky and lake fill for exposed masonry. Use world position for both the
  // main camera and its mirror. Fade the cool bounce above the waterline.
  float lake=1.-smoothstep(99.,139.,length(p.xz-vec2(-126.,-782.)));
  vec3 waterBounce=vec3(.13,.26,.25)*(1.-smoothstep(0.,32.,p.y));
  skylight+=lake*(1.-rainCloud)*(.46+.54*visible)*
     (waterBounce+vec3(.39,.305,.16)*smoothstep(8.,52.,p.y));
  return body*(skylight+ground)+keyLight*direct*nl*(body*(1.-fresnel)+specular);
}
`
