// Standalone bosses use the actual roster meshes, normal damage, shields and dodge rules.
import { bossCue, activeCinema } from './boss-cinema.js';
import { castSegment } from '../physics/queries.js';
import { deliver } from '../combat/hits.js';
import { dress } from '../build/dress.js';
import { forceForm, distance } from './state.js';
export const BOSSES = [
  { id:'warbringer', name:'Siege Commander', attack:'Barrage', shape:'line', range:42, damage:64, wind:1.4 },
  { id:'tombhaul', name:'Bone Crusher', attack:'Quake', shape:'circle', range:19, damage:78, wind:1.2 },
  { id:'graveworm', name:'Burrow King', attack:'Fault Line', shape:'line', range:32, damage:75, wind:1.1 },
  { id:'iron-tithe', name:'The Collector', attack:'Debt Sweep', shape:'circle', range:24, damage:83, wind:1.5 },
  { id:'prismwrit', name:'Prismatic Warden', attack:'Prism Lance', shape:'line', range:48, damage:92, wind:0.95 },
  { id:'earthmover', name:'The Excavator', attack:'Earth Shock', shape:'circle', range:22, damage:85, wind:1.35 },
];
export function bossRivals(hero, rules) {
  const ids = BOSSES.map(b=>b.id).filter(id=>id!==hero);
  return rules.bossTarget && ids.includes(rules.bossTarget)
    ? [rules.bossTarget,...ids.filter(id=>id!==rules.bossTarget)] : ids;
}
export function newBoss(world, m) {
  const f=world.fighters[1];
  if (!f) return;
  const spec=BOSSES.find(b=>b.id===f.def.id)??BOSSES[0];
  f.variant=f.def.id;
  m.boss={f,spec,phase:1,state:'hunt',until:world.time+5,mark:null,origin:null};
  bossCue(world,m.boss,'intro');
}
export function nextBoss(world,m) {
  const f=world.fighters[1], ids=bossRivals(world.hero.def.id,m.rules);
  const id=ids[(m.wave-1)%ids.length];
  dress(f,id,undefined,undefined,'');
  newBoss(world,m);
  world.events.emit('modeRoster',f);
}
export function tickBoss(world,m) {
  const b=m.boss, hero=world.hero;
  if (!b || !b.f.alive || !hero?.alive) return;
  const f=b.f, now=world.time, spec=b.spec;
  const phase=f.armor/f.def.armor<0.3?3:f.armor/f.def.armor<0.65?2:1;
  if (phase>b.phase) {
    b.phase=phase; bossCue(world,b,'phase'); b.state='hunt'; b.until=now+2;
  }
  if(activeCinema(world))return;
  if (now<b.until) return;
  if (b.state==='hunt' && !f.tie.kind && f.state==='ok') {
    if (distance(f.body,hero.body)>spec.range+8) return;
    forceForm(f,'robot');
    b.state='windup'; b.until=now+Math.max(.65,spec.wind-(phase-1)*.18);
    b.origin={x:f.body.x,y:f.body.y,z:f.body.z};
    b.mark={x:hero.body.x,y:hero.body.y,z:hero.body.z};
  } else if (b.state==='windup') {
    const o=b.origin,p=hero.body, dx=b.mark.x-o.x,dz=b.mark.z-o.z;
    const len=Math.max(.01,Math.hypot(dx,dz)), ux=dx/len,uz=dz/len;
    const x=p.x-o.x,z=p.z-o.z, along=x*ux+z*uz;
    const hit=spec.shape==='circle'?Math.hypot(x,z)<spec.range:
      along>=0&&along<spec.range&&Math.abs(x*uz-z*ux)<4+phase;
    if (hit && Math.abs(p.y-o.y)<7 && castSegment(world.colliders,o.x,o.y+3,o.z,p.x,p.y+2,p.z)>=0.98) {
      const d=Math.max(1,Math.hypot(x,z));
      deliver(world,f,hero,{damage:spec.damage*(1+(phase-1)*.16),knock:[20,8],kind:'blast',shot:true,heavy:true,
        stop:.08},x/d,z/d);
    }
    b.state='recover';b.until=now+2.5-phase*.25; f.openUntil=b.until;
  } else if (b.state==='recover') {
    b.state='hunt';b.until=now+Math.max(2.5,6-phase);
  }
}
