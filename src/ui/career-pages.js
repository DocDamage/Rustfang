import { JOBS, MEDALS, PRIZES } from '../config/career.js';
import { progress } from '../core/career.js';
import { css, fill, make } from './dom.js';

export function careerPages(act, nav, back) {
  const { profile } = act;
  function medals() {
    const { counts } = progress(profile);
    const rows = MEDALS.map(([label, note, target, key]) => {
      const earned = counts[key] >= target;
      return { label, note, value: () => earned ? '★ Earned' : counts[key] + ' / ' + target,
        press: () => nav.say(earned ? 'Stamp collected.' : note) };
    });
    return { title: 'ACHIEVEMENTS', rows: [...rows, back] };
  }
  function challenges() {
    const c = profile.career;
    const rows = JOBS.map(([id, label, task, goal]) => {
      const done = c.best[id] >= goal;
      const hint = () => done ? 'Stamp earned.' : c.pinned === id ? 'Select to stop tracking.' : 'Select to track.';
      return { label, note: () => task + ' Finish the match. ' + hint(),
        value: () => done ? '★ Clear' : (c.pinned === id ? 'Tracking   ' : 'Best   ') + c.best[id] + ' / ' + goal,
        press() {
          if (done) return nav.say('Already completed.');
          c.pinned = c.pinned === id ? '' : id;
          profile.keep();
          nav.say(c.pinned ? 'Tracking ' + label + ' in the fight feed.' : 'Tracking off.');
        } };
    });
    return { title: 'CHALLENGES', rows: [
      { heading: 'One match • Quick Match or Endless' }, ...rows, back] };
  }

  function prizes() {
    const { stamps, prizes } = progress(profile);
    const id = act.rounds.fighter;
    const record = profile.records[id];
    function wear(prize) {
      record.prize = prize?.id ?? '';
      record.paint = false;
      profile.keep();
      act.pick(id);
      nav.say((prize?.name ?? 'Garage paint') + ' equipped on ' + act.fighterName() + '.');
    }
    const rows = PRIZES.map((p) => ({
      label: p.name, note: 'Collect ' + p.cost + (p.cost === 1 ? ' stamp.' : ' stamps.')
        + ' Your garage build stays intact.',
      value() {
        const swatch = (hex) => {
          const chip = make('span', '', '◆ ');
          chip.style.color = css(hex);
          return chip;
        };
        const status = record.prize === p.id ? 'Equipped' : prizes.includes(p) ? 'Equip' : stamps + ' / ' + p.cost;
        return fill(make('span'), swatch(p.paint.main), swatch(p.paint.trim), make('span', '', status));
      },
      press() {
        if (prizes.includes(p)) wear(p);
        else nav.say('Earn ' + (p.cost - stamps) + ' more to unlock ' + p.name + '.');
      },
    }));
    return { title: 'PRIZE PAINT', rows: [
      { label: 'Fighter', value: act.fighterName, adjust(dir) { act.nextFighter(dir); nav.redraw(); } },
      { heading: stamps + ' / ' + (JOBS.length + MEDALS.length) + ' stamps collected' }, ...rows,
      { label: 'Use garage paint', press: () => wear(null) }, back] };
  }
  return { medals, challenges, prizes };
}

export function careerLinks(profile, nav) {
  const { medals, jobs, prizes } = progress(profile);
  return [
    { label: 'Achievements', value: () => medals.length + ' / ' + MEDALS.length,
      note: 'Earn stamps across all fighters on this profile.', press: () => nav.open('medals') },
    { label: 'Challenges', value: () => jobs.length + ' / ' + JOBS.length,
      note: 'All challenges run together. Track one in the fight feed.', press: () => nav.open('challenges') },
    { label: 'Prize paint', value: () => prizes.length + ' / ' + PRIZES.length,
      note: 'Equip exclusive colors with your stamps. Stamps are never spent.', press: () => nav.open('prizes') },
  ];
}
