// One painted sheet per venue. Signs face traffic on both sides of the gantry.
import { CanvasTexture, DoubleSide, Mesh, MeshLambertMaterial, SRGBColorSpace } from 'three';
import { createRng } from '../../core/rng.js';
import { station } from '../../config/track.js';
import { inked } from '../ink/shared.js';
import { createMeshBuilder } from './mesh-builder.js';

const CREAM = '#fff0be';
const BLACK = '#2b202d';
const GOLD = '#ffb02c';
const RED = '#ba291c';
const TEAL = '#0d5763';

function crowd(c, rng) {
  c.fillStyle = BLACK;
  c.fillRect(0, 0, 1024, 256);
  for (let row = 0; row < 6; row++) {
    for (let i = 0; i < 43; i++) {
      const x = i * 24 + rng.range(-4, 4);
      const y = 9 + row * 43 + rng.range(-5, 6);
      c.fillStyle = rng.pick(['#a47149', '#cb9e7c', '#ffe2a2', '#dd8a52']);
      c.fillRect(x + 3, y, 14, 17);
      c.fillStyle = BLACK;
      c.fillRect(x + 2, y, 15, 5);
      c.fillRect(x + 6, y + 8, 11, 2);
      c.fillStyle = rng.pick(['#651929', '#4b5669', '#883846', '#277a83', '#b89b67', '#aa5533', '#f2c08d']);
      c.fillRect(x, y + 17, 20, 23);
      if (rng.next() < 0.35) c.fillRect(x + 16, y - 4, 5, 29);
    }
  }
}

function racingBanner(c,rng,label,i){
  const bg=c.createLinearGradient(0,0,0,256);
  bg.addColorStop(0,i===1?'#874533':'#293238');
  bg.addColorStop(.67,i===1?'#642617':'#111518');
  bg.addColorStop(1,'#333432');
  c.fillStyle=bg;
  c.fillRect(0,0,1024,256);
  c.fillStyle='#c25828';
  c.fillRect(0,234,1024,8);
  c.fillRect(0,14,1024,4);
  c.save();
  c.transform(1,0,-.16,1,20,0);
  for(let j=0;j<4;j++){
    c.fillStyle=j%2?'#c2602d':'#bead89';
    c.fillRect(48+j*19,65,11,128);
  }
  c.fillStyle='#ede9de';
  c.textBaseline='middle';
  c.font='bold 152px "Arial Black", sans-serif';
  c.fillText(label,143,142,830);
  c.restore();
  c.fillStyle='#b6aca1';
  c.font='bold 19px Arial, sans-serif';
  c.fillText(['R U S T F A N G    /    M O T O R    S P E E D W A Y','R U S T F A N G','S E R V I C E'][i],167,47);
  for(let j=0;j<15;j++){
    const x=j*72+8;
    for(const y of [8,248]){
      c.beginPath();c.arc(x,y,3,0,7);c.fill();
    }
    c.fillStyle='#00000026';c.fillRect(x,0,2,256);
    c.fillStyle='#d2c7af';
  }
  for(let j=0;j<1380;j++){
    c.fillStyle=j%2?'#1b14104a':'#a492753e';
    c.fillRect(rng.range(0,1024),rng.range(0,256),rng.range(1,6),rng.range(.2,2));
  }
}

function artwork(rome) {
  const el = document.createElement('canvas');
  el.width = el.height = 1024;
  const c = el.getContext('2d');
  const rng = createRng(86);
  if(rome)crowd(c,rng);
  const words = rome ? ['BLOOD AND GLORY', 'VICTORIA', 'ARENA  •  XII']
    : ['WASTELAND GP', 'FULL THROTTLE', 'PIT LANE'];
  for (const [i, label] of words.entries()) {
    c.save();
    c.translate(0, 256 * (i + 1));
    if(!rome){
      racingBanner(c,rng,label,i);
      c.restore();
      continue;
    }
    c.fillStyle = [BLACK, RED, TEAL][i];
    c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = i === 0 ? GOLD : CREAM;
    c.lineWidth = 9;
    c.strokeRect(12, 12, 1000, 232);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 145px Georgia, serif';
    c.fillStyle = CREAM;
    c.fillText(label, 512, 142, 795);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(512 + 444 * s, 128);
      c.rotate(Math.PI / 4);
      c.fillStyle = GOLD;
      c.fillRect(-25, -25, 50, 50);
      c.restore();
    }
    for (let j = 0; j < 800; j++) {
      c.fillStyle = '#3a1a2142';
      c.fillRect(rng.range(0, 1024), rng.range(0, 256), rng.range(1, 5), rng.range(0.5, 3));
    }
    c.restore();
  }
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createBoards(rome) {
  const q = createMeshBuilder();
  const sign = (x, y, z, w, h, yaw, row, lean = 0) => {
    const a = Math.cos(yaw);
    const b = Math.sin(yaw);
    const corner = (s, k) => [x + s * w / 2 * a - b * k * lean, y + k * h / 2, z - b * s * w / 2 - a * k * lean];
    const uv = [0, 0.752 - row / 4, 1, 0.998 - row / 4];
    q.quad([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], 0xffffff, { uv });
  };
  if (rome) {
    for (let i = 1; i < 32; i++) {
      if (i % 8 === 0 || i === 1 || i === 31) continue;
      const a = i * Math.PI / 16;
      for (const j of [0, 1]) {
        const r = 103.5 + j * 8;
        sign(Math.sin(a) * r, 7.85 + j * 5, Math.cos(a) * (r - 11), 16.8, 4.6, a + Math.PI, 0, 1.3);
      }
    }
    sign(0, 36.5, 100, 26, 5.5, Math.PI, 1);
    for (let i = 1; i <= 3; i++) {
      const a = i * Math.PI / 2;
      sign(Math.sin(a) * 99, 21, Math.cos(a) * 88, 18, 4.3, a + Math.PI, i === 2 ? 3 : 2);
    }
  } else {
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) sign(-63 * s + k * 1.38, 19.7, s * 200, 29.9, 6.6, k * Math.PI / 2, 1);
      const yaw = s > 0 ? Math.PI : 0;
      sign(0, 32.2, 219 * s, 58, 4, yaw, 2);
      sign(s * 63, 8, s * -231.05, 28, 2, Math.PI + yaw, 3);
      for (const i of [22, 30, 46, 54]) {
        const p = station(i + (s > 0 ? 0 : 64), 38);
        sign(p.x, 3.2, p.z, 26, 5.3, p.yaw + Math.PI / 2, i % 3 === 0 ? 1 : 2);
      }
    }
  }
  const material=new MeshLambertMaterial({map:artwork(rome),side:DoubleSide});
  material.onBeforeCompile=s=>{
    s.fragmentShader='uniform float floodPower;\n'+s.fragmentShader.replace('// RF_FINISH',`
      float light=smoothstep(.25,.965,vMapUv.y);
      float paper=texture2D(inkNoise,plane*.127).b;
      base*=.8+.33*paper;
      totalEmissiveRadiance+=base*(.16+light*.39+floodPower*.96);
      rough=.49+.31*paper;
    `);
  };
  material.customProgramCacheKey=()=>'arena-boards';
  inked(material);
  return new Mesh(q.build(), material);
}
