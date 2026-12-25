// Ink patterns over signature paint. They are measured on each part, so they travel with it from one form to the other.
export const COAT_TOP = `
uniform int inkMode;
uniform float filth;

float inkDots(vec2 p, float size, float radius) {
  vec2 q = fract(vec2(p.x + p.y, p.x - p.y) / size) - 0.5;
  return 1.0 - edge(radius, length(q));
}

/** How much ink lies here, for the pattern in use. None of them hides more than a third of the paint. */
float inkPattern(vec2 p) {
  float ink = 0.0;
  if (inkMode == 1) {
    float a = abs(fract((p.x + p.y) * 5.0) - 0.5);
    float b = abs(fract((p.x - p.y) * 5.0) - 0.5) + 0.5 * step(grain(vec3(p * 1.6, 3.0)), 0.52);
    ink = max(1.0 - edge(0.07, a), 1.0 - edge(0.07, b));
  }
  else if (inkMode == 2) ink = inkDots(p, 0.13, 0.1 + 0.26 * grain(vec3(p * 1.9, 1.0)));
  else if (inkMode == 3) {
    float wave = p.y * 4.2 + grain(vec3(p * 2.3, 9.0)) * 2.4;
    float stripe = abs(fract(wave) - 0.5) * 2.0;
    ink = 1.0 - edge(0.34 * smoothstep(0.02, 0.3, abs(fract(p.x * 0.9 + floor(wave) * 0.5) - 0.5)), stripe);
  }
  else if (inkMode == 4) {
    float band = 1.0 - edge(0.16, abs(fract(p.y * 1.15 + 0.5) - 0.5));
    vec2 cell = floor(p / 0.12);
    ink = band * mod(cell.x + cell.y, 2.0);
  }
  else if (inkMode == 5) {
    vec2 q = p / 0.2;
    float line = floor(q.y);
    vec2 cell = vec2(fract(q.x + 0.5 * mod(line, 2.0)) - 0.5, fract(q.y));
    ink = (1.0 - edge(0.055, abs(length(cell) - 0.52))) * step(0.0, cell.y);
  }
  else if (inkMode == 6) ink = edge(0.63, grain(vec3(p * 2.6, 5.0)) * 0.7 + grain(vec3(p * 9.0, 2.0)) * 0.3);
  else if (inkMode == 7) {
    float zig = abs(fract(p.y * 2.2) * 2.0 - 1.0) * 0.2 + step(0.5, fract(p.y * 1.1)) * 0.06;
    ink = 1.0 - edge(0.075, abs(fract(p.x * 1.3 + zig) - 0.5));
  }
  return ink;
}
`;

export const COAT_PAINT = `
if (inkMode > 0 && vPaint > 0.5) {
  float laid = inkPattern(inkPlane(vLocal, INK_FACE)) * (1.0 - chipped);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.16 + vec3(0.008, 0.006, 0.012), laid * (1.0 - art.a));
}
`;
