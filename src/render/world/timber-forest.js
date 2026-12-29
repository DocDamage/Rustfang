export function timberColor(x,z,y){
  const vein=Math.sin(x*.072+Math.cos(z*.04))+Math.sin(z*.1-x*.031)+Math.cos(z*.026+x*.034);
  if(y<1.7)return vein>.6?0x927e63:0x878573;
  if(y>89+vein*10)return y>144+vein*7?0xb0b9ae:vein>0?0x72736e:0x697372;
  if(y>47+vein*9)return vein>.3?0x626e62:0x505e52;
  return vein>1.3?0x7a844f:vein>.15?0x647b4c:vein>-1?0x567343:0x4d6546;
}

// Warped fields at cliff, root and chip scales. The terrain itself remains the physics surface.
export const forestFloor=`
float wild=wildGround*(1.-smoothstep(.1,.25,worldWet));
if(wild>.002){
  float litter=texture2D(shadowTile,groundUv).b;
  vec4 shelf=texture2D(inkNoise,P.xz*.0059+P.y*.002);
  vec2 rockUV=plane*vec2(.044,.081)+vec2(.053,.023)*shelf.ga;
  vec4 ridge=texture2D(inkNoise,rockUV);
  vec4 soil=texture2D(inkNoise,plane*.34+.11*ridge.ag);
  float fracture=abs(2.*ridge.a-1.);
  float grit=soil.b*.56+fleck.b*.44;
  float slope=1.-max(0.,N.y);
  float bare=smoothstep(.18,.44,slope+.23*(ridge.r-.5)+.18*(shelf.g-.5));
  float crack=1.-smoothstep(.018,.097,fracture+.13*(grit-.5));
  float root=smoothstep(.22,.78,litter+.51*(shelf.r-.5)+.51*(ridge.b-.5)+.28*(soil.a-.5));
  float moss=smoothstep(.29,.68,.51*shelf.r+.36*ridge.r+.13*grit);
  vec3 loam=mix(vec3(.081,.05,.029),vec3(.178,.122,.064),ridge.a);
  vec3 grass=mix(base,vec3(.066,.086,.031),.48+.42*moss);
  vec3 floorTone=mix(grass,loam,clamp(root+.47*(1.-moss),0.,1.));
  vec3 stone=mix(vec3(.076,.073,.067),vec3(.248,.224,.197),ridge.g);
  stone*=.74+.52*fracture-.37*crack;
  floorTone=mix(floorTone,stone,bare*(1.-.67*root));
  floorTone*=max(.14,.39+.91*grit+.6*(ridge.b-.4)+.17*soil.a);
  base=mix(base,floorTone,wild);
  N=normalize(N+wild*((soil.rgb-.5)*.29+(ridge.rgb-.5)*(.22+.67*bare)));
  ao*=1.-wild*(.31*litter+.27*crack*bare);
}
`;
