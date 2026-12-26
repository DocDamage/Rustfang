// File operations are only offered at the booth. Switching reloads the garage, controls and checkpoints together.
import { decodeBackup, MAX_SAVE } from '../core/archive.js';
import { drivers } from '../core/storage.js';
import { make } from './dom.js';

function download(text) {
  const a = make('a');
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.href = url;
  a.download = 'Rustfang-' + new Date().toISOString().replace(/[:.]/g, '-') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function profilePages(nav, back) {
  const slots = drivers();
  let candidate, selected;

  function run(action, reload = false) {
    return () => {
      try {
        action();
        if (reload) location.reload();
      } catch (error) {
        nav.say(error.message || 'Unable to update profiles.');
      }
    };
  }
  const link = (label, page, note) => ({ label, note, press: () => nav.open(page) });
  const unavailable = (note) => ({ title: 'PROFILES', rows: [{ ...back, note }] });
  const switchNote = 'Reloads the booth with this profile. Custom arenas stay on this device.';

  function edit(rename) {
    const field = make('input', 'menu-text');
    field.type = 'text';
    field.maxLength = 20;
    field.value = rename ? slots.active().name : 'Player ' + (slots.list().length + 1);
    field.ariaLabel = 'Profile name';
    field.onfocus = () => field.select();
    const press = run(() => {
      if (!rename) return slots.create(field.value);
      slots.rename(field.value);
      nav.back();
    }, !rename);
    field.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key === 'Enter') press();
      if (e.key === 'Escape') nav.back();
    };
    return { title: rename ? 'RENAME PROFILE' : 'NEW PROFILE', table: field, rows: [
      { label: rename ? 'Save name' : 'Create and switch', press,
        note: rename ? 'Up to 20 characters.' : 'Start with a fresh garage, settings, Story and Scrapbook.' }, back] };
  }

  function chooseFile() {
    const file = make('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.onchange = async () => {
      const picked = file.files[0];
      if (!picked) return;
      try {
        if (picked.size > MAX_SAVE) throw new Error('Backup exceeds 1 MB.');
        const text = await picked.text();
        candidate = { ...decodeBackup(text), text };
        nav.open('importDriver');
      } catch (error) {
        nav.say(error.message || 'Could not open that file.');
      }
    };
    file.click();
  }

  function profiles() {
    if (!slots) return unavailable('Profiles need browser storage. Allow site data to manage saves.');
    try {
      const active = slots.active();
      const rows = [
        { label: 'Playing as', value: () => active.name, press: () => nav.open('renameDriver'),
          note: 'Select to rename this profile.' },
        link('New profile', 'newDriver', 'Use a separate garage, controls and progress.'),
        link('Backups and imports', 'backups', 'Make a local copy, download a file or import a save.'),
      ];
      for (const slot of slots.list()) {
        if (slot.id === slots.id) continue;
        rows.push({ label: slot.name, value: () => 'Switch', note: switchNote,
          press() { selected = slot; nav.open('switchDriver'); } });
      }
      return { title: 'PROFILES', rows: [...rows, back] };
    } catch (error) { return unavailable(error.message); }
  }

  function backups() {
    const stamp = slots.active().backup?.saved;
    const rows = [
      { label: 'Download backup', value: () => 'JSON', press: run(() => download(slots.snapshot())),
        note: 'Save this profile to a file. Keep it somewhere safe before clearing browser data.' },
      { label: 'Import file', press: chooseFile, note: 'Open a Rustfang JSON backup as a new profile.' },
      { label: stamp ? 'Replace local backup' : 'Make local backup', press: run(() => {
        slots.backup();
        nav.redraw();
        nav.say('Backup saved on this device.');
      }),
        note: stamp ? 'Replace the backup from ' + new Date(stamp).toLocaleString() : 'Save a copy in this browser.' },
    ];
    if (stamp) rows.push({ label: 'Restore as new profile', press: run(slots.restore, true),
      note: 'Load the copy from ' + new Date(stamp).toLocaleString() + '. Your current profile stays intact.' });
    return { title: 'BACKUPS', rows: [...rows, back] };
  }

  function guarded(page) {
    return () => {
      try { return page(); }
      catch (error) { return unavailable(error.message); }
    };
  }

  return {
    profiles, backups: guarded(backups), newDriver: guarded(() => edit(false)), renameDriver: guarded(() => edit(true)),
    importDriver: () => ({ title: 'IMPORT PROFILE', rows: [
      { label: 'Import and switch', value: () => candidate.name, press: run(() => slots.load(candidate.text), true),
        note: 'Creates a new profile. Existing saves stay intact.' }, back] }),
    switchDriver: () => ({ title: 'SWITCH PROFILE', rows: [
      { label: 'Switch to', value: () => selected.name, press: run(() => slots.switchTo(selected.id), true),
        note: switchNote },
      ...(selected.id === 'original' ? [] : [link('Remove profile', 'removeDriver', 'Remove this inactive profile.')]),
      back] }),
    removeDriver: () => ({ title: 'REMOVE PROFILE?', rows: [
      { ...back, label: 'Keep ' + selected.name, note: 'Removing this profile also removes its local backup.' },
      { label: 'Permanently remove', value: () => selected.name, press: run(() => {
        slots.remove(selected.id);
        nav.back();
        nav.back();
        nav.say('Profile removed.');
      }) }] }),
  };
}
