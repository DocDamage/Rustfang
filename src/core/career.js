import { JOBS, MEDALS, PRIZES } from '../config/career.js';
import { allied } from './teams.js';

export function careerFrom(raw) {
  const best = {};
  for (const [id, , , goal] of JOBS) {
    const n = raw?.best?.[id];
    best[id] = Number.isInteger(n) ? Math.max(0, Math.min(n, goal)) : 0;
  }
  const pinned = JOBS.some(([id, , , goal]) => id === raw?.pinned && best[id] < goal) ? raw.pinned : '';
  return { best, pinned };
}

export function progress(profile) {
  const counts = { wins: 0, played: 0, kills: 0, winners: 0, trials: 0, endings: 0,
    venues: profile.wonAt.length, secrets: profile.secrets.length };
  for (const record of Object.values(profile.records)) {
    counts.wins += record.wins;
    counts.played += record.played;
    counts.kills += record.kills;
    if (record.wins) counts.winners++;
    counts.trials += new Set(record.trials).size;
    if (record.ending) counts.endings++;
  }
  const medals = MEDALS.filter(([, , goal, key]) => counts[key] >= goal);
  const jobs = JOBS.filter(([id, , , goal]) => profile.career.best[id] >= goal);
  const stamps = medals.length + jobs.length;
  const prizes = PRIZES.filter(({ cost }) => stamps >= cost);
  return { counts, medals, jobs, stamps, prizes };
}

export function paintPrize(profile, id) {
  const chosen = profile.records[id].prize;
  if (chosen) return progress(profile).prizes.find((p) => p.id === chosen)?.paint;
}

// Count only the local driver's own actions against opponents. Settle the card once at the end of a real bout.
export function watchChallenges(world, profile) {
  const { events } = world;
  let bout, scores, forms, before;
  const live = () => bout && world.bout === bout && (bout.phase === 'fight' || bout.phase === 'ending');
  const rival = (f) => f && f !== world.hero && !f.isDummy && world.fighters.includes(f)
    && !allied(world, world.hero, f);

  function mark(id, value = scores[id] + 1) {
    const job = JOBS.find(([key]) => key === id);
    const [, name, , goal] = job;
    const prior = scores[id];
    scores[id] = Math.max(prior, Math.min(goal, value));
    if (prior === scores[id] || profile.career.best[id] >= goal) return;
    if (scores[id] === goal || profile.career.pinned === id) {
      events.emit('challenge', { name, count: scores[id], goal });
    }
  }

  events.on('fight', (current) => {
    bout = current.story || current.rule === 'race' || world.fighters.length < 2 ? null : current;
    if (!bout) return;
    before = progress(profile);
    scores = Object.fromEntries(JOBS.map(([id]) => [id, 0]));
    forms = new Set();
    const pin = JOBS.find(([id]) => id === profile.career.pinned);
    if (pin) events.emit('challenge', { name: pin[1], count: 0, goal: pin[3] });
  });
  events.on('hit', ({ attacker, target, damage, shot }) => {
    if (!live() || attacker !== world.hero || !rival(target) || !(damage > 0)) return;
    forms.add(attacker.form);
    mark('forms', forms.size);
    if (!shot && attacker.combo.hits) mark('combo', attacker.combo.hits);
  });
  events.on('perfect', (f) => { if (live() && f === world.hero) mark('perfect'); });
  events.on('parry', ({ by, from }) => { if (live() && by === world.hero && rival(from)) mark('parry'); });
  events.on('killed', ({ by, target, finished }) => {
    if (!live() || by !== world.hero || !rival(target)) return;
    mark('wrecks');
    if (finished) mark('finish');
  });
  // Registered after the Scrapbook listener so an earned win and a challenge can unlock a prize together.
  events.on('boutOver', (completed) => {
    if (completed !== bout || !bout) return;
    bout = null;
    const { best } = profile.career;
    for (const [id] of JOBS) best[id] = Math.max(best[id], scores[id]);
    const after = progress(profile);
    const names = after.medals.filter((m) => !before.medals.includes(m)).map(([name]) => name);
    for (const job of after.jobs) {
      if (!before.jobs.includes(job)) names.push(job[1]);
      if (job[0] === profile.career.pinned) profile.career.pinned = '';
    }
    for (const prize of after.prizes) if (!before.prizes.includes(prize)) names.push(prize.name + ' paint');
    if (names.length) (completed.awards ??= []).push(...names);
    profile.keep();
  });
}
