// Bullet tracers and lightning: thin bright pieces that last a few hundredths of a second.
import {
  BoxGeometry, Color, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import { createRng } from '../../core/rng.js';

const MOST = 120;
const TRACER = { life: 0.07, long: 9 };
const ROUNDS = { twin: [0.075, 0xffe9a0], nailgun: [0.045, 0xdfe6f2], shotgun: [0.06, 0xffc27a], flamer: null };
const BOLT = { life: 0.24, pieces: 9, hue: 0xe2f6ff, jag: 1.3 };
const FORWARD = new Vector3(0, 0, 1);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const way = new Vector3();
const quat = new Quaternion();
const color = new Color();

export function createStreaks(root, events,driverShots) {
  const rng = createRng(77);
  const geometry=new BoxGeometry(1,1,1),material=new MeshBasicMaterial({fog:false});
  const edges=new InstancedBufferAttribute(new Float32Array(MOST),1);
  geometry.setAttribute('driverStreak',edges);
  material.onBeforeCompile=shader=>{
    const io='varying vec2 tracerTaper;\n';
    shader.vertexShader='attribute float driverStreak;\n'+io+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ntracerTaper=vec2(driverStreak,position.z+.5);'+
      '\ntransformed.xy*=mix(1.,mix(.96,.05,tracerTaper.y),driverStreak);');
    shader.fragmentShader=io+shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight*=mix(1.,.22+.78*(1.-smoothstep(.08,.93,tracerTaper.y)),tracerTaper.x);\n'+
      '#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=> 'tracer-taper';
  const mesh=new InstancedMesh(geometry,material,MOST);
  mesh.frustumCulled=false;
  root.add(mesh);
  const items = Array.from({ length: MOST }, () => ({ life: 0, span: 1, a: new Vector3(), b: new Vector3(), wide: 0,
    runs: false }));
  items.forEach((_, i) => {
    mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
    mesh.setColorAt(i, color.setHex(0xffffff));
  });
  let next = 0;

  function streak(a, b, life, wide, hue, runs, driver=false) {
    const i = next;
    next = (next + 1) % MOST;
    const item = items[i];
    item.a.copy(a);
    item.b.copy(b);
    Object.assign(item, { life, span: life, wide, runs,visualShot:null,fresh:false });
    if(edges.array[i]!==+driver){
      edges.array[i]=+driver;edges.needsUpdate=true;
    }
    mesh.setColorAt(i, color.setHex(hue));
    mesh.instanceColor.needsUpdate = true;
    return item;
  }

  const from = new Vector3();
  const to = new Vector3();
  const last = new Vector3();
  const point = new Vector3();

  events.on('bullet', (s) => {
    const round = ROUNDS[s.gun];
    if(!round)return;
    const secondary=s.driverGun&&s.gun==='shotgun'&&!s.first;
    const width=round[0]*(secondary?.09:s.driverGun?.16:1);
    const hue=secondary?0xa37247:round[1];
    const item=streak(from.set(s.x0,s.y0,s.z0),to.set(s.x,s.y,s.z),TRACER.life,width,hue,true,!!s.driverGun);
    if(s.driverGun){item.fresh=true;driverShots?.tracer(s,item);}
  });
  events.on('place',()=>{
    items.forEach((item,i)=>{
      if(!edges.array[i])return;
      item.life=0;item.visualShot=null;
      mesh.setMatrixAt(i,matrix.makeScale(0,0,0));
    });
    mesh.instanceMatrix.needsUpdate=true;
  });
  events.on('zap', (e) => {
    from.set(e.x0, e.y0, e.z0);
    to.set(e.x, e.y, e.z);
    for (let strand = 0; strand < 3; strand++) {
      last.copy(from);
      for (let i = 1; i <= BOLT.pieces; i++) {
        point.copy(from).lerp(to, i / BOLT.pieces);
        if (i < BOLT.pieces) {
          const reach = BOLT.jag * (strand ? 1.5 : 1);
          point.x += rng.range(-reach, reach);
          point.y += rng.range(-reach, reach);
          point.z += rng.range(-reach, reach);
        }
        streak(last, point, BOLT.life * rng.range(0.6, 1), strand ? 0.09 : 0.24, BOLT.hue, false);
        last.copy(point);
      }
    }
  });

  return {
    update(dt) {
      mesh.count = 0;
      items.forEach((item, i) => {
        if (item.life <= 0) return;
        item.life -= dt;
        if (item.life <= 0) {
          mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
          return;
        }
        mesh.count = i + 1;
        const k=item.fresh?1:item.life/item.span;
        item.fresh=false;
        way.subVectors(item.b, item.a);
        const whole = way.length() || 0.01;
        way.divideScalar(whole);
        quat.setFromUnitVectors(FORWARD, way);
        // Tracers run along the shot; lightning stays put and thins out.
        const span=edges.array[i]===1?4.4:TRACER.long;
        const long = item.runs ? Math.min(span, whole) : whole;
        const at = item.runs ? (whole - long) * (1 - k) + long / 2 : whole / 2;
        pos.copy(item.a).addScaledVector(way, at);
        const wide = item.wide * (item.runs ? 1 : k);
        mesh.setMatrixAt(i, matrix.compose(pos, quat, size.set(wide, wide, long)));
      });
      if (mesh.count) mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
