// Thin foliage has a short optical path. The blue band is absorbed faster than green.
// Return diffuse radiance per unit incident sunlight, separate from bloom and specular.
export const leafTransmission=`
vec3 transmitLeaf(vec3 n,vec3 v,vec3 l,vec3 color,float thickness){
  float back=max(0.,dot(-n,l));
  float phase=pow(clamp(dot(-v,l),0.,1.),5.);
  vec3 filterRGB=exp(-vec3(.54,.34,1.52)*thickness/max(.41,.64+.36*back));
  return mix(color,sqrt(color),.34)*filterRGB*back*(.196+.292*phase);
}
`;

// Approximate a shallow diffusion profile by convolving the clamped cosine with
// RGB kernels of different radii. Subtract the Lambert term already in surfaceLight.
// Light crossing thin tissue is attenuated in millimetres in the bind pose.
export const skinScatter=`
vec3 diffuseSkin(vec3 n,vec3 v,vec3 l,vec3 color,float mm,float curve){
  float nl=clamp(dot(n,l),-1.,1.);
  vec3 r=vec3(.54,.31,.18)*(.54+.46*curve);
  vec3 span=clamp(nl+r,vec3(0.),2.*r);
  vec3 diffusion=span*span/(4.*r)+max(vec3(nl)-r,vec3(0.));
  diffusion=diffusion/(1.+r*r*.3333)-max(nl,0.);
  float through=smoothstep(-.07,.81,-nl);
  float phase=.36+.64*pow(clamp(dot(-l,v),0.,1.),3.);
  vec3 transport=exp(-max(2.,mm)*vec3(.069,.151,.269));
  transport*=1.-smoothstep(41.,62.,mm);
  return .303*color*diffusion+through*phase*transport*sqrt(color)*.241;
}
`;
