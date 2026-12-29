// Draws the lines and prints the page: outlines from what each pixel belongs to, haze on far lines, paper, burning
// outlines, and the flat black, white and red of an impact.
import { PANELS } from '../../config/comic.js';
import { INK, MARK } from '../../config/ink.js';

const n = (v) => Number(v).toFixed(4);

export const PAGE_VERTEX = `
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const PAGE_FRAGMENT = `
precision highp float;
in vec2 vUv;
layout(location = 0) out vec4 page;
uniform sampler2D tColor;
uniform sampler2D tInk;
uniform sampler2D tDepth;
uniform vec3 sunScreen;
uniform sampler2D tNoise;
uniform vec2 uSize; // pixels
uniform vec2 uUsed; // share of the picture that was drawn into
uniform float uPenSize; // pixels per pixel of a 1080 line screen
uniform float uBoil;
uniform float uOutline;
uniform float uCompact;
uniform float uBlur;
uniform float uTime;
uniform float uTan; // height of the view one metre away, divided by its pixels
uniform vec2 uClip; // near, far
uniform vec2 uHaze; // near, far
uniform vec3 uHazeColor;
uniform vec3 uPen;
uniform vec3 uKeyline;
uniform vec3 uMarks[${MARK.most}]; // each machine's own colour
uniform float uBurn[${MARK.most}]; // 0 is fine, 1 has just caught fire, 2 is about to go
uniform float uAnyBurn;
uniform vec4 uImpact; // strength, kind, and the middle of the page's rays
uniform float uPanel; // 1 while only a panel of the page is drawn, 2 while the page behind the panels is
uniform vec3 uEdges[4]; // its sides, facing inward, in lines of a 1080 line screen

float closeness(float depth) { // 1 / distance, which is even across flat surfaces
  return ((uClip.y + uClip.x) - (depth * 2.0 - 1.0) * (uClip.y - uClip.x)) / (2.0 * uClip.x * uClip.y);
}
int machineOf(float mark) {
  float id = floor(mark * 255.0 + 0.5);
  if (id < ${n(MARK.machine - 1)}) return -1;
  return int(floor((id - ${n(MARK.machine)}) / ${n(MARK.step)} + 0.5));
}
float inkAt(vec2 p) { return textureLod(tInk, clamp(p, vec2(0.0), uUsed), 0.0).r; }

/** Flames licking up off anything that is burning. Returns how deep into one this pixel is. */
float flames(vec2 p, vec2 px, out int whose) {
  whose = -1;
  float best = 0.0;
  vec2 at = p * uSize / uPenSize;
  float lick = texture(tNoise, vec2(at.x * 0.0032, at.y * 0.0016 - uTime * 0.9)).r;
  float sway = (texture(tNoise, vec2(at.x * 0.002, at.y * 0.003 - uTime * 0.5)).g - 0.5) * 26.0;
  for (int i = 1; i <= 6; i++) {
    float up = float(i) / 6.0;
    int who = machineOf(inkAt(p - vec2(sway * up, up * 74.0 * lick * lick * 1.7) * px));
    if (who < 0 || who >= ${MARK.most} || uBurn[who] <= 0.0) continue;
    whose = who;
    best = max(best, 1.0 - up * 0.9);
  }
  return best;
}

/** How far inside the panel this pixel is, along edges ruled by a shaky hand. */
float inPanel() {
  vec2 at = gl_FragCoord.xy / uPenSize;
  float least = 10000.0;
  for (int i = 0; i < 4; i++) least = min(least, dot(at, uEdges[i].xy) - uEdges[i].z);
  return least + (texture(tNoise, at * 0.006).r - 0.5) * 3.0;
}

void main() {
  float inside = 10000.0;
  if (uPanel > 0.5 && uPanel < 1.5) {
    inside = inPanel();
    if (inside < 0.0) discard;
    if (inside < ${n(PANELS.gutter + PANELS.line)}) {
      page = vec4(inside < ${n(PANELS.gutter)} ? uKeyline : uPen, 1.0);
      return;
    }
  }
  vec2 px = uPenSize / uSize;
  vec2 at = vUv * uUsed;
  // Four immediate neighbours keep the ink silhouette. Keep the full pass for
  // impacts, burning machines, boost streaks and comic panels.
  if(uCompact>.5 && uPanel==0. && uAnyBurn==0. && uImpact.x==0. && uBlur==0.){
    vec2 sx=vec2(1./uSize.x,0.), sy=vec2(0.,1./uSize.y);
    vec4 mark=texture(tInk,at);
    vec4 adjacent=vec4(inkAt(at+sx),inkAt(at-sx),inkAt(at+sy),inkAt(at-sy));
    vec4 change=abs(adjacent-mark.r);
    float edge=max(max(change.x,change.y),max(change.z,change.w));
    float z=texture(tDepth,at).r;
    float crease=abs(texture(tDepth,at+sx).r+texture(tDepth,at-sx).r-2.*z)
      +abs(texture(tDepth,at+sy).r+texture(tDepth,at-sy).r-2.*z);
    if(abs(mark.r*255.-${n(MARK.people)})<.5)crease=0.;
    float line=max(.85*step(.012,edge),.58*mark.b*smoothstep(.001,.006,crease));
    vec3 paint=texture(tColor,at).rgb;
    page=vec4(mix(paint,uPen,min(1.,line*uOutline)),1.);
    return;
  }
  vec2 screen = at * uSize / uPenSize;
  vec4 wander = texture(tNoise, screen * 0.0042 + uBoil * vec2(0.37, 0.61));
  vec2 p = at + (wander.rg - 0.5) * ${n(INK.wobble)} * px;
  p = (floor(p * uSize) + 0.5) / uSize; // depths only line up when they are read from the middle of pixels
  vec4 color = texture(tColor, at);
  if (uBlur > 0.5) {
    vec2 speed = (at - 0.5 * uUsed) * 0.012;
    color.rgb = color.rgb * 0.5 + texture(tColor, at - speed).rgb * 0.3
      + texture(tColor, at - speed * 2.0).rgb * 0.2;
  }
  vec4 me = textureLod(tInk, p, 0.0);
  float mine = closeness(textureLod(tDepth, p, 0.0).r);
  float far = 1.0 / mine;
  int who = machineOf(me.r);

  // One ring of eight looks around this pixel: is anything else there, and does the surface fold or jump?
  float pen = (0.72 + wander.a * 0.62) * uOutline;
  float reach = ${n(INK.outline)} * pen;
  float heavy = reach * ${n(INK.machineLine)};
  float other = 0.0;
  float parts = 0.0;
  float folds = 0.0;
  float jumps = 0.0;
  float strength = me.b;
  float farthest = far;
  float plain = who >= 0 ? ${n(INK.machineCrease)} : 1.0;
  for (int i = 0; i < 4; i++) {
    vec2 way = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(0.707) : i == 2 ? vec2(0.0, 1.0) : vec2(-0.707, 0.707);
    vec2 wide = floor(way * max(reach * uPenSize, 1.0) + 0.5) / uSize;
    vec2 fine = floor(way * max(${n(INK.detail)} * pen * uPenSize, 1.0) + 0.5) / uSize;
    vec4 a = textureLod(tInk, p + wide, 0.0);
    vec4 b = textureLod(tInk, p - wide, 0.0);
    float da = closeness(textureLod(tDepth, p + wide, 0.0).r);
    float db = closeness(textureLod(tDepth, p - wide, 0.0).r);
    float ca = closeness(textureLod(tDepth, p + fine, 0.0).r);
    float cb = closeness(textureLod(tDepth, p - fine, 0.0).r);
    float ra = inkAt(p + way * heavy * px);
    float rb = inkAt(p - way * heavy * px);
    // Thick around machines, but only close by: far away it would swallow them.
    bool scenery = max(me.r, max(ra, rb)) < ${n((MARK.machine - 1) / 255)};
    float near = 1000.0;
    if (!scenery) near = min(far, 1.0 / max(closeness(textureLod(tDepth, p + way * heavy * px, 0.0).r),
      closeness(textureLod(tDepth, p - way * heavy * px, 0.0).r)));
    if (near > ${n(INK.machineFar)}) {
      ra = a.r;
      rb = b.r;
    }
    if (who < 0 || far < ${n(INK.machineFar)}) other += step(0.012, abs(ra - me.r)) + step(0.012, abs(rb - me.r));
    parts += step(0.02, abs(a.g - me.g)) + step(0.02, abs(b.g - me.g));
    float jump = abs(da + db - 2.0 * mine) / (min(mine, min(da, db)) * uTan * length(wide * uSize));
    float fold = abs(ca + cb - 2.0 * mine) / (mine * uTan * length(fine * uSize));
    jumps += smoothstep(${n(INK.gap)}, ${n(INK.gap * 2)}, jump);
    folds += smoothstep(${n(INK.crease)}, ${n(INK.crease * 2)}, fold * plain);
    strength = max(strength, max(a.b, b.b));
    farthest = min(farthest, 1.0 / max(da, db));
  }
  // People have their own lines drawn on them. Creases of the model would only cut across those.
  bool person = abs(me.r * 255.0 - ${n(MARK.people)}) < 0.5;
  if (person) folds = parts = 0.0;
  float hazy = smoothstep(uHaze.x, uHaze.y, farthest);
  float detail = who >= 0 ? 1.0 - smoothstep(${n(INK.machineNear)}, ${n(INK.machineFar)}, far)
    : 1.0 - smoothstep(${n(INK.detailNear)}, ${n(INK.detailFar)}, far);
  float line = smoothstep(0.6, 2.2, other);
  line = max(line, smoothstep(0.2, 1.4, jumps) * mix(who >= 0 ? 0.12 : 0.55, 1.0, detail));
  float inner = who >= 0 ? ${n(INK.machineDetail)} : 1.0;
  line = max(line, smoothstep(0.3, 1.6, folds) * detail * inner);
  line = max(line, smoothstep(0.8, 2.6, parts) * detail * 0.9 * inner);
  line *= strength * (1.0 - hazy * 0.72);
  if (person) line *= mix(1.0, 0.45, smoothstep(16.0, 55.0, far)); // or it swallows them down the street

  // A rim in its own colour around any machine that is far away.
  vec3 rim = vec3(0.0);
  float halo = 0.0;
  if (who < 0) {
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7854;
      vec2 at = p + vec2(cos(a), sin(a)) * ${n(INK.outline * INK.machineLine + INK.halo)} * px;
      int near = machineOf(inkAt(at));
      if (near < 0 || near >= ${MARK.most}) continue;
      float z = 1.0 / closeness(textureLod(tDepth, at, 0.0).r);
      if (z > far) continue;
      float away = smoothstep(${n(INK.haloNear)}, ${n(INK.haloFar)}, z);
      halo = max(halo, mix(${n(INK.keyStrength)}, 1.0, away));
      rim = mix(uKeyline, uMarks[near], away);
    }
  }
  color.rgb = mix(color.rgb, rim, halo);
  color.rgb = mix(color.rgb, mix(uPen, uHazeColor * 0.4, hazy * (who < 0 ? 1.0 : 0.0)), line);

  if (uAnyBurn > 0.0) {
    int whose;
    float fire = flames(p, px, whose);
    if (who >= 0 && who < ${MARK.most} && uBurn[who] > 0.0) {
      // Ink closes in from the outline as its time runs out.
      float close = 2.0 + 17.0 * max(0.0, uBurn[who] - 0.55) * (0.6 + wander.a);
      float eaten = 0.0;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7854;
        if (machineOf(inkAt(p + vec2(cos(a), sin(a)) * close * px)) != who) eaten = 1.0;
      }
      color.rgb = mix(color.rgb, uPen, eaten);
    } else if (fire > 0.0) {
      color.rgb = fire > 0.72 ? vec3(1.0, 0.93, 0.62) : fire > 0.4 ? vec3(1.0, 0.62, 0.13) : vec3(0.86, 0.2, 0.05);
      if (fire < 0.2) color.rgb = uPen;
    }
  }

  // March toward the projected sun. Roofs and machines occlude the shafts.
  if(sunScreen.z>.01 && uImpact.x==0.){
    vec2 travel=sunScreen.xy-vUv;
    float rays=0.;
    for(int i=0;i<14;i++){
      vec2 sampleAt=vUv+travel*((float(i)+wander.r)*.064);
      if(any(lessThan(sampleAt,vec2(0)))||any(greaterThan(sampleAt,vec2(1))))break;
      float z=textureLod(tDepth,sampleAt*uUsed,0.).r;
      rays+=smoothstep(.9996,1.,z)*(1.-float(i)*.047);
    }
    color.rgb+=vec3(1.,.78,.44)*(.025*rays*sunScreen.z*exp(-3.*length(travel)));
  }
  if (uImpact.x > 0.0) {
    // Two flat tones and one colour, as if the panel had been cut out of paper.
    float value = dot(texture(tColor, at).rgb, vec3(0.3, 0.59, 0.11));
    vec2 from = (vUv - uImpact.zw) * vec2(uSize.x / uSize.y, 1.0);
    float ray = texture(tNoise, vec2(atan(from.y, from.x) * 1.9, 0.37)).a;
    float burst = step(0.18 + ray * 0.75, length(from)) * step(0.52, ray);
    float tone = step(0.3, value);
    float solid = who >= 0 ? 1.0 : 0.0;
    vec3 white = vec3(0.98, 0.95, 0.88);
    vec3 red = vec3(0.83, 0.05, 0.07);
    vec3 card;
    if (uImpact.y < 0.5) card = solid > 0.5 ? mix(uPen, red, step(0.42, value)) : mix(white, uPen, burst);
    else if (uImpact.y < 1.5) card = solid > 0.5 ? mix(white, uPen, tone) : mix(uPen, white, burst);
    else card = solid > 0.5 ? mix(uPen, white, step(0.42, value)) : mix(red, uPen, burst);
    if (solid < 0.5 && line > 0.5) card = uImpact.y > 0.5 && uImpact.y < 1.5 ? white : uPen;
    color.rgb = mix(color.rgb, card, uImpact.x);
  }

  if (uPanel > 1.5) { // the page the panels are laid on: two dull tones, so they stand out
    float value = dot(color.rgb, vec3(0.3, 0.59, 0.11));
    color.rgb = mix(uPen, vec3(0.42, 0.36, 0.47), step(0.32, value) * 0.7 + step(0.6, value) * 0.3);
  }
  float fibre = texture(tNoise, screen / 256.0).b * 0.65 + texture(tNoise, screen / 610.0 + 0.3).b * 0.35;
  color.rgb *= 1.0 - (fibre - 0.42) * ${n(INK.paper * 2)};
  page = vec4(color.rgb, 1.0);
}
`;
