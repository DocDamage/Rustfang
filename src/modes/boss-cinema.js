import { variantOf } from './variants.js';
export function bossCue(world,b,kind) {
  const captions={intro:variantOf(b.spec.id)?.caption,phase:'ARMOR BREACH — PHASE '+b.phase,
    wreck:'CHAMPION DOWN',victory:'CHAMPION DEFEATED',defeat:'MACHINE LOST'};
  const duration={intro:2.6,phase:1.25,wreck:1.8,victory:2.35,defeat:2.35}[kind];
  b.cinema={kind,title:b.spec.name,caption:captions[kind],at:world.time,until:world.time+duration};
}
export function activeCinema(world) {
  const c=world.bout?.mode?.boss?.cinema;
  return c && world.time<c.until ? c : null;
}
