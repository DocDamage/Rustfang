import { BOSS_VARIANTS, variantOf } from './variants.js';

export function watchVariantAwards(world, profile) {
  function unlock(id) {
    const rec=profile.records[id], v=variantOf(id);
    if(!v||!rec||rec.altOwned||id==='till'&&!profile.storyCleared)return;
    rec.altOwned=true;
    const message=(v.wins?'Chassis alternate unlocked: ':'Boss alternate unlocked: ')+v.name;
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
    if(bout.story)return;
    const id=world.hero.def.id, v=variantOf(id), row=profile.records[id];
    const won=bout.winner===world.hero;
    // Profile win totals are recorded before this listener; old earned victories count as well.
    if(v?.wins && (row.wins>=v.wins || won && v.events.includes(bout.mode?.rules.id)))unlock(id);
    if(!bout.mode||!won)return;
    for(const boss of BOSS_VARIANTS)if(boss.events.includes(bout.mode.rules.id))unlock(boss.id);
  });
}
