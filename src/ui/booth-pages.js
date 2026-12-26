// The other side of the counter. Pages share the same focus and input rules as pause.
import { BUILDS } from '../build/locker.js';
import { FIGHTER_IDS } from '../config/fighters.js';
import { fill, make } from './dom.js';

export function boothPages(act, nav, level, back) {
  const { locker, rounds, profile } = act;
  const build = { label: 'Saved build', value: () => (locker.at(rounds.fighter) + 1) + ' / ' + BUILDS,
    adjust(dir) {
      locker.choose(rounds.fighter, locker.at(rounds.fighter) + dir);
      act.pick(rounds.fighter);
    } };
  const bots = { label: 'Rivals', value: () => String(rounds.bots),
    adjust(dir) { rounds.bots = 1 + (rounds.bots - 1 + dir + 5) % 5; } };
  function setup() {
    const rows = [{ label: rounds.endless ? 'Survive' : 'Fight!', press: act.fight, value: act.fighterName },
      build, level, bots];
    if (!rounds.endless) {
      rows.push({ label: 'Arena', value: act.arenaName, adjust(dir) {
        act.nextArena(dir);
        nav.redraw();
      } });
      if (act.modes().length) rows.push({ label: 'Rules', value: act.rules, adjust: act.changeRules });
      if (rounds.arena === rounds.city) rows.push({ label: 'Sinking city', value: () => rounds.sinking ? 'On' : 'Off',
        adjust() { rounds.sinking = !rounds.sinking; } });
    }
    return { title: rounds.endless ? 'ENDLESS' : 'MATCH SETUP', rows: [...rows, back] };
  }

  function album() {
    const id = rounds.fighter;
    const record = profile.records[id];
    const cover = make('img');
    cover.src = 'assets/covers/' + id + '.webp';
    cover.alt = act.fighterName();
    const data = fill(make('div', 'clipping'), cover, fill(make('div'),
      make('b', '', record.wins + (record.wins === 1 ? ' WIN' : ' WINS') + '  /  ' + record.played
        + (record.played === 1 ? ' MATCH' : ' MATCHES')),
      make('p', '', record.kills + (record.kills === 1 ? ' wreck' : ' wrecks') + ' • ' + record.trials.length
        + (record.trials.length === 1 ? ' trial' : ' trials')),
      make('p', '', locker.total + ' parts collected'),
      make('p', '', record.ending || 'Ending locked • Story')));
    const rows = [{ label: 'Issue ' + (FIGHTER_IDS.indexOf(id) + 1), value: act.fighterName, adjust(dir) {
      act.nextFighter(dir);
      nav.redraw();
    } }];
    for (const [key, label, reward, open, note] of [
      ['paint', 'Paint', 'Blood money', record.wins, 'Win with this fighter.'],
      ['finish', 'Finisher', 'Final toll', record.wins, 'Win with this fighter.'],
      ['horn', 'Horn', 'Double toot', profile.horn, 'Strike a rival with their own arm.'],
      ['crown', 'Ornament', 'Brass crown', profile.crown, 'Crush three rivals with a single tower.'],
    ]) {
      rows.push({ label, note: open ? 'Applies over your saved build. Choose again to restore it.' : note,
        value: () => open ? record[key] ? reward : 'Stock' : 'Locked', adjust() {
          if (!open) return;
          record[key] = !record[key];
          profile.keep();
          act.pick(id);
        } });
    }
    return { title: 'SCRAPBOOK', table: data, rows: [...rows, back] };
  }

  return { setup, album,
    training: () => ({ title: 'PRACTICE', rows: [
      { label: 'City trials', value: act.fighterName, press: () => act.train(false) }, build,
      { label: 'Play the two-minute intro', press: () => act.train(true) },
      { label: 'Build an arena', press: act.build }, back] }),
    credits: () => ({ title: 'CREDITS', table: fill(make('div', 'credits'),
      make('b', '', 'RUSTFANG  /  THE MIDWAY'),
      make('p', '', 'Game • © 2026 DocDamage'),
      make('p', '', 'Ticket booth • Mister Till'),
      make('p', '', 'Stunts • All twelve machines'),
      make('p', '', 'Rendering • Three.js r170, MIT license'),
      make('p', '', 'Voice • Your device’s local speech engine')), rows: [back] }),
  };
}
