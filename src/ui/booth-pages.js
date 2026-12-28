// The other side of the counter. Pages share the same focus and input rules as pause.
import { allowedForms, chooseRule, FORM_RULES } from '../core/form-rules.js';
import { careerLinks, careerPages } from './career-pages.js';
import { eligible } from '../story/progress.js';
import { BUILDS } from '../build/locker.js';
import { ALL_IDS, FIGHTER_IDS } from '../config/fighters.js';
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
  const arena = { label: 'Arena', value: act.arenaName, press: () => nav.open('destinations'),
    note: 'Choose from the full list or use left and right to switch arenas.',
    adjust(dir) {
      act.browseArena(dir);
      nav.redraw();
    } };
  function destinations() {
    const rows = act.arenas().map(name => ({
      label: name, value: () => rounds.arena === name ? 'Selected' : '',
      press() {
        act.selectArena(name);
        nav.back();
      },
    }));
    return { title: 'ARENAS', rows: [...rows, back] };
  }
  function setup() {
    const rows = [{ label: rounds.endless ? 'Survive' : 'Fight!', press: act.fight, value: act.fighterName },
      build, level, bots];
    if (!rounds.endless) {
      rows.push(arena);
      if (act.modes().length) rows.push({ label: 'Rules', value: act.rules, adjust: act.changeRules });
      rows.push({ label: 'Forms', value: () => FORM_RULES[chooseRule(act.rules(), rounds.rule)],
        note: 'Lock both sides to one form. Race events also offer driving without combat.',
        adjust(dir) {
          const rules = allowedForms(act.rules());
          const index = rules.indexOf(chooseRule(act.rules(), rounds.rule));
          rounds.rule = rules[(index + dir + rules.length) % rules.length];
        } });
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
    const rows = [{ label: 'Issue ' + (ALL_IDS.indexOf(id) + 1), value: act.fighterName, adjust(dir) {
      act.nextFighter(dir);
      nav.redraw();
    } }];
    rows.push({label:'Cast alternates',press:()=>nav.open('castVariants')},
      {label:'Boss alternates',press:()=>nav.open('bossVariants')},...careerLinks(profile, nav));
    for (const [key, label, reward, open, note] of [
      ['paint', 'Win paint', 'Blood money', record.wins, 'Win with this fighter.'],
      ['finish', 'Finisher', 'Final toll', record.wins, 'Win with this fighter.'],
      ['horn', 'Horn', 'Double toot', profile.horn, 'Strike a rival with their own arm.'],
      ['crown', 'Ornament', 'Brass crown', profile.crown, 'Crush three rivals with a single tower.'],
    ]) {
      rows.push({ label, note: open ? 'Applies over your saved build. Choose again to restore it.' : note,
        value: () => open ? record[key] ? reward : 'Stock' : 'Locked', adjust() {
          if (!open) return;
          if (key === 'paint') record.prize = '';
          record[key] = !record[key];
          profile.keep();
          act.pick(id);
        } });
    }
    if (record.ending) rows.push({ label: 'Replay ending', press: () => act.story.replay(id) });
    return { title: 'SCRAPBOOK', table: data, rows: [...rows, back] };
  }

  function story() {
    const id = rounds.fighter;
    if (!FIGHTER_IDS.includes(id)) return { title: 'TICKET BOOTH', rows: [
      { label: 'Pick a challenger',
        note: id === 'till' ? 'Till runs the booth. Choose another fighter to challenge him.'
        : 'Guests have no story of their own. Choose another fighter for a story.',
        press: back.press }, back] };
    const { runs, enter } = act.story;
    const run = runs[id];
    const rows = [];
    if (run) rows.push({ label: 'Continue', value: () => run.match === 5
      ? 'Till / ' + (run.phase + 1) : 'Bout ' + (run.match + 1), press: () => enter(id, '', true) });
    rows.push({ label: run ? 'Start over' : 'Punch ticket', value: act.fighterName,
      note: run ? 'Replace this checkpoint.' : 'Five duels. One wish. Retry any loss.',
      press: () => enter(id) }, build, level);
    for (const [boss, title, note] of [
      ['iron-tithe', 'Unpaid receipt', 'Finish a story and win full matches in three different arenas.'],
      ['prismwrit', 'Misprinted ticket', 'Beat Iron Tithe and finish two different regular stories.'],
    ]) {
      const open = eligible(boss, profile);
      const ticket = runs['side-' + boss];
      const available = open && boss !== id;
      const status = !open ? 'Locked' : !available ? 'Switch fighter'
        : ticket ? 'Phase ' + (ticket.phase + 1) : 'Fight';
      rows.push({ label: title, value: () => status, note: ticket ? 'Resume as ' + ticket.id.toUpperCase() : note,
        press: () => { if (available) enter(ticket?.id ?? id, boss, Boolean(ticket)); } });
    }
    return { title: 'STORY', rows: [...rows, back] };
  }

  return { setup, destinations, album, story, ...careerPages(act, nav, back),
    training: () => ({ title: 'PRACTICE', rows: [
      { label: 'Start practice', value: act.fighterName, press: act.practise }, arena, build,
      { label: 'Duel as Mara', note: 'Fight Luz on foot. Both matching machines stay in the arena.',
        press: () => act.duel('mara') },
      { label: 'Duel as Luz', note: 'Fight Mara on foot. Both matching machines stay in the arena.',
        press: () => act.duel('luz') },
      { label: 'Play the two-minute intro', press: () => act.train(true) },
      { label: 'Build an arena', press: act.build }, back] }),
    credits: () => ({ title: 'CREDITS', table: fill(make('div', 'credits'),
      make('b', '', 'RUSTFANG  /  THE MIDWAY'),
      make('p', '', 'Game • © 2026 DocDamage'),
      make('p', '', 'Ticket booth • Mister Till'),
      make('p', '', 'Stunts • The Rustfang roster'),
      make('p', '', 'Rendering • Three.js r170, MIT license'),
      make('p', '', 'Voice • Recorded locally for Rustfang')), rows: [back] }),
  };
}
