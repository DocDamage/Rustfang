// Awards are overlays. A win never replaces the player's garage paint or consumes a build slot.
import { watchVariantAwards } from '../modes/variant-awards.js';
import { variantOf } from '../modes/variants.js';
import { ALL_IDS } from '../config/fighters.js';
import { careerFrom, paintPrize, watchChallenges } from './career.js';
import { placeIn } from './bout.js';
import { allied } from './teams.js';
import { recall, remember } from './storage.js';

const KEY = 'rustfang.scrapbook.v1';
const paint = { main: 'wine', trim: 'bone', pattern: 'splat', decal: 'skull', grime: 3 };
const count = (n) => Number.isSafeInteger(n) && n > 0 ? n : 0;

export function createProfile() {
  const raw = recall(KEY) ?? {};
  const records = {};
  const profile = { records, career: careerFrom(raw.career), storyCleared: raw.storyCleared === true,
    horn: raw.horn === true, patrolCompleted: count(raw.patrolCompleted),
    crown: raw.crown === true, keep: () => remember(KEY, profile) };
  for (const id of ALL_IDS) {
    const r = raw.records?.[id] ?? {};
    const wins = count(r.wins), v=variantOf(id);
    const altOwned=Boolean(v && (r.altOwned===true || (v.wins && wins>=v.wins)))
      && (id!=='till'||profile.storyCleared);
    records[id] = {
      prize: typeof r.prize === 'string' ? r.prize : '',
      altOwned, alt: Boolean(v) && r.alt===true,
      wins, kills: count(r.kills), played: count(r.played),
      trials: Array.isArray(r.trials) ? r.trials.filter((v) => typeof v === 'string') : [],
      ending: typeof r.ending === 'string' ? r.ending : '',
      paint: wins > 0 && r.paint === true, finish: wins > 0 && r.finish === true,
      horn: profile.horn && r.horn === true, crown: profile.crown && r.crown === true,
    };
  }
  profile.secrets = ['iron-tithe', 'prismwrit'].filter((id) => Array.isArray(raw.secrets) && raw.secrets.includes(id));
  profile.wonAt = Array.isArray(raw.wonAt)
    ? [...new Set(raw.wonAt.filter((v) => typeof v === 'string' && v.length <= 48))].slice(0, 3) : [];
  profile.equip = (id, build) => {
    const badges = records[id];
    return { ...build, paint: paintPrize(profile, id) ?? (badges.paint ? paint : build.paint), badges };
  };
  return profile;
}

export function watchAwards(world, profile) {
  let owners = new WeakMap();
  const earn = (key, text) => {
    if (profile[key]) return;
    profile[key] = true;
    (world.bout.awards ??= []).push(text);
    profile.keep();
  };
  const { events } = world;
  events.on('fight', () => { owners = new WeakMap(); });
  events.on('torn', ({ what, item, target }) => {
    if (what === 'arm' && item) owners.set(item, target);
  });
  events.on('hit', ({ attacker, target, weapon }) => {
    if (world.bout && weapon && attacker === world.hero && target === owners.get(weapon)) earn('horn', 'Double toot');
  });
  events.on('towerFell', ({ by, crushed }) => {
    if (!world.bout || by !== world.hero) return;
    if (crushed?.filter((f) => f !== by && !allied(world, f, by)).length >= 3) earn('crown', 'Brass crown');
  });
  events.on('boutOver', (bout) => {
    if (bout.story) return;
    const { hero, fighters } = world;
    const row = profile.records[hero.def.id];
    row.played++;
    row.kills += hero.kills;
    if (placeIn(bout, hero, fighters.length) === 1) {
      if (!row.wins) (bout.awards ??= []).push('Blood money paint', 'Final toll finisher');
      row.wins++;
      if (profile.wonAt.length < 3 && !profile.wonAt.includes(world.place.name)
        && !world.place.endless && fighters.length > 1) profile.wonAt.push(world.place.name);
    }
    profile.keep();
  });
  watchVariantAwards(world, profile);
  watchChallenges(world, profile);
}
