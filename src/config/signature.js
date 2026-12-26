// Signature parts: three for each fighter, in sockets of their own, and nobody else can wear them. All three are
// always on their owner. One of them, chosen in the garage, does something. See docs/SIGNATURE-PARTS-GUIDE.md.
import { HELLBLOCK_SIGNATURE } from './signature/hellblock.js';

import { OTHERS } from './signature/roster.js';

import { TOUR_PARTS } from './signature/tour.js';

const ROSTER = {
  ...TOUR_PARTS,
  ...OTHERS,
  hellblock: HELLBLOCK_SIGNATURE,
};

export const SOCKETS = ['crest', 'relic', 'discipline'];
export const SOCKET_NAMES = { crest: 'Crest', relic: 'Relic', discipline: 'Discipline' };

/** Finishers it takes, as that fighter and in matches, before a socket can be used. */
export const DEEDS = { crest: 0, relic: 2, discipline: 6 };

export const SIGN = {
  below: 0.7, // share of armor under which a heavy blow can break a signature part
  chance: 0.12,
  apart: 16, // seconds between two of the same machine, at least
  show: 1.6, // seconds a part stays unfolded in the garage after it is chosen
};

/** Every signature part there is, by its own name. */
export const SIGN_PARTS = {};
/** The same by fighter, then by socket. Fighters without any are not in here. */
export const SIGNATURE_OF = {};
for (const [owner, sockets] of Object.entries(ROSTER)) {
  SIGNATURE_OF[owner] = {};
  for (const socket of SOCKETS) {
    const part = Object.freeze({ ...sockets[socket], owner, socket });
    SIGN_PARTS[part.id] = part;
    SIGNATURE_OF[owner][socket] = part;
  }
}

/** The part `owner` has in a socket, or undefined. */
export const signOf = (owner, socket) => SIGNATURE_OF[owner]?.[socket];
export const hasSigns = (owner) => Object.hasOwn(SIGNATURE_OF, owner);
