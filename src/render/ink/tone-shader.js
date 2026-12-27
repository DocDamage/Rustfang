// Light the way an inker sees it: lit, half lit, shade, and solid black, with strokes where one turns into the next.
// The strokes lie on the surfaces themselves, so they turn and travel with whatever they are drawn on.
import { Color } from 'three';
import { INK } from '../../config/ink.js';

const vec = (hex) => `vec3(${new Color(hex).toArray().map((v) => v.toFixed(4)).join()})`;
const n = (v) => Number(v).toFixed(4);

export const TONE_TOP = `
uniform sampler2D inkNoise;
uniform vec3 inkPen;
uniform float inkCompact;
uniform vec3 inkSun;
uniform vec3 inkShadeTint;
uniform vec3 inkRoom;
uniform vec3 inkRoomShade;
uniform vec4 inkRoomLow[4];
uniform vec4 inkRoomHigh[4];
uniform float inkStroke;
uniform float inkLift; // how much lighter the dark sides are drawn, so that machines stay readable

const vec3 inkLiftTint = ${vec(INK.liftShade)};

/** The two directions along a surface, in metres. */
vec2 inkPlane(vec3 p, vec3 face) {
  vec3 a = abs(face);
  if (a.y >= a.x && a.y >= a.z) return p.xz;
  return a.x > a.z ? p.zy : p.xy;
}

/** Slanted pen strokes; \`weight\` is half their width in pixels. Spacing on screen stays about the same. */
float inkStrokes(vec2 p, float weight, float lean) {
  float c = cos(lean);
  float s = sin(lean);
  float across = p.y * c - p.x * s;
  float along = p.x * c + p.y * s;
  float metres = max(length(vec2(dFdx(across), dFdy(across))), 0.00002);
  float want = log2(metres * inkStroke * 100.0);
  float octave = floor(want);
  float between = want - octave;
  float gap = 0.01 * exp2(octave);
  float v = across / gap + sin(along / gap * 0.13) * 0.3 + sin(along / gap * 0.047 + 2.0) * 0.5;
  float line = floor(v + 0.5);
  float odd = mod(abs(line), 2.0);
  float hand = fract(sin(line * 12.9898) * 43758.5453);
  float run = fract(along / gap * (0.022 + 0.016 * hand) + hand * 9.0);
  float press = smoothstep(0.0, 0.16, run) * smoothstep(1.0, 0.5, run) * (0.75 + 0.5 * hand);
  float wide = weight * press * (odd > 0.5 ? 1.0 - between : 1.0);
  float away = abs(v - line) * gap / metres;
  return (1.0 - smoothstep(wide - 0.55, wide + 0.55, away)) * smoothstep(0.05, 0.4, wide);
}

#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS];

/** x: 1 in the sun; y: metres between this point and whatever is in its light. The edge follows a shaky hand. */
vec2 inkShadow(vec3 wander, float slack) {
  vec3 at = vDirectionalShadowCoord[0].xyz + mat3(directionalShadowMatrix[0]) * wander;
  at.z += directionalLightShadows[0].shadowBias * slack;
  if (at.x < 0.002 || at.x > 0.998 || at.y < 0.002 || at.y > 0.998 || at.z > 1.0) return vec2(1.0, 99.0);
  vec2 size = directionalLightShadows[0].shadowMapSize;
  vec2 spot = at.xy * size - 0.5;
  vec2 cell = floor(spot);
  vec2 f = spot - cell;
  vec4 depth;
  for (int i = 0; i < 4; i++) {
    vec2 corner = vec2(float(i & 1), float(i >> 1));
    depth[i] = unpackRGBAToDepth(texelFetch(directionalShadowMap[0], ivec2(cell + corner), 0));
  }
  vec4 clear = step(vec4(at.z), depth);
  float lit = mix(mix(clear.x, clear.y, f.x), mix(clear.z, clear.w, f.x), f.y);
  float nearest = min(min(depth.x, depth.y), min(depth.z, depth.w));
  return vec2(smoothstep(0.34, 0.66, lit), (at.z - nearest) * 310.0);
}

/**
 * Where a shadow starts it touches the feet of whoever casts it, or people seem to float. The hand only gets shaky
 * further along, and level ground in full sun does without most of the slack that keeps walls from shading themselves.
 */
vec2 inkCast(vec3 wander, float sun, float level) {
  float slack = mix(1.0, 0.33, smoothstep(0.4, 0.48, sun) * smoothstep(0.9, 0.98, level));
  vec2 still = inkShadow(vec3(0.0), slack), middle = inkShadow(wander * 0.5, slack), loose = inkShadow(wander, slack);
  if (still.x == middle.x && middle.x == loose.x) return loose;
  vec3 far = vec3(still.y, middle.y, loose.y) + 99.0 * step(1.0, vec3(still.x, middle.x, loose.x));
  float near = min(far.x, min(far.y, far.z));
  return inkShadow(wander * smoothstep(0.3, 4.0, near), slack);
}
#endif

bool inkIndoors(vec3 p) {
  for (int i = 0; i < 4; i++) {
    vec4 lo=inkRoomLow[i],hi=inkRoomHigh[i];
    if (p.y<=lo.y || p.y>=hi.y) continue;
    vec2 halfSize=(hi.xz-lo.xz)*.5;
    vec2 offset=p.xz-(lo.xz+halfSize);
    if (hi.w!=0. || lo.w!=0.) offset=mat2(hi.w,lo.w,-lo.w,hi.w)*offset;
    if (all(lessThan(abs(offset),halfSize))) return true;
  }
  return false;
}

/** \`normal\` is in view space. Strokes are measured from \`spot\`, on a surface that faces \`face\`. */
vec3 inkShade(vec3 paint, vec3 normal, vec3 spot, vec3 face, out float dark) {
  vec3 place = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
  vec3 facing = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  // On low quality keep the two lighting bands, room lamps and underbody shade.
  if(inkCompact>.5){
    float sun = 0.;
    #if NUM_DIR_LIGHTS > 0
      sun=dot(normal,directionalLights[0].direction);
    #endif
    vec3 shade=mix(inkShadeTint*(.86+.3*facing.y),inkLiftTint,inkLift);
    vec3 light=inkSun*mix(.76,1.,step(.35,sun));
    vec3 tone=mix(shade,light,smoothstep(.01,.09,sun));
    if(inkIndoors(place))tone=mix(inkRoomShade,inkRoom,step(0.,dot(facing,vec3(.34,.86,.38))));
    dark=.42*(1.-inkLift)*step(facing.y,-.46);
    return mix(paint*tone,inkPen,dark);
  }
  vec2 plane = inkPlane(spot, face);
  vec4 rough = texture2D(inkNoise, plane * 0.06);
  float uneven = (rough.a - 0.5) * 0.24;
  bool inside = inkIndoors(place);
  // Lamps overhead: tops are bright, sides fall off, undersides go dark.
  float lamp = dot(facing, normalize(vec3(0.34, 0.86, 0.38))) + uneven;
  float sun = 0.0;
  vec2 blocked = vec2(1.0, 99.0);
  #if NUM_DIR_LIGHTS > 0
  sun = dot(normal, directionalLights[0].direction) + uneven * 0.5;
  #endif
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if (receiveShadow && sun > 0.0 && !inside) {
    vec3 across = normalize(abs(facing.y) > 0.9 ? cross(facing, vec3(1.0, 0.0, 0.0)) : vec3(-facing.z, 0.0, facing.x));
    vec2 shaky = (rough.rg - 0.5) * 0.55;
    blocked = inkCast(across * shaky.x + cross(facing, across) * shaky.y,
      dot(normal, directionalLights[0].direction), facing.y);
  }
  #endif
  float lit = smoothstep(0.03, 0.07, sun) * blocked.x;
  float full = smoothstep(0.34, 0.37, sun);
  // Solid black close behind what casts it, breaking up further away.
  float close = sun > 0.03 ? 1.0 - smoothstep(${n(INK.black)}, ${n(INK.feather)}, blocked.y + uneven * 9.0) : 0.0;
  float black = step(0.98, close);
  black = max(black, smoothstep(-0.42, -0.5, facing.y)) * (1.0 - inkLift * 0.85);
  float turned = smoothstep(-0.5, 0.05, sun) * (1.0 - step(0.05, sun)); // shade just past the edge of the light
  float weight = mix(max(close * 2.6, max(turned * 1.25, 0.42)) * (1.0 - inkLift * 0.5), (1.0 - full) * 0.62, lit);
  float strokes = inkStrokes(plane, (inside ? smoothstep(0.36, -0.25, lamp) : weight) * ${n(INK.nib)}, 0.8);
  vec3 shade = paint * mix(inkShadeTint * (0.86 + 0.3 * facing.y), inkLiftTint, inkLift);
  vec3 light = paint * inkSun * mix(${n(INK.halfSun)}, 1.0, full);
  vec3 room = paint * mix(inkRoomShade, inkRoom, step(0.0, lamp));
  float indoors = max(strokes * 0.85, smoothstep(-0.55, -0.75, facing.y) * 0.4);
  float outdoors = max(black * (1.0 - lit) * ${n(1 - INK.underside)}, strokes * mix(0.92, 0.6, lit));
  dark = inside ? indoors : outdoors;
  vec3 tone = inside ? room : mix(shade, light, lit);
  // A machine far down the street is one bright flat shape.
  float plain = inkLift > 0.0 ? smoothstep(${n(INK.plainNear)}, ${n(INK.plainFar)}, length(vViewPosition)) : 0.0;
  dark *= 1.0 - plain * 0.9;
  tone = mix(tone, max(tone, paint * ${n(INK.plainShade)}) * (1.0 + plain * 0.25), plain);
  return mix(tone, inkPen, dark);
}
`;

/** Takes the place of the library's own lighting in every matte material. */
export const TONE_BODY = `
#ifndef INK_SPOT
  #define INK_SPOT (cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz)
  #define INK_FACE ((vec4(normal, 0.0) * viewMatrix).xyz)
#endif
float inkDark = 0.0;
vec3 outgoingLight = inkShade(diffuseColor.rgb, normal, INK_SPOT, INK_FACE, inkDark) + totalEmissiveRadiance;
`;
