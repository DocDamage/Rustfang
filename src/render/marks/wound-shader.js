// How dents, scribbles, goo and smears look on a machine. Everything is measured on the part itself.
import { WEAR } from '../../config/marks.js';

export const SMEAR_TOP = `
uniform highp sampler2D marks;
`;

export const WOUND_VERTEX_TOP = `${SMEAR_TOP}
flat varying vec4 vMark;
flat varying vec4 vTint;

float lumpy(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float total = 0.0;
  for (int n = 0; n < 8; n++) {
    vec3 c = vec3(float(n & 1), float((n >> 1) & 1), float(n >> 2));
    vec3 w = mix(1.0 - f, f, c);
    total += fract(sin(dot(i + c, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * w.x * w.y * w.z;
  }
  return total;
}
`;

/** Beats patches of the surface inward. */
export const WOUND_VERTEX_DENT = `
vMark = texelFetch(marks, ivec2(int(skinIndex.x), 0), 0);
vTint = texelFetch(marks, ivec2(int(skinIndex.x), 3), 0);
if (vMark.y > 0.) transformed -= objectNormalLocal * smoothstep(0.52, 0.78, lumpy(vLocal * 2.1)) * vMark.y * ${
  WEAR.deep.toFixed(3)};
`;

/** Drags the back of anything fast out behind it, in ragged strands. */
export const WOUND_VERTEX_SMEAR = `
vec4 pull = texelFetch(marks, ivec2(int(skinIndex.x), 1), 0);
if (pull.w > 0.0) {
  float behind = max(0.0, dot(normalize(objectNormal), normalize(pull.xyz)));
  float strand = 0.35 + 0.9 * fract(sin(dot(floor(position * 5.0), vec3(3.1, 7.7, 5.3))) * 4375.85);
  transformed += pull.xyz * behind * strand;
}
`;

export const WOUND_FRAGMENT_TOP = `
flat varying vec4 vMark;
flat varying vec4 vTint;
uniform vec3 gooColor;
uniform float gooParty;

vec3 dice(vec2 cell) {
  return fract(sin(vec3(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)), dot(cell, vec2(419.2, 371.9))))
    * 43758.5453);
}
float penLine(float away, float nib) { // away from the middle of a line, in metres
  float w = fwidth(away) + 0.00001;
  return 1.0 - smoothstep(nib * inkStroke * 0.16, nib * inkStroke * 0.16 + 1.0, abs(away) / w);
}

/** x: ink from scribbles and dents, y: bare metal showing through scratches. */
vec2 wounds(vec2 p, float scribble, float dent) {
  vec2 result = vec2(0.0);
  for (int layer = 0; layer < 2; layer++) {
    float size = layer == 0 ? 0.62 : 0.37;
    vec2 at = p / size + float(layer) * 7.3;
    vec2 cell = floor(at);
    vec3 r = dice(cell + float(layer) * 31.0);
    vec2 q = fract(at) - 0.5;
    float a = r.y * 6.2832;
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
    float inside = smoothstep(0.5, 0.42, length(q));
    if (r.x < scribble * 0.95) {
      // A pen going angrily back and forth.
      float across = q.x * (7.0 + r.z * 4.0);
      float zig = abs(fract(across) * 2.0 - 1.0) * 2.0 - 1.0;
      float reach = 0.13 + 0.17 * r.z;
      result.x = max(result.x, penLine((q.y - zig * reach) * 0.18 * size, 1.0) * inside * step(abs(q.x), 0.36));
    } else if (r.x > 1.0 - scribble * 0.4) {
      float scratch = min(abs(q.y - q.x * 0.12), min(abs(q.y - 0.12 + q.x * 0.05), abs(q.y + 0.14)));
      result.y = max(result.y, penLine(scratch * size, 1.3) * inside * step(abs(q.x), 0.4));
    }
    if (r.z < dent * 0.8) {
      // A dent: a fat crescent on its low side, a thin line on the other, and cracks running out of it.
      float out_ = length(q);
      float low = 0.5 + 0.5 * dot(q / max(out_, 0.001), vec2(0.7, -0.7));
      result.x = max(result.x, penLine((out_ - 0.27) * size, 0.6 + 2.6 * low * low));
      float turn = atan(q.y, q.x) * 0.95493; // six cracks
      float crack = abs(fract(turn + r.x) - 0.5) * out_;
      float far = 0.27 + 0.19 * fract(floor(turn + r.x) * 0.37 + r.y);
      result.x = max(result.x, penLine(crack * size, 0.8) * step(0.27, out_) * step(out_, far));
    }
  }
  return result;
}
`;

/** Changes the paint before it is lit. */
export const WOUND_FRAGMENT_PAINT = `
float bulk = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2));
diffuseColor.rgb = mix(diffuseColor.rgb, vTint.rgb * (0.35 + bulk * 1.3), vTint.a * step(0.02, bulk) * 0.85);
vec2 hurtPlane = inkPlane(vLocal, INK_FACE);
vec2 hurt = vMark.x + vMark.y > 0.01 ? wounds(hurtPlane, vMark.x, vMark.y) : vec2(0.0);
diffuseColor.rgb = mix(diffuseColor.rgb, bareMetal, hurt.y);
diffuseColor.rgb *= 1.0 - 0.62 * vMark.w * edge(0.42, worn);
float goo = 0.0;
if (vMark.z > 0.01) {
  float pool = grain(vLocal * 2.6 + 5.0) * 0.62 + grain(vLocal * 7.0) * 0.38;
  float line = 1.0 - vMark.z * 0.66;
  goo = edge(line, pool);
  vec3 wet = gooColor;
  if (gooParty > 0.5) wet = 0.5 + 0.5 * cos(6.2832 * (dice(floor(hurtPlane * 9.0)).x + vec3(0.0, 0.33, 0.67)));
  wet = mix(wet, vec3(1.0, 0.86, 0.8), edge(0.7, grain(vLocal * 11.0)) * edge(line + 0.07, pool) * 0.85);
  diffuseColor.rgb = mix(diffuseColor.rgb, wet, goo);
  hurt.x = max(hurt.x * (1.0 - goo), goo * (1.0 - edge(line + 0.035, pool)));
}
`;

/** Lays the ink over the finished colour. */
export const WOUND_FRAGMENT_INK = `
outgoingLight = mix(outgoingLight, inkPen, hurt.x * 0.92);
`;
