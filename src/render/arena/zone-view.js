// Launch pads, boost strips and hoops: the bright, moving parts of the arena.
import {
  BoxGeometry, Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PlaneGeometry,
  RingGeometry, TorusGeometry,
} from 'three';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { damp } from '../../core/maths.js';
import { inked } from '../ink/shared.js';

const lit = new Color();
const base = new Color();

// Inlaid moving chevrons above a wet tread plate. The rails remain fixed as boost engages.
function accelerator(zone){
  const m=new MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const advance={value:0};
  m.userData.advance=advance;
  m.defines={USE_UV:''};
  m.onBeforeCompile=shader=>{
    shader.uniforms.slide=advance;
    shader.uniforms.lengthM={value:zone.hz*2};
    shader.fragmentShader='uniform float slide,lengthM;\n'+shader.fragmentShader.replace('// RF_FINISH',`
      vec2 p=vUv;
      float across=abs(p.x-.5)*2.;
      float distance=p.y*lengthM;
      float seam=abs(fract(distance*.721)-.5);
      float pulse=fract(distance*.26-.49*across-slide);
      float aa=clamp(fwidth(pulse)*.47,.006,.115);
      float band=1.-smoothstep(.05-aa,.05+aa,abs(pulse-.5));
      float strip=smoothstep(.895,.93,across)*(1.-smoothstep(.948,.973,across));
      float arrows=band*(1.-smoothstep(.77,.83,across));
      float bolted=abs(fract(p.x*7.)-.5);
      float gap=1.-smoothstep(.006,.037,min(seam,bolted));
      float metalGrain=(fleck.b-.5)*.091;
      vec3 light=base;
      base=vec3(.116,.127,.127)+metalGrain;
      base*=1.-.69*gap;
      base*=1.-.44*smoothstep(.84,.87,across);
      metal=.79;
      rough=.45+metalGrain-climate.y*.236;
      coat=climate.y;
      totalEmissiveRadiance+=light*(arrows*1.6+strip*.93)*(.93-.45*gap);
      surfaceReflect=.45;
    `);
  };
  m.customProgramCacheKey=()=>'acceleration-plate';
  return inked(m);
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
  strip(z, group) {
    const plate = new Mesh(new PlaneGeometry(z.hx*2,z.hz*2),accelerator(z));
    plate.receiveShadow=true;
    plate.rotation.set(-Math.PI / 2, 0, Math.PI);
    plate.position.y = 0.04;
    group.add(plate);
    for (const side of [-1, 1]) {
      const rail = new Mesh(new BoxGeometry(0.25, 0.16, z.hz * 2), inked(new MeshLambertMaterial({ color: HUE.dark })));
      rail.position.set(side * (z.hx + 0.1), 0.08, 0);
      group.add(rail);
    }
    return (item, now, dt, since) => {
      const u=plate.material.userData.advance;
      u.value=(u.value+dt*(since<.7?4.1:1.13))%1;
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
        return { zone, move: MAKE[zone.kind](zone, group) };
      });
    },
    update(dt, now) {
      // `readyAt` is set a fixed rest after each use, which tells how long ago that was.
      for (const { zone, move } of items) move(zone, now, dt, Math.max(0, now - zone.readyAt + REST[zone.kind]));
    },
  };
}
