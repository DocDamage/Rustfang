// Launch pads, boost strips and hoops: the bright, moving parts of the arena.
import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PlaneGeometry,
  RepeatWrapping, RingGeometry, SRGBColorSpace, TorusGeometry,
} from 'three';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { damp } from '../../core/maths.js';
import { inked } from '../ink/shared.js';

const lit = new Color();
const base = new Color();

function chevrons() {
  const el = document.createElement('canvas');
  el.width = 128;
  el.height = 64;
  const c = el.getContext('2d');
  c.fillStyle = '#2c4a4a';
  c.fillRect(0, 0, 128, 64);
  c.fillStyle = '#ffffff';
  c.beginPath();
  for (const [x, y] of [[8, 60], [64, 26], [120, 60], [120, 38], [64, 4], [8, 38]]) c.lineTo(x, y);
  c.fill();
  const map = new CanvasTexture(el);
  map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

const glow = (hex) => new MeshBasicMaterial({ color: hex });

const MAKE = {
  pad(z, group) {
    const plate = new Mesh(new CylinderGeometry(z.hx, z.hx + 0.35, 0.3, 28),
    inked(new MeshLambertMaterial({ color: HUE.dark })));
    plate.position.y = 0.15;
    plate.receiveShadow = true;
    const spring = new Group();
    for (const [inner, outer, hex] of [[0, 0.26, HUE.padRing], [0.42, 0.66, HUE.pad], [0.82, 0.94, HUE.padRing]]) {
      const ring = new Mesh(new RingGeometry(z.hx * inner, z.hx * outer, 28), glow(hex));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.33;
      spring.add(ring);
    }
    // A pointer shows which way it throws.
    const nose = new Mesh(new CylinderGeometry(0, z.hx * 0.22, z.hx * 0.45, 3), glow(HUE.padRing));
    nose.rotation.set(Math.PI / 2, 0, 0);
    nose.scale.y = 1;
    nose.position.set(0, 0.36, z.hx * 1.25);
    group.add(plate, spring, nose);
    return (item, now, dt, since) => {
      const kick = Math.max(0, 1 - since / 0.4);
      spring.position.y = kick * 1.5;
      const pulse = 1 + Math.sin(now * 5) * 0.03 + kick * 0.2;
      spring.scale.set(pulse, 1, pulse);
    };
  },
  strip(z, group, shared) {
    const map = shared.chevrons.clone();
    map.repeat.set(1, Math.max(1, Math.round(z.hz * 0.8)));
    const plate = new Mesh(new PlaneGeometry(z.hx * 2, z.hz * 2), new MeshBasicMaterial({ map, color: HUE.strip,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    plate.rotation.set(-Math.PI / 2, 0, Math.PI);
    plate.position.y = 0.04;
    group.add(plate);
    for (const side of [-1, 1]) {
      const rail = new Mesh(new BoxGeometry(0.25, 0.16, z.hz * 2), inked(new MeshLambertMaterial({ color: HUE.dark })));
      rail.position.set(side * (z.hx + 0.1), 0.08, 0);
      group.add(rail);
    }
    return (item, now, dt, since) => {
      map.offset.y -= dt * (since < 0.7 ? 7 : 2.2);
      plate.material.color.copy(base.setHex(HUE.strip)).lerp(lit.setHex(0xffffff), Math.max(0, 1 - since * 2) * 0.7);
    };
  },
  hoop(z, group) {
    const high = z.middle - z.y;
    const ring = new Mesh(new TorusGeometry(z.hx, 0.42, 8, 40), glow(HUE.hoop));
    ring.position.y = high;
    const inner = new Mesh(new TorusGeometry(z.hx - 0.5, 0.1, 6, 40), glow(HUE.padRing));
    inner.position.y = high;
    ring.castShadow = true;
    group.add(ring, inner);
    if (high > z.hx) {
      const long = high - z.hx;
      const pole = new Mesh(new CylinderGeometry(0.28, 0.45, long, 8),
        inked(new MeshLambertMaterial({ color: HUE.steel })));
      pole.position.y = long / 2;
      pole.castShadow = true;
      group.add(pole);
    }
    let size = 1;
    return (item, now, dt, since) => {
      const passed = Math.max(0, 1 - since / 0.7);
      size += (1 + passed * 0.35 - size) * damp(18, dt);
      ring.scale.setScalar(size);
      inner.scale.setScalar(1 - passed * 0.5);
      inner.rotation.z = now * 2;
      ring.material.color.copy(base.setHex(HUE.hoop)).lerp(lit.setHex(HUE.hoopLit), passed);
    };
  },
};

const REST = { pad: 0.4, strip: 0.6, hoop: 1.2 };

export function createZoneView() {
  const root = new Group();
  const shared = { chevrons: chevrons() };
  let items = [];

  function clear() {
    root.traverse((node) => {
      node.geometry?.dispose();
      node.material?.map?.dispose();
      node.material?.dispose();
    });
    root.clear();
  }

  return {
    root,
    show(zones) {
      clear();
      items = zones.map((zone) => {
        const group = new Group();
        group.position.set(zone.x, zone.y, zone.z);
        group.rotation.y = zone.yaw;
        root.add(group);
        return { zone, move: MAKE[zone.kind](zone, group, shared) };
      });
    },
    update(dt, now) {
      // `readyAt` is set a fixed rest after each use, which tells how long ago that was.
      for (const { zone, move } of items) move(zone, now, dt, Math.max(0, now - zone.readyAt + REST[zone.kind]));
    },
  };
}
