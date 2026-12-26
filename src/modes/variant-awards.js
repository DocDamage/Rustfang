import { VARIANTS, variantOf } from './variants.js';

export function watchVariantAwards(world, profile) {
  function unlock(id) {
    const rec=profile.records[id], v=variantOf(id);
    if(!v||!rec||rec.altOwned)return;
    rec.altOwned=true;
    const message='Boss alternate unlocked: '+v.name;
    (world.bout.awards ??= []).push(message);
    if(world.bout.mode)world.bout.mode.notice={message,until:world.time+8};
    profile.keep();
  }
  world.events.on('bossDefeated',({id,by})=>{
    if(by===world.hero)unlock(id);
  });
  world.events.on('patrolContract',({endless})=>{
    if(!endless)return;
    profile.patrolCompleted++;
    if(profile.patrolCompleted>=5)unlock('graveworm');
    profile.keep();
  });
  world.events.on('boutOver',bout=>{
    if(!bout.mode||bout.winner!==world.hero)return;
    for(const v of VARIANTS)if(v.events.includes(bout.mode.rules.id))unlock(v.id);
  });
}
