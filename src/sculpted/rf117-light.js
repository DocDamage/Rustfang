// RF117A alone uses finish.w for the surface group and contact occlusion
// outside the draped skirt. Keep the shared sun, shade, fog and shadow pass.
const light = `
  float surface = floor(vPortrait.x + 0.5);
  if (surface > 0.5) {
    float cavity = clamp(vPortrait.y, 0., 1.);
    vec3 halfDir = normalize(key + v);
    float nv = max(0.,dot(n,v));
    float nh = max(0.,dot(n,halfDir));
    if (surface < 1.5) {
      // The comb direction is the second axis of the UV island.
      vec3 dp = dFdx(vViewPosition), dq = dFdy(vViewPosition);
      vec3 axis = dp*dFdy(vMapUv.x) - dq*dFdx(vMapUv.x);
      axis *= inversesqrt(max(dot(axis,axis),1.e-16));
      float axial = dot(axis,halfDir);
      float sheen = pow(max(0.,1.-axial*axial),5.) * smoothstep(.15,.94,nh);
      vec3 fibres = art * (light + .09*dusk);
      fibres += (.011*sheen+.041*pow(nh,16.))*day*clear*open;
      return fibres * vec3(1.1,1.,.93) * mix(.33,1.05,cavity) + .004*day*pow(1.-nv,3.);
    }
    if (surface < 2.5) {
      vec3 wrap = mix(light, (.72*dusk+.34*day)*open, .28);
      vec3 skin = art * wrap * mix(vec3(.46,.33,.30),vec3(1.04,1.,.98),cavity);
      return skin + day*(.016*pow(nh,27.)*clear+.004*pow(1.-nv,3.))*cavity;
    }
    return art * (.73*dusk+.28*day) + .013*day*pow(nh,80.)*clear;
  }
`;

export function portraitLighting(material) {
  const compile = material.onBeforeCompile;
  material.onBeforeCompile = function(shader, renderer) {
    compile.call(this, shader, renderer);
    const hook = '  float metal = finish.x, gloss = finish.y;';
    if (!shader.fragmentShader.includes(hook)) throw Error('Missing portrait lighting hook');
    shader.vertexShader = 'varying vec2 vPortrait;\n' + shader.vertexShader.replace('void main() {', `
      void main() {
        float packedSurface = floor(finish.w * 255. + .5);
        vPortrait = finish.z > 0. ? vec2(0.) :
          vec2(floor(packedSurface / 64.), mod(packedSurface,64.) / 62.);
      `);
    shader.fragmentShader = 'varying vec2 vPortrait;\n' + shader.fragmentShader.replace(hook,light+hook);
  };
  const key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-portrait-1';
}


