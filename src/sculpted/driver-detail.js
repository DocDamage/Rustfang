// Keep fine sculpted ridges and grooves readable even as texture mips lose relief.
// Estimate signed curvature from the change of the normal along each mesh edge.
// Store both signs separately in spare finish channels so ridges keep a narrow
// highlight next to the shadow of a neighbouring crease, even on broad triangles.
export function traceRelief(geometry) {
  const { position, normal, finish } = geometry.attributes;
  const p = position.array, n = normal.array, f = finish.array;
  const index = geometry.index.array;
  const total = new Float32Array(position.count);
  const hits = new Uint16Array(position.count);
  for (let i = 0; i < index.length; i++) {
    const a = index[i], b = index[i % 3 === 2 ? i - 2 : i + 1];
    const x = p[b*3] - p[a*3], y = p[b*3+1] - p[a*3+1], z = p[b*3+2] - p[a*3+2];
    const length = Math.sqrt(x*x + y*y + z*z);
    if (length < .0001) continue;
    const delta = x*(n[b*4] - n[a*4]) + y*(n[b*4+1] - n[a*4+1]) + z*(n[b*4+2] - n[a*4+2]);
    // Broad, gently curved surfaces should not glow. Suppress quantization noise too.
    const turn = Math.max(-1, Math.min(1, delta / (127*length))) / (1 + length*23);
    total[a] += turn;
    total[b] += turn;
    hits[a]++;
    hits[b]++;
  }
  for (let i = 0; i < position.count; i++) {
    const turn = total[i] / (hits[i] || 1);
    f[i*4+2] = Math.min(255, Math.max(0, (-turn - .03)*850));
    f[i*4+3] = Math.min(255, Math.max(0, (turn - .06)*640));
  }
}

export function driverDetail(shader) {
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', 'varying vec2 vRelief;\nvoid main() {\n  vRelief = finish.zw;');
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', 'varying vec2 vRelief;\nvoid main() {')
    .replace('#include <map_fragment>', `#include <map_fragment>
      float ridge = vRelief.y * (0.18 + 0.26 * vFinish.x);
      diffuseColor.rgb *= (1.0 - 0.45 * vRelief.x) * (1.0 + ridge);
      diffuseColor.rgb += ridge * vec3(0.048, 0.043, 0.040);`);
}
