// Which signature part does something in a build. Whatever cannot be right falls back on the first socket.
import { DEEDS, hasSigns, signOf, SOCKETS } from '../config/signature.js';

export const opened = (deeds, socket) => deeds >= DEEDS[socket];

/** A socket this fighter can use, or '' for one who has no signature parts. */
export function tidySign(id, socket, deeds = Infinity) {
  if (!hasSigns(id)) return '';
  return SOCKETS.includes(socket) && opened(deeds, socket) ? socket : SOCKETS[0];
}

/** For bots. `rng` needs `pick`, and is left alone for whoever has none. */
export const randomSign = (id, rng) => (hasSigns(id) ? rng.pick(SOCKETS) : '');

/** What the last finisher as `id` opened up, or undefined. */
export const openedBy = (id, deeds) => signOf(id, SOCKETS.find((socket) => DEEDS[socket] && DEEDS[socket] === deeds));
