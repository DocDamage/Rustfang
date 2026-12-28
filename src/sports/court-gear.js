// The balls, racquet and paddle of soccer, tennis, pickleball and softball. gear.js joins the parts into a mesh.
import { CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Shape, SphereGeometry, TorusGeometry,
  TubeGeometry, Quaternion, Vector3 } from 'three';
import { BALLS } from './balls.js';

const Y = new Vector3(0, 1, 0), { PI, cos, sin } = Math;

/** A patch lying on a ball round the direction `way`. */
function patch(r, way, wide, sides = 12) {
  return new SphereGeometry(r * 1.006, sides, 3, 0, PI * 2, 0, wide).applyQuaternion(new Quaternion()
    .setFromUnitVectors(Y, way));
}
/** The two-lobed line round a tennis ball or a softball. */
function seam(r, thick) {
  const curve = new CatmullRomCurve3(Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * PI * 2;
    return new Vector3(cos(a) + 0.38 * cos(3 * a), sin(a) - 0.38 * sin(3 * a), 0.98 * sin(2 * a)).setLength(r);
  }), true);
  return new TubeGeometry(curve, 60, thick, 4, true);
}
/** The twelve corners of an icosahedron, which is where a soccer ball has its black panels. */
function corners(detail = 0) {
  const { position } = new IcosahedronGeometry(1, detail).attributes, found = new Map();
  for (let i = 0; i < position.count; i++) {
    const v = new Vector3().fromBufferAttribute(position, i).normalize();
    found.set(v.toArray().map((n) => Math.round(n * 100)).join(), v);
  }
  return [...found.values()];
}

function soccer() {
  const { radius: r } = BALLS.soccer;
  return [[new SphereGeometry(r, 28, 20), 0xf7f3e8], ...corners().map((way) => [patch(r, way, 0.36, 5), 0x1c1822])];
}
const tennis = () => [[new SphereGeometry(BALLS.tennis.radius, 18, 12), 0xd4f03a],
  [seam(BALLS.tennis.radius, 0.0016), 0xf8f8ec]];
const softball = () => [[new SphereGeometry(BALLS.softball.radius, 18, 12), 0xe9f04a],
  [seam(BALLS.softball.radius, 0.003), 0xc4302b]];
function pickleball() {
  const { radius: r } = BALLS.pickleball;
  return [[new SphereGeometry(r, 18, 12), 0xf6ee3c], ...corners(1).map((way) => [patch(r, way, 0.15, 7), 0x6f6a18])];
}

/** The hand is at the origin and the head up Y, with its face along Z. */
function racquet() {
  const wide = 0.122, tall = 0.158, mid = 0.47, frame = 0xd6452f, dark = 0x241f2b, string = 0xf4efdf;
  const parts = [[new TorusGeometry(wide, 0.0095, 8, 40).scale(1, tall / wide, 1).translate(0, mid, 0), frame],
    [new CylinderGeometry(0.0165, 0.018, 0.23, 8).translate(0, 0.045, 0), dark],
    [new CylinderGeometry(0.021, 0.021, 0.016, 8).translate(0, -0.074, 0), dark]];
  for (const q of [-1, 1]) {
    parts.push([new CylinderGeometry(0.0085, 0.011, 0.19, 7).rotateZ(-q * 0.33).translate(q * 0.037, 0.243, 0), frame]);
  }
  for (let i = -5; i <= 5; i++) {
    const u = i / 6, reach = Math.sqrt(1 - u * u);
    parts.push([new CylinderGeometry(0.0011, 0.0011, 2 * tall * reach, 3).translate(u * wide, mid, 0), string]);
    parts.push([new CylinderGeometry(0.0011, 0.0011, 2 * wide * reach, 3).rotateZ(PI / 2)
      .translate(0, mid + u * tall, 0), string]);
  }
  return parts;
}

function paddle() {
  const x = 0.1, low = 0.115, high = 0.375, r = 0.035, face = new Shape();
  face.moveTo(-0.018, low - 0.045);
  face.lineTo(0.018, low - 0.045);
  face.quadraticCurveTo(x, low - 0.02, x, low + r);
  face.lineTo(x, high - r);
  face.quadraticCurveTo(x, high, x - r, high);
  face.lineTo(r - x, high);
  face.quadraticCurveTo(-x, high, -x, high - r);
  face.lineTo(-x, low + r);
  face.quadraticCurveTo(-x, low - 0.02, -0.018, low - 0.045);
  const slab = (deep, size) => new ExtrudeGeometry(face, { depth: deep, bevelEnabled: false, curveSegments: 6 })
    .translate(0, -0.24, -deep / 2).scale(size, size, 1).translate(0, 0.24, 0);
  return [[slab(0.013, 1), 0x1f2a44], [slab(0.0145, 0.88), 0x2f9bd6],
    [new CylinderGeometry(0.0155, 0.0165, 0.15, 8).translate(0, 0.012, 0), 0x241f2b],
    [new CylinderGeometry(0.02, 0.02, 0.012, 8).translate(0, -0.066, 0), 0xe9e4d6]];
}

export const COURT_GEAR = { soccer, tennis, softball, pickleball, racquet, paddle };
