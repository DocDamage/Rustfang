// What each page of the pause menu says. A page is { title, rows, text?, table? }; `text` shows a box for sharing
// arenas and `table` is put above the rows.
import { modePages } from './mode-pages.js';
import { placeIn } from '../core/bout.js';
import { controllerRows } from './controller-rows.js';
import { layoutRows, settingsRows } from './settings-rows.js';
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
  const settings = [page('Settings', 'settings'), page('Controller buttons', 'layout'),
    page('Controller calibration', 'controller')];

  const fighter = { label: 'Fighter', note: act.fighterNote, value: act.fighterName, adjust: act.nextFighter };
  const { rounds } = act;
  const level = { label: 'Difficulty', value: () => rounds.levelName, adjust: rounds.nextLevel,
    note: 'How fast bots react and how well they aim. Armor and damage stay the same.' };
  const place = { label: 'Arena', value: act.arenaName, press: () => nav.open('arenas'), adjust: act.nextArena,
    note: 'Left and right to change, or press for the whole list.' };
  const moves = { label: 'Moves', note: 'Every combo, dodge and signature move.', press: nav.moves };

  const garage = (note) => ({ label: 'Garage', note, press: act.garage });

  const modes = page('Game modes / championships / custom', 'modes');
  const mains = {
    title: () => [modes, { label: 'Return to title', press: act.resume }, ...settings],
    fighting: () => [
      { label: 'Resume', press: act.resume, value: () => (rounds.stale ? 'New match' : '') },
      { label: 'Photo mode', press: act.photo },
      { label: 'Restart the match', press: act.fight }, modes, fighter, level, place, moves, ...settings,
      { label: 'Practice', note: 'Leaves the match for the dummies.', press: act.practise },
      garage('Leaves the match for Mister Till\'s back lot.'),
    ],
    results: () => [
      ...(rounds.career.current ? [{ label: 'Next championship event', press: act.nextCareer }] : []),
      { label: 'Fight again', press: act.fight }, modes, fighter, level, place,
      garage('Bolt on whatever you have just won.'),
      { label: 'Practice', note: 'Dummies, and nobody gets wrecked.', press: act.practise },
    ],
    playing: () => [
      { label: 'Resume', press: act.resume },
      { label: 'Photo mode', press: act.photo },
      { label: 'Start a match', press: act.fight }, modes,
      fighter, level, place, moves, garage('Swap parts, paint them, and try them out.'),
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
    main() {
      const mode = act.mode();
      const rows = mains[mode]();
      if (mode === 'fighting' && act.world.bout?.mode?.rules.id === 'sandbox') {
        rows.splice(1, 0, page('Spawn objects', 'sandboxSpawn'), page('Build your own arena', 'sandboxBuild'));
      }
      if (mode !== 'results') return { title: mode === 'building' ? 'ARENA EDITOR' : 'PAUSED', rows };
      const { bout, hero, fighters } = act.world;
      const place = placeIn(bout, hero, fighters.length);
      const title = bout.mode ? bout.mode.result.toUpperCase()
        : place === 1 ? 'LAST ONE STANDING' : `WRECKED: ${placeName(place).toUpperCase()}`;
      return { title, rows,
        table: fill(make('div'), drawStandings(act.world), ...kept(bout.spoils),
          ...(rounds.lastCareer ? [make('p', 'spoils', `Championship: ${rounds.lastCareer.points} pts`)] : [])) };
    },
    settings: () => ({ title: 'SETTINGS', rows: [...settingsRows(input.options, nav.changed), back] }),
    controller: () => ({ title: 'CONTROLLER CALIBRATION', rows: [...controllerRows(input, nav.changed), back] }),
    layout: () => ({ title: 'CONTROLLER BUTTONS', rows: [...layoutRows(input, nav.capture, nav.changed), back] }),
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
