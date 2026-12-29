import { vegasScreens } from './vegas-screens.js';
import { modePages } from './mode-pages.js';
// What each page of the pause menu says. A page is { title, rows, text?, table? }; `text` shows a box for sharing
// arenas and `table` is put above the rows.
import { placeIn } from '../core/bout.js';
import { profilePages } from './profile-pages.js';
import { boothPages } from './booth-pages.js';
import { settingsPages } from './settings-rows.js';
import { PARTS } from '../config/parts.js';
import { fill, make } from './dom.js';
import { drawStandings, placeName } from './standings.js';

/** What was taken off the finished, on the results screen. */
const kept = (spoils = []) => (spoils.length
  ? [make('p', 'spoils', `Yours to keep: ${spoils.map((id) => PARTS[id].name).join(', ')}`)] : []);

/** `act` holds what the menu can ask of the game; `nav` opens pages, goes back, captures a button and shows alerts. */
export function createPages(input, act, nav) {
  const back = { label: 'Back', press: nav.back };
  const page = (label, name, note) => ({ label, note, press: () => nav.open(name) });
  const settings = [page('Settings', 'settings')];

  const fighter = { label: 'Fighter', note: act.fighterNote, value: act.fighterName, adjust: act.nextFighter };
  const { rounds } = act;
  const level = { label: 'Difficulty', value: () => rounds.levelName, adjust: rounds.nextLevel,
    note: 'How fast bots react and how well they aim. Armor and damage stay the same.' };
  const place = { label: 'Arena', value: act.arenaName, press: () => nav.open('arenas'), adjust: act.nextArena,
    note: 'Left and right to change, or press for the whole list.' };
  const rules = { label: 'Arena rules', value: act.rules, adjust: act.changeRules,
    note: 'Last machine standing turns off arena events.' };
  const moves = { label: 'Move List', note: 'Every combo, dodge and signature move.', press: nav.moves };

  const garage = (note) => ({ label: 'Garage', note, press: act.garage });

  const modes = page('Game modes / championships / custom', 'modes');
  const mains = {
    fighting: () => [
      { label: 'Resume', press: act.resume, value: () => (rounds.stale ? 'New match' : '') },
      { label: 'Photo mode', press: act.photo },
      { label: 'Restart the match', press: () => rounds.mode === 'duel' ?
        act.duel() : act.fight() }, modes, fighter, level, place, moves, ...settings,
      { label: 'Practice', note: 'Leaves the match for the dummies.', press: act.practise },
      garage('Leaves the match for Mister Till\'s back lot.'),
    ],
    results: () => [
      ...(rounds.career.current ? [{ label: 'Next championship event', press: act.nextCareer }] : []),
      { label: 'Rematch', press: () => rounds.mode === 'duel' ? act.duel() : act.fight() },
        modes, fighter, level, place,
      garage('Bolt on whatever you have just won.'),
      { label: 'Practice', note: 'Dummies, and nobody gets wrecked.', press: act.practise },
    ],
    playing: () => [
      { label: 'Resume', press: act.resume },
      { label: 'Photo mode', press: act.photo },
      { label: 'Start a match', note: 'Pick the arena and rules below.', press: act.fight },
      modes, fighter, level, place, moves, garage('Swap parts, paint them, and try them out.'),
      { label: 'Build an arena', note: 'Place ramps, loops, half-pipes and more, then drive them.', press: act.build },
      ...settings,
      { label: 'Back to the start', note: 'Puts you back at the starting point.', press: act.reset },
    ],
    yard: () => [
      { label: 'Resume', press: act.resume }, garage('Back to the turntable.'), moves,
      { label: 'Start a match', note: 'With this build.', press: act.fight }, level, ...settings,
      { label: 'Practice', note: 'The dummies in the arena.', press: act.practise },
      { label: 'Back to the start', note: 'Puts you back at the gate.', press: act.reset },
    ],
    testing: () => [
      { label: 'Resume', press: act.resume },
      { label: 'Back to building', press: act.build },
      fighter,
      ...settings,
      { label: 'Back to the start', note: 'Puts you back at the start flag.', press: act.reset },
      { label: 'Leave the editor', note: 'Your work stays as it is for next time.', press: act.leave },
    ],
    building: () => [
      { label: 'Keep building', press: act.resume },
      { label: 'Test drive', press: act.test },
      { label: 'Save', note: 'Adds this arena to your list.', press: () => nav.say(act.save()) },
      page('Open an arena', 'open', 'Start from a built-in arena or one of yours.'),
      page('Share', 'share', 'Copy this arena as text, or load one from text.'),
      ...settings,
      { label: 'Leave the editor', note: 'Your work stays as it is for next time.', press: act.leave },
    ],
  };

  return {
    ...modePages(act, nav),
    vegasScreens: () => vegasScreens(nav),
    main() {
      const mode = act.mode();
      if (act.story.active) return { title: 'TICKET HELD', rows: [
        { label: 'Resume', press: act.resume }, { label: 'Retry checkpoint', press: act.story.retry },
        moves, ...settings, { label: 'Save and quit', press: act.home },
      ] };
      const rows = mains[mode]();
      if ((mode === 'playing' || mode === 'fighting') && act.world?.place?.vegas)
        rows.splice(2, 0, page('Vegas screens', 'vegasScreens', 'Play your videos on Fremont Street and the Sphere.'));
      if (mode === 'fighting' && act.world.bout?.mode?.rules.id === 'sandbox') rows.splice(1,0,
        page('Sandbox tools','sandboxSpawn'),page('Build your own arena','sandboxBuild'));
      if (mode==='fighting' && act.world.bout?.mode?.patrol?.endless) rows.splice(1,0,
        {label:'Bank patrol shift',note:'Complete at least one contract and return alive.',press:act.bankPatrol});
      if (mode === 'fighting' && act.hasLocalPlayer()) {
        const display = act.playerDisplay;
        const openDisplay = { label: 'Open Player 2 display', press() {
          const message = display.open();
          nav.redraw();
          nav.say(message);
        } };
        if (!display.active()) rows.splice(2, 0, openDisplay);
        else rows.splice(2, 0,
          { label: 'Full screen · Player 1', press: () => display.fullscreen().catch(
            () => nav.say('Use your browser’s full-screen shortcut.')) },
          { label: 'Return to split-screen', press() { display.close(); nav.redraw(); } });
      }
      if (!['testing', 'building'].includes(mode)) rows.push({ label: 'Quit to title', press: act.home });
      if (mode === 'playing') rows.splice(1, 0, act.introActive()
        ? { label: 'Restart intro', press: () => act.train(true) }
        : { label: 'Restart practice', press: act.practise });
      if (act.introActive()) rows.splice(1, 0, { label: 'Skip intro', press: act.home });
      if (rows.includes(place) && act.modes().length) rows.splice(rows.indexOf(place) + 1, 0, rules);
      if (mode !== 'results') return { title: mode === 'building' ? 'ARENA EDITOR' : 'PAUSED', rows };
      const { bout, hero, fighters } = act.world;
      const rank = placeIn(bout, hero, fighters.length);
      const ranked = bout.scored || bout.crews;
      const result = rank === 1 ? 'LAST ONE STANDING' : 'WRECKED: ' + placeName(rank).toUpperCase();
      const label = bout.crews ? 'CREW' : 'FINISH';
      return { title: bout.mode ? bout.mode.result.toUpperCase() : ranked ? label + ' / '
        + placeName(rank).toUpperCase() : result, rows,
        table: fill(make('div', 'report'), act.highlights.page(), drawStandings(act.world),
          ...kept(bout.spoils), ...(bout.awards??[]).map(a=>make('p','spoils',a)),
          ...(rounds.lastCareer ? [make('p','spoils','Championship: '
            + rounds.lastCareer.points + ' pts · ' + rounds.lastCareer.standings.slice(0,
            5).map(x=>x.id.toUpperCase()+' '+x.points).join(' / '))] : [])) };
    },
    ...settingsPages(input, act, nav, level),
    ...boothPages(act, nav, level, back),
    ...profilePages(nav, back),
    arenas: () => ({ title: 'ARENAS',
      rows: [...act.arenas().map((name) => ({ label: name, press: () => act.goTo(name) })), back] }),
    open: () => ({ title: 'OPEN AN ARENA', rows: [
      ...act.layouts().map(({ name, own }) => ({ label: name, value: () => (own ? 'Yours' : 'Built in'),
        note: 'Replaces what is in the editor. Save first if you want to keep it.', press: () => act.load(name) })),
      ...(act.layouts().some(({ own }) => own) ? [page('Delete a saved arena', 'remove')] : []), back] }),
    remove: () => ({ title: 'DELETE AN ARENA', rows: [
      ...act.layouts().filter(({ own }) => own).map(({ name }) => {
        let sure = false;
        return { label: name, value: () => (sure ? 'Press again to delete' : ''),
          press() {
            if (sure) {
              act.remove(name);
              nav.back();
            }
            sure = true;
          } };
      }), back] }),
    share: () => ({ title: 'SHARE', text: act.asText(), rows: [
      { label: 'Copy this text', note: 'Paste it anywhere: a message, a file, another computer.', press: nav.copy },
      { label: 'Load the text above', note: 'Paste someone\'s arena into the box first.',
        press: () => nav.say(act.fromText(nav.text()) ? 'Loaded.' : 'That text is not an arena.') },
      back] }),
  };
}
