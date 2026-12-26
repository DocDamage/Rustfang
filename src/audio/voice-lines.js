import { DIAL } from '../config/radio.js';

export const BOOTH_QUOTES = ['Step right up!', 'Six tickets. One wish.', 'Beat Story to enter!'];
export const BOOTH_TICKETS = ['Quick Match', 'Practice', 'Garage', 'Story', 'Endless', 'Scrapbook', 'Settings',
  'Credits', 'Showroom', 'Profiles', 'Game Modes'];

const hosts = ['Night Shift', 'Switchback', 'Copper', 'Mags'];
const adScripts = [
  'This traffic report is brought to you by Gallows Towing. Rush hour just got lighter.',
  'Hungry? Follow the smoke to Grease Trap Kitchen. The first hundred customers get a fork.',
  'One wish, exactly as spoken. Pick up a ticket at the Midway. Terms apply forever.',
  'Down a wheel? Visit the Rustfang garage. We know where your last one went.',
  'A message from the pit crew. If you can still hear this, your engine is too quiet.',
];
export const AD_COUNT = adScripts.length;
export function stationAd(index, slot) {
  return { id: 'radio-ad-' + index + '-host-' + slot, persona: 'host-' + slot,
    text: adScripts[index], category: 'ad' };
}

export function stationIdent(station) {
  const slot = station.index % hosts.length;
  const line = station.name + '. You are riding with ' + hosts[slot] + '.';
  const result = { id: 'radio-id-' + station.id, persona: 'host-' + slot,
    text: station.fm + ' FM. ' + line, category: 'dj' };
  if (station.id === 'variety') result.spoken = 'One hundred point nine F M. ' + line;
  return result;
}

export const RADIO_VOICE_LINES = [
  ...DIAL.slice(1).map(stationIdent),
  ...adScripts.flatMap((_, index) => hosts.map((__, slot) => stationAd(index, slot))),
];

export function boothLines(lessons) {
  return [
    ...BOOTH_QUOTES.map((text, index) => ({ id: 'booth-quote-' + index, text })),
    ...BOOTH_TICKETS.map((text, index) => ({ id: 'booth-ticket-' + index, text })),
    ...lessons.map(([, , text], index) => ({ id: 'booth-lesson-' + index, text })),
  ].map((line) => ({ ...line, persona: 'till', category: 'announcer' }));
}
