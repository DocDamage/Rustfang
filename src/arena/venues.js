// Tournament grounds use ordinary arena pieces. Their mechanisms belong to the match, never the editor draft.
import { TRACK } from '../config/track.js';
import { ARENA } from '../config/arena.js';
import { buildArena } from './build.js';
import { circus } from './venues/colosseum.js';
import { circuit } from './venues/grand-prix.js';

export const COLOSSEUM = 'The Colosseum';
export const GRAND_PRIX = 'Wasteland Grand Prix';
export const VENUES = [COLOSSEUM, GRAND_PRIX];

export function venue(name, mode = 'Brawl') {
  const layout = name === COLOSSEUM ? circus(venueLayout([0, -44, 0])) : circuit(venueLayout([-100, 200, 90]));
  const ground = name === GRAND_PRIX ? { ...ARENA, reach: TRACK.reach } : ARENA;
  const plan = buildArena({ name, ...layout }, ground);
  const nodes = layout.nodes.map(({ group, role, hp }) => ({
    group, role, hp, part: plan.parts[group], active: true, offset: 0,
    shapes: plan.colliders.list.filter((s) => s.group === group),
  }));
  plan.show = { rome: name === COLOSSEUM, mode, nodes, course: layout.course, revision: 0 };
  plan.starts = layout.starts;
  plan.pickups = layout.pickups;
  plan.props = layout.props;
  return plan;
}

function venueLayout(spawn) {
  const pieces = [];
  const nodes = [];
  const props = [];
  const add = (k, x, z, w, l, h, r = 0, y = 0, role, hp = 50) => {
    if (role) nodes.push({ group: pieces.length, role, hp });
    pieces.push({ k, x, y, z, w, l, h, r });
  };
  const prop = (kind, x, z, y = 0, yaw = 0) => props.push({ kind, x, y, z, yaw });
  return { pieces, props, add, prop, nodes, spawn, starts: [], pickups: [], course: [] };
}
