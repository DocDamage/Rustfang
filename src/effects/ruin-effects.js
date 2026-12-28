// Buildings giving way: glass, brick, dust, and the long groan of the tower.
import { EFFECTS, SHAKE } from '../config/effects.js';
import { TOWER } from '../config/ruin.js';
import { tipped } from '../city/tower-plan.js';

const EVERY = 0.05;
const bark=[0x4a3023,0x806040,0x997348,0x3e4228];
const spot = { x: 0, y: 0, z: 0 };

export function createRuinEffects(world, kit, { rings, words, feel }) {
  const { rng, chunks, dust, cloud, jet, sparks } = kit;
  const settling=[];
  const waits = new WeakMap(); // seconds until each tower sheds something again

  /** Somewhere on the outside of a box between two heights. */
  function onWall(b, low, high) {
    const along = rng.next();
    const y = rng.range(low, high);
    if (rng.next() < 0.5) return [b.x0 + (b.x1 - b.x0) * along, y, rng.next() < 0.5 ? b.z0 - 0.4 : b.z1 + 0.4];
    return [rng.next() < 0.5 ? b.x0 - 0.4 : b.x1 + 0.4, y, b.z0 + (b.z1 - b.z0) * along];
  }

  const on = {
    debrisContact({x,y,z}){cloud(x,y,z,.84,.8);},
    fracture({x,y,z,hx,hy}){cloud(x,y,z,Math.min(2.5,.55+hx+hy),1.3);},
    scar(s) {
      if (s.power < 3 || feel.near(s.x, s.z) <= 0.05) return;
      const big = Math.min(1, s.power / 30);
      const floor = Math.min(s.y,world.colliders?.land?.heightAt?.(s.x,s.z) ?? 0);
      chunks(4 + big * 12, s.x, s.y, s.z, EFFECTS.rubble, 6 + big * 7, floor);
      chunks(3 + big * 8, s.x, s.y, s.z, EFFECTS.glass, 7, floor);
      dust(3 + big * 5, s.x, s.y, s.z, 5, 1.2 + big);
    },
    wallBreach({x,y,z,c,t,l,r,impactY}){
      const size=Math.min(3.6,Math.max(1,(l+r)*.48));
      for(let i=0;i<7;i++){
        const u=rng.range(-l,r),X=x+c*u,Z=z+t*u,side=i%2?1:-1;
        cloud(X,Math.max(y,impactY+rng.range(-1,1)),Z,size,1.42,side*t*5,-side*c*5);
        chunks(4,X,Math.max(y+.22,impactY),Z,i%3?EFFECTS.rubble:EFFECTS.glass,5,y);
      }
    },
    wallFalls({box,edge}){
      if(!world.debris)kit.walls?.(6,box,{polygons:[[edge]]});
      for(const [x,z] of edge){
        cloud(x,box.y0+.25,z,1.7,1.15);
        if(settling.length<48)settling.push({x,z,y:box.floor,dx:0,dz:0,size:3.2,
          wait:Math.sqrt((box.y0-box.floor)/4.905)});
        chunks(6,x,box.y0+.15,z,EFFECTS.rubble,4,box.floor);
      }
    },
    smashed({ box: b, group, vx=0, vz=0 }) {
      if(!world.debris)kit.walls?.(24,b,group);
      const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,floor=b.y0??0;
      const width=b.x1-b.x0,depth=b.z1-b.z0,height=b.y1-floor;
      const size=Math.max(1,Math.min(6,Math.sqrt(width*depth)*.35));
      for(let i=0;i<12;i++){
        const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a);
        const X=x+dx*width*.45,Z=z+dz*depth*.45;
        const speed=rng.range(1,3)+size*.65;
        cloud(X,floor+.3+rng.next()*size*.45,Z,size,2.4,
          dx*speed+vx*.15,dz*speed+vz*.15,i%3?0x9d9181:0x655f58);
        if(i%2)continue;
        const y=floor+rng.range(.15,.8)*Math.min(height,12);
        // A short second pulse as the heaviest pieces reach ground level.
        if(settling.length<48)settling.push({x:X,z:Z,y:floor,dx,dz,size,wait:Math.sqrt((y-floor)/11)});
        chunks(9,X,y,Z,EFFECTS.rubble,5+size,floor);
        chunks(4,X,y,Z,EFFECTS.glass,10,floor);
        cloud(X,y,Z,size*.68,1.65,dx*2,dz*2);
      }
      feel.at(x,z,SHAKE.slam,'slam');
    },
    fell({ shape: s,kind }) {
      const floor=s.minY??0;
      const size=Math.max(.65,Math.min(4,Math.sqrt((s.maxX-s.minX)*(s.maxZ-s.minZ))*.45));
      const wood=kind==='tree',metal=kind==='vehicle'||kind==='fixture';
      if(metal)sparks(12,s.cx,floor+.65,s.cz,0,.44,0,7,EFFECTS.spark,.13);
      for(let i=0;i<(wood||metal?3:8);i++){
        const a=i*2.4;
        cloud(rng.range(s.minX,s.maxX),floor+(s.maxY-floor)*rng.next()*.5,
          rng.range(s.minZ,s.maxZ),size,1.6,Math.sin(a)*size,Math.cos(a)*size);
      }
      chunks(16,s.cx,Math.min(s.maxY,floor+6),s.cz,wood?bark:metal?EFFECTS.scrap:EFFECTS.rubble,6,floor);
    },
    towerHurt({ box: b, stage }) {
      for (let i = 0; i < 6 + stage * 5; i++) {
        const [x, y, z] = onWall(b, 4, b.y1);
        cloud(x, y, z, 3, 1.6);
        chunks(4, x, y, z, EFFECTS.rubble, 5, 0);
      }
      feel.at((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, SHAKE.heavy, 'heavy');
    },
    towerGroans({ box: b }) {
      const [x, z] = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2];
      words.say('KRUNCH!', x, 22, z, 0.3, -0.1);
      feel.at(x, z, SHAKE.tower, 'tower');
    },
    towerBreaks({ plan }) {
      const { frame, stop } = plan;
      for (let up = 4; up < 52; up += 5) {
        tipped(frame, 0, up, rng.range(-frame.wide, frame.wide), stop, spot);
        for (let i = 0; i < 3; i++) cloud(spot.x + rng.range(-6, 6), spot.y, spot.z + rng.range(-6, 6), 8, 2.4);
        chunks(8, spot.x, spot.y, spot.z, EFFECTS.rubble, 15, 0);
      }
      words.say('BOOM!', spot.x, spot.y + 4, spot.z, 0.34, 0.1);
      feel.at(spot.x, spot.z, 1, 'tower');
    },
    pieceLands({ piece, tower }) {
      const { frame } = tower.plan;
      const [x, z] = [frame.x + frame.dx * piece.s, frame.z + frame.dz * piece.s];
      for (let i = 0; i < 9; i++) {
        const a = rng.range(0, Math.PI * 2);
        cloud(x + Math.sin(a) * 6, piece.y + 1.5, z + Math.cos(a) * 6, 8, 2.6, Math.sin(a) * 13, Math.cos(a) * 13);
      }
      rings.ring(x, piece.y + 0.6, z, 0, 1, 0, 20, 0.7, EFFECTS.dust);
      chunks(20, x, piece.y + 2, z, EFFECTS.rubble, 17, piece.y);
      feel.at(x, z, SHAKE.tower, 'tower');
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Dust and bits that keep coming off the tower once it is badly hurt. */
  function shed(tower, dt) {
    if (tower.phase === 'down' || (tower.phase === 'stand' && !tower.stage)) return;
    const wait = (waits.get(tower) ?? 0) - dt;
    waits.set(tower, wait > 0 ? wait : tower.phase === 'stand' ? 0.42 / tower.stage : EVERY);
    if (wait > 0) return;
    const { box: b, phase } = tower;
    if (phase === 'fall' || phase === 'break') {
      const { frame } = tower.plan;
      tipped(frame, -rng.next() * frame.deep * 2, rng.range(0, 50), rng.range(-frame.wide, frame.wide), tower.angle,
        spot);
      cloud(spot.x, Math.max(1, spot.y), spot.z, 6, 1.8);
      chunks(3, spot.x, spot.y, spot.z, EFFECTS.rubble, 6, 0);
      return;
    }
    const [x, y, z] = onWall(b, phase === 'groan' ? TOWER.stump - 2 : 6, phase === 'groan' ? 16 : b.y1 - 2);
    jet(x, y, z, 0, -4, 0, 1.7, EFFECTS.dust, 1.1, 9);
    if (rng.next() < 0.4) chunks(2, x, y, z, EFFECTS.rubble, 3, 0);
    if (phase !== 'groan') return;
    cloud(x, y, z, 3.4, 1.4);
    if (rng.next() < 0.5) sparks(6, x, y, z, 0, 0.4, 0, 9, EFFECTS.spark, 0.24);
    feel.at(x, z, 0.07, 'hold');
  }
  return (dt)=>{
    for(const tower of world.ruin?.towers??[])shed(tower,dt);
    for(let i=settling.length-1;i>=0;i--){
      const b=settling[i];
      if((b.wait-=dt)>0)continue;
      settling.splice(i,1);
      cloud(b.x,b.y+.14,b.z,b.size*.8,1.45,b.dx*3,b.dz*3,0x978670);
      chunks(3,b.x,b.y+.24,b.z,EFFECTS.rubble,2,b.y);
    }
  };
}
